// Data mode guard (Supabase mixing prevention)

import { getDataMode } from '../../utils/supabase';

export function assertNotSupabaseMode(feature: string): void {
  const mode = getDataMode();
  if (mode === 'supabase') {
    throw new Error(`[DataModeGuard] ${feature} is not allowed in supabase mode.`);
  }
}
