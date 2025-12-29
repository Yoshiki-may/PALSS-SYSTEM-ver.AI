// User Usecase
// Clean Architecture: Application Layer - Use Cases
// 依存: Ports（インターフェース）とDomain（エンティティ・ヘルパー関数）のみ
// RM-021: CP2_SCHEMA_LINKAGE

import type { ActorId } from '../../../../shared/domain/types/actor';

/**
 * User Repository Interface（Port）
 */
export interface IUserRepository {
  getUserById(userId: string): Promise<{ id: string; linkedClientId?: string | null } | null>;
  updateUser(userId: string, updates: { linkedClientId?: string | null }): Promise<void>;
}

/**
 * User Usecase Interface
 * 
 * SSOT/SEI原則:
 * - Repository直叩き禁止
 * - 全てのUser操作はこのUsecaseを経由
 * - linkedClientId更新はUsecase統制
 */
export interface IUserUsecase {
  /**
   * CLIENT roleユーザーのlinkedClientId設定（RM-021: CP2_SCHEMA_LINKAGE）
   * - User.linkedClientId更新
   * - actorId必須（監査性が重要）
   * 
   * @param params - { userId, linkedClientId, actorId }
   * @returns Promise<void>
   */
  linkUserToClient(params: {
    userId: string;
    linkedClientId: string | null;
    actorId: ActorId;
  }): Promise<void>;
}

/**
 * User Usecase実装
 * 
 * Clean Architecture原則:
 * - 具象Repositoryに依存しない（Portのみ）
 * - window/localStorage/React等のフレームワーク詳細に依存しない
 * - 純粋なビジネスロジックのみ
 */
export class UserUsecase implements IUserUsecase {
  constructor(private userRepo: IUserRepository) {}

  async linkUserToClient(params: {
    userId: string;
    linkedClientId: string | null;
    actorId: ActorId;
  }): Promise<void> {
    const user = await this.userRepo.getUserById(params.userId);
    
    if (!user) {
      throw new Error(`User not found: ${params.userId}`);
    }

    const prevLinkedClientId = user.linkedClientId || null;

    // 変更がない場合はスキップ
    if (prevLinkedClientId === params.linkedClientId) {
      console.log(`[UserUsecase] linkedClientId unchanged for ${params.userId}. Skipping.`);
      return;
    }

    // linkedClientId更新
    await this.userRepo.updateUser(params.userId, {
      linkedClientId: params.linkedClientId,
    });

    console.log(
      `[UserUsecase] linkedClientId changed: ${prevLinkedClientId} → ${params.linkedClientId} ` +
      `(User: ${params.userId}, Actor: ${params.actorId})`
    );
  }
}
