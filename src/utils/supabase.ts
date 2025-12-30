import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';
import { SYSTEM_STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/systemStorageKeys';

<<<<<<< HEAD
// 環境変数から接続情報を取得
// Vite環境では import.meta.env が使えないため、空文字列をデフォルトにする
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

=======
// 環境変数から接続情報を取得（Vite: import.meta.env）
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
>>>>>>> chore/backup

// Supabaseクライアント（接続情報が無い場合はnull）
let supabaseClient: SupabaseClient<Database> | null = null;

// 接続情報が設定されているかチェック
export function hasSupabaseConfig(): boolean {
  if (!supabaseUrl || !supabaseAnonKey) {
    return false;
  }

  const normalizedUrl = supabaseUrl.replace(/^https?:\/\//, '');
  if (normalizedUrl === 'your-project-url.supabase.co') {
    return false;
  }

  if (supabaseAnonKey === 'your-anon-key-here') {
    return false;
  }

  return true;
}

// Supabaseクライアントを生成（設定がない場合は例外）
export function createSupabaseClient(): SupabaseClient<Database> {
  if (!hasSupabaseConfig()) {
    throw new Error('Supabase config is missing');
  }

  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

// Supabaseクライアントを取得（初期化）
export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!hasSupabaseConfig()) {
    return null;
  }

  if (!supabaseClient) {
    supabaseClient = createSupabaseClient();
  }

  return supabaseClient;
}

// データモードの型定義
export type DataMode = 'mock' | 'supabase';

const readStoredMode = (): DataMode | null => {
  if (typeof localStorage === 'undefined') {
    return null;
  }
<<<<<<< HEAD
  
  // デフォルトはMock（Supabase接続情報が無い場合は必ずMock）
  // デフォルト：設定があれば supabase / なければ mock
return hasSupabaseConfig() ? 'supabase' : 'mock';

=======

  const stored = localStorage.getItem(SYSTEM_STORAGE_KEYS.DATA_MODE);
  if (stored === 'supabase' || stored === 'mock') {
    return stored;
  }

  return null;
};

// 最終的なデータモードを決定（Supabase優先）
export function resolveDataMode(): DataMode {
  if (hasSupabaseConfig()) {
    return 'supabase';
  }

  const stored = readStoredMode();
  if (stored === 'supabase') {
    console.warn('[DataMode] Supabase config missing; falling back to mock.');
  }

  return 'mock';
>>>>>>> chore/backup
}

// アプリ全体が参照するデータモード
export function getDataMode(): DataMode {
  return resolveDataMode();
}

// 互換用（既存の呼び出しを維持）
export function getCurrentDataMode(): DataMode {
  return getDataMode();
}

// データモードを設定（QA/Dev用）
export function setDataMode(mode: DataMode): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(SYSTEM_STORAGE_KEYS.DATA_MODE, mode);
    console.log(`Data mode switched to: ${mode}`);
  }
}

// Supabaseが利用可能かチェック
export function isSupabaseAvailable(): boolean {
  return hasSupabaseConfig() && getDataMode() === 'supabase';
}

// Export client for direct access
export const supabase = getSupabaseClient();
