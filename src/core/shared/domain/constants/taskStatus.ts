// PALSS SYSTEM — SSOT/SEI: Task Status (Domain Layer)
// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
// SSOT_REGISTRY.md v1.0 — B) Tasks/Approvals

/**
 * Task Status（SSOT / 保存値）
 * 
 * 契約値: kebab-case（immutable / リネーム禁止）
 * - pending
 * - in-progress
 * - approval
 * - rejected
 * - completed
 */
export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in-progress',
  APPROVAL: 'approval',
  REJECTED: 'rejected',
  COMPLETED: 'completed',
} as const;

/**
 * TaskStatus型（SSOT定数から導出）
 * 
 * union直書き禁止：型は必ず定数から導出する
 */
export type TaskStatus = typeof TASK_STATUS[keyof typeof TASK_STATUS];

/**
 * TASK_STATUS値の配列（検証用）
 */
const TASK_STATUS_VALUES = Object.values(TASK_STATUS);

/**
 * TaskStatus正規化（unknown検出 + SSOT汚染防止）
 * 
 * Policy:
 * - SSOT値なら value=入力, warnings=[]
 * - それ以外は value=null, warnings=['unknown-task-status:<input>']
 * - unknownは保存しない（保存口で拒否）
 * 
 * @param input - 入力値（文字列）
 * @returns { value: TaskStatus | null, warnings: string[] }
 */
export function normalizeTaskStatus(input: string): { 
  value: TaskStatus | null; 
  warnings: string[] 
} {
  // SSOT値チェック
  if (TASK_STATUS_VALUES.includes(input as TaskStatus)) {
    return {
      value: input as TaskStatus,
      warnings: [],
    };
  }

  // Unknown値
  return {
    value: null,
    warnings: [`unknown-task-status:${input}`],
  };
}

/**
 * TaskStatus日本語ラベル（UIレベル / 非SSOT）
 * 
 * NOTE: 表示専用。保存・比較には使用禁止。
 */
export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  [TASK_STATUS.PENDING]: '未着手',
  [TASK_STATUS.IN_PROGRESS]: '進行中',
  [TASK_STATUS.APPROVAL]: '承認待ち',
  [TASK_STATUS.REJECTED]: '差し戻し',
  [TASK_STATUS.COMPLETED]: '完了',
};
