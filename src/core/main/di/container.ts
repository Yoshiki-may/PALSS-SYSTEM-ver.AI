// Dependency Injection Container
// Clean Architecture: Main Layer - Composition Root（究極の詳細）
// 依存: 全てのレイヤー（唯一、具象クラスを知ることを許される層）

import type { IClientUsecase } from '../../modules/clients/application/usecases/ClientUsecase';
import type { IClientRepository } from '../../modules/clients/application/ports/IClientRepository';
import type { IClientEventRepository } from '../../modules/clients/application/ports/IClientEventRepository';

import { ClientUsecase } from '../../modules/clients/application/usecases/ClientUsecase';
import { LocalStorageClientEventRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
import { LocalStorageClientRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientRepository';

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
      // 環境変数で切り替え可能にする（将来）
      const mode = this.getDataMode();
      
      switch (mode) {
        case 'localStorage':
        default:
          this.clientEventRepo = new LocalStorageClientEventRepository();
          break;
        // 将来の拡張
        // case 'supabase':
        //   this.clientEventRepo = new SupabaseClientEventRepository();
        //   break;
      }
    }
    
    return this.clientEventRepo;
  }

  /**
   * ClientRepository のシングルトンインスタンスを取得
   */
  getClientRepository(): IClientRepository {
    if (!this.clientRepo) {
      const mode = this.getDataMode();
      
      switch (mode) {
        case 'localStorage':
        default:
          this.clientRepo = new LocalStorageClientRepository();
          break;
        // 将来の拡張
        // case 'supabase':
        //   this.clientRepo = new SupabaseClientRepository();
        //   break;
      }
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
   * データモードを取得（環境変数 or localStorage設定）
   */
  private getDataMode(): 'localStorage' | 'supabase' {
    // 環境変数チェック（将来）
    // if (import.meta.env.VITE_DATA_MODE === 'supabase') {
    //   return 'supabase';
    // }
    
    // デフォルトはlocalStorage
    return 'localStorage';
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