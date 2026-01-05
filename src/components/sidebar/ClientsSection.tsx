import { Search, Plus, Building2, User, ChevronDown, ChevronRight, Clock, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import { EmptyState, SkeletonLoader } from './EmptyStates';
import { getAllClients } from '../../utils/clientData';
import { getCurrentAuthUser } from '../../utils/auth';
import { getDataMode } from '../../utils/supabase';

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

interface ClientsSectionProps {
  onClientSelect: (clientId: string) => void;
  selectedClient: string | null;
  loading?: boolean;
  error?: string | null;
}

export function ClientsSection({ onClientSelect, selectedClient, loading, error }: ClientsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [scope, setScope] = useState<'mine' | 'team'>('mine');
  const [statusFilter, setStatusFilter] = useState<'all' | 'negotiating' | 'contracted'>('all');
  const [negotiatingExpanded, setNegotiatingExpanded] = useState(true);
  const [contractedExpanded, setContractedExpanded] = useState(true);
  const dataMode = getDataMode();

  // Mock client data
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    const fetchClients = () => {
      const authUser = getCurrentAuthUser();
      if (!authUser) return;
      
      const allClients = getAllClients();
      
      // ClientDataをClient型に変換
      const formattedClients: Client[] = allClients.map(client => {
        const isMine = authUser
          ? (dataMode === 'supabase'
            ? (client.salesRepId === authUser.id || client.directionRepId === authUser.id)
            : client.createdBy === authUser.id)
          : false;
        return ({
        id: client.id,
        companyName: client.name,
        assignee: client.contactPerson || '未割当',
        lastUpdate: client.createdAt ? new Date(client.createdAt).toLocaleDateString('ja-JP') : undefined,
        status: (client.contractStatus === 'negotiating' || client.contractStatus === 'pending') ? 'negotiating' : 'contracted',
        owner: isMine ? 'mine' : 'team',
        priority: 'medium'
      });
      });
      
      setClients(formattedClients);
    };

    fetchClients();
    
    // LocalStorageの変更を監視して自動更新
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'palss_clients' || e.key === null) {
        fetchClients();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // 定期的にデータを更新（1秒ごと）
    const intervalId = setInterval(fetchClients, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(intervalId);
    };
  }, []);

  // Filter clients
  const filteredClients = clients
    .filter(c => c.owner === scope)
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

  // Counts for all clients in scope
  const allNegotiatingCount = clients.filter(c => c.owner === scope && c.status === 'negotiating').length;
  const allContractedCount = clients.filter(c => c.owner === scope && c.status === 'contracted').length;

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-[#DC2626]';
      case 'medium':
        return 'bg-[#D97706]';
      case 'low':
        return 'bg-[#2563EB]';
      default:
        return 'bg-[#4B5563]';
    }
  };

  return (
    <div className="p-3 space-y-3">
      {/* Search Bar + Add Button */}
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" strokeWidth={2} />
          <input
            type="text"
            placeholder="クライアント名 / 担当"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0C8A5F] focus:border-transparent text-sm transition-all"
          />
        </div>
        <button className="flex items-center justify-center w-10 h-10 bg-[#0C8A5F] text-white rounded-lg hover:bg-[#0A7550] transition-all shadow-sm">
          <Plus className="w-5 h-5" strokeWidth={2} />
        </button>
      </div>

      {/* 見込み案件一覧 Header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-[#0C8A5F] rounded-lg">
        <Users className="w-5 h-5 text-white" strokeWidth={2} />
        <span className="text-white font-medium">見込み案件一覧</span>
      </div>

      {/* Tabs + Status Chips + Client List - All in one bordered box */}
      <div className="border-2 border-[#0C8A5F] rounded-lg overflow-hidden bg-white">
        {/* Tabs: MyClients / Corporation */}
        <div className="flex border-b-2 border-[#E5E7EB]">
          <button
            onClick={() => setScope('mine')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all relative ${
              scope === 'mine'
                ? 'text-[#0C8A5F]'
                : 'text-[#6B7280] hover:text-[#0C8A5F]'
            }`}
          >
            MyClients
            {scope === 'mine' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0C8A5F]" />
            )}
          </button>
          <button
            onClick={() => setScope('team')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all relative ${
              scope === 'team'
                ? 'text-[#0C8A5F]'
                : 'text-[#6B7280] hover:text-[#0C8A5F]'
            }`}
          >
            Corporation
            {scope === 'team' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0C8A5F]" />
            )}
          </button>
        </div>

        {/* Status Chips: 商談中 / 契約済 / All */}
        <div className="flex items-center gap-2 p-3 border-b border-[#E5E7EB]">
          <button
            onClick={() => setStatusFilter('negotiating')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              statusFilter === 'negotiating'
                ? 'bg-[#0C8A5F] text-white'
                : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]'
            }`}
          >
            商談中
            <span className="ml-1.5">({allNegotiatingCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter('contracted')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              statusFilter === 'contracted'
                ? 'bg-[#0C8A5F] text-white'
                : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]'
            }`}
          >
            契約済
            <span className="ml-1.5">({allContractedCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              statusFilter === 'all'
                ? 'bg-[#0C8A5F] text-white'
                : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]'
            }`}
          >
            All
            <span className="ml-1.5">({allNegotiatingCount + allContractedCount})</span>
          </button>
        </div>

        {/* Client Lists */}
        <div className="p-3 space-y-3 max-h-[400px] overflow-y-auto">
          {/* Loading State */}
          {loading && <SkeletonLoader />}

          {/* Error State */}
          {error && !loading && (
            <EmptyState type="error" message={error} />
          )}

          {/* Content */}
          {!loading && !error && (
            <>
              {/* Negotiating Section */}
              {(statusFilter === 'all' || statusFilter === 'negotiating') && negotiatingClients.length > 0 && (
                <div>
                  <button
                    onClick={() => setNegotiatingExpanded(!negotiatingExpanded)}
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-[10px] text-[#7B8794] hover:text-[#9CA3AF] transition-all uppercase tracking-wider"
                  >
                    {negotiatingExpanded ? (
                      <ChevronDown className="w-3 h-3" strokeWidth={2} />
                    ) : (
                      <ChevronRight className="w-3 h-3" strokeWidth={2} />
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
                            selectedClient === client.id
                              ? 'bg-[#0C8A5F]/20 border border-[#0C8A5F]'
                              : 'bg-[#1F2933] hover:bg-[#323F4B] border border-transparent'
                          }`}
                        >
                          {/* Line 1: Company Name + Priority */}
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-1.5 flex-1 min-w-0">
                              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#0C8A5F] to-[#059669] flex items-center justify-center text-white text-[10px] flex-shrink-0">
                                {client.companyName.charAt(0)}
                              </div>
                              <span className="text-[11px] text-white truncate">{client.companyName}</span>
                            </div>
                            {client.priority && (
                              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${getPriorityColor(client.priority)}`} />
                            )}
                          </div>

                          {/* Line 2: Assignee + Deadline */}
                          <div className="flex items-center justify-between text-[10px] text-[#9CA3AF]">
                            <div className="flex items-center gap-1">
                              <User className="w-2.5 h-2.5" strokeWidth={2} />
                              <span>{client.assignee}</span>
                            </div>
                            {client.deadline && (
                              <div className="flex items-center gap-1 text-[#D97706]">
                                <Clock className="w-2.5 h-2.5" strokeWidth={2} />
                                <span>{client.deadline}</span>
                              </div>
                            )}
                            {client.lastUpdate && !client.deadline && (
                              <span className="text-[#7B8794]">{client.lastUpdate}</span>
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
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-[10px] text-[#7B8794] hover:text-[#9CA3AF] transition-all uppercase tracking-wider"
                  >
                    {contractedExpanded ? (
                      <ChevronDown className="w-3 h-3" strokeWidth={2} />
                    ) : (
                      <ChevronRight className="w-3 h-3" strokeWidth={2} />
                    )}
                    <span>契約中 ({contractedClients.length})</span>
                  </button>

                  {contractedExpanded && (
                    <div className="mt-1 space-y-1">
                      {contractedClients.map((client) => (
                        <button
                          key={client.id}
                          onClick={() => onClientSelect(client.id)}
                          className={`w-full px-3 py-2.5 rounded-lg transition-all text-left ${
                            selectedClient === client.id
                              ? 'bg-[#0C8A5F]/20 border border-[#0C8A5F]'
                              : 'bg-[#1F2933] hover:bg-[#323F4B] border border-transparent'
                          }`}
                        >
                          {/* Line 1: Company Name */}
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#0C8A5F] to-[#059669] flex items-center justify-center text-white text-[10px] flex-shrink-0">
                              {client.companyName.charAt(0)}
                            </div>
                            <span className="text-[11px] text-white truncate flex-1">{client.companyName}</span>
                          </div>

                          {/* Line 2: Assignee + Last Update */}
                          <div className="flex items-center justify-between text-[10px] text-[#9CA3AF]">
                            <div className="flex items-center gap-1">
                              <User className="w-2.5 h-2.5" strokeWidth={2} />
                              <span>{client.assignee}</span>
                            </div>
                            {client.lastUpdate && (
                              <span className="text-[#7B8794]">更新 {client.lastUpdate}</span>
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
                <div className="px-3 py-8 text-center text-[#7B8794] text-xs">
                  {searchQuery ? '該当するクライアントがありません' : 'クライアントがありません'}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
