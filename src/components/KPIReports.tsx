import { TrendingUp, TrendingDown, Target, DollarSign, Users, Award, Calendar, ArrowUpRight, ArrowDownRight, Minus, ChevronRight, BarChart3, PieChart, Activity, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getCurrentUser, getAllUsers } from '../utils/mockDatabase';
import { getAllClients } from '../utils/clientData';
import { getAllContracts } from '../utils/contractData';
import { CLIENT_STAGE } from '../core/modules/clients/domain/constants/status';
import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
import { executeDashboardQuery } from '../core/application/query/DashboardQueryService';
import { executeOrganizationQuery } from '../core/application'; // RM-ORG-001: OrganizationQueryService追加

interface KPIMetric {
  id: string;
  name: string;
  value: number | string;
  target: number;
  unit: string;
  change: number; // percentage change from last period
  trend: 'up' | 'down' | 'stable';
  category: 'revenue' | 'sales' | 'client' | 'activity';
}

interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  deals: number;
  revenue: number;
  targetAchievement: number; // percentage
  rank: number;
}

type ViewTab = 'personal' | 'organization';

export function KPIReports() {
  const [activeTab, setActiveTab] = useState<ViewTab>('personal');
  const [selectedPeriod, setSelectedPeriod] = useState<'month' | 'quarter' | 'year'>('month');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'revenue' | 'sales' | 'client' | 'activity'>('all');
  const [personalMetrics, setPersonalMetrics] = useState<KPIMetric[]>([]);
  const [organizationMetrics, setOrganizationMetrics] = useState<KPIMetric[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  useEffect(() => {
    loadPersonalMetrics();
    loadOrganizationMetrics();
    
    // LocalStorageの変更を監視
    const handleStorageChange = () => {
      console.log('[KPIReports] LocalStorage変更を検知 - データ再読み込み');
      loadPersonalMetrics();
      loadOrganizationMetrics();
    };
    
    // カスタムイベントを監視
    const handleClientAdded = () => {
      console.log('[KPIReports] クライアント追加イベントを検知');
      loadPersonalMetrics();
      loadOrganizationMetrics();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('client-added', handleClientAdded as EventListener);
    
    // 定期的にリロード（1秒ごと）
    const intervalId = setInterval(() => {
      loadPersonalMetrics();
      loadOrganizationMetrics();
    }, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('client-added', handleClientAdded as EventListener);
      clearInterval(intervalId);
    };
  }, [selectedPeriod]);

  const loadPersonalMetrics = () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      setPersonalMetrics([]);
      return;
    }

    const allClients = getAllClients();
    const allContracts = getAllContracts();
    
    // ✅ CP3: QueryService経由でKPI計算（UI内集計禁止）
    const queryResult = executeDashboardQuery({
      user: {
        id: currentUser.id,
        role: currentUser.role as any, // UserContextに変換
        linkedClientId: (currentUser as any).linkedClientId,
      },
      clients: allClients,
      contracts: allContracts,
    });

    const { sales } = queryResult;
    
    // ✅ Mode A: 既存の表示ロジックを維持（QueryServiceの結果を使用）
    // 既存KPIは暫定的にUI内計算を残す（段階移行）
    const userClients = queryResult.visibleClients;

    // 契約済みクライアント（暫定：UI内集計、次回QueryService化予定）
    const contractedClients = userClients.filter(c => {
      const contract = allContracts.find(co => co.clientId === c.id);
      return contract && contract.status === CLIENT_STAGE.ACTIVE;
    });

    // 商談中クライアント（暫定：UI内集計、次回QueryService化予定）
    const negotiatingClients = userClients.filter(c => {
      const contract = allContracts.find(co => co.clientId === c.id);
      return contract && contract.status === CLIENT_STAGE.CONTRACTED;
    });

    // 新規見込みクライアント（契約なし）（暫定）
    const prospectClients = userClients.filter(c => {
      const contract = allContracts.find(co => co.clientId === c.id);
      return !contract;
    });

    // ✅ 総売上：QueryServiceのmrrActual使用
    const totalRevenue = sales?.mrrActual || 0;

    // 平均案件単価
    const avgContractValue = contractedClients.length > 0 
      ? totalRevenue / contractedClients.length 
      : 0;

    // 成約率（契約数 / (契約数 + 商談数)）
    const conversionRate = (contractedClients.length + negotiatingClients.length) > 0
      ? (contractedClients.length / (contractedClients.length + negotiatingClients.length)) * 100
      : 0;
    
    const metrics: KPIMetric[] = [
      {
        id: '1',
        name: '月次売上',
        value: Math.round(totalRevenue / 10000),
        target: 1500,
        unit: '万円',
        change: 15.3,
        trend: 'up',
        category: 'revenue',
      },
      {
        id: '2',
        name: '受注件数',
        value: contractedClients.length,
        target: 10,
        unit: '件',
        change: 8.5,
        trend: 'up',
        category: 'sales',
      },
      {
        id: '3',
        name: '商談成約率',
        value: Math.round(conversionRate),
        target: 75,
        unit: '%',
        change: conversionRate > 70 ? 2.1 : -2.1,
        trend: conversionRate > 70 ? 'up' : 'down',
        category: 'sales',
      },
      {
        id: '4',
        name: '新規顧客獲得',
        value: prospectClients.length,
        target: 5,
        unit: '社',
        change: 33.3,
        trend: 'up',
        category: 'client',
      },
      {
        id: '5',
        name: 'アクティブ顧客',
        value: contractedClients.length,
        target: 15,
        unit: '社',
        change: 4.4,
        trend: 'up',
        category: 'client',
      },
      {
        id: '6',
        name: '平均案件単価',
        value: Math.round(avgContractValue / 10000),
        target: 50,
        unit: '万円',
        change: 12.1,
        trend: 'up',
        category: 'revenue',
      },
      {
        id: '7',
        name: '商談数',
        value: negotiatingClients.length,
        target: 8,
        unit: '件',
        change: 0,
        trend: 'stable',
        category: 'activity',
      },
      {
        id: '8',
        name: '総クライアント数',
        value: userClients.length,
        target: 20,
        unit: '社',
        change: 3.4,
        trend: 'up',
        category: 'client',
      },
    ];

    setPersonalMetrics(metrics);
  };

  const loadOrganizationMetrics = () => {
    const allUsers = getAllUsers();
    const allContracts = getAllContracts();
    const allClients = getAllClients();
    
    // ✅ RM-ORG-001: OrganizationQueryService経由で全社KPI計算（UI内集計禁止）
    const queryResult = executeOrganizationQuery({
      now: new Date(),
      clients: allClients,
      contracts: allContracts,
    });

    const { kpis } = queryResult;
    
    // ✅ Mode A: 既存の表示ロジックを維持（QueryServiceの結果を使用）
    // KPIMetric[]形式に変換（UI表示不変）
    const metrics: KPIMetric[] = [
      {
        id: '1',
        name: '全社売上',
        value: Math.round(kpis.totalMrrActual / 10000), // E-010: 全社確定MRR
        target: 5000,
        unit: '万円',
        change: 22.5,
        trend: 'up',
        category: 'revenue',
      },
      {
        id: '2',
        name: '全社契約数',
        value: kpis.totalActiveClients, // E-001: 全社アクティブクライアント数
        target: 50,
        unit: '件',
        change: 15.8,
        trend: 'up',
        category: 'sales',
      },
      {
        id: '3',
        name: 'チーム平均成約率',
        value: 72, // E-050: Defer（ハードコード維持）
        target: 75,
        unit: '%',
        change: 3.2,
        trend: 'up',
        category: 'sales',
      },
      {
        id: '4',
        name: '新規顧客獲得',
        value: kpis.newClientsThisMonth, // E-020: 今月の新規クライアント数
        target: 15,
        unit: '社',
        change: 28.5,
        trend: 'up',
        category: 'client',
      },
      {
        id: '5',
        name: '総クライアント数',
        value: kpis.totalClientCount, // E-030: 全社クライアント総数
        target: 100,
        unit: '社',
        change: 8.3,
        trend: 'up',
        category: 'client',
      },
      {
        id: '6',
        name: '平均継続率',
        value: 88, // E-070: Defer（ハードコード維持）
        target: 90,
        unit: '%',
        change: 2.1,
        trend: 'up',
        category: 'client',
      },
      {
        id: '7',
        name: '商談総数',
        value: kpis.totalContractedClients, // E-002: 全社契約済みクライアント数
        target: 30,
        unit: '件',
        change: 5.5,
        trend: 'up',
        category: 'activity',
      },
      {
        id: '8',
        name: 'チーム満足度',
        value: 92, // 未定義: Defer（ハードコード維持）
        target: 90,
        unit: '%',
        change: 4.2,
        trend: 'up',
        category: 'activity',
      },
    ];

    setOrganizationMetrics(metrics);

    // ユーザー別のランキングを生成（既存ロジック維持）
    const userStats = allUsers.map(user => {
      const userClients = allClients.filter(c => c.assignedTo === user.id || c.createdBy === user.id);
      const userContracts = userClients
        .map(c => allContracts.find(co => co.clientId === c.id))
        .filter(c => c && c.status === CLIENT_STAGE.ACTIVE);
      
      const userRevenue = userContracts.reduce((sum, c) => sum + (c?.monthlyFee || 0), 0);
      
      // 目標達成率（仮の目標: 1500万円）
      const targetRevenue = 15000000; // 1500万円
      const achievement = (userRevenue / targetRevenue) * 100;
      
      return {
        id: user.id,
        name: user.name,
        avatar: user.name.substring(0, 2).toUpperCase(),
        deals: userContracts.length,
        revenue: Math.round(userRevenue / 10000),
        targetAchievement: Math.round(achievement),
        rank: 0,
      };
    })
    .sort((a, b) => b.targetAchievement - a.targetAchievement)
    .map((member, index) => ({ ...member, rank: index + 1 }))
    .slice(0, 5); // TOP5のみ

    setTeamMembers(userStats);
  };

  const kpiMetrics = activeTab === 'personal' ? personalMetrics : organizationMetrics;

  const filteredMetrics = selectedCategory === 'all' 
    ? kpiMetrics 
    : kpiMetrics.filter(m => m.category === selectedCategory);

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return ArrowUpRight;
      case 'down':
        return ArrowDownRight;
      case 'stable':
        return Minus;
    }
  };

  const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'down':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'stable':
        return 'text-amber-600 bg-amber-50 border-amber-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'revenue':
        return DollarSign;
      case 'sales':
        return Target;
      case 'client':
        return Users;
      case 'activity':
        return Activity;
      default:
        return BarChart3;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'revenue':
        return 'bg-green-500';
      case 'sales':
        return 'bg-blue-500';
      case 'client':
        return 'bg-purple-500';
      case 'activity':
        return 'bg-amber-500';
      default:
        return 'bg-gray-500';
    }
  };

  const overallTargetAchievement = kpiMetrics.length > 0 
    ? (kpiMetrics.reduce((sum, m) => {
        const achievement = typeof m.value === 'number' ? (m.value / m.target) * 100 : 0;
        return sum + achievement;
      }, 0) / kpiMetrics.length)
    : 0;

  // トップ3メトリクスを取得
  const topRevenue = kpiMetrics.find(m => m.category === 'revenue');
  const topSales = kpiMetrics.find(m => m.category === 'sales');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-card-foreground mb-2">KPI Reports</h1>
          <p className="text-muted-foreground">
            {activeTab === 'personal' ? '自分の営業成績と目標達成状況' : 'チーム・組織全体の成績'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="px-4 py-2.5 bg-background border border-border rounded-lg text-sm text-card-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="month">今月</option>
            <option value="quarter">今四半期</option>
            <option value="year">今年度</option>
          </select>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-card border border-border rounded-2xl p-2 inline-flex gap-2">
        <button
          onClick={() => setActiveTab('personal')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
            activeTab === 'personal'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-card-foreground hover:bg-muted'
          }`}
        >
          <User className="w-4 h-4" strokeWidth={2} />
          自分
        </button>
        <button
          onClick={() => setActiveTab('organization')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
            activeTab === 'organization'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-card-foreground hover:bg-muted'
          }`}
        >
          <Users className="w-4 h-4" strokeWidth={2} />
          組織
        </button>
      </div>

      {/* Overall Achievement Summary */}
      <div className="grid grid-cols-3 gap-6">
        {/* Overall Target Achievement */}
        <div className="col-span-1 bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6 text-primary" strokeWidth={2} />
            </div>
            <div>
              <h3 className="text-sm text-muted-foreground">総合目標達成率</h3>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-bold text-card-foreground">
                  {overallTargetAchievement.toFixed(1)}
                </span>
                <span className="text-lg text-muted-foreground">%</span>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="w-full bg-white/50 rounded-full h-3">
              <div
                className="bg-primary h-3 rounded-full transition-all relative overflow-hidden"
                style={{ width: `${Math.min(overallTargetAchievement, 100)}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
              </div>
            </div>
          </div>
        </div>

        {/* Top Revenue Metric */}
        {topRevenue && (
          <div className="col-span-1 bg-gradient-to-br from-green-50 to-green-100/50 border border-green-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-700" strokeWidth={2} />
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium flex items-center gap-1">
                <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
                +{topRevenue.change}%
              </span>
            </div>
            <h3 className="text-sm text-green-700 mb-2">{topRevenue.name}</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-green-800">
                {typeof topRevenue.value === 'number' ? `¥${topRevenue.value.toLocaleString()}` : topRevenue.value}
              </span>
              <span className="text-lg text-green-600">{topRevenue.unit}</span>
            </div>
            <div className="mt-2 text-xs text-green-600">
              目標: ¥{topRevenue.target.toLocaleString()}{topRevenue.unit} ({((Number(topRevenue.value) / topRevenue.target) * 100).toFixed(1)}%)
            </div>
          </div>
        )}

        {/* Top Sales Metric */}
        {topSales && (
          <div className="col-span-1 bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 text-blue-700" strokeWidth={2} />
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${
                topSales.change >= 0 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-red-100 text-red-700'
              }`}>
                {topSales.change >= 0 ? <ArrowUpRight className="w-4 h-4" strokeWidth={2} /> : <ArrowDownRight className="w-4 h-4" strokeWidth={2} />}
                {topSales.change >= 0 ? '+' : ''}{topSales.change}%
              </span>
            </div>
            <h3 className="text-sm text-blue-700 mb-2">{topSales.name}</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-blue-800">
                {topSales.value}
              </span>
              <span className="text-lg text-blue-600">{topSales.unit}</span>
            </div>
            <div className="mt-2 text-xs text-blue-600">
              目標: {topSales.target}{topSales.unit} ({((Number(topSales.value) / topSales.target) * 100).toFixed(1)}%)
            </div>
          </div>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            selectedCategory === 'all'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-background text-muted-foreground hover:bg-accent border border-border'
          }`}
        >
          すべて
        </button>
        <button
          onClick={() => setSelectedCategory('revenue')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
            selectedCategory === 'revenue'
              ? 'bg-green-500 text-white shadow-sm'
              : 'bg-background text-muted-foreground hover:bg-accent border border-border'
          }`}
        >
          <DollarSign className="w-4 h-4" strokeWidth={2} />
          売上
        </button>
        <button
          onClick={() => setSelectedCategory('sales')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
            selectedCategory === 'sales'
              ? 'bg-blue-500 text-white shadow-sm'
              : 'bg-background text-muted-foreground hover:bg-accent border border-border'
          }`}
        >
          <Target className="w-4 h-4" strokeWidth={2} />
          営業
        </button>
        <button
          onClick={() => setSelectedCategory('client')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
            selectedCategory === 'client'
              ? 'bg-purple-500 text-white shadow-sm'
              : 'bg-background text-muted-foreground hover:bg-accent border border-border'
          }`}
        >
          <Users className="w-4 h-4" strokeWidth={2} />
          顧客
        </button>
        <button
          onClick={() => setSelectedCategory('activity')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
            selectedCategory === 'activity'
              ? 'bg-amber-500 text-white shadow-sm'
              : 'bg-background text-muted-foreground hover:bg-accent border border-border'
          }`}
        >
          <Activity className="w-4 h-4" strokeWidth={2} />
          活動
        </button>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-4 gap-4">
        {filteredMetrics.map((metric) => {
          const TrendIcon = getTrendIcon(metric.trend);
          const CategoryIcon = getCategoryIcon(metric.category);
          const achievement = typeof metric.value === 'number' ? (metric.value / metric.target) * 100 : 0;
          const isOverAchieving = achievement >= 100;

          return (
            <div
              key={metric.id}
              className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 ${getCategoryColor(metric.category)} rounded-lg flex items-center justify-center`}>
                  <CategoryIcon className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${getTrendColor(metric.trend)}`}>
                  <TrendIcon className="w-3 h-3" strokeWidth={2} />
                  {metric.change > 0 ? '+' : ''}{metric.change}%
                </span>
              </div>

              <h3 className="text-sm text-muted-foreground mb-2">{metric.name}</h3>
              
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-2xl font-bold text-card-foreground">
                  {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
                </span>
                <span className="text-sm text-muted-foreground">{metric.unit}</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">目標: {metric.target}{metric.unit}</span>
                  <span className={`font-medium ${isOverAchieving ? 'text-green-600' : 'text-amber-600'}`}>
                    {achievement.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      isOverAchieving ? 'bg-green-500' : 'bg-primary'
                    }`}
                    style={{ width: `${Math.min(achievement, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Team Performance - Only show in Organization tab */}
      {activeTab === 'organization' && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" strokeWidth={2} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-card-foreground">チーム成績ランキング</h2>
                  <p className="text-sm text-muted-foreground">各チームの目標達成状況</p>
                </div>
              </div>
            </div>
          </div>

          <div className="divide-y divide-border">
            {teamMembers.map((member) => (
              <div
                key={member.id}
                className="p-5 hover:bg-accent/50 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm ${
                    member.rank === 1 
                      ? 'bg-amber-100 text-amber-700'
                      : member.rank === 2
                      ? 'bg-slate-100 text-slate-700'
                      : member.rank === 3
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    #{member.rank}
                  </div>

                  {/* Avatar */}
                  <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary-foreground">{member.avatar}</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-card-foreground mb-1">{member.name}</h3>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{member.deals}件の契約</span>
                      <span>•</span>
                      <span>¥{member.revenue.toLocaleString()}万円</span>
                    </div>
                  </div>

                  {/* Achievement */}
                  <div className="text-right">
                    <div className={`text-lg font-bold mb-1 ${
                      member.targetAchievement >= 100 
                        ? 'text-green-600' 
                        : member.targetAchievement >= 80
                        ? 'text-amber-600'
                        : 'text-red-600'
                    }`}>
                      {member.targetAchievement}%
                    </div>
                    <div className="text-xs text-muted-foreground">目標達成率</div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-32">
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          member.targetAchievement >= 100 
                            ? 'bg-green-500' 
                            : member.targetAchievement >= 80
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(member.targetAchievement, 100)}%` }}
                      />
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={2} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Period Comparison */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-card-foreground">期間比較</h3>
            <PieChart className="w-5 h-5 text-primary" strokeWidth={2} />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-background rounded-lg">
              <div>
                <div className="text-sm text-muted-foreground mb-1">前月比</div>
                <div className="text-xl font-bold text-card-foreground">+15.3%</div>
              </div>
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-green-600" strokeWidth={2} />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-background rounded-lg">
              <div>
                <div className="text-sm text-muted-foreground mb-1">前年同月比</div>
                <div className="text-xl font-bold text-card-foreground">+28.7%</div>
              </div>
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-green-600" strokeWidth={2} />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-card-foreground">
              {activeTab === 'personal' ? '今月のハイライト' : '組織のハイライト'}
            </h3>
            <Award className="w-5 h-5 text-primary" strokeWidth={2} />
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-4 h-4 text-green-700" strokeWidth={2} />
              </div>
              <div>
                <div className="text-sm font-medium text-green-900">
                  {activeTab === 'personal' ? '目標達成率向上' : '全社売上増加'}
                </div>
                <div className="text-xs text-green-700 mt-1">
                  {activeTab === 'personal' ? '前月から15%向上しました' : '前月比22.5%増の売上を達成'}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4 text-blue-700" strokeWidth={2} />
              </div>
              <div>
                <div className="text-sm font-medium text-blue-900">
                  {activeTab === 'personal' ? '新規顧客獲得' : '全社で新規顧客増加'}
                </div>
                <div className="text-xs text-blue-700 mt-1">
                  {activeTab === 'personal' ? '今月は新規顧客を獲得しました' : '各チームで新規顧客の獲得に成功'}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Award className="w-4 h-4 text-purple-700" strokeWidth={2} />
              </div>
              <div>
                <div className="text-sm font-medium text-purple-900">
                  {activeTab === 'personal' ? '高成約率を維持' : 'トップチームが目標達成'}
                </div>
                <div className="text-xs text-purple-700 mt-1">
                  {activeTab === 'personal' ? '成約率が目標値を維持しています' : '複数チームが100%以上の達成率'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}