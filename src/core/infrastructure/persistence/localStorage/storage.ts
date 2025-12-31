// LocalStorage utility functions with type safety
// Clean Architecture: Infrastructure Layer - Frameworks & Drivers
// 依存: window.localStorage（ブラウザAPI）

export const storage = {
  // Get item from localStorage
  get<T>(key: string, defaultValue?: T): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue || null;
    } catch (error) {
      console.error(`Error reading from localStorage: ${key}`, error);
      return defaultValue || null;
    }
  },

  // Set item in localStorage
  set<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error writing to localStorage: ${key}`, error);
      return false;
    }
  },

  // Remove item from localStorage
  remove(key: string): boolean {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing from localStorage: ${key}`, error);
      return false;
    }
  },

  // Clear all localStorage
  clear(): boolean {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage', error);
      return false;
    }
  },
};

// Storage keys
export const STORAGE_KEYS = {
  USER_PROFILE: 'palss_user_profile',
  PROFILE: 'palss_user_profile', // Alias for compatibility
  NOTIFICATION_SETTINGS: 'palss_notification_settings',
  PRIVACY_SETTINGS: 'palss_privacy_settings',
  THEME: 'palss_theme',
  SESSIONS: 'palss_sessions',
  MEMBERS: 'palss_members',
  ROLES: 'palss_roles',
  INTEGRATIONS: 'palss_integrations',
  NOTIFICATIONS: 'palss_notifications',
  CURRENT_USER: 'palss_current_user',
  CLIENTS: 'palss_clients',
  TEAM_MEMBERS: 'palss_team_members',
  
  // クライアント詳細データ
  CLIENT_KPI: 'palss_client_kpi',           // クライアントごとのKPIデータ
  CLIENT_TASKS: 'palss_client_tasks',       // クライアントごとのタスク
  CLIENT_CONTENT: 'palss_client_content',   // クライアントごとのコンテンツ
  CLIENT_APPROVALS: 'palss_client_approvals', // クライアントごとの承認待ち
  
  // アプリケーション状態
  APP_STATE: 'palss_app_state',             // グローバルアプリ状態（選択中クライアント等）
  
  // 契約データ（Sales Board KPI用）
  CONTRACTS: 'palss_contracts',             // 契約データ
  
  // コメントデータ（Phase 9.3）
  COMMENTS: 'palss_client_comments',         // クライアントコメント
  
  // Event Sourcing（SSOT Phase A）
  CLIENT_EVENTS: 'palss_client_events',      // Client操作の履歴ログ（append-only）
  SCHEMA_VERSION: 'palss_schema_version',    // データスキーマのバージョン
  MIGRATION_REPORTS: 'palss_migration_reports', // Migrationの実行履歴
  CACHE_VERSION: 'palss.cache.version',      // キャッシュバージョン
} as const;

// Re-export UI/System Storage Keys & Builders
export { UI_STORAGE_KEYS } from './uiStorageKeys';
export { SYSTEM_STORAGE_KEYS } from './systemStorageKeys';
export {
  STORAGE_KEY_PREFIX,
  buildAIOutputsKey,
  buildLegacyAIOutputsKey,
  buildAIUrlGeneratedAtKey,
  buildLegacyAIUrlGeneratedAtKey,
} from './storageKeyBuilders';
