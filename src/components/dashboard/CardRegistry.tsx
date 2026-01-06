import React from 'react';
import { CARD_ID } from '../../constants/cardIds';
import type { CardFilters } from '../../types/dashboardLayout';
import type { DashboardQueryOutput } from '../../core/application/query/DashboardQueryService';
import { StatCard } from './StatCard';
import { DistributionBar, PriorityDots } from './MicroCharts';
import { SalesTodayFocusCard } from './SalesTodayFocusCard';
import { SalesPipelineChartCard } from './SalesPipelineChartCard';
import { DirectionAssignedCountCard } from './DirectionAssignedCountCard';
import { DirectionStageDistributionCard } from './DirectionStageDistributionCard';
import { DirectionOnboardingDelayCard } from './DirectionOnboardingDelayCard';
import { DirectionMissingSetupCard } from './DirectionMissingSetupCard';

// Sales Components
import { AlertsWidget } from '../sales-board/AlertsWidget';
import { NextAction } from '../sales-board/NextAction';

const CardPlaceholder = ({ title, size, queryResult }: { title: string, size: string, queryResult: DashboardQueryOutput }) => {
  // プレースホルダーでもSSOTデータを一部表示して動作確認しやすくする
  const count = queryResult.direction?.assignedClientCount ?? 0;
  return (
    <StatCard
      title={title}
      value={count}
      unit="件"
      subValue={`Size: ${size}`}
      className="bg-muted/30 border-dashed"
    />
  );
};

interface CardRegistryProps {
  cardId: string;
  size: 'S' | 'M' | 'L';
  filters?: CardFilters;
  onNavigate?: (view: string) => void;
  queryResult: DashboardQueryOutput;
}

/**
 * カードレジストリ
 * CardIdに基づいて適切なコンポーネントを返却する
 * SSOTデータを各コンポーネントに注入する
 */
export function CardRegistry({ cardId, size, filters, onNavigate, queryResult }: CardRegistryProps) {
  switch (cardId) {
    // Sales Cards
    case CARD_ID.SALES_ASSIGNED_COUNT:
      return (
        <StatCard
          title="担当クライアント数"
          value={queryResult.sales?.assignedClientCount ?? 0}
          unit="社"
          onClick={() => onNavigate?.('my-clients')}
        />
      );

    case CARD_ID.SALES_MRR_ACTUAL:
      return (
        <StatCard
          title="確定MRR"
          value={(queryResult.sales?.mrrActual ?? 0).toLocaleString()}
          unit="円"
          onClick={() => onNavigate?.('kpi-reports')}
        />
      );

    case CARD_ID.SALES_MRR_FORECAST:
      return (
        <StatCard
          title="見込みMRR"
          value={(queryResult.sales?.mrrForecast ?? 0).toLocaleString()}
          unit="円"
          onClick={() => onNavigate?.('kpi-reports')}
        />
      );
    
    case CARD_ID.SALES_ALERTS:
      return <AlertsWidget onViewAllClick={() => onNavigate?.('inbox-alerts')} />;

    case CARD_ID.SALES_STAGE_DIST:
      return (
        <SalesPipelineChartCard
          onNavigate={onNavigate}
          queryResult={queryResult}
        />
      );

    case CARD_ID.SALES_NEXT_ACTION:
      return <NextAction onViewAllClick={() => onNavigate?.('tasks')} />;
    
    case CARD_ID.SALES_TODAY_FOCUS:
      return (
        <SalesTodayFocusCard
          size={size}
          onNavigate={onNavigate}
          queryResult={queryResult}
        />
      );

    // Direction Cards
    case CARD_ID.DIRECTION_ASSIGNED_COUNT:
      return (
        <DirectionAssignedCountCard
          onNavigate={onNavigate}
          queryResult={queryResult}
        />
      );
    
    case CARD_ID.DIRECTION_APPROVAL_PENDING:
      const approvalStats = queryResult.direction?.approvalStats;
      return (
        <StatCard
          title="承認待ち"
          value={queryResult.direction?.pendingApprovalCount ?? 0}
          unit="件"
          onClick={() => onNavigate?.('direction-approvals')}
        >
          {approvalStats && (
            <PriorityDots 
              high={approvalStats.urgent} 
              medium={approvalStats.overdue} 
              low={approvalStats.pending - approvalStats.urgent - approvalStats.overdue} 
            />
          )}
        </StatCard>
      );

    case CARD_ID.DIRECTION_TASK_OVERDUE:
      // 全タスク数（簡易計算）に対する遅延の割合
      const overdueCount = queryResult.direction?.overdueTaskCount ?? 0;
      const totalActiveTasks = (queryResult.direction?.taskStats?.inProgress ?? 0) + overdueCount;
      const overdueRatio = totalActiveTasks > 0 ? Math.round((overdueCount / totalActiveTasks) * 100) : 0;

      return (
        <StatCard
          title="期限切れタスク"
          value={overdueCount}
          unit="件"
          className="border-destructive/30 bg-destructive/5"
          onClick={() => onNavigate?.('tasks')}
        >
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>遅延率</span>
              <span className="text-destructive font-medium">{overdueRatio}%</span>
            </div>
            <DistributionBar 
              segments={[
                { value: overdueCount, color: 'bg-destructive' },
                { value: Math.max(0, totalActiveTasks - overdueCount), color: 'bg-destructive/10' }
              ]} 
            />
          </div>
        </StatCard>
      );

    case CARD_ID.DIRECTION_TASK_INPROGRESS:
      const stats = queryResult.direction?.taskStats;
      return (
        <StatCard
          title="進行中タスク"
          value={stats?.inProgress ?? 0}
          unit="件"
          onClick={() => onNavigate?.('tasks')}
        >
          <div className="mt-3">
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
              <span>タスク内訳</span>
              <span>Total: {(stats?.completed ?? 0) + (stats?.inProgress ?? 0) + (stats?.pending ?? 0)}</span>
            </div>
            <DistributionBar 
              segments={[
                { value: stats?.completed ?? 0, color: 'bg-emerald-500', label: '完了' },
                { value: stats?.inProgress ?? 0, color: 'bg-primary', label: '進行中' },
                { value: stats?.pending ?? 0, color: 'bg-muted-foreground/30', label: '未着手' }
              ]}
            />
            <div className="flex gap-3 mt-2 text-[10px] text-muted-foreground">
              <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />完了</div>
              <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-primary" />進行中</div>
              <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />未着手</div>
            </div>
          </div>
        </StatCard>
      );

    case CARD_ID.DIRECTION_ALERTS:
      return <AlertsWidget onViewAllClick={() => onNavigate?.('inbox-alerts')} />;

    case CARD_ID.DIRECTION_PIPELINE_STATUS:
      return (
        <DirectionStageDistributionCard
          onNavigate={onNavigate}
          queryResult={queryResult}
        />
      );

    case CARD_ID.DIRECTION_TEAM_WORKLOAD:
      return <CardPlaceholder title="チーム稼働状況" size={size} queryResult={queryResult} />;

    case CARD_ID.DIRECTION_ONBOARDING_DELAY:
      return (
        <DirectionOnboardingDelayCard
          onNavigate={onNavigate}
          queryResult={queryResult}
        />
      );

    case CARD_ID.DIRECTION_MISSING_SETUP:
      return (
        <DirectionMissingSetupCard
          onNavigate={onNavigate}
          queryResult={queryResult}
        />
      );

    case CARD_ID.DIRECTION_TASK_SUMMARY:
      const taskStats = queryResult.direction?.taskStats;
      const taskTotal = (taskStats?.completed ?? 0) + (taskStats?.inProgress ?? 0) + (taskStats?.pending ?? 0);
      return (
        <StatCard
          title="タスク状況"
          value={taskTotal}
          unit="件"
          onClick={() => onNavigate?.('tasks')}
        >
          <div className="space-y-2">
            <DistributionBar
              height={6}
              segments={[
                { value: taskStats?.completed ?? 0, color: 'bg-emerald-500', label: '完了' },
                { value: taskStats?.inProgress ?? 0, color: 'bg-primary', label: '進行中' },
                { value: taskStats?.pending ?? 0, color: 'bg-muted-foreground/30', label: '未着手' },
              ]}
            />
            <div className="flex gap-3 text-[10px] text-muted-foreground">
              <span>完了 {taskStats?.completed ?? 0}</span>
              <span>進行中 {taskStats?.inProgress ?? 0}</span>
              <span>未着手 {taskStats?.pending ?? 0}</span>
            </div>
          </div>
        </StatCard>
      );

    case CARD_ID.DIRECTION_APPROVAL_SUMMARY:
      const approvalSummary = queryResult.direction?.approvalStats;
      return (
        <StatCard
          title="承認状況"
          value={approvalSummary?.pending ?? 0}
          unit="件"
          onClick={() => onNavigate?.('direction-approvals')}
        >
          <PriorityDots
            high={approvalSummary?.urgent ?? 0}
            medium={approvalSummary?.overdue ?? 0}
            low={Math.max(0, (approvalSummary?.pending ?? 0) - (approvalSummary?.urgent ?? 0) - (approvalSummary?.overdue ?? 0))}
          />
        </StatCard>
      );
    // Support Cards
    case CARD_ID.SUPPORT_ASSIGNED_COUNT:
      return (
        <StatCard
          title="担当クライアント数"
          value={queryResult.support?.assignedClientCount ?? 0}
          unit="社"
          onClick={() => onNavigate?.('clients-all')}
        />
      );
    case CARD_ID.SUPPORT_TASK_OVERDUE:
      return (
        <StatCard
          title="期限切れタスク"
          value={queryResult.support?.overdueTaskCount ?? 0}
          unit="件"
          className="border-destructive/30 bg-destructive/5"
          onClick={() => onNavigate?.('tasks')}
        />
      );
    case CARD_ID.SUPPORT_WAITING_RESPONSE:
      return (
        <StatCard
          title="返信待ち"
          value={queryResult.support?.clientWaitingResponseCount ?? 0}
          unit="件"
          className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800"
        />
      );
    case CARD_ID.ORG_TOTAL_MRR:
      return (
        <StatCard
          title="組織全体MRR"
          value={(queryResult.sales?.mrrActual ?? 0).toLocaleString()}
          unit="円"
        />
      );

    // Client Cards
    case CARD_ID.CLIENT_APPROVAL_PENDING:
      return (
        <StatCard
          title="承認待ち"
          value={queryResult.client?.pendingApprovalCount ?? 0}
          unit="件"
          onClick={() => onNavigate?.('client-approvals')}
          actionLabel="詳細を確認する"
        />
      );
    case CARD_ID.CLIENT_SCHEDULED_CONTENT:
      return (
        <StatCard
          title="予定コンテンツ"
          value={queryResult.client?.scheduledContentCount ?? 0}
          unit="本"
        />
      );

    // Common
    case CARD_ID.QUICK_ACTIONS:
      return (
        <div className="bg-card border border-border rounded-xl p-6 h-full">
          <h3 className="text-sm font-medium text-muted-foreground mb-4">クイックアクション</h3>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => onNavigate?.('direction-approvals')} className="px-4 py-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-sm font-medium transition-colors">
              承認
            </button>
            <button onClick={() => onNavigate?.('my-clients')} className="px-4 py-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-sm font-medium transition-colors">
              担当
            </button>
            <button onClick={() => onNavigate?.('tasks')} className="px-4 py-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-sm font-medium transition-colors">
              タスク
            </button>
            <button onClick={() => onNavigate?.('inbox-alerts')} className="px-4 py-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-sm font-medium transition-colors">
              通知
            </button>
          </div>
        </div>
      );
    
    case CARD_ID.WEEKLY_SCHEDULE:
      return (
        <div className="bg-card border border-border rounded-xl p-6 h-full">
          <h3 className="text-sm font-medium text-muted-foreground mb-4">今週のスケジュール</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>スケジュール機能は準備中です</p>
          </div>
        </div>
      );

    default:
      console.warn(`[CardRegistry] Unknown cardId: ${cardId}`);
      return <div className="bg-destructive/10 text-destructive p-4 rounded-lg">Unknown Card: {cardId}</div>;
  }
}
