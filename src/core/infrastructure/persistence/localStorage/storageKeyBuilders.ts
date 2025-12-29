// PALSS SYSTEM — Storage Key Builders (Infrastructure Layer)
// Clean Architecture: Infrastructure — 動的localStorage キーのbuilder関数
// NOTE: 直書き禁止、後方互換維持

/**
 * Storage Key Prefix（動的キー用）
 */
export const STORAGE_KEY_PREFIX = {
  /**
   * AI出力結果
   * 
   * Format: palss_ai_outputs:<clientId>
   * Legacy: ai-outputs-<clientId>
   */
  AI_OUTPUTS: 'palss_ai_outputs',

  /**
   * AI URL生成日時
   * 
   * Format: palss_ai_url_generated_at:<clientId>
   * Legacy: ai_url_generated_at_<clientId>
   */
  AI_URL_GENERATED_AT: 'palss_ai_url_generated_at',
} as const;

/**
 * AI出力結果のストレージキーを生成（新形式）
 * 
 * Format: palss_ai_outputs:<clientId>
 * 
 * @param clientId - クライアントID
 * @returns ストレージキー
 */
export function buildAIOutputsKey(clientId: string): string {
  return `${STORAGE_KEY_PREFIX.AI_OUTPUTS}:${clientId}`;
}

/**
 * AI出力結果のストレージキーを生成（旧形式 / Legacy）
 * 
 * Format: ai-outputs-<clientId>
 * 
 * NOTE: 後方互換のため。新規保存には使用しない。
 * 
 * @param clientId - クライアントID
 * @returns 旧形式のストレージキー
 */
export function buildLegacyAIOutputsKey(clientId: string): string {
  return `ai-outputs-${clientId}`;
}

/**
 * AI URL生成日時のストレージキーを生成（新形式）
 * 
 * Format: palss_ai_url_generated_at:<clientId>
 * 
 * @param clientId - クライアントID
 * @returns ストレージキー
 */
export function buildAIUrlGeneratedAtKey(clientId: string): string {
  return `${STORAGE_KEY_PREFIX.AI_URL_GENERATED_AT}:${clientId}`;
}

/**
 * AI URL生成日時のストレージキーを生成（旧形式 / Legacy）
 * 
 * Format: ai_url_generated_at_<clientId>
 * 
 * NOTE: 後方互換のため。新規保存には使用しない。
 * 
 * @param clientId - クライアントID
 * @returns 旧形式のストレージキー
 */
export function buildLegacyAIUrlGeneratedAtKey(clientId: string): string {
  return `ai_url_generated_at_${clientId}`;
}
