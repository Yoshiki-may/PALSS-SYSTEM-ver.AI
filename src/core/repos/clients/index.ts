import { getDataMode } from '../../../utils/supabase';
import type { ClientsRepo } from './ClientsRepo';
import { LocalFallbackClientsRepo } from './LocalFallbackClientsRepo';
import { SupabaseClientsRepo } from './SupabaseClientsRepo';

let supabaseRepo: ClientsRepo | null = null;
let localRepo: ClientsRepo | null = null;

export function getClientsRepo(): ClientsRepo {
  const mode = getDataMode();
  if (mode === 'supabase') {
    if (!supabaseRepo) supabaseRepo = new SupabaseClientsRepo();
    return supabaseRepo;
  }
  if (!localRepo) localRepo = new LocalFallbackClientsRepo();
  return localRepo;
}
