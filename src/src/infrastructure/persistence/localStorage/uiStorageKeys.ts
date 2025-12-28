// PALSS SYSTEM — UI Storage Keys (Infrastructure Layer)
// Clean Architecture: Infrastructure — UI専用の localStorage キー（非SSOT）
// NOTE: 保存値のSSOT契約ではないが、直書き禁止のため定数化

/**
 * UI Storage Keys（UI専用 / 非SSOT）
 * 
 * Policy:
 * - UIの状態保存のみ（SSOTデータではない）
 * - 壊れても復元可能（アプリ再起動で初期化可能）
 * - 値の変更は可能だが、後方互換に注意
 */
export const UI_STORAGE_KEYS = {
  /**
   * サイドバーの最小化状態
   * 
   * Value: boolean (JSON)
   * Legacy: なし
   */
  SIDEBAR_MINIMIZED: 'palss-sidebar-minimized',
} as const;
