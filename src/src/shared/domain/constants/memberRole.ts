// PALSS SYSTEM — SSOT/SEI: Member Role (Domain Layer)
// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
// SSOT_REGISTRY.md v1.0 — A) Members/Roles

/**
 * Member Role（SSOT / 保存値）
 * 
 * 契約値: 英小文字（immutable / リネーム禁止）
 * - sales
 * - direction
 * - editor
 * - creator
 * - support
 * - client
 */
export const MEMBER_ROLE = {
  SALES: 'sales',
  DIRECTION: 'direction',
  EDITOR: 'editor',
  CREATOR: 'creator',
  SUPPORT: 'support',
  CLIENT: 'client',
} as const;

/**
 * MemberRole型（SSOT定数から導出）
 * 
 * union直書き禁止：型は必ず定数から導出する
 */
export type MemberRole = typeof MEMBER_ROLE[keyof typeof MEMBER_ROLE];

/**
 * MEMBER_ROLE値の配列（検証用）
 */
const MEMBER_ROLE_VALUES = Object.values(MEMBER_ROLE);

/**
 * MemberRole正規化（unknown検出 + SSOT汚染防止）
 * 
 * Policy:
 * - SSOT値なら value=入力, warnings=[]
 * - それ以外は value=null, warnings=['unknown-member-role:<input>']
 * - unknownは保存しない（保存口で拒否）
 * 
 * @param input - 入力値（文字列）
 * @returns { value: MemberRole | null, warnings: string[] }
 */
export function normalizeMemberRole(input: string): { 
  value: MemberRole | null; 
  warnings: string[] 
} {
  // SSOT値チェック
  if (MEMBER_ROLE_VALUES.includes(input as MemberRole)) {
    return {
      value: input as MemberRole,
      warnings: [],
    };
  }

  // Unknown値
  return {
    value: null,
    warnings: [`unknown-member-role:${input}`],
  };
}

/**
 * MemberRole日本語ラベル（UIレベル / 非SSOT）
 * 
 * NOTE: 表示専用。保存・比較には使用禁止。
 */
export const MEMBER_ROLE_LABEL: Record<MemberRole, string> = {
  [MEMBER_ROLE.SALES]: '営業',
  [MEMBER_ROLE.DIRECTION]: 'ディレクター',
  [MEMBER_ROLE.EDITOR]: '編集',
  [MEMBER_ROLE.CREATOR]: 'クリエイター',
  [MEMBER_ROLE.SUPPORT]: 'サポート',
  [MEMBER_ROLE.CLIENT]: 'クライアント',
};

/**
 * Role表示順序（QAパネル等のUI用）
 * 
 * NOTE: UI表示順序のみ。保存・比較には使用禁止。
 * CLIENT roleは最後（外部ユーザー扱い）
 */
export const MEMBER_ROLE_DISPLAY_ORDER: MemberRole[] = [
  MEMBER_ROLE.SALES,
  MEMBER_ROLE.DIRECTION,
  MEMBER_ROLE.EDITOR,
  MEMBER_ROLE.CREATOR,
  MEMBER_ROLE.SUPPORT,
  MEMBER_ROLE.CLIENT, // 最後（外部ユーザー）
];