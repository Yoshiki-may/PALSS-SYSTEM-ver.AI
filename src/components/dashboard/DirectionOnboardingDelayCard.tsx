import { Tag } from 'lucide-react';
import type { DashboardQueryOutput } from '../../core/application/query/DashboardQueryService';
import { CLIENT_STAGE_LABELS, type ClientStage } from '../../core/modules/clients/domain/constants/status';
import { StatCard } from './StatCard';

interface DirectionOnboardingDelayCardProps {
  onNavigate?: (view: string) => void;
  queryResult: DashboardQueryOutput;
}

export function DirectionOnboardingDelayCard({ onNavigate, queryResult }: DirectionOnboardingDelayCardProps) {
  const delayCount = queryResult.direction?.onboardingDelayCount ?? 0;
  const delayByStage = queryResult.direction?.onboardingDelayByStage || {};
  const stageEntries = Object.entries(delayByStage)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .slice(0, 3) as Array<[ClientStage, number]>;

  return (
    <StatCard
      title="オンボーディング遅延"
      value={delayCount}
      unit="社"
      subValue="前半ステージの滞留"
      onClick={() => onNavigate?.('my-clients')}
      actionLabel="遅延クライアントを見る"
      className="bg-card"
    >
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-700">
          <Tag className="h-3 w-3" />
          <span>{delayCount === 0 ? '遅延なし' : '要確認の滞留'}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {stageEntries.length === 0 && (
            <span className="text-xs text-muted-foreground">滞留ステージはありません</span>
          )}
          {stageEntries.map(([stage, count]) => (
            <span
              key={stage}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-3 py-1 text-xs text-muted-foreground"
            >
              <span>{CLIENT_STAGE_LABELS[stage]}</span>
              <span className="text-card-foreground font-medium">{count}</span>
            </span>
          ))}
        </div>
      </div>
    </StatCard>
  );
}
