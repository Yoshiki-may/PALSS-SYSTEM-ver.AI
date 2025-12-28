import { useState } from 'react';
import { Clock, Video, Phone, Mail, Filter } from 'lucide-react';

type ActivityType = 'meeting' | 'call' | 'email';

interface Activity {
  id: number;
  date: string;
  type: ActivityType;
  title: string;
  user: string;
}

interface ActivityTimelineProps {
  activities?: Activity[];
}

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  // 改善案 #3: 活動タイプフィルター
  const [activityFilter, setActivityFilter] = useState<'all' | ActivityType>('all');

  // デフォルトのアクティビティデータ
  const defaultActivities: Activity[] = [
    { id: 1, date: '2025/12/25', type: 'meeting', title: 'キックオフミーティング実施', user: '田中太郎' },
    { id: 2, date: '2025/12/20', type: 'call', title: '電話フォローアップ', user: '田中太郎' },
    { id: 3, date: '2025/12/15', type: 'email', title: '提案書送付', user: '田中太郎' },
    { id: 4, date: '2025/12/10', type: 'meeting', title: '初回ミーティング', user: '田中太郎' },
  ];

  const activityTimeline = activities || defaultActivities;

  // 改善案 #3: フィルタリング
  const filteredActivities = activityFilter === 'all'
    ? activityTimeline
    : activityTimeline.filter(a => a.type === activityFilter);

  const getFilterCount = (type: ActivityType) => {
    return activityTimeline.filter(a => a.type === type).length;
  };

  return (
    <div className="bg-card rounded-xl border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-card-foreground flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" strokeWidth={2} />
          <span>活動履歴</span>
        </h2>
        
        {/* 改善案 #3: フィルターボタン */}
        <div className="flex items-center gap-1.5 p-1 bg-secondary/50 rounded-lg">
          <button
            onClick={() => setActivityFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              activityFilter === 'all'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
            }`}
          >
            すべて
          </button>
          <button
            onClick={() => setActivityFilter('meeting')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activityFilter === 'meeting'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
            }`}
          >
            <Video className="w-3 h-3" strokeWidth={2} />
            <span>会議</span>
            <span className="px-1.5 py-0.5 rounded-full bg-background/50 text-[10px]">
              {getFilterCount('meeting')}
            </span>
          </button>
          <button
            onClick={() => setActivityFilter('call')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activityFilter === 'call'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
            }`}
          >
            <Phone className="w-3 h-3" strokeWidth={2} />
            <span>電話</span>
            <span className="px-1.5 py-0.5 rounded-full bg-background/50 text-[10px]">
              {getFilterCount('call')}
            </span>
          </button>
          <button
            onClick={() => setActivityFilter('email')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activityFilter === 'email'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
            }`}
          >
            <Mail className="w-3 h-3" strokeWidth={2} />
            <span>メール</span>
            <span className="px-1.5 py-0.5 rounded-full bg-background/50 text-[10px]">
              {getFilterCount('email')}
            </span>
          </button>
        </div>
      </div>
      
      <div className="space-y-3">
        {filteredActivities.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            該当する活動履歴がありません
          </div>
        ) : (
          filteredActivities.map((activity) => (
            <div key={activity.id} className="flex gap-3 pb-3 border-b border-border last:border-0 last:pb-0">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  {activity.type === 'meeting' && <Video className="w-4 h-4 text-primary" strokeWidth={2} />}
                  {activity.type === 'call' && <Phone className="w-4 h-4 text-primary" strokeWidth={2} />}
                  {activity.type === 'email' && <Mail className="w-4 h-4 text-primary" strokeWidth={2} />}
                </div>
                {filteredActivities[filteredActivities.length - 1].id !== activity.id && (
                  <div className="w-px h-full bg-border mt-2" />
                )}
              </div>
              <div className="flex-1">
                <div className="text-sm text-foreground">{activity.title}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {activity.date} • {activity.user}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
