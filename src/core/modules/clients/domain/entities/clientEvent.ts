// Client Event Types
// Clean Architecture: Domain Layer - Entities
// 依存: shared/domain/types/actor のみ
// SSOT/SEI仕様完全準拠版

import type { ActorId } from '../../../../shared/domain/types/actor';
import { CLIENT_EVENT_TYPE, type ClientEventType } from '../constants/status';

/**
 * Client Event
 * 
 * Clientに対する全ての操作を記録する不変ログ
 * - append-only（追記専用、削除・更新禁止）
 * - 監査ログとして機能
 * - デバッグ時の原因追跡に使用
 * 
 * SSOT/SEI準拠:
 * - type値はCLIENT_EVENT_TYPE定数から参照
 * - kebab-case固定
 */
export interface ClientEvent {
  /** イベントID（UUID） */
  eventId: string;
  
  /** 対象ClientのID */
  clientId: string;
  
  /** イベント種別（SSOT定数から参照） */
  type: ClientEventType;
  
  /** イベント詳細データ */
  payload: {
    /** Stage変更の場合 */
    prevStage?: string;
    nextStage?: string;
    
    /** Owner変更の場合 */
    prevOwnerId?: string | null;
    nextOwnerId?: string | null;
    
    /** Client作成の場合 */
    initialStage?: string;
    clientName?: string;
    
    /** AI URL発行の場合 */
    aiUrl?: string;
    aiUrlExpiresAt?: string;
    
    /** Proposal準備完了の場合 */
    proposalDocumentUrl?: string;
    proposalNotes?: string;
    
    /** 任意の追加情報 */
    notes?: string;
    [key: string]: unknown;
  };
  
  /** 操作主体（誰が実行したか） */
  actorId: ActorId;
  
  /** イベント発生日時（ISO 8601） */
  createdAt: string;
}

/**
 * Event作成のヘルパー関数
 * Domain層の純粋関数（外部依存なし）
 */
export function createClientEvent(
  params: Omit<ClientEvent, 'eventId' | 'createdAt'>
): ClientEvent {
  return {
    eventId: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...params,
  };
}

// Re-export for convenience
export { CLIENT_EVENT_TYPE, type ClientEventType };