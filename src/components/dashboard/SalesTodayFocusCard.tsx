import { useMemo, useState } from 'react';
import { CalendarClock, Flame, ListChecks, ArrowUpRight } from 'lucide-react';
import type { DashboardQueryOutput, SalesFocusItem } from '../../core/application/query/DashboardQueryService';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';

interface SalesTodayFocusCardProps {
  size: 'S' | 'M' | 'L';
  onNavigate?: (view: string) => void;
  queryResult: DashboardQueryOutput;
}

const priorityDotStyles: Record<SalesFocusItem['priority'], string> = {
  high: 'bg-destructive',
  medium: 'bg-amber-500',
  low: 'bg-blue-500',
};

function formatDueDate(iso?: string): string {
  if (!iso) return '期限未設定';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '期限未設定';
  return date.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' });
}

function FocusItemRow({ item }: { item: SalesFocusItem }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-start gap-3 min-w-0">
        <span className={`mt-1 h-2 w-2 rounded-full ${priorityDotStyles[item.priority]}`} />
        <div className="min-w-0">
          <div className="text-sm text-card-foreground truncate">{item.title}</div>
          <div className="text-xs text-muted-foreground truncate">{item.contextLabel}</div>
        </div>
      </div>
      <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDueDate(item.dueDate)}</span>
    </div>
  );
}

export function SalesTodayFocusCard({ size, onNavigate, queryResult }: SalesTodayFocusCardProps) {
  const [open, setOpen] = useState(false);
  const focus = queryResult.sales?.todayFocus;

  const displayTasks = useMemo(() => focus?.taskItems.slice(0, size === 'S' ? 2 : 3) || [], [focus, size]);
  const displayActions = useMemo(() => focus?.actionItems.slice(0, size === 'S' ? 2 : 3) || [], [focus, size]);

  const isCompact = size === 'S';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="bg-card border border-border rounded-2xl p-6 text-left h-full w-full hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ListChecks className="h-4 w-4" />
                <span>今日やるべき事</span>
              </div>
              <div className="text-lg text-card-foreground mt-2 font-medium">
                {focus?.headline || 'タスクが見つかりません'}
              </div>
            </div>
            <span className="text-xs text-primary flex items-center gap-1">
              詳細
              <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1 text-xs text-destructive">
              <Flame className="h-3 w-3" />
              期限超過 {focus?.overdueCount ?? 0}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-700">
              <CalendarClock className="h-3 w-3" />
              今日締切 {focus?.dueTodayCount ?? 0}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-600">
              3日以内 {focus?.upcomingCount ?? 0}
            </span>
          </div>

          <div className={`mt-4 grid gap-4 ${isCompact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
            <div className="rounded-xl border border-border/60 bg-background/60 p-4">
              <div className="text-xs font-medium text-muted-foreground mb-2">タスク</div>
              {displayTasks.length === 0 ? (
                <div className="text-sm text-muted-foreground">今日のタスクはありません</div>
              ) : (
                displayTasks.map(item => <FocusItemRow key={item.id} item={item} />)
              )}
            </div>
            <div className="rounded-xl border border-border/60 bg-background/60 p-4">
              <div className="text-xs font-medium text-muted-foreground mb-2">商談アクション</div>
              {displayActions.length === 0 ? (
                <div className="text-sm text-muted-foreground">商談アクションはありません</div>
              ) : (
                displayActions.map(item => <FocusItemRow key={`${item.id}-action`} item={item} />)
              )}
            </div>
          </div>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>今日やるべき事</DialogTitle>
          <DialogDescription>
            Sales向けの「今日の集中ポイント」です。期限と優先度をまとめています。
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-destructive/10 px-3 py-1 text-xs text-destructive">
              <Flame className="h-3 w-3" />
              期限超過 {focus?.overdueCount ?? 0}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-700">
              <CalendarClock className="h-3 w-3" />
              今日締切 {focus?.dueTodayCount ?? 0}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-600">
              3日以内 {focus?.upcomingCount ?? 0}
            </span>
          </div>

          <div className="rounded-xl border border-border p-4">
            <div className="text-sm font-medium text-card-foreground mb-3">タスク</div>
            {focus?.taskItems.length ? (
              focus.taskItems.map(item => <FocusItemRow key={`${item.id}-modal`} item={item} />)
            ) : (
              <div className="text-sm text-muted-foreground">今日のタスクはありません</div>
            )}
          </div>

          <div className="rounded-xl border border-border p-4">
            <div className="text-sm font-medium text-card-foreground mb-3">商談アクション</div>
            {focus?.actionItems.length ? (
              focus.actionItems.map(item => <FocusItemRow key={`${item.id}-action-modal`} item={item} />)
            ) : (
              <div className="text-sm text-muted-foreground">商談アクションはありません</div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">クリックで詳細を確認できます</span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onNavigate('tasks');
                }}
                className="text-xs text-primary hover:text-primary/80 transition-colors"
              >
                タスク一覧へ
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
