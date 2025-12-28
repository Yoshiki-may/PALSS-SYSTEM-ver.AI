// PALSS SYSTEM — System Storage Keys (Infrastructure Layer)
// Clean Architecture: Infrastructure — システム設定用の localStorage キー（非SSOT）
// NOTE: 保存値のSSOT契約ではないが、直書き禁止のため定数化

/**
 * System Storage Keys（システム設定 / 非SSOT）
 * 
 * Policy:
 * - システム動作モード・QA設定等（SSOTデータではない）
 * - 値の変更は後方互換に注意（既存データ読み替え必要）
 */
export const SYSTEM_STORAGE_KEYS = {
  /**
   * データモード（Supabase / Mock）
   * 
   * Value: 'supabase' | 'mock'
   * Legacy: なし
   */
  DATA_MODE: 'palss_data_mode',

  /**
   * 現在のユーザー（Legacy）
   * 
   * Value: User object (JSON)
   * Legacy: 'current_user' → 'palss_current_user'
   * NOTE: STORAGE_KEYS.CURRENT_USER を優先使用すること
   */
  CURRENT_USER_LEGACY: 'current_user',
} as const;
