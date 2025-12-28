// PALSS SYSTEM — SSOT/SEI: Content Status (Domain Layer)
// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
// SSOT_REGISTRY.md v1.0 — C) Content

/**
 * Content Status（SSOT / 保存値）
 * 
 * 契約値: 英小文字（immutable / リネーム禁止）
 * - scheduled
 * - published
 * - draft
 */
export const CONTENT_STATUS = {
  SCHEDULED: 'scheduled',
  PUBLISHED: 'published',
  DRAFT: 'draft',
} as const;

/**
 * ContentStatus型（SSOT定数から導出）
 * 
 * union直書き禁止：型は必ず定数から導出する
 */
export type ContentStatus = typeof CONTENT_STATUS[keyof typeof CONTENT_STATUS];

/**
 * CONTENT_STATUS値の配列（検証用）
 */
const CONTENT_STATUS_VALUES = Object.values(CONTENT_STATUS);

/**
 * ContentStatus正規化（unknown検出 + SSOT汚染防止）
 * 
 * Policy:
 * - SSOT値なら value=入力, warnings=[]
 * - それ以外は value=null, warnings=['unknown-content-status:<input>']
 * - unknownは保存しない（保存口で拒否）
 * 
 * @param input - 入力値（文字列）
 * @returns { value: ContentStatus | null, warnings: string[] }
 */
export function normalizeContentStatus(input: string): { 
  value: ContentStatus | null; 
  warnings: string[] 
} {
  // SSOT値チェック
  if (CONTENT_STATUS_VALUES.includes(input as ContentStatus)) {
    return {
      value: input as ContentStatus,
      warnings: [],
    };
  }

  // Unknown値
  return {
    value: null,
    warnings: [`unknown-content-status:${input}`],
  };
}

/**
 * ContentStatus日本語ラベル（UIレベル / 非SSOT）
 * 
 * NOTE: 表示専用。保存・比較には使用禁止。
 */
export const CONTENT_STATUS_LABEL: Record<ContentStatus, string> = {
  [CONTENT_STATUS.SCHEDULED]: '予約済み',
  [CONTENT_STATUS.PUBLISHED]: '公開済み',
  [CONTENT_STATUS.DRAFT]: '下書き',
};
