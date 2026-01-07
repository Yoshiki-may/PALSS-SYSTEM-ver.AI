// App Container (Composition Root)

import { getDataMode } from '../../../utils/supabase';
import { getCurrentUser as getMockCurrentUser } from '../../../utils/mockDatabase';
import type { ClientsRepo } from '../../repos/clients/ClientsRepo';
import { LocalFallbackClientsRepo, SupabaseClientsRepo } from '../../repos/clients';
import type { IClientEventRepository } from '../../modules/clients/application/ports/IClientEventRepository';
import { LocalStorageClientEventRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
import { SupabaseClientEventRepository } from '../../infrastructure/persistence/supabase/SupabaseClientEventRepository';
import { STORAGE_KEYS } from '../../infrastructure/persistence/localStorage/storage';
import { setCurrentUserContextProvider, type UserContext } from '../../application/auth/getCurrentUserContext';
import type { MemberRole } from '../../shared/domain/constants/memberRole';

let clientsRepo: ClientsRepo | null = null;
let clientEventRepo: IClientEventRepository | null = null;
let currentUserProviderInitialized = false;

const resolveLocalFallbackCurrentUser = (): UserContext | null => {
  const mode = getDataMode();
  if (mode === 'supabase') {
    return null;
  }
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

  const mockUser = getMockCurrentUser();
  if (mockUser) {
    return {
      id: mockUser.id,
      role: mockUser.role as MemberRole,
      linkedClientId: (mockUser as any).linkedClientId || null,
    };
  }

  return null;
};

export function initializeAppContainer(): void {
  if (currentUserProviderInitialized) return;
  setCurrentUserContextProvider(resolveLocalFallbackCurrentUser);
  currentUserProviderInitialized = true;
}

initializeAppContainer();

export function getClientsRepo(): ClientsRepo {
  const mode = getDataMode();
  if (mode === 'supabase') {
    if (!clientsRepo || clientsRepo instanceof LocalFallbackClientsRepo) {
      clientsRepo = new SupabaseClientsRepo();
    }
    return clientsRepo;
  }

  if (!clientsRepo || clientsRepo instanceof SupabaseClientsRepo) {
    clientsRepo = new LocalFallbackClientsRepo();
  }
  return clientsRepo;
}

export function getClientEventRepository(): IClientEventRepository {
  const mode = getDataMode();
  if (mode === 'supabase') {
    if (!clientEventRepo || clientEventRepo instanceof LocalStorageClientEventRepository) {
      clientEventRepo = new SupabaseClientEventRepository();
    }
    return clientEventRepo;
  }

  if (!clientEventRepo || clientEventRepo instanceof SupabaseClientEventRepository) {
    clientEventRepo = new LocalStorageClientEventRepository();
  }
  return clientEventRepo;
}
