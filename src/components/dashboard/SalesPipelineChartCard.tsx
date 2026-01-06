import { ArrowUpRight } from 'lucide-react';
import type { DashboardQueryOutput } from '../../core/application/query/DashboardQueryService';
import { CLIENT_STAGE, CLIENT_STAGE_LABELS, type ClientStage } from '../../core/modules/clients/domain/constants/status';
import { DistributionBar } from './MicroCharts';
import { StatCard } from './StatCard';

interface SalesPipelineChartCardProps {
  onNavigate?: (view: string) => void;
  queryResult: DashboardQueryOutput;
}

const stageOrder: ClientStage[] = [
  CLIENT_STAGE.LEAD,
  CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED,
  CLIENT_STAGE.AI_URL_ISSUED,
  CLIENT_STAGE.HEARING_COMPLETED,
  CLIENT_STAGE.PROPOSAL_PREPARING,
  CLIENT_STAGE.PROPOSAL_MEETING_SCHEDULED,
  CLIENT_STAGE.PROPOSED,
  CLIENT_STAGE.CONTRACTED,
  CLIENT_STAGE.ACTIVE,
  CLIENT_STAGE.PAUSED,
  CLIENT_STAGE.LOST,
  CLIENT_STAGE.TERMINATED,
];

const stageColors: Record<ClientStage, string> = {
  [CLIENT_STAGE.LEAD]: 'bg-slate-400',
  [CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED]: 'bg-indigo-400',
  [CLIENT_STAGE.AI_URL_ISSUED]: 'bg-sky-400',
  [CLIENT_STAGE.HEARING_COMPLETED]: 'bg-blue-500',
  [CLIENT_STAGE.PROPOSAL_PREPARING]: 'bg-amber-400',
  [CLIENT_STAGE.PROPOSAL_MEETING_SCHEDULED]: 'bg-amber-500',
  [CLIENT_STAGE.PROPOSED]: 'bg-orange-500',
  [CLIENT_STAGE.CONTRACTED]: 'bg-emerald-500',
  [CLIENT_STAGE.ACTIVE]: 'bg-emerald-600',
  [CLIENT_STAGE.PAUSED]: 'bg-yellow-500',
  [CLIENT_STAGE.LOST]: 'bg-rose-500',
  [CLIENT_STAGE.TERMINATED]: 'bg-stone-500',
};

export function SalesPipelineChartCard({ onNavigate, queryResult }: SalesPipelineChartCardProps) {
  const distribution = queryResult.sales?.stageDistribution;
  const segments = stageOrder.map(stage => ({
    value: distribution?.[stage] ?? 0,
    color: stageColors[stage],
    label: CLIENT_STAGE_LABELS[stage],
  }));
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);

  return (
    <StatCard
      title="パイプライン分布"
      value={total}
      unit="件"
      subValue="ステージ別の案件数"
      onClick={onNavigate ? () => onNavigate('pipeline') : undefined}
      actionLabel="パイプラインを見る"
    >
      <div className="space-y-4">
        <DistributionBar segments={segments} height={8} className="bg-muted/50" />

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          {stageOrder.map(stage => (
            <div key={stage} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`h-2 w-2 rounded-full ${stageColors[stage]}`} />
                <span className="text-muted-foreground truncate">{CLIENT_STAGE_LABELS[stage]}</span>
              </div>
              <span className="text-card-foreground font-medium">{distribution?.[stage] ?? 0}</span>
            </div>
          ))}
        </div>

        {!onNavigate && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowUpRight className="h-3 w-3" />
            <span>詳細画面は準備中です</span>
          </div>
        )}
      </div>
    </StatCard>
  );
}
