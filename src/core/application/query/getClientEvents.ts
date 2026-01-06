// getClientEvents — Application層のClientEvent取得サービス
// Clean Architecture: UI層がInfrastructure層を直接知らないようにするためのAdapter
// Mode A Hotfix: CP4B 1-1 依存方向修正（UI→Infra直import排除）

import type { ClientEvent } from '../../modules/clients/domain/entities/clientEvent';
import { LocalStorageClientEventRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
import { SupabaseClientEventRepository } from '../../infrastructure/persistence/supabase/SupabaseClientEventRepository';
import { getDataMode } from '../../../utils/supabase';

/**
 * 全ClientEventを取得
 * 
 * Application層のサービス関数として、UI層に公開
 * 内部でInfrastructure実装（LocalStorageClientEventRepository）を使用
 * 
 * 依存方向:
 * - UI → Application（この関数）
 * - Application → Infrastructure（LocalStorageClientEventRepository）
 * - ✅ UI → Infrastructure 直接依存を回避
 * 
 * @returns Promise<ClientEvent[]> 全ClientEvent（日付昇順）
 */
export async function getClientEvents(): Promise<ClientEvent[]> {
  const mode = getDataMode();
  const repository =
    mode === 'supabase'
      ? new SupabaseClientEventRepository()
      : new LocalStorageClientEventRepository();
  return repository.getAll();
}
