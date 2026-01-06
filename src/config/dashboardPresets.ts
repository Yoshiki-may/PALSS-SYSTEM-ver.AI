import { CARD_ID } from '../constants/cardIds';
import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
import type { CardConfig } from '../types/dashboardLayout';

/**
 * ロール別デフォルトプリセット定義
 * Intent: 業務文脈に応じた最小十分な初期配置
 */
export const DASHBOARD_PRESETS: Record<string, CardConfig[]> = {
  [MEMBER_ROLE.SALES]: [
    { cardId: CARD_ID.SALES_TODAY_FOCUS, visible: true, order: 0, size: 'L' },
    { cardId: CARD_ID.SALES_ASSIGNED_COUNT, visible: true, order: 1, size: 'S', filters: { period: 'month', scope: 'mine' } },
    { cardId: CARD_ID.SALES_MRR_ACTUAL, visible: true, order: 2, size: 'S', filters: { period: 'month' } },
    { cardId: CARD_ID.SALES_MRR_FORECAST, visible: true, order: 3, size: 'S', filters: { period: 'month' } },
    { cardId: CARD_ID.SALES_ALERTS, visible: true, order: 4, size: 'L' },
    { cardId: CARD_ID.SALES_STAGE_DIST, visible: true, order: 5, size: 'M', filters: { period: 'month' } },
    { cardId: CARD_ID.SALES_NEXT_ACTION, visible: true, order: 6, size: 'M' },
  ],
  [MEMBER_ROLE.DIRECTION]: [
    { cardId: CARD_ID.DIRECTION_PIPELINE_STATUS, visible: true, order: 0, size: 'L' },
    { cardId: CARD_ID.DIRECTION_ASSIGNED_COUNT, visible: true, order: 1, size: 'M', filters: { scope: 'mine' } },
    { cardId: CARD_ID.DIRECTION_ONBOARDING_DELAY, visible: true, order: 2, size: 'M' },
    { cardId: CARD_ID.DIRECTION_MISSING_SETUP, visible: true, order: 3, size: 'S' },
  ],
  [MEMBER_ROLE.SUPPORT]: [
    { cardId: CARD_ID.SUPPORT_ASSIGNED_COUNT, visible: true, order: 0, size: 'S', filters: { scope: 'team' } },
    { cardId: CARD_ID.SUPPORT_TASK_OVERDUE, visible: true, order: 1, size: 'S', filters: { period: 'month' } },
    { cardId: CARD_ID.SUPPORT_WAITING_RESPONSE, visible: true, order: 2, size: 'S', filters: { period: 'month' } },
    { cardId: CARD_ID.ORG_TOTAL_MRR, visible: true, order: 3, size: 'S', filters: { period: 'month' } },
  ],
  [MEMBER_ROLE.CLIENT]: [
    { cardId: CARD_ID.CLIENT_APPROVAL_PENDING, visible: true, order: 0, size: 'S' },
    { cardId: CARD_ID.CLIENT_SCHEDULED_CONTENT, visible: true, order: 1, size: 'S' },
    { cardId: CARD_ID.QUICK_ACTIONS, visible: true, order: 2, size: 'L' },
  ],
};

