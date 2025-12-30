import { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Users, 
  CheckCircle2, 
  Clock, 
  Pause, 
  AlertCircle, 
  Instagram, 
  MoreVertical, 
  TrendingUp, 
  Mail, 
  Phone, 
  MapPin, 
  ChevronRight,
  Target,
  Calendar,
  Sparkles,
  FileText,
  Bell,
  AlertTriangle,
  Flame
} from 'lucide-react';
import { AddClientModal, NewClientData } from './AddClientModal';
import { getAllClients, ClientData, getSalesActionTasks, getNextAction } from '../utils/clientData';
import { addClient as addDBClient, getCurrentUser } from '../utils/mockDatabase';
import { addContract } from '../utils/contractData';
import { 
  getContractStatusLabel, 
  getLegacyContractStatusOptions,
  CLIENT_STAGE,
  normalizeClientStage
} from '../core/modules/clients/domain/constants/status';
import { 
  CLIENT_DISPLAY_STATUS, 
  ClientDisplayStatus 
} from '../core/modules/clients/presentation/constants/clientDisplayStatus';
import { 
  PIPELINE_FILTER_ID, 
  PipelineFilterId 
} from '../core/modules/clients/presentation/constants/pipelineFilterId';

interface Client {
  id: string;
  name: string;
  avatar: string;
  instagramHandle: string;
  contractStatus: ClientDisplayStatus;
  originalContractStatus?: string; // 元のcontractStatusを保持
  industry: string;
  followers: number;
  engagement: number;
  monthlyFee: number;
  startDate: string;
  contactPerson: string;
  email: string;
  phone: string;
  location: string;
  lastActivity: string;
  nextMeeting?: string;
}

interface ClientsProps {
  onClientSelect?: (clientId: string, fromScope?: 'mine' | 'team') => void;
}

// 共通データからClientsコンポーネント用のデータ形式に変換
const convertToClientFormat = (clientData: ClientData): Client => {
  try {
    // contractStatus を適切にマッピング
    let contractStatus: ClientDisplayStatus = CLIENT_DISPLAY_STATUS.PENDING;
    const { stage: normalizedStage } = normalizeClientStage(clientData.contractStatus);
    const effectiveStage = normalizedStage ?? CLIENT_STAGE.LEAD;

    if (effectiveStage === CLIENT_STAGE.ACTIVE || effectiveStage === CLIENT_STAGE.CONTRACTED) {
      contractStatus = CLIENT_DISPLAY_STATUS.ACTIVE;
    } else if (effectiveStage === CLIENT_STAGE.PAUSED) {
      contractStatus = CLIENT_DISPLAY_STATUS.PAUSED;
    } else {
      contractStatus = CLIENT_DISPLAY_STATUS.PENDING;
    }
    
    return {
      id: clientData.id,
      name: clientData.name,
      avatar: clientData.initials,
      instagramHandle: clientData.platforms?.includes('Instagram') 
        ? '@' + clientData.name.toLowerCase().replace(/\s+/g, '_').replace(/株式会社|会社/g, '')
        : '@client',
      contractStatus: contractStatus as ClientDisplayStatus,
      originalContractStatus: clientData.contractStatus, // 元のcontractStatusを保持
      industry: clientData.industry || '未設定',
      followers: clientData.followers || 0,
      engagement: clientData.engagement || 0,
      monthlyFee: 280000, // デフォルト値
      startDate: clientData.contractStart ? clientData.contractStart.replace(/\./g, '-') : new Date().toISOString().split('T')[0],
      contactPerson: clientData.contactPerson || '未設定',
      email: clientData.contactEmail || '未設定',
      phone: clientData.contactPhone || '未設定',
      location: clientData.address || '東京都',
      lastActivity: '2時間前',
    };
  } catch (error) {
    console.error('[Clients] クライアントデータ変換エラー:', error, clientData);
    // エラーが発生しても最低限のデータを返す
    return {
      id: clientData.id || 'unknown',
      name: clientData.name || '不明なクライアント',
      avatar: clientData.initials || '??',
      instagramHandle: '@unknown',
      contractStatus: CLIENT_DISPLAY_STATUS.PENDING,
      industry: clientData.industry || '未設定',
      followers: 0,
      engagement: 0,
      monthlyFee: 0,
      startDate: new Date().toISOString().split('T')[0],
      contactPerson: '未設定',
      email: '未設定',
      phone: '未設定',
      location: '未設定',
      lastActivity: '-',
    };
  }
};

export function Clients({ onClientSelect }: ClientsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ClientDisplayStatus>('all');
  const [pipelineFilter, setPipelineFilter] = useState<PipelineFilterId>(PIPELINE_FILTER_ID.ALL);
  const [sortBy, setSortBy] = useState<'name' | 'followers' | 'engagement' | 'startDate'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showAddModal, setShowAddModal] = useState(false);
  const [scope, setScope] = useState<'mine' | 'team'>('mine');
  
  // 共通データから取得して変換（常に最新のデータを取得）
  const [clientsList, setClientsList] = useState<Client[]>([]);
  
  // useEffectでマウント時とLocalStorage変更時にデータを再取得
  useEffect(() => {
    const loadClients = () => {
      console.log('[Clients] クライアントデータを読み込み中...');
      const allClients = getAllClients();
      console.log('[Clients] getAllClients()の結果:', allClients.length, '件');
      
      // 現在のユーザー情報を取得
      const currentUser = getCurrentUser();
      console.log('[Clients] 現在のユーザー:', currentUser);
      
      // scopeに応じてフィルタリング
      let displayClients;
      if (scope === 'mine') {
        // MyClients: 担当者フィルタリング
        displayClients = currentUser 
          ? allClients.filter(client => {
              const isAssigned = client.assignedTo === currentUser.id ||
                                client.salesRepId === currentUser.id ||
                                client.directionRepId === currentUser.id;
              
              if (isAssigned) {
                console.log('[Clients] 担当クライアント:', {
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
      } else {
        // Corporation: 全クライアントを表示
        displayClients = allClients;
      }
      
      const commonClients = displayClients.map((client, index) => {
        console.log(`[Clients] クライアント ${index + 1}/${displayClients.length}:`, {
          id: client.id,
          name: client.name,
          contractStatus: client.contractStatus
        });
        return convertToClientFormat(client);
      });
      
      console.log('[Clients] 変換後のクライアント数:', commonClients.length);
      setClientsList(commonClients);
    };
    
    loadClients();
    
    // LocalStorageの変更を監視（同じタブ内での変更も検知）
    const handleStorageChange = (e: StorageEvent) => {
      console.log('[Clients] LocalStorage変更を検知:', e.key);
      if (e.key === 'palss_clients' || e.key === null) {
        loadClients();
      }
    };
    
    // カスタムイベントを監視（同じタブ内でのクライアント追加を検知）
    const handleClientAdded = () => {
      console.log('[Clients] クライアント追加イベントを検知');
      loadClients();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('client-added', handleClientAdded as EventListener);
    
    // 定期的にリロード（1秒ごと）
    const intervalId = setInterval(() => {
      const currentLength = clientsList.length;
      const allClients = getAllClients();
      if (allClients.length !== currentLength) {
        console.log('[Clients] クライアント数の変化を検知:', currentLength, '→', allClients.length);
        loadClients();
      }
    }, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('client-added', handleClientAdded as EventListener);
      clearInterval(intervalId);
    };
  }, [clientsList.length, scope]);
  
  const [newClient, setNewClient] = useState({
    name: '',
    instagramHandle: '',
    industry: '',
    contactPerson: '',
    email: '',
    phone: '',
    location: '',
    contractStatus: CLIENT_DISPLAY_STATUS.PENDING as ClientDisplayStatus,
    monthlyFee: 0,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case CLIENT_DISPLAY_STATUS.ACTIVE:
        return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30';
      case CLIENT_DISPLAY_STATUS.PENDING:
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950/30';
      case CLIENT_DISPLAY_STATUS.PAUSED:
        return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/30';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case CLIENT_DISPLAY_STATUS.ACTIVE:
        return <CheckCircle2 className="w-3.5 h-3.5" />;
      case CLIENT_DISPLAY_STATUS.PENDING:
        return <Clock className="w-3.5 h-3.5" />;
      case CLIENT_DISPLAY_STATUS.PAUSED:
        return <Pause className="w-3.5 h-3.5" />;
      default:
        return <AlertCircle className="w-3.5 h-3.5" />;
    }
  };

  // ✅ ステータスラベル取得を定数ベースに変更（Step 1: Status定数化）
  // 旧実装削除: getStatusLabel関数内のswitch文による日本語ハードコード
  // 新実装: constants/status.tsから取得
  const getStatusLabel = getContractStatusLabel;

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatCurrency = (amount: number): string => {
    return '¥' + amount.toLocaleString();
  };

  const handleAddClient = (newClientData: NewClientData) => {
    if (!newClientData.name || !newClientData.contactPerson) {
      return; // Validation
    }

    // 現在のユーザーを取得
    const currentUser = getCurrentUser();
    if (!currentUser) {
      console.error('ユーザーが見つかりません');
      return;
    }

    // LocalStorageに保存
    const dbStatus = newClientData.contractStatus === 'active' ? 'active' : 'pending';
    
    // monthlyFeeを数値に変換（「未定」の場合は0）
    const feeValue = typeof newClientData.monthlyFee === 'number' 
      ? newClientData.monthlyFee 
      : newClientData.monthlyFee === '未定' ? 0 : parseInt(newClientData.monthlyFee) || 0;
    
    // クライアントを追加した人が必ず担当者として設定される
    const newDBClient = addDBClient({
      name: newClientData.contactPerson,
      company: newClientData.name,
      status: dbStatus,
      assignedTo: currentUser.id,
      createdBy: currentUser.id,
      industry: newClientData.industry,
      budget: feeValue,
      notes: `Email: ${newClientData.email || '未登録'}\n電話: ${newClientData.phone}\n住所: ${newClientData.location}`,
    });

    console.log('[Clients] 新規クライアント作成:', { 
      clientId: newDBClient.id, 
      name: newDBClient.company,
      assignedTo: currentUser.name,
      contractStatus: newClientData.contractStatus
    });

    // 契約データも作成
    const normalizedContractStage = normalizeClientStage(newClientData.contractStatus).stage ?? CLIENT_STAGE.LEAD;
    const today = new Date();
    
    addContract({
      clientId: newDBClient.id,
      status: normalizedContractStage,
      monthlyFee: feeValue,
      startDate: today.toISOString(),
      endDate: new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()).toISOString(),
      renewalDate: normalizedContractStage === CLIENT_STAGE.ACTIVE 
        ? new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()).toISOString()
        : undefined,
    });

    console.log('[Clients] 契約データ作成:', { 
      clientId: newDBClient.id, 
      contractStatus: normalizedContractStage
    });

    // ローカルステートに追加（UIの即時更新のため）
    const avatar = newClientData.name.substring(0, 2).toUpperCase();
    const startDate = new Date().toISOString().split('T')[0];

    setClientsList([
      ...clientsList,
      {
        id: newDBClient.id,
        name: newClientData.name,
        avatar: avatar,
        instagramHandle: '@' + newClientData.name.toLowerCase().replace(/\s+/g, '_'),
        contractStatus: newClientData.contractStatus as ClientDisplayStatus,
        industry: newClientData.industry,
        followers: 0,
        engagement: 0,
        monthlyFee: feeValue,
        startDate: startDate,
        contactPerson: newClientData.contactPerson,
        email: newClientData.email || '',
        phone: newClientData.phone,
        location: newClientData.location,
        lastActivity: 'たった今',
      },
    ]);

    setShowAddModal(false);

    // クライアント追加イベントを発火
    window.dispatchEvent(new Event('client-added'));

    // クライアント詳細画面に遷移
    if (onClientSelect) {
      onClientSelect(newDBClient.id, scope);
    }
  };

  // Filter and sort clients
  const filteredClients = clientsList
    .filter(client => {
      const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          client.instagramHandle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          client.industry.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || client.contractStatus === statusFilter;
      
      // パイプラインフィルターのマッピング
      let matchesPipeline = pipelineFilter === PIPELINE_FILTER_ID.ALL;
      if (!matchesPipeline && client.originalContractStatus) {
        const normalizedStage = normalizeClientStage(client.originalContractStatus).stage;
        if (pipelineFilter === PIPELINE_FILTER_ID.LEAD) {
          matchesPipeline = normalizedStage === CLIENT_STAGE.LEAD;
        } else if (pipelineFilter === PIPELINE_FILTER_ID.PROPOSAL) {
          matchesPipeline = normalizedStage === CLIENT_STAGE.PROPOSAL_PREPARING;
        } else if (pipelineFilter === PIPELINE_FILTER_ID.NEGOTIATION) {
          matchesPipeline = normalizedStage === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED;
        } else if (pipelineFilter === PIPELINE_FILTER_ID.CONTRACT) {
          matchesPipeline = normalizedStage === CLIENT_STAGE.CONTRACTED;
        } else if (pipelineFilter === PIPELINE_FILTER_ID.ACTIVE) {
          matchesPipeline = normalizedStage === CLIENT_STAGE.ACTIVE;
        }
      }
      
      return matchesSearch && matchesStatus && matchesPipeline;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'followers':
          return b.followers - a.followers;
        case 'engagement':
          return b.engagement - a.engagement;
        case 'startDate':
          return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
        default:
          return 0;
      }
    });

  console.log('[Clients] clientsList.length:', clientsList.length);
  console.log('[Clients] filteredClients.length:', filteredClients.length);
  console.log('[Clients] searchQuery:', searchQuery);
  console.log('[Clients] statusFilter:', statusFilter);

  const stats = {
    total: clientsList.length,
    active: clientsList.filter(c => c.contractStatus === CLIENT_DISPLAY_STATUS.ACTIVE).length,
    pending: clientsList.filter(c => c.contractStatus === CLIENT_DISPLAY_STATUS.PENDING).length,
    paused: clientsList.filter(c => c.contractStatus === CLIENT_DISPLAY_STATUS.PAUSED).length,
  };

  // パイプライン統計を計算（共通データのcontractStatusを使用）
  const allClientsData = getAllClients();
  const currentUser = getCurrentUser();
  
  // scopeに応じて表示対象を決定
  const relevantClientsData = scope === 'mine' && currentUser
    ? allClientsData.filter(client => 
        client.assignedTo === currentUser.id ||
        client.salesRepId === currentUser.id ||
        client.directionRepId === currentUser.id
      )
    : allClientsData;

  const pipelineStats = {
    lead: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.LEAD).length,
    firstAppointmentScheduled: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED).length,
    firstAppointment: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED).length,
    palssAi: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.AI_URL_ISSUED).length,
    proposal: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.PROPOSAL_PREPARING).length,
    contract: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.CONTRACTED).length,
  };
  
  // デバッグ: パイプライン統計の詳細をログ出力
  console.log('[Clients] パイプライン統計の詳細:', {
    lead: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.LEAD).map(c => ({ name: c.name, contractStatus: c.contractStatus })),
    firstAppointmentScheduled: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED).map(c => ({ name: c.name, contractStatus: c.contractStatus })),
    firstAppointment: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED).map(c => ({ name: c.name, contractStatus: c.contractStatus })),
    palssAi: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.AI_URL_ISSUED).map(c => ({ name: c.name, contractStatus: c.contractStatus })),
    proposal: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.PROPOSAL_PREPARING).map(c => ({ name: c.name, contractStatus: c.contractStatus })),
    contract: relevantClientsData.filter(c => normalizeClientStage(c.contractStatus).stage === CLIENT_STAGE.CONTRACTED).map(c => ({ name: c.name, contractStatus: c.contractStatus })),
  });

  // 緊急アクションを計算
  const urgentActions = relevantClientsData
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

  const pipelineStages = [
    { id: 'lead', label: 'リード獲得', icon: Target, color: 'from-gray-500 to-gray-600' },
    { id: 'firstAppointmentScheduled', label: '初回アポ日確定', icon: Calendar, color: 'from-indigo-500 to-indigo-600' },
    { id: 'firstAppointment', label: '初回アポ', icon: Users, color: 'from-blue-500 to-blue-600' },
    { id: 'palssAi', label: 'PALSS AI', icon: Sparkles, color: 'from-purple-500 to-purple-600' },
    { id: 'proposal', label: '提案', icon: FileText, color: 'from-amber-500 to-amber-600' },
    { id: 'contract', label: '契約', icon: CheckCircle2, color: 'from-primary to-primary/80' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-foreground mb-1">見込み案件一覧</h1>
          <p className="text-muted-foreground text-sm">
            全{stats.total}件のクライアント
          </p>
        </div>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors flex items-center gap-2" onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          新規クライアント
        </button>
      </div>

      {/* MyClients / Corporation Tabs */}
      <div className="flex gap-3">
        <button
          onClick={() => setScope('mine')}
          className={`flex-1 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
            scope === 'mine'
              ? 'bg-[#0C8A5F] text-white shadow-lg'
              : 'bg-[#E8F5E9] text-[#6B7280] hover:bg-[#C8E6C9]'
          }`}
        >
          MyProject
        </button>
        <button
          onClick={() => setScope('team')}
          className={`flex-1 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
            scope === 'team'
              ? 'bg-[#0C8A5F] text-white shadow-lg'
              : 'bg-[#E8F5E9] text-[#6B7280] hover:bg-[#C8E6C9]'
          }`}
        >
          Corporation
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div 
          className={`bg-card border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
            statusFilter === 'all' 
              ? 'border-primary ring-2 ring-primary/20 shadow-lg' 
              : 'border-border hover:border-primary/50'
          }`}
          onClick={() => setStatusFilter('all')}
        >
          <div className="flex items-center justify-between mb-2">
            <Users className={`w-5 h-5 ${statusFilter === 'all' ? 'text-primary' : 'text-muted-foreground'}`} />
            <span className="text-xs text-muted-foreground">全体</span>
          </div>
          <div className={`text-2xl ${statusFilter === 'all' ? 'text-primary' : 'text-foreground'}`}>
            {stats.total}
          </div>
          <div className="text-xs text-muted-foreground mt-1">総クライアント数</div>
        </div>

        <div 
          className={`bg-card border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
            statusFilter === CLIENT_DISPLAY_STATUS.ACTIVE 
              ? 'border-green-600 dark:border-green-400 ring-2 ring-green-600/20 dark:ring-green-400/20 shadow-lg' 
              : 'border-border hover:border-green-600/50 dark:hover:border-green-400/50'
          }`}
          onClick={() => setStatusFilter(CLIENT_DISPLAY_STATUS.ACTIVE)}
        >
          <div className="flex items-center justify-between mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span className="text-xs text-muted-foreground">契約済</span>
          </div>
          <div className={`text-2xl ${statusFilter === CLIENT_DISPLAY_STATUS.ACTIVE ? 'text-green-600 dark:text-green-400' : 'text-foreground'}`}>
            {stats.active}
          </div>
          <div className="text-xs text-muted-foreground mt-1">契約済</div>
        </div>

        <div 
          className={`bg-card border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
            statusFilter === CLIENT_DISPLAY_STATUS.PENDING 
              ? 'border-yellow-600 dark:border-yellow-400 ring-2 ring-yellow-600/20 dark:ring-yellow-400/20 shadow-lg' 
              : 'border-border hover:border-yellow-600/50 dark:hover:border-yellow-400/50'
          }`}
          onClick={() => setStatusFilter(CLIENT_DISPLAY_STATUS.PENDING)}
        >
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            <span className="text-xs text-muted-foreground">商談中</span>
          </div>
          <div className={`text-2xl ${statusFilter === CLIENT_DISPLAY_STATUS.PENDING ? 'text-yellow-600 dark:text-yellow-400' : 'text-foreground'}`}>
            {stats.pending}
          </div>
          <div className="text-xs text-muted-foreground mt-1">商談中</div>
        </div>

        <div 
          className={`bg-card border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
            statusFilter === CLIENT_DISPLAY_STATUS.PAUSED 
              ? 'border-gray-600 dark:border-gray-400 ring-2 ring-gray-600/20 dark:ring-gray-400/20 shadow-lg' 
              : 'border-border hover:border-gray-600/50 dark:hover:border-gray-400/50'
          }`}
          onClick={() => setStatusFilter(CLIENT_DISPLAY_STATUS.PAUSED)}
        >
          <div className="flex items-center justify-between mb-2">
            <Pause className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-xs text-muted-foreground">一時停止</span>
          </div>
          <div className={`text-2xl ${statusFilter === CLIENT_DISPLAY_STATUS.PAUSED ? 'text-gray-600 dark:text-gray-400' : 'text-foreground'}`}>
            {stats.paused}
          </div>
          <div className="text-xs text-muted-foreground mt-1">一時停止</div>
        </div>
      </div>

      {/* パイプライン概要 */}
      <div className="bg-card/80 backdrop-blur-xl rounded-2xl border border-border/50 p-6 shadow-lg shadow-black/5">
        <h3 className="text-sm text-muted-foreground mb-6 flex items-center gap-2">
          <div className="w-1 h-4 bg-primary rounded-full" />
          パイプライン進捗
        </h3>
        
        {/* 6段階のパイプラインカード */}
        <div className="grid grid-cols-6 gap-3">
          {pipelineStages.map((stage, index) => {
            const StageIcon = stage.icon;
            const count = pipelineStats[stage.id as keyof typeof pipelineStats];
            const isSelected = pipelineFilter === stage.id;
            
            // 各ステージの背景色とアイコン背景色を定義
            let bgColor = 'bg-secondary/30';
            let iconBgColor = 'bg-gray-400';
            let textColor = 'text-foreground';
            
            if (stage.id === 'lead') {
              bgColor = 'bg-gray-100';
              iconBgColor = 'bg-gray-500';
            } else if (stage.id === 'firstAppointmentScheduled') {
              bgColor = 'bg-white';
              iconBgColor = 'bg-gray-400';
            } else if (stage.id === 'firstAppointment') {
              bgColor = 'bg-green-50';
              iconBgColor = 'bg-green-400';
            } else if (stage.id === 'palssAi') {
              bgColor = 'bg-green-50';
              iconBgColor = 'bg-green-400';
            } else if (stage.id === 'proposal') {
              bgColor = 'bg-orange-500';
              iconBgColor = 'bg-white';
              textColor = 'text-white';
            } else if (stage.id === 'contract') {
              bgColor = 'bg-green-50';
              iconBgColor = 'bg-green-400';
            }
            
            return (
              <div
                key={stage.id}
                onClick={() => setPipelineFilter(isSelected ? 'all' : stage.id as any)}
                className={`${bgColor} rounded-2xl p-4 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                  isSelected ? 'ring-2 ring-primary/50 scale-105' : ''
                }`}
              >
                <div className="flex flex-col items-center gap-3">
                  {/* アイコン */}
                  <div className={`${iconBgColor} rounded-full w-12 h-12 flex items-center justify-center`}>
                    <StageIcon className={`w-5 h-5 ${stage.id === 'proposal' ? 'text-orange-500' : 'text-white'}`} strokeWidth={2.5} />
                  </div>
                  
                  {/* ラベル */}
                  <p className={`text-xs text-center ${textColor} font-medium leading-tight`}>
                    {stage.label}
                  </p>
                  
                  {/* カウント */}
                  <p className={`text-2xl font-semibold ${textColor}`}>
                    {count}
                  </p>
                </div>
              </div>
            );
          })}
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
                onClick={() => onClientSelect && onClientSelect(item!.client.id, scope)}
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

      {/* Filters and Search */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Search */}
          <div className="flex-1 min-w-[240px]">
            <div className="relative">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="クライアント名、Instagram、業種で検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-accent border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 bg-accent border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="all">全てのステータス</option>
              {getLegacyContractStatusOptions().map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Pipeline Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={pipelineFilter}
              onChange={(e) => setPipelineFilter(e.target.value as PipelineFilterId)}
              className="px-3 py-2 bg-accent border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value={PIPELINE_FILTER_ID.ALL}>全てのステージ</option>
              <option value={PIPELINE_FILTER_ID.LEAD}>リード獲得</option>
              <option value={PIPELINE_FILTER_ID.PROPOSAL}>提案</option>
              <option value={PIPELINE_FILTER_ID.NEGOTIATION}>商談中</option>
              <option value={PIPELINE_FILTER_ID.CONTRACT}>契約</option>
              <option value={PIPELINE_FILTER_ID.ACTIVE}>運用開始</option>
            </select>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">並び替え:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-accent border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="name">名前</option>
              <option value="followers">フォロワー数</option>
              <option value="engagement">エンゲージメント率</option>
              <option value="startDate">契約開始日</option>
            </select>
          </div>
        </div>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredClients.map((client) => (
          <div
            key={client.id}
            className="bg-card border border-border rounded-xl p-5 hover:shadow-lg transition-all duration-200 cursor-pointer group"
            onClick={() => onClientSelect && onClientSelect(client.id, scope)}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground shrink-0 text-[18px]">
                  {client.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[15px] text-foreground group-hover:text-primary transition-colors truncate">
                    {client.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Instagram className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-[12px] text-muted-foreground truncate">{client.instagramHandle}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-3">
                <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg ${getStatusColor(client.contractStatus)}`}>
                  {getStatusIcon(client.contractStatus)}
                  <span className="text-[11px] whitespace-nowrap">{getStatusLabel(client.contractStatus)}</span>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-accent rounded-lg">
                  <MoreVertical className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4 pb-4 border-b border-border">
              <div>
                <div className="text-[11px] text-muted-foreground mb-1">業種</div>
                <div className="text-[13px] text-foreground">{client.industry}</div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground mb-1">契約金額</div>
                <div className="text-[13px] text-foreground font-medium">{formatCurrency(client.monthlyFee)}/月</div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground mb-1">フォロワー</div>
                <div className="text-[13px] text-foreground flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-muted-foreground" />
                  {formatNumber(client.followers)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground mb-1">エンゲージメント</div>
                <div className="text-[13px] text-foreground flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
                  {client.engagement}%
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <Users className="w-3.5 h-3.5" />
                <span>{client.contactPerson}</span>
              </div>
              <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <Mail className="w-3.5 h-3.5" />
                <span>{client.email}</span>
              </div>
              <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <Phone className="w-3.5 h-3.5" />
                <span>{client.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <MapPin className="w-3.5 h-3.5" />
                <span>{client.location}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div className="text-[11px] text-muted-foreground">
                最終活動: {client.lastActivity}
              </div>
              <button className="text-[11px] text-primary hover:text-primary/80 flex items-center gap-1 group/btn">
                詳細を見る
                <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Next Meeting Badge */}
            {client.nextMeeting && (
              <div className="mt-3 pt-3 border-t border-border">
                <div className="flex items-center gap-2 text-[11px]">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <span className="text-muted-foreground">次回ミーティング:</span>
                  <span className="text-foreground">{client.nextMeeting}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredClients.length === 0 && (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-foreground mb-2">クライアントが見つかりません</h3>
          <p className="text-sm text-muted-foreground">
            検索条件を変更するか、新しいクライアントを追加してください
          </p>
        </div>
      )}

      {/* Add Client Modal */}
      <AddClientModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddClient}
      />
    </div>
  );
}
