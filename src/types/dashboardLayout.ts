import type { MemberRole } from '../core/shared/domain/constants/memberRole';

/**
 * カード固有のフィルタ設定
 */
export interface CardFilters {
  period?: 'day' | 'week' | 'month'; // 期間フィルタ
  scope?: 'mine' | 'team';           // Mine/Team（権限内のみ）
  status?: string[];                 // ステータスフィルタ（カード種別による）
}

/**
 * 単一カードの配置・表示設定
 */
export interface CardConfig {
  cardId: string;              // 'sales-assigned-count', 'direction-approval-pending', etc.
  visible: boolean;            // 表示/非表示
  order: number;               // 表示順序（0〜）
  size: 'S' | 'M' | 'L';       // サイズ（1/2/3カラム相当）
  filters?: CardFilters;       // カード固有フィルタ
}

/**
 * ダッシュボード全体のレイアウト定義
 * Intent: 最小十分な情報空間の永続化
 */
export interface DashboardLayout {
  userId: string;              // ユーザーID
  role: MemberRole;            // Sales/Direction/Support/Client
  preset: 'default' | 'custom'; // プリセット or カスタム
  cards: CardConfig[];         // カード設定配列
  createdAt: string;           // 作成日時
  updatedAt: string;           // 更新日時
}

