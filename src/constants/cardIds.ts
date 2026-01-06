/**
 * ダッシュボードカードの一意なID定義
 * SSOT: kebab-case定数として管理し、レイアウト保存やコンポーネントマッピングに使用する
 */
export const CARD_ID = {
  // Sales Role
  SALES_ASSIGNED_COUNT: 'sales-assigned-count',
  SALES_STAGE_DIST: 'sales-stage-dist',
  SALES_MRR_ACTUAL: 'sales-mrr-actual',
  SALES_MRR_FORECAST: 'sales-mrr-forecast',
  SALES_ALERTS: 'sales-alerts',
  SALES_NEXT_ACTION: 'sales-next-action',
  SALES_TODAY_FOCUS: 'sales-today-focus',

  // Direction Role
  DIRECTION_ASSIGNED_COUNT: 'direction-assigned-count',
  DIRECTION_APPROVAL_PENDING: 'direction-approval-pending',
  DIRECTION_TASK_OVERDUE: 'direction-task-overdue',
  DIRECTION_TASK_INPROGRESS: 'direction-task-inprogress',
  DIRECTION_ALERTS: 'direction-alerts',
  DIRECTION_PIPELINE_STATUS: 'direction-pipeline-status',
  DIRECTION_TEAM_WORKLOAD: 'direction-team-workload',
  DIRECTION_TASK_SUMMARY: 'direction-task-summary',
  DIRECTION_APPROVAL_SUMMARY: 'direction-approval-summary',
  DIRECTION_ONBOARDING_DELAY: 'direction-onboarding-delay',
  DIRECTION_MISSING_SETUP: 'direction-missing-setup',

  // Support Role (Control/Executive)
  SUPPORT_ASSIGNED_COUNT: 'support-assigned-count',
  SUPPORT_TASK_OVERDUE: 'support-task-overdue',
  SUPPORT_WAITING_RESPONSE: 'support-waiting-response',
  ORG_TOTAL_MRR: 'org-total-mrr',

  // Common/Shared
  QUICK_ACTIONS: 'common-quick-actions',
  WEEKLY_SCHEDULE: 'common-weekly-schedule',

  // Client Role
  CLIENT_APPROVAL_PENDING: 'client-approval-pending',
  CLIENT_SCHEDULED_CONTENT: 'client-scheduled-content',
} as const;

export type CardId = typeof CARD_ID[keyof typeof CARD_ID];

