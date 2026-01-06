import React from 'react';

// ----------------------------------------------------------------------
// DistributionBar (分布バー)
// ----------------------------------------------------------------------

interface DistributionSegment {
  value: number;
  color: string;
  label?: string;
}

interface DistributionBarProps {
  segments: DistributionSegment[];
  height?: number;
  className?: string;
}

/**
 * DistributionBar
 * 内訳の分布を直感的に示す積み上げバー
 * 例: タスク状態（完了/進行中/遅延）、承認状態（承認済/待ち/却下）
 */
export function DistributionBar({ segments, height = 4, className = "" }: DistributionBarProps) {
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  
  if (total === 0) return <div className={`w-full bg-muted rounded-full ${className}`} style={{ height }} />;

  return (
    <div className={`flex w-full overflow-hidden rounded-full ${className}`} style={{ height }}>
      {segments.map((segment, index) => {
        const widthPercent = (segment.value / total) * 100;
        if (widthPercent === 0) return null;
        return (
          <div
            key={index}
            className={segment.color}
            style={{ width: `${widthPercent}%` }}
            title={`${segment.label}: ${segment.value}`}
          />
        );
      })}
    </div>
  );
}

// ----------------------------------------------------------------------
// PriorityDots (優先度ドット)
// ----------------------------------------------------------------------

interface PriorityDotsProps {
  high: number;
  medium: number;
  low: number;
}

/**
 * PriorityDots
 * 優先度別の件数をドットの色で表現（信号機メタファー）
 */
export function PriorityDots({ high, medium, low }: PriorityDotsProps) {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2">
      {high > 0 && (
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
          <span className="font-medium text-destructive">{high}</span>
          <span className="scale-75 opacity-70">緊急</span>
        </div>
      )}
      {medium > 0 && (
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <span className="font-medium text-foreground">{medium}</span>
          <span className="scale-75 opacity-70">注意</span>
        </div>
      )}
      {low > 0 && (
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="font-medium text-foreground">{low}</span>
          <span className="scale-75 opacity-70">正常</span>
        </div>
      )}
    </div>
  );
}

