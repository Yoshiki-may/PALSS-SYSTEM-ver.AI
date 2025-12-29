// Client Event Repository Interface (Port)
// Clean Architecture: Application Layer - Ports
// 依存: Domain層のみ（Event Entity）

import type { ClientEvent } from '../../domain/entities/clientEvent';

/**
 * Client Event Repository Interface (Port)
 * 
 * イベントストア（Event Sourcing）の永続化インターフェース
 * - append-only（追記専用）
 * - 削除・更新は原則行わない
 */
export interface IClientEventRepository {
  /**
   * 特定Clientのイベント履歴を取得
   */
  listByClient(clientId: string): Promise<ClientEvent[]>;
  
  /**
   * 全イベント取得（管理者・デバッグ用）
   */
  getAll(): Promise<ClientEvent[]>;
  
  /**
   * イベント追記
   * append-only: 既存イベントを変更しない
   */
  append(event: ClientEvent): Promise<void>;
  
  /**
   * 一括追記
   * データマイグレーション・初期化用
   */
  bulkAppend(events: ClientEvent[]): Promise<void>;
}
