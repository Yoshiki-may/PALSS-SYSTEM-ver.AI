import type { DashboardQueryOutput } from '../../core/application/query/DashboardQueryService';
import { CLIENT_STAGE, CLIENT_STAGE_LABELS, type ClientStage } from '../../core/modules/clients/domain/constants/status';
import { DistributionBar } from './MicroCharts';
import { StatCard } from './StatCard';

interface DirectionStageDistributionCardProps {
  onNavigate?: (view: string) => void;
  queryResult: DashboardQueryOutput;
}

const stageOrder: ClientStage[] = [
  CLIENT_STAGE.LEAD,
  CLIENT_STAGE.AI_URL_ISSUED,
  CLIENT_STAGE.HEARING_COMPLETED,
  CLIENT_STAGE.PROPOSAL_PREPARING,
  CLIENT_STAGE.CONTRACTED,
  CLIENT_STAGE.ACTIVE,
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

export function DirectionStageDistributionCard({ onNavigate, queryResult }: DirectionStageDistributionCardProps) {
  const distribution = queryResult.direction?.stageDistribution;
  const total = stageOrder.reduce((sum, stage) => sum + (distribution?.[stage] ?? 0), 0);
  const otherCount = Object.values(distribution || {}).reduce((sum, value) => sum + value, 0) - total;

  const segments = [
    ...stageOrder.map(stage => ({
      value: distribution?.[stage] ?? 0,
      color: stageColors[stage],
      label: CLIENT_STAGE_LABELS[stage],
    })),
    {
      value: Math.max(0, otherCount),
      color: 'bg-muted-foreground/30',
      label: 'その他',
    },
  ];

  return (
    <StatCard
      title="運用の現在地"
      value={total + Math.max(0, otherCount)}
      unit="社"
      subValue="ステージ比率で詰まりを可視化"
      onClick={() => onNavigate?.('my-clients')}
      actionLabel="ステージ別に見る"
    >
      <div className="space-y-4">
        <DistributionBar segments={segments} height={8} className="bg-muted/40" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          {segments.map(segment => (
            <div key={segment.label} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`h-2 w-2 rounded-full ${segment.color}`} />
                <span className="text-muted-foreground truncate">{segment.label}</span>
              </div>
              <span className="text-card-foreground font-medium">{segment.value}</span>
            </div>
          ))}
        </div>
      </div>
    </StatCard>
  );
}
