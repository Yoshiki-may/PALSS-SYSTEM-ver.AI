import { 
  Search, 
  FileText, 
  Lightbulb, 
  BarChart3,
  MessageSquare,
  Target,
  ShieldCheck,
  TrendingUp,
  ChevronRight,
  Building2
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { getClientRepository } from '../repositories';
import { getCurrentAuthUser } from '../utils/auth';

interface PALSSAIProps {
  boardType?: 'sales' | 'direction' | 'editor' | 'creator' | 'support' | 'client';
  onNavigateToOutput?: (featureId: string, clientId: string, clientName: string) => void;
}

// Client型定義
interface Client {
  id: string;
  name: string;
  company?: string;
  salesRepId?: string;
  directionRepId?: string;
}

// Sales向けAI機能
const salesFeatures = [
  {
    id: 'research',
    icon: Search,
    title: '企業リサーチ',
    description: '業界分析、市場規模、競合調査、SNS現状診断を自動収集',
    color: '#3B82F6',
    bgColor: '#EFF6FF',
    bgColorHover: '#DBEAFE',
  },
  {
    id: 'proposal',
    icon: FileText,
    title: '提案ドラフト作成',
    description: 'ヒアリング結果から提案書、料金プラン、KPI設定を自動作成',
    color: '#0C8A5F',
    bgColor: '#E8F5F0',
    bgColorHover: '#D1EBE3',
  },
  {
    id: 'negotiation',
    icon: Lightbulb,
    title: 'アイデア作成',
    description: 'トークスクリプト、想定Q&A、成功事例マッチングを生成',
    color: '#F59E0B',
    bgColor: '#FEF3C7',
    bgColorHover: '#FDE68A',
  },
  {
    id: 'report',
    icon: BarChart3,
    title: 'レポート作成',
    description: '商談議事録、進捗レポート、フォローアップメールを作成',
    color: '#A855F7',
    bgColor: '#F3E8FF',
    bgColorHover: '#E9D5FF',
  },
];

// Direction向けAI機能
const directionFeatures = [
  {
    id: 'content',
    icon: MessageSquare,
    title: 'コンテンツ制作支援',
    description: '投稿文案、キャプション、ハッシュタグ、カレンダーを自動生成',
    color: '#A855F7',
    bgColor: '#F3E8FF',
    bgColorHover: '#E9D5FF',
  },
  {
    id: 'optimization',
    icon: Target,
    title: 'プロジェクト最適化',
    description: 'タスク優先順位、リソース配分、スケジュール最適化を提案',
    color: '#3B82F6',
    bgColor: '#EFF6FF',
    bgColorHover: '#DBEAFE',
  },
  {
    id: 'quality',
    icon: ShieldCheck,
    title: 'クオリティチェック',
    description: '投稿前レビュー、炎上リスク検知、ブランドトーン確認',
    color: '#EF4444',
    bgColor: '#FEE2E2',
    bgColorHover: '#FECACA',
  },
  {
    id: 'analysis',
    icon: TrendingUp,
    title: 'パフォーマンス分析',
    description: '投稿分析レポート、改善提案、ベストタイミング提案を生成',
    color: '#0C8A5F',
    bgColor: '#E8F5F0',
    bgColorHover: '#D1EBE3',
  },
];

export function PALSSAI({ boardType = 'sales', onNavigateToOutput }: PALSSAIProps) {
  const [selectedClient, setSelectedClient] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const clientRepo = getClientRepository();
        // 全クライアントを取得（担当者フィルタリングなし）
        const fetchedClients = await clientRepo.getAllClients();
        console.log('[PALSS AI] Fetched clients:', fetchedClients);
        setClients(fetchedClients);
      } catch (error) {
        console.error('[PALSS AI] Error fetching clients:', error);
      }
    };

    fetchClients();
  }, []);

  const filteredClients = clients.filter(client => {
    const query = searchQuery.toLowerCase();
    return (
      client.name.toLowerCase().includes(query) ||
      (client.company && client.company.toLowerCase().includes(query))
    );
  });

  const handleClientSelect = (clientId: string) => {
    setSelectedClient(clientId);
    const selectedClientData = clients.find(c => c.id === clientId);
    const displayName = selectedClientData?.company || selectedClientData?.name || '';
    setSearchQuery(displayName);
  };

  // 検索クエリが変更されたら選択をクリア
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setSearchQuery(newQuery);
    
    // 選択されたクライアント名と異なる場合は選択をクリア
    const selectedClientData = clients.find(c => c.id === selectedClient);
    const displayName = selectedClientData?.company || selectedClientData?.name || '';
    if (newQuery !== displayName) {
      setSelectedClient('');
    }
  };

  const handleFeatureClick = (featureId: string) => {
    if (!selectedClient) {
      alert('最初にクライアントを選択してください');
      return;
    }
    // TODO: Navigate to feature detail page
    console.log(`Navigate to feature: ${featureId}`);
    if (onNavigateToOutput) {
      const selectedClientData = clients.find(c => c.id === selectedClient);
      const clientName = selectedClientData?.company || selectedClientData?.name || '';
      onNavigateToOutput(featureId, selectedClient, clientName);
    }
  };

  const aiFeatures = boardType === 'direction' ? directionFeatures : salesFeatures;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#F5F5F0] via-[#F0F5F0] to-[#F8F9F7] absolute inset-0 left-0 right-0 top-0 bottom-0 p-4 sm:p-6 md:p-8 flex items-center justify-center overflow-hidden">
      {/* Background Gradient Orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] sm:w-[500px] sm:h-[500px] md:w-[600px] md:h-[600px] bg-gradient-to-br from-[#D4E8E0]/40 via-[#C8E6D7]/30 to-[#E0F2E9]/20 rounded-full blur-3xl" />
      <div className="absolute top-0 left-0 w-[200px] h-[200px] sm:w-[250px] sm:h-[250px] md:w-[300px] md:h-[300px] bg-[#E8F5F0]/20 rounded-full blur-2xl" />
      <div className="absolute bottom-0 right-0 w-[200px] h-[200px] sm:w-[250px] sm:h-[250px] md:w-[300px] md:h-[300px] bg-[#F0FFF4]/20 rounded-full blur-2xl" />
      
      <div className="w-full max-w-5xl mx-auto relative z-10 px-4">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8 md:mb-10">
          <h1 className="text-[28px] sm:text-[34px] md:text-[40px] text-[#1a1a1a] mb-2 tracking-tight">PALSS AI SYSTEM</h1>
          <p className="text-[13px] sm:text-[14px] md:text-[15px] text-[#666666]">クライアントの未来を、AIと共に描く</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8 sm:mb-12 md:mb-16">
          <div className="relative max-w-2xl mx-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="クライアントを検索して指定..."
              className="w-full px-4 sm:px-5 md:px-6 py-3 sm:py-3.5 md:py-4 pr-12 sm:pr-13 md:pr-14 bg-white/80 backdrop-blur-sm border border-[#E5E7EB] rounded-full text-[14px] sm:text-[15px] text-[#1a1a1a] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
            <button className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 bg-primary rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors">
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" strokeWidth={2} />
            </button>

            {/* Search Dropdown */}
            {searchQuery && !selectedClient && filteredClients.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-sm border border-[#E5E7EB] rounded-2xl shadow-lg overflow-hidden z-10">
                {filteredClients.map((client) => (
                  <button
                    key={client.id}
                    onClick={() => handleClientSelect(client.id)}
                    className="w-full px-4 sm:px-5 md:px-6 py-2.5 sm:py-3 text-left hover:bg-[#F8F9FA] transition-colors flex items-center gap-3"
                  >
                    <Building2 className="w-4 h-4 text-[#9CA3AF]" strokeWidth={2} />
                    <span className="text-[13px] sm:text-[14px] text-[#1a1a1a]">{client.company || client.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-10 md:mb-12 max-w-4xl mx-auto">
          {aiFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <button
                key={feature.id}
                onClick={() => handleFeatureClick(feature.id)}
                disabled={!selectedClient}
                className="bg-white/80 backdrop-blur-sm border border-[#E5E7EB] rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-10 text-center hover:shadow-xl hover:border-[#E0E0E0] hover:bg-white/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed group"
              >
                <div 
                  className="w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 mx-auto mb-4 sm:mb-5 rounded-full flex items-center justify-center transition-colors"
                  style={{ 
                    backgroundColor: feature.bgColor,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = feature.bgColorHover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = feature.bgColor;
                  }}
                >
                  <Icon className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9" strokeWidth={1.5} style={{ color: feature.color }} />
                </div>
                <h3 className="text-[15px] sm:text-[16px] md:text-[17px] text-[#1a1a1a] mb-2 sm:mb-2.5">{feature.title}</h3>
                <p className="text-[12px] sm:text-[13px] text-[#666666] leading-relaxed">
                  {feature.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Bottom Notice */}
        <div className="text-center">
          <p className="text-[12px] sm:text-[13px] text-[#999999]">
            クライアントを選択してAI機能を有効にしてください
          </p>
        </div>
      </div>
    </div>
  );
}