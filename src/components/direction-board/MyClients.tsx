import { useState } from 'react';
import { 
  Search, 
  Filter, 
  TrendingUp, 
  TrendingDown,
  Users,
  Calendar,
  AlertCircle,
  Clock,
  MessageSquarePlus,
  Pin,
  ChevronRight,
  Bell,
  Flame,
  AlertTriangle
} from 'lucide-react';
import { getAllClients, ClientBasicInfo, getSalesActionTasks, getNextAction } from '../../utils/clientData';
import { getCurrentUser } from '../../utils/mockDatabase';
import { getDataMode } from '../../utils/supabase';

interface MyClientsProps {
  onClientSelect?: (clientId: string) => void;
}

export function MyClients({ onClientSelect }: MyClientsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const dataMode = getDataMode();
  
  // 現在のユーザーを取得
  const currentUser = getCurrentUser();
  
  // 共通データから取得
  const allClients = getAllClients();
  
// COPY THIS（MyClients.tsx：allClients の直後）
const lsUserRaw = typeof localStorage !== 'undefined' ? localStorage.getItem('palss_current_user') : null;
const lsUser = lsUserRaw ? JSON.parse(lsUserRaw) : null;

console.info('[MyClients] currentUser(from getCurrentUser)', currentUser);
console.info('[MyClients] currentUser(from localStorage)', lsUser);
console.info('[MyClients] allClients[0].directionRepId', allClients?.[0]?.directionRepId);


  // 自分が担当しているクライアントのみをフィルタリング（createdByは除外）
  const mockClients = currentUser 
    ? allClients.filter(client => {
        // assignedTo, salesRepId, directionRepIdのいずれかが現在のユーザーIDと一致する場合のみ
        const isAssigned = dataMode === 'supabase'
          ? (client.salesRepId === currentUser.id || client.directionRepId === currentUser.id)
          : (client.assignedTo === currentUser.id ||
            client.salesRepId === currentUser.id ||
            client.directionRepId === currentUser.id);
        
        // デバッグログ
        if (isAssigned && dataMode === 'supabase') {
          console.info('[MyClients] SSOT filter match:', {
            clientName: client.name,
            assignedTo: client.assignedTo,
            salesRepId: client.salesRepId,
            directionRepId: client.directionRepId,
            currentUserId: currentUser.id
          });
        }
        
        return isAssigned;
      })
    : allClients;

  const filteredClients = mockClients
    .filter(client => {
      const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          client.industry.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filterStatus === 'all' || client.status === filterStatus;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return 0;
    });

  const getPlatformColor = (platform: string) => {
    const colors: Record<string, string> = {
      'Instagram': 'bg-gradient-to-br from-purple-500 to-pink-500',
      'Twitter': 'bg-blue-400',
      'TikTok': 'bg-black dark:bg-white',
      'Facebook': 'bg-blue-600',
      'YouTube': 'bg-red-600'
    };
    return colors[platform] || 'bg-gray-500';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-500/10 text-green-600 dark:text-green-400';
      case 'approval-delay':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
      case 'extra-requests':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
      case 'recent-delay':
        return 'bg-destructive/10 text-destructive';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approval-delay':
        return <Clock className="w-3 h-3" strokeWidth={2} />;
      case 'extra-requests':
        return <MessageSquarePlus className="w-3 h-3" strokeWidth={2} />;
      case 'recent-delay':
        return <AlertCircle className="w-3 h-3" strokeWidth={2} />;
      default:
        return null;
    }
  };

  const statusFilters = [
    { value: 'all', label: 'すべて' },
    { value: 'healthy', label: '順調' },
    { value: 'approval-delay', label: '承認滞留' },
    { value: 'extra-requests', label: '追加要望増' },
    { value: 'recent-delay', label: '直近遅延' }
  ];

  // デバッグログ
  if (dataMode === 'supabase') {
    console.info('[MyClients] SSOT result:', {
      repId: currentUser?.id,
      assignedCount: mockClients.length,
      totalCount: allClients.length
    });
  }

  // 緊急アクションを計算
  const urgentActions = mockClients
    .map(client => {
      const nextAction = getNextAction(client.id);
      if (!nextAction) return null;
      
      const dueDate = new Date(nextAction.dueDate);
      const today = new Date();
      const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      return {
        client,
        nextAction,
        daysUntilDue,
        isOverdue: daysUntilDue < 0,
        isUrgent: daysUntilDue >= 0 && daysUntilDue <= 3
      };
    })
    .filter(item => item !== null && (item.isOverdue || item.isUrgent))
    .sort((a, b) => a!.daysUntilDue - b!.daysUntilDue)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl text-card-foreground mb-1">My Clients</h1>
          <p className="text-sm text-muted-foreground">担当しているクライアント一覧</p>
        </div>
      </div>

      {/* 緊急アクション */}
      {urgentActions.length > 0 && (
        <div className="bg-gradient-to-br from-red-500/10 to-amber-500/10 rounded-2xl border-2 border-red-500/20 p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-amber-500 flex items-center justify-center animate-pulse">
              <Bell className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm text-foreground font-medium">要対応アクション</h3>
              <p className="text-xs text-muted-foreground">期限が近いまたは期限切れのタスク</p>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-600 text-sm font-semibold">
              {urgentActions.length}件
            </div>
          </div>

          <div className="space-y-2">
            {urgentActions.map((item) => (
              <div
                key={item!.client.id}
                onClick={() => onClientSelect?.(item!.client.id)}
                className="group bg-card/80 backdrop-blur-sm rounded-xl border border-border p-4 hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {item!.isOverdue ? (
                      <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 animate-pulse" strokeWidth={2.5} />
                    ) : (
                      <Flame className="w-5 h-5 text-amber-600 flex-shrink-0" strokeWidth={2.5} />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm text-foreground font-medium truncate">{item!.client.name}</h4>
                        <span className="text-xs text-muted-foreground flex-shrink-0">•</span>
                        <span className="text-xs text-muted-foreground truncate">{item!.nextAction.title}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        期限: {new Date(item!.nextAction.dueDate).toLocaleDateString('ja-JP')}
                        {item!.isOverdue && (
                          <span className="ml-2 text-red-600 font-medium">
                            {Math.abs(item!.daysUntilDue)}日遅延
                          </span>
                        )}
                        {item!.isUrgent && !item!.isOverdue && (
                          <span className="ml-2 text-amber-600 font-medium">
                            残り{item!.daysUntilDue}日
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" strokeWidth={2} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" strokeWidth={2} />
            <input
              type="text"
              placeholder="クライアント名・業種で検索"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-accent/50 border border-transparent rounded-lg text-sm text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 bg-accent/50 border border-transparent rounded-lg text-sm text-card-foreground focus:outline-none focus:border-primary transition-colors cursor-pointer"
            >
              {statusFilters.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Client Grid */}
      <div className="grid grid-cols-2 gap-4">
        {filteredClients.map((client) => (
          <div
            key={client.id}
            onClick={() => onClientSelect?.(client.id)}
            className="bg-card rounded-2xl border border-border p-5 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)] hover:shadow-md transition-all cursor-pointer group"
          >
            {/* Client Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">{client.initials}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-card-foreground truncate">{client.name}</h3>
                    {client.isPinned && (
                      <Pin className="w-4 h-4 text-primary fill-primary flex-shrink-0" strokeWidth={2} />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{client.industry}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" strokeWidth={2} />
            </div>

            {/* Platforms */}
            <div className="flex items-center gap-2 mb-4">
              {client.platforms.map((platform) => (
                <div
                  key={platform}
                  className={`w-6 h-6 rounded-full ${getPlatformColor(platform)} flex items-center justify-center`}
                  title={platform}
                >
                  <div className="w-3 h-3 bg-white/90 rounded-full" />
                </div>
              ))}
              <span className="text-xs text-muted-foreground ml-1">
                月{client.monthlyPosts}投稿
              </span>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-accent/30 rounded-lg p-3">
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                  <Users className="w-3 h-3" strokeWidth={2} />
                  <span>フォロワー</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <div className="text-lg text-card-foreground">
                    {(client.followers / 1000).toFixed(1)}k
                  </div>
                  <div className={`flex items-center gap-0.5 text-xs ${client.followerChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-destructive'}`}>
                    {client.followerChange >= 0 ? (
                      <TrendingUp className="w-3 h-3" strokeWidth={2} />
                    ) : (
                      <TrendingDown className="w-3 h-3" strokeWidth={2} />
                    )}
                    <span>{Math.abs(client.followerChange)}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-accent/30 rounded-lg p-3">
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                  <TrendingUp className="w-3 h-3" strokeWidth={2} />
                  <span>エンゲージメント</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <div className="text-lg text-card-foreground">{client.engagement}%</div>
                  <div className={`flex items-center gap-0.5 text-xs ${client.engagementChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-destructive'}`}>
                    {client.engagementChange >= 0 ? (
                      <TrendingUp className="w-3 h-3" strokeWidth={2} />
                    ) : (
                      <TrendingDown className="w-3 h-3" strokeWidth={2} />
                    )}
                    <span>{Math.abs(client.engagementChange)}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Info */}
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" strokeWidth={2} />
                <span>{client.contractStart}〜</span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {client.activeTasks}件のタスク
                </span>
                {client.status !== 'healthy' && (
                  <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${getStatusColor(client.status)}`}>
                    {getStatusIcon(client.status)}
                    {client.statusLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredClients.length === 0 && (
        <div className="bg-card rounded-2xl border border-border p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-accent mx-auto mb-4 flex items-center justify-center">
            <Users className="w-8 h-8 text-muted-foreground" strokeWidth={2} />
          </div>
          <p className="text-muted-foreground">該当するクライアントが見つかりません</p>
        </div>
      )}
    </div>
  );
}
