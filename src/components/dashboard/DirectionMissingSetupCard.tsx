import { CheckCircle2, Circle } from 'lucide-react';
import type { DashboardQueryOutput } from '../../core/application/query/DashboardQueryService';
import { StatCard } from './StatCard';

interface DirectionMissingSetupCardProps {
  onNavigate?: (view: string) => void;
  queryResult: DashboardQueryOutput;
}

type ChecklistItem = {
  label: string;
  missingCount: number;
};

export function DirectionMissingSetupCard({ onNavigate, queryResult }: DirectionMissingSetupCardProps) {
  const missingSetup = queryResult.direction?.missingSetup;
  const items: ChecklistItem[] = [
    { label: '連絡先メール', missingCount: missingSetup?.missingEmail ?? 0 },
    { label: 'SNS媒体', missingCount: missingSetup?.missingPlatforms ?? 0 },
    { label: '契約開始日', missingCount: missingSetup?.missingContractStart ?? 0 },
  ];
  const totalMissing = items.reduce((sum, item) => sum + item.missingCount, 0);

  return (
    <StatCard
      title="未設定チェック"
      value={totalMissing}
      unit="件"
      subValue="基本情報の抜け漏れ"
      onClick={() => onNavigate?.('my-clients')}
      actionLabel="未設定を確認"
    >
      <div className="space-y-2">
        {items.map(item => {
          const hasMissing = item.missingCount > 0;
          return (
            <div key={item.label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-muted-foreground">
                {hasMissing ? (
                  <Circle className="h-3 w-3 text-amber-500" />
                ) : (
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                )}
                <span>{item.label}</span>
              </div>
              <span className="text-card-foreground font-medium">{item.missingCount}</span>
            </div>
          );
        })}
      </div>
    </StatCard>
  );
}
