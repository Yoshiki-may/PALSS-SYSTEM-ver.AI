import { AlertTriangle, Clock, MessageSquareOff, FileX, FileCheck, Bell, Check, X, Search, Archive, Trash2, ChevronRight, Calendar, PackageX, Timer, Building2, User, Target } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getAllClients, getAllTasks } from '../utils/clientData';
import { getCurrentUser } from '../utils/mockDatabase';

interface Alert {
  id: string;
  type: 'overdue' | 'no-reply' | 'stagnant' | 'pending-approval' | 'contract-renewal';
  title: string;
  description: string;
  severity: 'critical' | 'warning' | 'info';
  clientName: string;
  projectName: string;
  assignee: string;
  deadline: string;
  daysOverdue?: number;
  isRead: boolean;
  isArchived: boolean;
}

export function InboxAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  // 実際のクライアントデータからアラートを生成
  useEffect(() => {
    loadAlerts();
    
    // LocalStorageの変更を監視
    const handleStorageChange = () => {
      loadAlerts();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('client-added', handleStorageChange as EventListener);
    
    // 定期的にリロード
    const intervalId = setInterval(() => {
      loadAlerts();
    }, 5000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('client-added', handleStorageChange as EventListener);
      clearInterval(intervalId);
    };
  }, []);

  const loadAlerts = () => {
    const allClients = getAllClients();
    const allTasks = getAllTasks();
    const currentUser = getCurrentUser();
    const generatedAlerts: Alert[] = [];
    
    // 1. 期限切れタスクアラート
    allTasks.forEach((task, index) => {
      const dueDate = new Date(task.postDate);
      const today = new Date();
      const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysOverdue > 0 && task.status !== 'completed') {
        generatedAlerts.push({
          id: `overdue-task-${task.id}`,
          type: 'overdue',
          title: `${task.title}が期限を過ぎています`,
          description: `${task.clientName}の${task.platform}投稿が${daysOverdue}日遅れています。早急な対応が必要です。`,
          severity: daysOverdue > 3 ? 'critical' : 'warning',
          clientName: task.clientName,
          projectName: 'SNS運用代行プロジェクト',
          assignee: task.assignee,
          deadline: task.postDate,
          daysOverdue,
          isRead: false,
          isArchived: false,
        });
      }
    });
    
    // 2. 案件滞留アラート（パイプライン段階に10日以上）
    allClients.forEach(client => {
      if (client.contractStatus && client.lastContact) {
        const lastContactDate = new Date(client.lastContact);
        const today = new Date();
        const daysSinceLastContact = Math.floor((today.getTime() - lastContactDate.getTime()) / (1000 * 60 * 60 * 24));
        
        const pipelineStages = ['lead', 'first-appointment-scheduled', 'first-appointment', 'palss-ai', 'proposal'];
        if (pipelineStages.includes(client.contractStatus) && daysSinceLastContact > 10) {
          const stageNames: Record<string, string> = {
            'lead': 'リード獲得',
            'first-appointment-scheduled': '初回アポ日確定',
            'first-appointment': '初回アポ',
            'palss-ai': 'PALSS AI',
            'proposal': '提案'
          };
          
          generatedAlerts.push({
            id: `stagnant-${client.id}`,
            type: 'stagnant',
            title: `${stageNames[client.contractStatus]}ステージに${daysSinceLastContact}日以上滞留`,
            description: `${client.name}が${daysSinceLastContact}日間停滞しています。ステータス更新または次のアクションが必要です。`,
            severity: 'warning',
            clientName: client.name,
            projectName: client.industry || 'プロジェクト',
            assignee: client.salesRep || client.directionRep || currentUser?.name || '未設定',
            deadline: client.lastContact,
            daysOverdue: daysSinceLastContact,
            isRead: false,
            isArchived: false,
          });
        }
      }
    });
    
    // 3. クライアントからの返信なしアラート
    allClients.forEach(client => {
      if (client.lastContact) {
        const lastContactDate = new Date(client.lastContact);
        const today = new Date();
        const daysSinceContact = Math.floor((today.getTime() - lastContactDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysSinceContact > 5 && client.contractStatus !== 'active' && client.contractStatus !== 'contract') {
          generatedAlerts.push({
            id: `no-reply-${client.id}`,
            type: 'no-reply',
            title: `最後の連絡から${daysSinceContact}日経過しています`,
            description: `${client.name}から返信がありません。フォローアップを推奨します。`,
            severity: 'warning',
            clientName: client.name,
            projectName: client.industry || 'プロジェクト',
            assignee: client.salesRep || client.directionRep || currentUser?.name || '未設定',
            deadline: client.lastContact,
            daysOverdue: daysSinceContact,
            isRead: false,
            isArchived: false,
          });
        }
      }
    });
    
    // 重複を削除して、最新の10件のみを表示
    const uniqueAlerts = generatedAlerts
      .filter((alert, index, self) => 
        index === self.findIndex(a => a.id === alert.id)
      )
      .sort((a, b) => {
        // severityでソート: critical > warning > info
        const severityOrder = { critical: 0, warning: 1, info: 2 };
        if (severityOrder[a.severity] !== severityOrder[b.severity]) {
          return severityOrder[a.severity] - severityOrder[b.severity];
        }
        // 同じseverityなら、daysOverdueで降順ソート
        return (b.daysOverdue || 0) - (a.daysOverdue || 0);
      })
      .slice(0, 10);
    
    setAlerts(uniqueAlerts);
  };

  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<'all' | Alert['severity']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const handleMarkAsRead = (id: string) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, isRead: true } : alert
    ));
  };

  const handleArchive = (id: string) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, isArchived: true, isRead: true } : alert
    ));
    if (selectedAlertId === id) {
      setSelectedAlertId(null);
    }
  };

  const handleDelete = (id: string) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
    if (selectedAlertId === id) {
      setSelectedAlertId(null);
    }
  };

  const handleMarkAllAsRead = () => {
    setAlerts(alerts.map(alert => ({ ...alert, isRead: true })));
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'critical':
        return {
          badge: 'bg-red-50 text-red-700 border-red-200',
          icon: 'text-red-600',
          border: 'border-l-red-500',
        };
      case 'warning':
        return {
          badge: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: 'text-amber-600',
          border: 'border-l-amber-500',
        };
      case 'info':
        return {
          badge: 'bg-blue-50 text-blue-700 border-blue-200',
          icon: 'text-blue-600',
          border: 'border-l-blue-500',
        };
      default:
        return {
          badge: 'bg-muted text-muted-foreground border-border',
          icon: 'text-muted-foreground',
          border: 'border-l-gray-300',
        };
    }
  };

  const getTypeIcon = (type: Alert['type']) => {
    switch (type) {
      case 'overdue':
        return AlertTriangle;
      case 'no-reply':
        return MessageSquareOff;
      case 'stagnant':
        return Clock;
      case 'pending-approval':
        return FileCheck;
      case 'contract-renewal':
        return FileX;
    }
  };

  const getTypeLabel = (type: Alert['type']) => {
    switch (type) {
      case 'overdue':
        return '期限切れ';
      case 'no-reply':
        return '未返信';
      case 'stagnant':
        return 'ステージ停滞';
      case 'pending-approval':
        return '承認待ち';
      case 'contract-renewal':
        return '契約更新';
    }
  };

  const filteredAlerts = alerts.filter(alert => {
    if (!showArchived && alert.isArchived) return false;
    if (filterSeverity !== 'all' && alert.severity !== filterSeverity) return false;
    if (searchQuery && !alert.clientName.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !alert.projectName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !alert.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const unreadCount = alerts.filter(a => !a.isRead && !a.isArchived).length;
  const criticalCount = alerts.filter(a => a.severity === 'critical' && !a.isRead && !a.isArchived).length;
  const selectedAlert = selectedAlertId ? alerts.find(a => a.id === selectedAlertId) : null;

  // At Risk items
  const atRiskItems = [
    {
      id: 'r1',
      name: 'TikTok動画 - 商品PR',
      client: 'AXAS株式会社',
      relativeTime: 'あと4時間',
      riskType: 'urgent',
      assignee: '田中太郎',
      initials: 'TT',
    },
    {
      id: 'r2',
      name: 'Instagram Reels - キャンペーン',
      client: 'BAYMAX株式会社',
      relativeTime: '遅延2日',
      riskType: 'delayed',
      assignee: '佐藤花子',
      initials: 'SH',
    },
    {
      id: 'r3',
      name: 'YouTube Short - 解説動画',
      client: 'デジタルフロンティア',
      relativeTime: '素材待ち',
      riskType: 'missing-material',
      assignee: '鈴木一郎',
      initials: 'SI',
    },
  ];

  const riskCounts = {
    delayed: 2,
    missingMaterial: 3,
    urgent: 4,
  };

  const getRiskIcon = (type: string) => {
    switch (type) {
      case 'delayed':
        return <AlertTriangle className="w-3 h-3" strokeWidth={2} />;
      case 'missing-material':
        return <PackageX className="w-3 h-3" strokeWidth={2} />;
      case 'urgent':
        return <Timer className="w-3 h-3" strokeWidth={2} />;
      default:
        return <AlertTriangle className="w-3 h-3" strokeWidth={2} />;
    }
  };

  const getRiskColor = (type: string) => {
    switch (type) {
      case 'delayed':
        return 'bg-destructive/10 text-destructive';
      case 'missing-material':
        return 'bg-amber-500/10 text-amber-600';
      case 'urgent':
        return 'bg-orange-500/10 text-orange-600';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getRiskLabel = (type: string) => {
    switch (type) {
      case 'delayed':
        return '遅延';
      case 'missing-material':
        return '素材未着';
      case 'urgent':
        return '緊急';
      default:
        return 'リスク';
    }
  };

  return (
    <div className="space-y-6">
      {/* At Risk Section */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-card-foreground">At Risk</h3>
          <span className="text-xs text-muted-foreground">要対応</span>
        </div>

        {/* Primary Metric - カテゴリ別チップ */}
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive">
            <AlertTriangle className="w-4 h-4" strokeWidth={2} />
            <span className="text-sm">遅延</span>
            <span className="text-base ml-1">{riskCounts.delayed}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-600">
            <PackageX className="w-4 h-4" strokeWidth={2} />
            <span className="text-sm">素材未着</span>
            <span className="text-base ml-1">{riskCounts.missingMaterial}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500/10 text-orange-600">
            <Timer className="w-4 h-4" strokeWidth={2} />
            <span className="text-sm">期限24h以内</span>
            <span className="text-base ml-1">{riskCounts.urgent}</span>
          </div>
        </div>

        {/* Preview List - 直近3件 */}
        <div className="space-y-2">
          {atRiskItems.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl hover:bg-accent/50 transition-all cursor-pointer"
            >
              {/* Item Name */}
              <div className="text-sm text-card-foreground mb-2">{item.name}</div>
              
              {/* Client + Time + Risk Type + Assignee */}
              <div className="flex items-center gap-2 text-xs flex-wrap">
                <span className="text-muted-foreground">{item.client}</span>
                <span className="text-muted-foreground">•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-destructive" strokeWidth={2} />
                  <span className="text-destructive">{item.relativeTime}</span>
                </div>
                <span className="text-muted-foreground">•</span>
                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${getRiskColor(item.riskType)}`}>
                  {getRiskIcon(item.riskType)}
                  {getRiskLabel(item.riskType)}
                </span>
                <span className="text-muted-foreground">•</span>
                <div className="flex items-center gap-1">
                  <div className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px]">
                    {item.initials}
                  </div>
                  <span className="text-muted-foreground">{item.assignee}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inbox / Alerts Section */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-card-foreground mb-1">Inbox / Alerts</h2>
              <p className="text-sm text-muted-foreground">
                {unreadCount > 0 ? `${unreadCount}件の未読通知` : 'すべて確認済み'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="px-4 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors flex items-center gap-2"
              >
                <Check className="w-4 h-4" strokeWidth={2} />
                すべて既読
              </button>
            )}
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" strokeWidth={2} />
              <input
                type="text"
                placeholder="アラートを検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-sm text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            
            <div className="flex gap-1 p-1 bg-background border border-border rounded-lg">
              <button
                onClick={() => setFilterSeverity('all')}
                className={`px-3 py-1.5 text-xs rounded transition-colors ${
                  filterSeverity === 'all' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-card-foreground'
                }`}
              >
                すべて
              </button>
              <button
                onClick={() => setFilterSeverity('critical')}
                className={`px-3 py-1.5 text-xs rounded transition-colors ${
                  filterSeverity === 'critical' ? 'bg-red-600 text-white' : 'text-muted-foreground hover:text-card-foreground'
                }`}
              >
                緊急
              </button>
              <button
                onClick={() => setFilterSeverity('warning')}
                className={`px-3 py-1.5 text-xs rounded transition-colors ${
                  filterSeverity === 'warning' ? 'bg-amber-600 text-white' : 'text-muted-foreground hover:text-card-foreground'
                }`}
              >
                警告
              </button>
              <button
                onClick={() => setFilterSeverity('info')}
                className={`px-3 py-1.5 text-xs rounded transition-colors ${
                  filterSeverity === 'info' ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:text-card-foreground'
                }`}
              >
                情報
              </button>
            </div>

            <label className="flex items-center gap-2 px-4 py-2.5 bg-background border border-border rounded-lg cursor-pointer hover:bg-accent transition-colors">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
              />
              <Archive className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
            </label>
          </div>
        </div>

        {/* Alert Cards Grid */}
        {filteredAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-muted/30 rounded-full flex items-center justify-center mb-4">
              <Bell className="w-10 h-10 text-muted-foreground/50" strokeWidth={1.5} />
            </div>
            <p className="text-muted-foreground text-sm">アラートはありません</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAlerts.map((alert) => {
              const Icon = getTypeIcon(alert.type);
              const styles = getSeverityStyles(alert.severity);
              const isExpanded = selectedAlertId === alert.id;
              
              return (
                <div
                  key={alert.id}
                  className={`bg-background border rounded-xl transition-all overflow-hidden ${
                    alert.isRead ? 'border-border' : 'border-primary/30 shadow-sm shadow-primary/10'
                  }`}
                >
                  {/* Card Header - Clickable */}
                  <button
                    onClick={() => {
                      setSelectedAlertId(isExpanded ? null : alert.id);
                      handleMarkAsRead(alert.id);
                    }}
                    className="w-full p-4 text-left hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`flex-shrink-0 w-10 h-10 rounded-lg ${styles.badge} border flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 ${styles.icon}`} strokeWidth={2} />
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2">
                            {!alert.isRead && (
                              <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                            )}
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${styles.badge}`}>
                              {getTypeLabel(alert.type)}
                            </span>
                            {alert.severity === 'critical' && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                                緊急
                              </span>
                            )}
                          </div>
                          {alert.daysOverdue && (
                            <span className="text-xs text-red-600 font-medium flex-shrink-0">
                              {alert.daysOverdue}日超過
                            </span>
                          )}
                        </div>
                        
                        <h3 className="text-sm font-medium text-card-foreground mb-1">
                          {alert.title}
                        </h3>
                        
                        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                          {alert.description}
                        </p>
                        
                        <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                          <div className="flex items-center gap-1">
                            <Building2 className="w-3 h-3" strokeWidth={2} />
                            <span className="font-medium text-card-foreground">{alert.clientName}</span>
                          </div>
                          <span>•</span>
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3" strokeWidth={2} />
                            <span>{alert.assignee}</span>
                          </div>
                          <span>•</span>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" strokeWidth={2} />
                            <span>{alert.deadline}</span>
                          </div>
                        </div>
                      </div>

                      {/* Expand Icon */}
                      <ChevronRight 
                        className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform ${
                          isExpanded ? 'rotate-90' : ''
                        }`} 
                        strokeWidth={2} 
                      />
                    </div>
                  </button>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-border">
                      <div className="pt-4 space-y-4">
                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-card rounded-lg">
                            <span className="text-xs text-muted-foreground block mb-1">プロジェクト</span>
                            <span className="text-sm text-card-foreground font-medium">{alert.projectName}</span>
                          </div>
                          <div className="p-3 bg-card rounded-lg">
                            <span className="text-xs text-muted-foreground block mb-1">重要度</span>
                            <span className={`text-sm font-medium ${
                              alert.severity === 'critical' ? 'text-red-600' :
                              alert.severity === 'warning' ? 'text-amber-600' : 'text-blue-600'
                            }`}>
                              {alert.severity === 'critical' ? '緊急' :
                               alert.severity === 'warning' ? '警告' : '情報'}
                            </span>
                          </div>
                        </div>

                        {/* Recommended Action */}
                        <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                          <h4 className="text-xs font-medium text-blue-900 mb-1 flex items-center gap-1">
                            <Target className="w-3 h-3" strokeWidth={2} />
                            推奨アクション
                          </h4>
                          <p className="text-xs text-blue-700 leading-relaxed">
                            {alert.type === 'overdue' && '期限を過ぎたタスクを完了するか、新しい期限を設定してください。'}
                            {alert.type === 'no-reply' && 'クライアントにフォローアップメールを送信することを推奨します。'}
                            {alert.type === 'stagnant' && 'プロジェクトのステータスを更新し、次のステップを明確にしてください。'}
                            {alert.type === 'pending-approval' && '承認者に確認を促すか、承認プロセスを確認してください。'}
                            {alert.type === 'contract-renewal' && '契約更新の手続きを開始し、必要な書類を準備してください。'}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleArchive(alert.id);
                            }}
                            className="flex-1 px-4 py-2 bg-background hover:bg-accent border border-border rounded-lg text-sm text-card-foreground transition-colors flex items-center justify-center gap-2"
                          >
                            <Archive className="w-4 h-4" strokeWidth={2} />
                            アーカイブ
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(alert.id);
                            }}
                            className="px-4 py-2 bg-background hover:bg-red-50 border border-border hover:border-red-200 rounded-lg text-sm text-red-600 transition-colors flex items-center justify-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={2} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}