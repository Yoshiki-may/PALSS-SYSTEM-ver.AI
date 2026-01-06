import React from 'react';
import { TrendingUp, TrendingDown, ChevronRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  subValue?: string; // e.g. "47件進行中"
  trend?: {
    value: number;
    label?: string; // e.g. "vs last month"
  };
  onClick?: () => void;
  actionLabel?: string; // e.g. "詳細を見る"
  className?: string;
  children?: React.ReactNode; // 拡張用: チャートやリストなどを差し込む
}

/**
 * 統計カードコンポーネント
 * デザイン統一のため、KPISnapshotと同じスタイル定義を使用
 * 直感的な理解を助けるためのリッチコンテンツ（チャート等）を許容するように拡張
 */
export function StatCard({ 
  title, 
  value, 
  unit, 
  subValue,
  trend, 
  onClick, 
  actionLabel = "詳細を見る",
  className = "",
  children
}: StatCardProps) {
  return (
    <div 
      className={`bg-card border border-border rounded-2xl p-6 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)] h-full flex flex-col justify-between ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${className}`}
      onClick={onClick}
    >
      <div className="space-y-4 w-full">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-card-foreground tracking-tight">{value}</span>
          {unit && <span className="text-sm text-muted-foreground font-medium">{unit}</span>}
        </div>

        {subValue && (
          <p className="text-sm text-muted-foreground">{subValue}</p>
        )}

        {trend && (
          <div className={`flex items-center gap-1 text-xs ${trend.value >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            {trend.value >= 0 ? (
              <TrendingUp className="w-3 h-3" strokeWidth={2} />
            ) : (
              <TrendingDown className="w-3 h-3" strokeWidth={2} />
            )}
            <span className="font-medium">{Math.abs(trend.value)}%</span>
            {trend.label && <span className="text-muted-foreground ml-1">{trend.label}</span>}
          </div>
        )}

        {/* リッチコンテンツ用スロット (チャート、分布バーなど) */}
        {children && (
          <div className="pt-2 w-full">
            {children}
          </div>
        )}
      </div>

      {onClick && (
        <div className="mt-4 flex items-center gap-1 text-primary text-xs font-medium group">
          <span>{actionLabel}</span>
          <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
        </div>
      )}
    </div>
  );
}
