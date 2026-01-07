// Dependency Injection Container
// Clean Architecture: Main Layer - Composition Root（究極の詳細）
// 依存: 全てのレイヤー（唯一、具象クラスを知ることを許される層）

import type { IClientUsecase } from '../../modules/clients/application/usecases/ClientUsecase';
import type { IClientRepository } from '../../modules/clients/application/ports/IClientRepository';
import type { IClientEventRepository } from '../../modules/clients/application/ports/IClientEventRepository';

import { ClientUsecase } from '../../modules/clients/application/usecases/ClientUsecase';
import { LocalStorageClientEventRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
import { LocalStorageClientRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientRepository';
import { SupabaseClientEventRepository } from '../../infrastructure/persistence/supabase/SupabaseClientEventRepository';
import { SupabaseClientRepository } from '../../infrastructure/persistence/supabase/SupabaseClientRepository';
import { getDataMode } from '../../../utils/supabase';

/**
 * DI Container
 * 
 * Clean Architecture原則:
 * - 唯一、具象クラスをnewできる場所
 * - 依存性注入の組み立て担当
 * - 環境変数等で実装を切り替え可能
 * 
 * 使い方:
 * - UI層はcontainerから取得したUsecaseを使う
 * - Repositoryの具象実装は隠蔽される
 */
class Container {
  private clientEventRepo: IClientEventRepository | null = null;
  private clientRepo: IClientRepository | null = null;
  private clientUsecase: IClientUsecase | null = null;

  /**
   * ClientEventRepository のシングルトンインスタンスを取得
   */
  getClientEventRepository(): IClientEventRepository {
    if (!this.clientEventRepo) {
      const mode = getDataMode();
      this.clientEventRepo =
        mode === 'supabase'
          ? new SupabaseClientEventRepository()
          : new LocalStorageClientEventRepository();
    }
    
    return this.clientEventRepo;
  }

  /**
   * ClientRepository のシングルトンインスタンスを取得
   */
  getClientRepository(): IClientRepository {
    if (!this.clientRepo) {
      const mode = getDataMode();
      this.clientRepo =
        mode === 'supabase'
          ? new SupabaseClientRepository()
          : new LocalStorageClientRepository();
    }
    
    return this.clientRepo;
  }

  /**
   * ClientUsecase のシングルトンインスタンスを取得
   */
  getClientUsecase(): IClientUsecase {
    if (!this.clientUsecase) {
      const clientRepo = this.getClientRepository();
      const eventRepo = this.getClientEventRepository();
      
      this.clientUsecase = new ClientUsecase(clientRepo, eventRepo);
    }
    
    return this.clientUsecase;
  }

  /**
   * コンテナをリセット（テスト用）
   */
  reset(): void {
    this.clientEventRepo = null;
    this.clientRepo = null;
    this.clientUsecase = null;
  }
}

// シングルトンインスタンスをexport
export const container = new Container();

// 便利関数（よく使うものは直接export）
export function getClientUsecase(): IClientUsecase {
  return container.getClientUsecase();
}

export function getClientEventRepository(): IClientEventRepository {
  return container.getClientEventRepository();
}
