// PALSS SYSTEM — OwnershipPolicy (SSOT)
// Visibility & Permission rules (Single Implementation Point)
// Mode A: RM-012
// Last updated: 2025-12-27
// Reference: docs/OWNERSHIP_MODEL.md

import { MEMBER_ROLE, type MemberRole } from '../../shared/domain/constants/memberRole';
import type { ClientBasicInfo } from '../../../utils/clientData';

/**
 * User context（visibility判定用）
 */
export interface UserContext {
  id: string;
  role: MemberRole;
  linkedClientId?: string | null; // CLIENT roleの場合のみ使用
}

/**
 * 可視範囲判定（VisibleClients）
 * 
 * - Sales: client.salesRepId === user.id
 * - Direction: client.directionRepId === user.id
 * - Support: client.supportRepId === user.id
 * - Client: client.id === user.linkedClientId
 * - Editor/Creator: (later) user.id in editorIds/creatorIds
 * 
 * @param user - ユーザーコンテキスト
 * @param clients - 全クライアント
 * @returns VisibleClients
 */
export function getVisibleClientsForUser(
  user: UserContext,
  clients: ClientBasicInfo[]
): ClientBasicInfo[] {
  switch (user.role) {
    case MEMBER_ROLE.SALES:
      return clients.filter(c => c.salesRepId === user.id);
    
    case MEMBER_ROLE.DIRECTION:
      return clients.filter(c => c.directionRepId === user.id);
    
    case MEMBER_ROLE.SUPPORT:
      return clients.filter(c => c.supportRepId === user.id);
    
    case MEMBER_ROLE.CLIENT:
      if (!user.linkedClientId) return [];
      return clients.filter(c => c.id === user.linkedClientId);
    
    // Editor/Creator（未実装）
    case MEMBER_ROLE.EDITOR:
    case MEMBER_ROLE.CREATOR:
      // TODO: editorIds/creatorIds 実装後に対応
      return [];
    
    default:
      return [];
  }
}

/**
 * 単一クライアントの可視性判定
 * 
 * @param user - ユーザーコンテキスト
 * @param client - クライアント
 * @returns boolean
 */
export function canViewClient(
  user: UserContext,
  client: ClientBasicInfo
): boolean {
  switch (user.role) {
    case MEMBER_ROLE.SALES:
      return client.salesRepId === user.id;
    
    case MEMBER_ROLE.DIRECTION:
      return client.directionRepId === user.id;
    
    case MEMBER_ROLE.SUPPORT:
      return client.supportRepId === user.id;
    
    case MEMBER_ROLE.CLIENT:
      return client.id === user.linkedClientId;
    
    case MEMBER_ROLE.EDITOR:
    case MEMBER_ROLE.CREATOR:
      // TODO: editorIds/creatorIds 実装後に対応
      return false;
    
    default:
      return false;
  }
}

/**
 * 編集権限判定（MVP）
 * 
 * - Sales: sales-owned clients（stage遷移等、usecase gate経由）
 * - Direction: direction-owned clients（tasks/approvals）
 * - Support: support-owned clients（support notes）
 * - Client: 承認/コメント等の限定的な操作のみ（内部所有権変更不可）
 * 
 * @param user - ユーザーコンテキスト
 * @param client - クライアント
 * @returns boolean
 */
export function canEditClient(
  user: UserContext,
  client: ClientBasicInfo
): boolean {
  // 編集権限は可視性が前提
  if (!canViewClient(user, client)) return false;
  
  switch (user.role) {
    case MEMBER_ROLE.SALES:
      return client.salesRepId === user.id;
    
    case MEMBER_ROLE.DIRECTION:
      return client.directionRepId === user.id;
    
    case MEMBER_ROLE.SUPPORT:
      return client.supportRepId === user.id;
    
    case MEMBER_ROLE.CLIENT:
      // CLIENT roleは閲覧のみ（承認等の限定操作は別途判定）
      return false;
    
    case MEMBER_ROLE.EDITOR:
    case MEMBER_ROLE.CREATOR:
      return false;
    
    default:
      return false;
  }
}

/**
 * ホームルート取得（役割別デフォルト画面）
 * 
 * @param role - MemberRole
 * @returns route path
 */
export function getHomeRouteForRole(role: MemberRole): string {
  switch (role) {
    case MEMBER_ROLE.SALES:
      return '/sales/home';
    
    case MEMBER_ROLE.DIRECTION:
      return '/direction/home';
    
    case MEMBER_ROLE.SUPPORT:
      return '/control/dashboard';
    
    case MEMBER_ROLE.CLIENT:
      return '/client/home';
    
    case MEMBER_ROLE.EDITOR:
      return '/editor/home';
    
    case MEMBER_ROLE.CREATOR:
      return '/creator/home';
    
    default:
      return '/';
  }
}
