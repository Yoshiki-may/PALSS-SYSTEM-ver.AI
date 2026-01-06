// getCurrentUserSSOT — Supabase session + members SSOT
// Source: /src/docs/ssot/SSOT_REGISTRY.md

import { getSupabaseClient } from '../../utils/supabase';
import type { MemberRole } from '../ssot/SSOT_REGISTRY';

export interface CurrentUserSSOT {
  authUid: string;
  email: string | null;
  orgId: string | null;
  role: MemberRole | null;
}

export async function getCurrentUserSSOT(): Promise<CurrentUserSSOT | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session) {
    return null;
  }

  const authUid = sessionData.session.user.id;
  const fallbackEmail = sessionData.session.user.email ?? null;

  const { data, error } = await supabase
    .from('members')
    .select('id, auth_uid, role, org_id, email')
    .eq('id', authUid)
    .maybeSingle();

  if (error) {
    console.warn('[getCurrentUserSSOT] Failed to load members by id:', error.message);
  }

  const member = data
    ? data
    : (
        await supabase
          .from('members')
          .select('id, auth_uid, role, org_id, email')
          .eq('auth_uid', authUid)
          .maybeSingle()
      ).data;

  if (!member) {
    return {
      authUid,
      email: fallbackEmail,
      orgId: null,
      role: null,
    };
  }

  return {
    authUid,
    email: member.email ?? fallbackEmail,
    orgId: member.org_id ?? null,
    role: (member.role as MemberRole) ?? null,
  };
}
