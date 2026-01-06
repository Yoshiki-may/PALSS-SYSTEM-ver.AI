import { CARD_ID, type CardId } from '../constants/cardIds';
import { MEMBER_ROLE, type MemberRole } from '../core/shared/domain/constants/memberRole';
import type { CardFilters } from '../types/dashboardLayout';

export interface DashboardCardCatalogEntry {
  id: CardId;
  title: string;
  description: string;
  defaultSize: 'S' | 'M' | 'L';
  defaultFilters?: CardFilters;
  roles: MemberRole[];
  group: 'sales' | 'direction' | 'support' | 'client' | 'common';
}

const ALL_ROLES: MemberRole[] = [
  MEMBER_ROLE.SALES,
  MEMBER_ROLE.DIRECTION,
  MEMBER_ROLE.SUPPORT,
  MEMBER_ROLE.CLIENT,
  MEMBER_ROLE.EDITOR,
  MEMBER_ROLE.CREATOR,
];

export const DASHBOARD_CARD_CATALOG: DashboardCardCatalogEntry[] = [
  // Sales
  {
    id: CARD_ID.SALES_TODAY_FOCUS,
    title: '今日やるべき事',
    description: '期限超過・今日締切・3日以内のタスク/アクションをまとめて確認。',
    defaultSize: 'L',
    roles: [MEMBER_ROLE.SALES],
    group: 'sales',
  },
  {
    id: CARD_ID.SALES_STAGE_DIST,
    title: 'パイプライン分布',
    description: 'ステージ別の案件数を分布で表示。',
    defaultSize: 'L',
    roles: [MEMBER_ROLE.SALES],
    group: 'sales',
  },
  {
    id: CARD_ID.SALES_ASSIGNED_COUNT,
    title: '担当クライアント数',
    description: '担当中クライアントの合計数。',
    defaultSize: 'S',
    defaultFilters: { period: 'month', scope: 'mine' },
    roles: [MEMBER_ROLE.SALES],
    group: 'sales',
  },
  {
    id: CARD_ID.SALES_MRR_ACTUAL,
    title: '確定MRR',
    description: '運用中の確定MRR。',
    defaultSize: 'S',
    defaultFilters: { period: 'month' },
    roles: [MEMBER_ROLE.SALES],
    group: 'sales',
  },
  {
    id: CARD_ID.SALES_MRR_FORECAST,
    title: '見込みMRR',
    description: '契約見込みを含むMRR。',
    defaultSize: 'S',
    defaultFilters: { period: 'month' },
    roles: [MEMBER_ROLE.SALES],
    group: 'sales',
  },
  {
    id: CARD_ID.SALES_ALERTS,
    title: '営業アラート',
    description: '重要アラートを一覧で確認。',
    defaultSize: 'L',
    roles: [MEMBER_ROLE.SALES],
    group: 'sales',
  },
  {
    id: CARD_ID.SALES_NEXT_ACTION,
    title: '次のアクション',
    description: '次に進めるべきタスクを表示。',
    defaultSize: 'M',
    roles: [MEMBER_ROLE.SALES],
    group: 'sales',
  },

  // Direction
  {
    id: CARD_ID.DIRECTION_ASSIGNED_COUNT,
    title: '担当クライアント数',
    description: '担当中のクライアント数。',
    defaultSize: 'M',
    defaultFilters: { scope: 'mine' },
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_APPROVAL_PENDING,
    title: '承認待ち',
    description: '承認待ち件数を確認。',
    defaultSize: 'S',
    defaultFilters: { period: 'month' },
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_TASK_OVERDUE,
    title: '期限切れタスク',
    description: '期限切れのタスクを強調表示。',
    defaultSize: 'S',
    defaultFilters: { period: 'month', scope: 'mine' },
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_TASK_INPROGRESS,
    title: '進行中タスク',
    description: '進行中のタスク状況。',
    defaultSize: 'M',
    defaultFilters: { period: 'month', scope: 'mine' },
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_TASK_SUMMARY,
    title: 'タスク状況',
    description: '完了/進行中/未着手の内訳。',
    defaultSize: 'M',
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_APPROVAL_SUMMARY,
    title: '承認状況',
    description: '承認ステータスの概要。',
    defaultSize: 'S',
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_ALERTS,
    title: 'ディレクションアラート',
    description: '重要アラートの一覧。',
    defaultSize: 'L',
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_PIPELINE_STATUS,
    title: '運用の現在地',
    description: 'ステージ比率で詰まりを可視化。',
    defaultSize: 'L',
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_ONBOARDING_DELAY,
    title: 'オンボーディング遅延',
    description: '前半ステージで滞留している件数。',
    defaultSize: 'M',
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_MISSING_SETUP,
    title: '未設定チェック',
    description: '最低限の情報が埋まっているか確認。',
    defaultSize: 'S',
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },
  {
    id: CARD_ID.DIRECTION_TEAM_WORKLOAD,
    title: 'チーム稼働状況',
    description: 'メンバーの負荷を確認（準備中）。',
    defaultSize: 'M',
    roles: [MEMBER_ROLE.DIRECTION],
    group: 'direction',
  },

  // Support
  {
    id: CARD_ID.SUPPORT_ASSIGNED_COUNT,
    title: '担当クライアント数',
    description: 'サポート担当クライアント数。',
    defaultSize: 'S',
    defaultFilters: { scope: 'team' },
    roles: [MEMBER_ROLE.SUPPORT],
    group: 'support',
  },
  {
    id: CARD_ID.SUPPORT_TASK_OVERDUE,
    title: '期限切れタスク',
    description: '期限切れタスクの数。',
    defaultSize: 'S',
    defaultFilters: { period: 'month' },
    roles: [MEMBER_ROLE.SUPPORT],
    group: 'support',
  },
  {
    id: CARD_ID.SUPPORT_WAITING_RESPONSE,
    title: '返信待ち',
    description: 'クライアント返信待ち件数。',
    defaultSize: 'S',
    defaultFilters: { period: 'month' },
    roles: [MEMBER_ROLE.SUPPORT],
    group: 'support',
  },
  {
    id: CARD_ID.ORG_TOTAL_MRR,
    title: '組織全体MRR',
    description: '組織全体のMRRサマリ。',
    defaultSize: 'S',
    defaultFilters: { period: 'month' },
    roles: [MEMBER_ROLE.SUPPORT],
    group: 'support',
  },

  // Client
  {
    id: CARD_ID.CLIENT_APPROVAL_PENDING,
    title: '承認待ち',
    description: '承認待ち件数。',
    defaultSize: 'S',
    roles: [MEMBER_ROLE.CLIENT],
    group: 'client',
  },
  {
    id: CARD_ID.CLIENT_SCHEDULED_CONTENT,
    title: '予定コンテンツ',
    description: '公開予定のコンテンツ数。',
    defaultSize: 'S',
    roles: [MEMBER_ROLE.CLIENT],
    group: 'client',
  },

  // Common
  {
    id: CARD_ID.QUICK_ACTIONS,
    title: 'クイックアクション',
    description: '主要画面へのショートカット。',
    defaultSize: 'L',
    roles: ALL_ROLES,
    group: 'common',
  },
  {
    id: CARD_ID.WEEKLY_SCHEDULE,
    title: '今週のスケジュール',
    description: '今週の予定を表示（準備中）。',
    defaultSize: 'L',
    roles: ALL_ROLES,
    group: 'common',
  },
];
