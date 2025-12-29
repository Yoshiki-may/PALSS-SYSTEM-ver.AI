// PALSS SYSTEM — SSOT/SEI: Content Type (Domain Layer)
// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
// SSOT_REGISTRY.md v1.0 — C) Content

/**
 * Content Type（SSOT / 保存値）
 * 
 * 契約値: 英小文字（immutable / リネーム禁止）
 * - video
 * - image
 * - copy
 */
export const CONTENT_TYPE = {
  VIDEO: 'video',
  IMAGE: 'image',
  COPY: 'copy',
} as const;

/**
 * ContentType型（SSOT定数から導出）
 * 
 * union直書き禁止：型は必ず定数から導出する
 */
export type ContentType = typeof CONTENT_TYPE[keyof typeof CONTENT_TYPE];

/**
 * CONTENT_TYPE値の配列（検証用）
 */
const CONTENT_TYPE_VALUES = Object.values(CONTENT_TYPE);

/**
 * ContentType正規化（unknown検出 + SSOT汚染防止）
 * 
 * Policy:
 * - SSOT値なら value=入力, warnings=[]
 * - それ以外は value=null, warnings=['unknown-content-type:<input>']
 * - unknownは保存しない（保存口で拒否）
 * 
 * @param input - 入力値（文字列）
 * @returns { value: ContentType | null, warnings: string[] }
 */
export function normalizeContentType(input: string): { 
  value: ContentType | null; 
  warnings: string[] 
} {
  // SSOT値チェック
  if (CONTENT_TYPE_VALUES.includes(input as ContentType)) {
    return {
      value: input as ContentType,
      warnings: [],
    };
  }

  // Unknown値
  return {
    value: null,
    warnings: [`unknown-content-type:${input}`],
  };
}

/**
 * ContentType日本語ラベル（UIレベル / 非SSOT）
 * 
 * NOTE: 表示専用。保存・比較には使用禁止。
 */
export const CONTENT_TYPE_LABEL: Record<ContentType, string> = {
  [CONTENT_TYPE.VIDEO]: '動画',
  [CONTENT_TYPE.IMAGE]: '画像',
  [CONTENT_TYPE.COPY]: 'テキスト',
};
