import { Users, Search, Plus, ChevronDown, ChevronUp, BarChart3, User, Clock, X, Building2, Mail, ChevronRight } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { AddClientModal, NewClientData } from '../../AddClientModal';
import { getAllClients, ClientData } from '../../../utils/clientData';
import { getClientContract } from '../../../utils/contractData';
import { addClient as addDBClient, getCurrentUser } from '../../../utils/mockDatabase';
import { getDataMode } from '../../../utils/supabase';
import { addContract } from '../../../utils/contractData';

interface Client {
  id: string;
  companyName: string;
  assignee: string;
  lastUpdate?: string;
  nextAction?: string;
  deadline?: string;
  status: 'negotiating' | 'contracted';
  owner: 'mine' | 'team';
  priority?: 'high' | 'medium' | 'low';
}

interface ClientsQuickViewProps {
  onClientSelect: (clientId: string) => void;
  selectedClient: string | null;
  onShowAll: () => void;
  currentView: string;
  onViewChange?: (view: string) => void;
}

export function ClientsQuickView({ 
  onClientSelect, 
  selectedClient, 
  onShowAll,
  currentView,
  onViewChange
}: ClientsQuickViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [scope, setScope] = useState<'mine' | 'team'>('mine');
  const [statusFilter, setStatusFilter] = useState<'all' | 'negotiating' | 'contracted'>('all');
  const [negotiatingExpanded, setNegotiatingExpanded] = useState(true);
  const [contractedExpanded, setContractedExpanded] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const dataMode = getDataMode();
  
  // クライアントデータを動的に生成する関数
  const generateClientsList = useCallback((): Client[] => {
    const allClientsData = getAllClients();
    const currentUser = getCurrentUser();
    
    return allClientsData.map((client, index) => {
      // 各クライアントの実際の契約を取得
      const contract = getClientContract(client.id);
      
      // 契約のstatusから動的に判定
      const contractStatus = contract?.status === 'active' ? 'contracted' : 'negotiating';
      
      // 現在のユーザーが担当者かどうかを判定
      const isMine = currentUser && (
        dataMode === 'supabase'
          ? (client.salesRepId === currentUser.id || client.directionRepId === currentUser.id)
          : (client.assignedTo === currentUser.id ||
            client.salesRepId === currentUser.id ||
            client.directionRepId === currentUser.id)
      );
      
      return {
        id: client.id,
        companyName: client.name,
        assignee: client.contactPerson,
        lastUpdate: contractStatus === 'contracted' ? '2時間前' : undefined,
        nextAction: contractStatus === 'negotiating' ? 'フォローアップ' : undefined,
        deadline: contractStatus === 'negotiating' ? '12/25' : undefined,
        status: contractStatus as 'negotiating' | 'contracted',
        owner: isMine ? 'mine' : 'team',
        priority: index === 0 ? 'high' : index === 1 ? 'medium' : index === 2 ? 'low' : undefined,
      };
    });
  }, []);
  
  // クライアントデータを変換（実際の契約データから動的に生成）
  const [clientsList, setClientsList] = useState<Client[]>(generateClientsList());

  // 契約ステータス変更イベントをリスンしてサイドバーを動的に更新
  useEffect(() => {
    const handleContractStatusUpdate = (event: CustomEvent) => {
      const { clientId, newStatus } = event.detail;
      
      console.log('[ClientsQuickView] Contract status updated:', { clientId, newStatus });
      
      // クライアントリストを再生成（最新の契約データを反映）
      const updatedClientsList = generateClientsList();
      setClientsList(updatedClientsList);
    };

    window.addEventListener('contract-status-updated' as any, handleContractStatusUpdate);

    return () => {
      window.removeEventListener('contract-status-updated' as any, handleContractStatusUpdate);
    };
  }, [generateClientsList]);

  // Filter clients
  const filteredClients = clientsList
    .filter(c => {
      // scopeフィルタリング: MyClients(mine) vs Corporation(team)
      if (scope === 'mine') {
        return c.owner === 'mine';
      } else {
        // Corporationタブでは全クライアントを表示
        return true;
      }
    })
    .filter(c => {
      if (statusFilter === 'all') return true;
      return c.status === statusFilter;
    })
    .filter(c => {
      if (!searchQuery) return true;
      return (
        c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.assignee.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

  // Group by status
  const negotiatingClients = filteredClients.filter(c => c.status === 'negotiating');
  const contractedClients = filteredClients.filter(c => c.status === 'contracted');

  // Counts for all clients in scope (scopeに応じたカウント)
  const scopedClients = clientsList.filter(c => scope === 'mine' ? c.owner === 'mine' : true);
  const allNegotiatingCount = scopedClients.filter(c => c.status === 'negotiating').length;
  const allContractedCount = scopedClients.filter(c => c.status === 'contracted').length;

  const handleAddClient = (newClientData: NewClientData) => {
    if (!newClientData.name || !newClientData.contactPerson) {
      return; // Validation
    }

    // 現在のユーザーを取得
    const currentUser = getCurrentUser();
    if (!currentUser) {
      console.error('[ClientsQuickView] ユーザーが見つかりません');
      return;
    }

    // LocalStorageに保存（Clients.tsxと同じ方法）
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

    console.log('[ClientsQuickView] 新規クライアント作成:', { 
      clientId: newDBClient.id, 
      name: newDBClient.company,
      assignedTo: currentUser.name,
      contractStatus: newClientData.contractStatus
    });

    // 契約データも作成
    const contractStatus = newClientData.contractStatus === 'active' ? 'active' : 'negotiating';
    const today = new Date();
    
    addContract({
      clientId: newDBClient.id,
      status: contractStatus,
      monthlyFee: feeValue,
      startDate: today.toISOString(),
      endDate: new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()).toISOString(),
      renewalDate: contractStatus === 'active' 
        ? new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()).toISOString()
        : undefined,
    });

    console.log('[ClientsQuickView] 契約データ作成:', { 
      clientId: newDBClient.id, 
      contractStatus: contractStatus
    });

    // クライアントリストを再生成（最新のデータを反映）
    const updatedClientsList = generateClientsList();
    setClientsList(updatedClientsList);

    // クライアント追加イベントを発火
    window.dispatchEvent(new Event('client-added'));

    setShowAddModal(false);
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-destructive';
      case 'medium':
        return 'bg-chart-4';
      case 'low':
        return 'bg-chart-2';
      default:
        return 'bg-muted';
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Client List Header Button */}
      <div className="px-2 pt-3">
        <button
          className="flex items-center gap-2 px-4 py-3 rounded-xl border-2 border-[#C8E6C9] bg-[#E8F5E9]/80 hover:bg-[#C8E6C9] hover:border-[#0C8A5F] hover:shadow-lg transition-all duration-200 group w-full"
          onClick={onShowAll}
        >
          <Users className="w-4 h-4 shrink-0" strokeWidth={2} />
          <span className="text-[14px] flex-1 text-left font-medium">見込み案件一覧</span>
          <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={2} />
        </button>
      </div>

      {/* Divider */}
      <div className="mx-4 mt-3 mb-2 border-t border-sidebar-border opacity-50" />

      {/* Search + Add Button */}
      <div className="px-3 pt-3">
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
            <input
              type="text"
              placeholder="クライアント名 / 担当"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-input-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-xs transition-all"
            />
          </div>
          <button className="flex items-center gap-1.5 px-2.5 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all text-xs" onClick={() => setShowAddModal(true)}>
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Tabs + Content Section */}
      <div className="px-3 pt-3">
        {/* Tabs (Outside the border) */}
        <div className="flex gap-2 mb-0">
          <button
            onClick={() => setScope('mine')}
            className={`flex-1 px-4 py-2.5 rounded-t-lg text-xs font-medium transition-all ${
              scope === 'mine'
                ? 'bg-[#0C8A5F] text-white'
                : 'bg-[#E8F5E9] text-[#6B7280] hover:bg-[#C8E6C9]'
            }`}
          >
            MyClients
          </button>
          <button
            onClick={() => setScope('team')}
            className={`flex-1 px-4 py-2.5 rounded-t-lg text-xs font-medium transition-all ${
              scope === 'team'
                ? 'bg-[#0C8A5F] text-white'
                : 'bg-[#E8F5E9] text-[#6B7280] hover:bg-[#C8E6C9]'
            }`}
          >
            Corporation
          </button>
        </div>

        {/* Content Box (with border) */}
        <div className="border-2 border-[#0C8A5F] rounded-b-lg rounded-tr-lg overflow-hidden bg-white" style={{
          borderTopLeftRadius: scope === 'mine' ? '0' : '0.5rem',
          borderTopRightRadius: scope === 'team' ? '0' : '0.5rem'
        }}>
          {/* Status Chips */}
          <div className="flex items-center justify-center gap-2 px-3 py-3 bg-white">
            <button
              onClick={() => setStatusFilter('negotiating')}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                statusFilter === 'negotiating'
                  ? 'bg-[#0C8A5F] text-white'
                  : 'bg-[#E8F5E9] text-[#6B7280] hover:bg-[#C8E6C9]'
              }`}
            >
              商談中
              <span className="ml-1.5">({allNegotiatingCount})</span>
            </button>
            <button
              onClick={() => setStatusFilter('contracted')}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                statusFilter === 'contracted'
                  ? 'bg-[#0C8A5F] text-white'
                  : 'bg-[#E8F5E9] text-[#6B7280] hover:bg-[#C8E6C9]'
              }`}
            >
              契約済
              <span className="ml-1.5">({allContractedCount})</span>
            </button>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                statusFilter === 'all'
                  ? 'bg-[#0C8A5F] text-white'
                  : 'bg-[#E8F5E9] text-[#6B7280] hover:bg-[#C8E6C9]'
              }`}
            >
              All
              <span className="ml-1.5">({allNegotiatingCount + allContractedCount})</span>
            </button>
          </div>

          {/* Client Lists */}
          <div className="px-3 py-3 space-y-3 max-h-[400px] overflow-y-auto bg-white border-t border-[#E5E7EB]">
            {/* Negotiating Section */}
            {(statusFilter === 'all' || statusFilter === 'negotiating') && negotiatingClients.length > 0 && (
              <div>
                <button
                  onClick={() => setNegotiatingExpanded(!negotiatingExpanded)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[10px] text-muted-foreground hover:text-foreground transition-all uppercase tracking-wider"
                >
                  {negotiatingExpanded ? (
                    <ChevronDown className="w-3 h-3" strokeWidth={2} />
                  ) : (
                    <ChevronUp className="w-3 h-3" strokeWidth={2} />
                  )}
                  <span>商談中 ({negotiatingClients.length})</span>
                </button>

                {negotiatingExpanded && (
                  <div className="mt-1 space-y-1">
                    {negotiatingClients.map((client) => (
                      <button
                        key={client.id}
                        onClick={() => onClientSelect(client.id)}
                        className={`w-full px-3 py-2.5 rounded-lg transition-all text-left ${
                          currentView === 'client-detail' && selectedClient === client.id
                            ? 'bg-primary/20 border border-primary'
                            : 'bg-secondary hover:bg-accent border border-transparent'
                        }`}
                      >
                        {/* Line 1: Company Name + Priority */}
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-1.5 flex-1 min-w-0">
                            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground text-[10px] flex-shrink-0">
                              {client.companyName.charAt(0)}
                            </div>
                            <span className="text-[11px] text-foreground truncate">{client.companyName}</span>
                          </div>
                          {client.priority && (
                            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${getPriorityColor(client.priority)}`} />
                          )}
                        </div>

                        {/* Line 2: Assignee + Deadline */}
                        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <User className="w-2.5 h-2.5" strokeWidth={2} />
                            <span>{client.assignee}</span>
                          </div>
                          {client.deadline && (
                            <div className="flex items-center gap-1 text-chart-4">
                              <Clock className="w-2.5 h-2.5" strokeWidth={2} />
                              <span>{client.deadline}</span>
                            </div>
                          )}
                          {client.lastUpdate && !client.deadline && (
                            <span className="text-muted-foreground">{client.lastUpdate}</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Contracted Section */}
            {(statusFilter === 'all' || statusFilter === 'contracted') && contractedClients.length > 0 && (
              <div>
                <button
                  onClick={() => setContractedExpanded(!contractedExpanded)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[10px] text-muted-foreground hover:text-foreground transition-all uppercase tracking-wider"
                >
                  {contractedExpanded ? (
                    <ChevronDown className="w-3 h-3" strokeWidth={2} />
                  ) : (
                    <ChevronUp className="w-3 h-3" strokeWidth={2} />
                  )}
                  <span>契約済 ({contractedClients.length})</span>
                </button>

                {contractedExpanded && (
                  <div className="mt-1 space-y-1">
                    {contractedClients.map((client) => (
                      <button
                        key={client.id}
                        onClick={() => onClientSelect(client.id)}
                        className={`w-full px-3 py-2.5 rounded-lg transition-all text-left ${
                          currentView === 'client-detail' && selectedClient === client.id
                            ? 'bg-primary/20 border border-primary'
                            : 'bg-secondary hover:bg-accent border border-transparent'
                        }`}
                      >
                        {/* Line 1: Company Name */}
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground text-[10px] flex-shrink-0">
                            {client.companyName.charAt(0)}
                          </div>
                          <span className="text-[11px] text-foreground truncate flex-1">{client.companyName}</span>
                        </div>

                        {/* Line 2: Assignee + Last Update */}
                        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <User className="w-2.5 h-2.5" strokeWidth={2} />
                            <span>{client.assignee}</span>
                          </div>
                          {client.lastUpdate && (
                            <span className="text-muted-foreground">更新 {client.lastUpdate}</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Empty State */}
            {negotiatingClients.length === 0 && contractedClients.length === 0 && (
              <div className="px-3 py-8 text-center text-muted-foreground text-xs">
                {searchQuery ? '該当するクライアントがありません' : 'クライアントがありません'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Client Modal */}
      <AddClientModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddClient}
      />
    </div>
  );
}
