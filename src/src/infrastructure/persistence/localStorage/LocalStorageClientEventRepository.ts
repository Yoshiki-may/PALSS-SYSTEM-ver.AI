// LocalStorage Client Event Repository Implementation
// Clean Architecture: Infrastructure Layer - Frameworks & Drivers
// 依存: Application層のPort（interface）を実装

import type { IClientEventRepository } from '../../../modules/clients/application/ports/IClientEventRepository';
import type { ClientEvent } from '../../../modules/clients/domain/entities/clientEvent';
import { storage, STORAGE_KEYS } from './storage';

/**
 * LocalStorageベースのClientEventRepository
 * 
 * Clean Architecture原則:
 * - IClientEventRepository（Port）を実装
 * - LocalStorageという詳細（Framework）に依存
 * - Application層はこの具象クラスを知らない（DIで注入）
 */
export class LocalStorageClientEventRepository implements IClientEventRepository {
  /**
   * 指定Clientの全Eventを取得
   */
  async listByClient(clientId: string): Promise<ClientEvent[]> {
    const allEvents = await this.getAll();
    return allEvents.filter(event => event.clientId === clientId);
  }

  /**
   * 全Eventを取得
   */
  async getAll(): Promise<ClientEvent[]> {
    const events = storage.get<ClientEvent[]>(STORAGE_KEYS.CLIENT_EVENTS) || [];
    // 日付昇順でソート（古い順）
    return events.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  /**
   * Eventを追記（append-only）
   */
  async append(event: ClientEvent): Promise<void> {
    const events = storage.get<ClientEvent[]>(STORAGE_KEYS.CLIENT_EVENTS) || [];
    
    // 重複チェック（同じeventIdが既に存在する場合はスキップ）
    const exists = events.some(e => e.eventId === event.eventId);
    if (exists) {
      console.warn(`[LocalStorageClientEventRepository] Event ${event.eventId} already exists. Skipping.`);
      return;
    }
    
    // 追記
    events.push(event);
    storage.set(STORAGE_KEYS.CLIENT_EVENTS, events);
  }

  /**
   * 複数Eventを一括追記
   */
  async bulkAppend(newEvents: ClientEvent[]): Promise<void> {
    const events = storage.get<ClientEvent[]>(STORAGE_KEYS.CLIENT_EVENTS) || [];
    
    // 重複を除外して追記
    const existingIds = new Set(events.map(e => e.eventId));
    const uniqueNewEvents = newEvents.filter(e => !existingIds.has(e.eventId));
    
    if (uniqueNewEvents.length === 0) {
      console.warn('[LocalStorageClientEventRepository] All events already exist. Skipping bulk append.');
      return;
    }
    
    events.push(...uniqueNewEvents);
    storage.set(STORAGE_KEYS.CLIENT_EVENTS, events);
  }
}
