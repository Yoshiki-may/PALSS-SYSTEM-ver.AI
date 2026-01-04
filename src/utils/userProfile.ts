// User Profile Resolution
// Phase 9.2: membersテーブルからrole/org_id/client_idを解決（Supabase SSOT）

import { getSupabaseClient } from './supabase';
import { getCurrentUser, setCurrentUser } from './mockDatabase';
import type { User } from './mockDatabase';
import { STORAGE_KEYS, SYSTEM_STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/storage';
import { MEMBER_ROLE, type MemberRole } from '../core/shared/domain/constants/memberRole';

// ==============================
// Types
// ==============================

export interface UserProfile {
  id: string;
  authUid?: string;
  email: string;
  name: string;
  displayName?: string | null;
  role: MemberRole;
  orgId: string;
  clientId?: string; // clientロールの場合のみ
  createdAt?: string;
  updatedAt?: string;
  mustChangePassword?: boolean | null;
  profileCompletedAt?: string | null;
}

export type MemberContextStatus = 'ready' | 'missing' | 'error';

export interface MemberContextResult {
  status: MemberContextStatus;
  profile?: UserProfile;
  issues?: string[];
  error?: string;
}

// ==============================
// Get User Profile from Supabase
// ==============================

const getEmailLocalPart = (email: string): string => {
  const localPart = email.split('@')[0];
  return localPart || email;
};

export const formatDisplayName = (displayName: string | null | undefined, email: string): string => {
  const trimmed = (displayName || '').trim();
  if (trimmed.length > 0) return trimmed;
  return getEmailLocalPart(email);
};

export const isOnboardingRequired = (profile: UserProfile): boolean => {
  const displayNameMissing = !profile.displayName || profile.displayName.trim().length === 0;
  if (!displayNameMissing && profile.profileCompletedAt) {
    return false;
  }
  return displayNameMissing || !!profile.mustChangePassword || !profile.profileCompletedAt;
};

export async function getUserProfileByAuthUid(authUid: string): Promise<UserProfile | null> {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    console.warn('Supabase not configured');
    return null;
  }
  
  try {
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .eq('id', authUid)
      .maybeSingle();
    
    if (!data) {
      const fallback = await supabase
        .from('members')
        .select('*')
        .eq('auth_uid', authUid)
        .maybeSingle();

      if (!fallback.data) {
        if (fallback.error) {
          console.error('Failed to get member profile:', fallback.error);
        }
        console.warn('Member profile not found for auth uid:', authUid);
        return null;
      }

      const fallbackData = fallback.data as Record<string, any>;
      const displayName = fallbackData.display_name ?? null;
      return {
        id: fallbackData.id,
        authUid: fallbackData.auth_uid || fallbackData.auth_id || fallbackData.id,
        email: fallbackData.email,
        name: formatDisplayName(displayName, fallbackData.email),
        displayName,
        role: fallbackData.role,
        orgId: fallbackData.org_id,
        clientId: fallbackData.client_id || undefined,
        createdAt: fallbackData.created_at,
        updatedAt: fallbackData.updated_at,
        mustChangePassword: fallbackData.must_change_password,
        profileCompletedAt: fallbackData.profile_completed_at,
      };
    }

    if (error) {
      console.error('Failed to get member profile:', error);
      return null;
    }
    
    // UserProfile型に変換
    const displayName = (data as any).display_name ?? null;
    return {
      id: data.id,
      authUid: (data as any).auth_uid || (data as any).auth_id || data.id,
      email: data.email,
      name: formatDisplayName(displayName, data.email),
      displayName,
      role: data.role,
      orgId: data.org_id,
      clientId: data.client_id || undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      mustChangePassword: (data as any).must_change_password,
      profileCompletedAt: (data as any).profile_completed_at,
    };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

// ==============================
// Get User Profile by ID
// ==============================

export async function getUserProfileById(userId: string): Promise<UserProfile | null> {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    return null;
  }
  
  try {
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error || !data) {
      return null;
    }
    
    const displayName = (data as any).display_name ?? null;
    return {
      id: data.id,
      authUid: (data as any).auth_uid || (data as any).auth_id || data.id,
      email: data.email,
      name: formatDisplayName(displayName, data.email),
      displayName,
      role: data.role,
      orgId: data.org_id,
      clientId: data.client_id || undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      mustChangePassword: (data as any).must_change_password,
      profileCompletedAt: (data as any).profile_completed_at,
    };
  } catch (error) {
    console.error('Error fetching user profile by ID:', error);
    return null;
  }
}

// ==============================
// Sync Profile to App State
// ==============================

export function syncProfileToAppState(profile: UserProfile): void {
  const displayName = formatDisplayName(profile.displayName, profile.email);
  // UserProfile → User 型に変換
  const user: User = {
    id: profile.id,
    name: displayName,
    email: profile.email,
    role: profile.role,
    orgId: profile.orgId,
    clientId: profile.clientId,
  };
  
  // 既存のmockDatabase形式で保存（UI変更なし）
  setCurrentUser(user);
  
  console.log('[UserProfile] Synced to app state:', user);
}

// ==============================
// Clear Profile from App State
// ==============================

export function clearProfileFromAppState(): void {
  // LocalStorageから削除（新キー優先、旧キーもクリア）
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER); // palss_current_user
    localStorage.removeItem(SYSTEM_STORAGE_KEYS.CURRENT_USER_LEGACY); // current_user（legacy）
  }
  
  console.log('[UserProfile] Cleared from app state');
}

// ==============================
// Get Current Profile
// ==============================

export function getCurrentProfile(): User | null {
  return getCurrentUser();
}

// ==============================
// Validate Profile for RLS
// ==============================

export interface ProfileValidation {
  valid: boolean;
  issues: string[];
}

export function validateProfile(profile: UserProfile | null): ProfileValidation {
  const issues: string[] = [];
  
  if (!profile) {
    issues.push('プロファイルが見つかりません');
    return { valid: false, issues };
  }
  
  if (!profile.id) {
    issues.push('ユーザーIDが設定されていません');
  }
  
  if (!profile.role) {
    issues.push('ロールが設定されていません');
  }
  
  if (!profile.orgId) {
    issues.push('組織IDが設定されていません');
  }
  
  if (profile.role === MEMBER_ROLE.CLIENT && !profile.clientId) {
    issues.push('クライアントロールですが、client_idが設定されていません');
  }
  
  if (!profile.authUid) {
    issues.push('auth_uidが設定されていません（membersテーブルに登録が必要）');
  }
  
  return {
    valid: issues.length === 0,
    issues,
  };
}

// ==============================
// Resolve Member Context
// ==============================

export async function resolveMemberContext(authUid: string): Promise<MemberContextResult> {
  try {
    const profile = await getUserProfileByAuthUid(authUid);
    if (!profile) {
      return {
        status: 'missing',
        issues: ['membersテーブルにプロファイルが見つかりません'],
      };
    }

    const validation = validateProfile(profile);
    if (!validation.valid) {
      return {
        status: 'missing',
        profile,
        issues: validation.issues,
      };
    }

    return { status: 'ready', profile, issues: [] };
  } catch (error) {
    return {
      status: 'error',
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

// ==============================
// Get All Users (Admin)
// ==============================

export async function getAllUserProfiles(): Promise<UserProfile[]> {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    return [];
  }
  
  try {
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Failed to get all user profiles:', error);
      return [];
    }
    
    return (data || []).map((user: any) => {
      const displayName = user.display_name ?? null;
      return {
      id: user.id,
      authUid: user.auth_uid || user.auth_id || user.id,
      email: user.email,
      name: formatDisplayName(displayName, user.email),
      displayName,
      role: user.role,
      orgId: user.org_id,
      clientId: user.client_id || undefined,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      mustChangePassword: user.must_change_password,
      profileCompletedAt: user.profile_completed_at,
    };
    });
  } catch (error) {
    console.error('Error fetching all user profiles:', error);
    return [];
  }
}

// ==============================
// Check if User Exists
// ==============================

export async function checkUserExists(authUid: string): Promise<boolean> {
  const profile = await getUserProfileByAuthUid(authUid);
  return !!profile;
}

// ==============================
// Create User Profile (for onboarding)
// ==============================

export async function createUserProfile(profile: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<{
  success: boolean;
  error?: string;
  profile?: UserProfile;
}> {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    return {
      success: false,
      error: 'Supabaseが設定されていません',
    };
  }
  
  try {
    const { data, error } = await supabase
      .from('members')
      .insert({
        auth_uid: profile.authUid,
        email: profile.email,
        display_name: profile.displayName || profile.name,
        role: profile.role,
        org_id: profile.orgId,
        client_id: profile.clientId || null,
      })
      .select()
      .single();
    
    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }
    
    return {
      success: true,
      profile: {
        id: data.id,
        authUid: (data as any).auth_uid || (data as any).auth_id || data.id,
        email: data.email,
        name: formatDisplayName((data as any).display_name ?? null, data.email),
        displayName: (data as any).display_name ?? null,
        role: data.role,
        orgId: data.org_id,
        clientId: data.client_id || undefined,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        mustChangePassword: (data as any).must_change_password,
        profileCompletedAt: (data as any).profile_completed_at,
      },
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'ユーザープロファイルの作成に失敗しました',
    };
  }
}

// ==============================
// Team Members (Organization)
// ==============================

export async function syncTeamMembersFromSupabase(orgId: string): Promise<User[]> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('members')
      .select('id, email, display_name, name, role, org_id, client_id')
      .eq('org_id', orgId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Failed to load org members:', error);
      return [];
    }

    const members = (data || []).map((member: any) => ({
      id: member.id,
      name: formatDisplayName(member.display_name ?? null, member.email),
      email: member.email,
      role: member.role,
      orgId: member.org_id,
      clientId: member.client_id || undefined,
    }));

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.TEAM_MEMBERS, JSON.stringify(members));
    }

    return members;
  } catch (error) {
    console.error('Error fetching org members:', error);
    return [];
  }
}

// ==============================
// Update Member Profile
// ==============================

export async function updateMemberProfile(authUid: string, updates: {
  displayName: string;
  mustChangePassword?: boolean;
  profileCompletedAt?: string;
}): Promise<{ success: boolean; error?: string; profile?: UserProfile }> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    return { success: false, error: 'Supabaseが設定されていません' };
  }

  const payload: Record<string, any> = {
    display_name: updates.displayName,
  };

  if (updates.mustChangePassword !== undefined) {
    payload.must_change_password = updates.mustChangePassword;
  }

  if (updates.profileCompletedAt !== undefined) {
    payload.profile_completed_at = updates.profileCompletedAt;
  }

  try {
    const byAuthUid = await supabase
      .from('members')
      .update(payload)
      .eq('auth_uid', authUid)
      .select('*')
      .maybeSingle();

    if (byAuthUid.data) {
      const data = byAuthUid.data as any;
      const displayName = data.display_name ?? null;
      return {
        success: true,
        profile: {
          id: data.id,
          authUid: data.auth_uid || data.auth_id || data.id,
          email: data.email,
          name: formatDisplayName(displayName, data.email),
          displayName,
          role: data.role,
          orgId: data.org_id,
          clientId: data.client_id || undefined,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
          mustChangePassword: data.must_change_password,
          profileCompletedAt: data.profile_completed_at,
        },
      };
    }

    const byId = await supabase
      .from('members')
      .update(payload)
      .eq('id', authUid)
      .select('*')
      .maybeSingle();

    if (byId.error) {
      return { success: false, error: byId.error.message };
    }

    if (!byId.data) {
      return { success: false, error: 'membersテーブルにプロファイルが見つかりません' };
    }

    const data = byId.data as any;
    const displayName = data.display_name ?? null;
    return {
      success: true,
      profile: {
        id: data.id,
        authUid: data.auth_uid || data.auth_id || data.id,
        email: data.email,
        name: formatDisplayName(displayName, data.email),
        displayName,
        role: data.role,
        orgId: data.org_id,
        clientId: data.client_id || undefined,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        mustChangePassword: data.must_change_password,
        profileCompletedAt: data.profile_completed_at,
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'プロフィール更新に失敗しました' };
  }
}
