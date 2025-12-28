// User Repository (LocalStorage implementation)
// Clean Architecture: Infrastructure Layer
// 依存: storage/STORAGE_KEYS のみ
// RM-021: CP2_SCHEMA_LINKAGE

import { storage, STORAGE_KEYS } from '../../../../infrastructure/persistence/localStorage/storage';
import type { IUserRepository } from '../../application/usecases/UserUsecase';
import type { User } from '../../../../../utils/mockDatabase';

/**
 * User Repository (LocalStorage implementation)
 * 
 * SSOT/SEI原則:
 * - STORAGE_KEYS.TEAM_MEMBERS / CURRENT_USER を操作
 * - linkedClientId更新に対応
 */
export class UserRepository implements IUserRepository {
  async getUserById(userId: string): Promise<{ id: string; linkedClientId?: string | null } | null> {
    const users = storage.get<User[]>(STORAGE_KEYS.TEAM_MEMBERS) || [];
    return users.find(u => u.id === userId) || null;
  }

  async updateUser(userId: string, updates: { linkedClientId?: string | null }): Promise<void> {
    // TEAM_MEMBERS更新
    const users = storage.get<User[]>(STORAGE_KEYS.TEAM_MEMBERS) || [];
    const index = users.findIndex(u => u.id === userId);
    
    if (index === -1) {
      throw new Error(`User not found in TEAM_MEMBERS: ${userId}`);
    }

    users[index] = { ...users[index], ...updates };
    storage.set(STORAGE_KEYS.TEAM_MEMBERS, users);

    // CURRENT_USER更新（対象ユーザーがログイン中の場合）
    const currentUser = storage.get<User>(STORAGE_KEYS.CURRENT_USER);
    if (currentUser && currentUser.id === userId) {
      storage.set(STORAGE_KEYS.CURRENT_USER, { ...currentUser, ...updates });
    }

    console.log(`[UserRepository] User updated: ${userId}`, updates);
  }
}
