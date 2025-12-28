// PALSS SYSTEM — SSOT/SEI: Approval Status (Domain Layer)
// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
// SSOT_REGISTRY.md v1.0 — B) Tasks/Approvals

/**
 * Approval Status（SSOT / 保存値）
 * 
 * 契約値: kebab-case（immutable / リネーム禁止）
 * - pending
 * - approved
 * - rejected
 * - revision
 */
export const APPROVAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  REVISION: 'revision',
} as const;

/**
 * ApprovalStatus型（SSOT定数から導出）
 * 
 * union直書き禁止：型は必ず定数から導出する
 */
export type ApprovalStatus = typeof APPROVAL_STATUS[keyof typeof APPROVAL_STATUS];

/**
 * APPROVAL_STATUS値の配列（検証用）
 */
const APPROVAL_STATUS_VALUES = Object.values(APPROVAL_STATUS);

/**
 * ApprovalStatus正規化（unknown検出 + SSOT汚染防止）
 * 
 * Policy:
 * - SSOT値なら value=入力, warnings=[]
 * - それ以外は value=null, warnings=['unknown-approval-status:<input>']
 * - unknownは保存しない（保存口で拒否）
 * 
 * @param input - 入力値（文字列）
 * @returns { value: ApprovalStatus | null, warnings: string[] }
 */
export function normalizeApprovalStatus(input: string): { 
  value: ApprovalStatus | null; 
  warnings: string[] 
} {
  // SSOT値チェック
  if (APPROVAL_STATUS_VALUES.includes(input as ApprovalStatus)) {
    return {
      value: input as ApprovalStatus,
      warnings: [],
    };
  }

  // Unknown値
  return {
    value: null,
    warnings: [`unknown-approval-status:${input}`],
  };
}

/**
 * ApprovalStatus日本語ラベル（UIレベル / 非SSOT）
 * 
 * NOTE: 表示専用。保存・比較には使用禁止。
 */
export const APPROVAL_STATUS_LABEL: Record<ApprovalStatus, string> = {
  [APPROVAL_STATUS.PENDING]: '承認待ち',
  [APPROVAL_STATUS.APPROVED]: '承認済み',
  [APPROVAL_STATUS.REJECTED]: '差し戻し',
  [APPROVAL_STATUS.REVISION]: '修正依頼',
};
