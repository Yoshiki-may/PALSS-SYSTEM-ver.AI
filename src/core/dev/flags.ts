// PALSS SYSTEM — Dev Feature Flags
// Mode A: UI不変、Dev機能のガード用途のみ

/**
 * Dev Mode判定
 * 
 * Purpose:
 * - QAパネルの生成関数が本番環境で誤実行されないようガード
 * - ビルド時に除外可能（tree-shaking）
 * 
 * Activation:
 * - import.meta.env.MODE === 'development'
 * - または localStorage flag（強制ON/OFF用）
 * 
 * @returns {boolean} Dev機能が有効かどうか
 */
export function isDevMode(): boolean {
  // ビルド環境チェック（Vite/Webpack等）
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    if (import.meta.env.MODE === 'production') {
      return false; // 本番は強制OFF
    }
    
    if (import.meta.env.MODE === 'development') {
      return true; // 開発は基本ON
    }
  }
  
  // localStorage強制フラグ（Dev/QA環境用）
  if (typeof localStorage !== 'undefined') {
    const forceDevMode = localStorage.getItem('palss_dev_mode');
    if (forceDevMode === 'true') return true;
    if (forceDevMode === 'false') return false;
  }
  
  // デフォルト: 安全側（OFF）
  return false;
}

/**
 * Dev Mode強制設定（QAパネルから変更可能）
 * 
 * ⚠️ 本番事故防止:
 * - 本番環境（production）では強制的にno-op（何もしない）
 * - 開発/QA環境でのみlocalStorage overrideが有効
 * 
 * @param {boolean} enabled - Dev機能を有効化するか
 */
export function setDevMode(enabled: boolean): void {
  // 本番環境では設定変更を無効化（事故防止）
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    if (import.meta.env.MODE === 'production') {
      console.warn('[Dev] setDevMode() is disabled in production environment');
      return; // no-op
    }
  }
  
  // 開発/QA環境でのみlocalStorage override有効
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('palss_dev_mode', String(enabled));
    console.log(`[Dev] Dev mode set to: ${enabled}`);
  }
}