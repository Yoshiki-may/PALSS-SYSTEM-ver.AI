/**
 * getCurrentUserContext — Application層のcurrentUser取得helper
 * 
 * 目的:
 * - UI層がInfrastructure層（mockDatabase/LocalStorageRepository等）を直接importしないようにする
 * - storageのCURRENT_USERを優先的に読み、無い場合のみfallbackを使う
 * 
 * 優先順:
 * 1. STORAGE_KEYS.CURRENT_USER（storage優先）
 * 2. fallback: mockDatabase.getCurrentUser()（互換性維持）
 * 
 * 返り値:
 * - UserContext型（id / role / linkedClientId）
 * - 取得できない場合は null
 */

import { STORAGE_KEYS } from '../../infrastructure/persistence/localStorage/storage';
import { getCurrentUser as getMockCurrentUser } from '../../../utils/mockDatabase';
import { getDataMode } from '../../../utils/supabase';
import type { MemberRole } from '../../shared/domain/constants/memberRole';

export interface UserContext {
  id: string;
  role: MemberRole;
  linkedClientId?: string | null;
}

/**
 * Application層のcurrentUser取得（storage優先、fallback: mock）
 */
export function getCurrentUserContext(): UserContext | null {
  try {
    const mode = getDataMode();
    // 1. storage優先（STORAGE_KEYS.CURRENT_USER）
    if (typeof localStorage !== 'undefined') {
      const storedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed && parsed.id && parsed.role) {
          return {
            id: parsed.id,
            role: parsed.role as MemberRole,
            linkedClientId: parsed.linkedClientId || null,
          };
        }
      }
    }

    // 2. fallback: mockDatabase.getCurrentUser()（互換性維持）
    if (mode === 'supabase') {
      return null;
    }
    const mockUser = getMockCurrentUser();
    if (mockUser) {
      return {
        id: mockUser.id,
        role: mockUser.role as MemberRole,
        linkedClientId: (mockUser as any).linkedClientId || null,
      };
    }

    return null;
  } catch (error) {
    console.warn('[getCurrentUserContext] Failed to get current user:', error);
    return null;
  }
}
