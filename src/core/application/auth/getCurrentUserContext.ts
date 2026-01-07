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

import type { MemberRole } from '../../shared/domain/constants/memberRole';

export interface UserContext {
  id: string;
  role: MemberRole;
  linkedClientId?: string | null;
}

export type CurrentUserContextProvider = () => UserContext | null;

let currentUserContextProvider: CurrentUserContextProvider | null = null;

export function setCurrentUserContextProvider(provider: CurrentUserContextProvider | null): void {
  currentUserContextProvider = provider;
}

/**
 * Application層のcurrentUser取得（storage優先、fallback: mock）
 */
export function getCurrentUserContext(): UserContext | null {
  if (!currentUserContextProvider) {
    return null;
  }
  try {
    return currentUserContextProvider();
  } catch (error) {
    console.warn('[getCurrentUserContext] Failed to get current user:', error);
    return null;
  }
}
