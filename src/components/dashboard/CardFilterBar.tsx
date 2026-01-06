import React from 'react';
import { Calendar, Users } from 'lucide-react';

interface CardFilterBarProps {
  period: 'day' | 'week' | 'month';
  scope: 'mine' | 'team';
  onPeriodChange: (period: 'day' | 'week' | 'month') => void;
  onScopeChange: (scope: 'mine' | 'team') => void;
}

/**
 * カードフィルタバー
 * デザイン統一: KPISnapshotのフィルタスタイルに準拠
 */
export function CardFilterBar({ period, scope, onPeriodChange, onScopeChange }: CardFilterBarProps) {
  const periodOptions: { value: 'day' | 'week' | 'month', label: string }[] = [
    { value: 'day', label: '今日' },
    { value: 'week', label: '今週' },
    { value: 'month', label: '今月' },
  ];

  const scopeOptions: { value: 'mine' | 'team', label: string }[] = [
    { value: 'mine', label: '自分' },
    { value: 'team', label: 'チーム' },
  ];

  return (
    <div className="flex items-center gap-4">
      {/* 期間フィルタ */}
      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-muted-foreground/70" />
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          {periodOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onPeriodChange(option.value)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                period === option.value
                  ? 'bg-card text-card-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-card-foreground'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* 範囲フィルタ */}
      <div className="flex items-center gap-2">
        <Users className="w-4 h-4 text-muted-foreground/70" />
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          {scopeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onScopeChange(option.value)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                scope === option.value
                  ? 'bg-card text-card-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-card-foreground'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
