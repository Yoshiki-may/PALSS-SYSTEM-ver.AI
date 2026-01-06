import type { DashboardQueryOutput } from '../../core/application/query/DashboardQueryService';
import { DistributionBar } from './MicroCharts';
import { StatCard } from './StatCard';

interface DirectionAssignedCountCardProps {
  onNavigate?: (view: string) => void;
  queryResult: DashboardQueryOutput;
}

export function DirectionAssignedCountCard({ onNavigate, queryResult }: DirectionAssignedCountCardProps) {
  const mineCount = queryResult.direction?.assignedClientCount ?? 0;
  const teamCount = queryResult.direction?.teamClientCount ?? mineCount;
  const remaining = Math.max(0, teamCount - mineCount);
  const ratio = teamCount > 0 ? Math.round((mineCount / teamCount) * 100) : 0;

  return (
    <StatCard
      title="担当クライアント数"
      value={mineCount}
      unit="社"
      subValue={`Team ${teamCount} / Mine ${mineCount}`}
      onClick={() => onNavigate?.('my-clients')}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Mine / Team</span>
          <span className="text-card-foreground font-medium">{ratio}%</span>
        </div>
        <DistributionBar
          height={6}
          className="bg-muted/40"
          segments={[
            { value: mineCount, color: 'bg-primary', label: 'Mine' },
            { value: remaining, color: 'bg-muted-foreground/20', label: 'Team' },
          ]}
        />
      </div>
    </StatCard>
  );
}
