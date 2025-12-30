import { TrendingUp, TrendingDown, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getAllClients } from '../../utils/clientData';
import { getAllContracts } from '../../utils/contractData';
import { getCurrentUser } from '../../utils/mockDatabase';
import { CLIENT_STAGE, normalizeClientStage } from '../../core/modules/clients/domain/constants/status';

interface KPIItem {
  label: string;
  value: string;
  change: number;
  unit?: string;
}

type PeriodFilter = '今日' | '今週' | '今月';

interface KPISnapshotProps {
  onViewAllClick?: () => void;
}

export function KPISnapshot({ onViewAllClick }: KPISnapshotProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>('今月');
  const [kpiData, setKpiData] = useState<Record<PeriodFilter, KPIItem[]>>({
    '今日': [],
    '今週': [],
    '今月': [],
  });

  useEffect(() => {
    calculateKPIs();
  }, []);

  const calculateKPIs = () => {
    const currentUser = getCurrentUser();
    const allClients = getAllClients();
    const allContracts = getAllContracts();
    
    // ユーザーのクライアントのみをフィルタ
    const userClients = currentUser 
      ? allClients.filter(c => c.assignedTo === currentUser.id || c.createdBy === currentUser.id)
      : allClients;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    // 今月のデータ
    const monthContracts = allContracts.filter(c => {
      const createdDate = new Date(c.createdAt);
      return createdDate >= monthStart && c.status === 'active';
    });
    
    const monthRevenue = monthContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);
    const monthNegotiating = userClients.filter(c => {
      const contract = allContracts.find(co => co.clientId === c.id);
      return normalizeClientStage(contract?.status ?? '').stage === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED;
    }).length;
    
    const monthConversionRate = monthNegotiating > 0 
      ? Math.round((monthContracts.length / (monthContracts.length + monthNegotiating)) * 100)
      : 0;

    // 先月のデータ（比較用）
    const lastMonthContracts = allContracts.filter(c => {
      const createdDate = new Date(c.createdAt);
      return createdDate >= lastMonthStart && createdDate <= lastMonthEnd && c.status === 'active';
    });
    
    const lastMonthRevenue = lastMonthContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);

    // 変化率を計算
    const revenueChange = lastMonthRevenue > 0 
      ? Math.round(((monthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100)
      : monthRevenue > 0 ? 100 : 0;
    
    const contractChange = lastMonthContracts.length > 0
      ? Math.round(((monthContracts.length - lastMonthContracts.length) / lastMonthContracts.length) * 100)
      : monthContracts.length > 0 ? 100 : 0;

    // 今週のデータ
    const weekContracts = allContracts.filter(c => {
      const createdDate = new Date(c.createdAt);
      return createdDate >= weekStart && c.status === 'active';
    });
    
    const weekRevenue = weekContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);

    // 今日のデータ
    const todayContracts = allContracts.filter(c => {
      const createdDate = new Date(c.createdAt);
      return createdDate >= todayStart && c.status === 'active';
    });
    
    const todayRevenue = todayContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);

    setKpiData({
      '今日': [
        { label: '受注数', value: todayContracts.length.toString(), change: 100, unit: '件' },
        { label: '売上見込み', value: Math.round(todayRevenue / 10000).toString(), change: 25, unit: '万円' },
        { label: '商談数', value: userClients.filter(c => {
          const contract = allContracts.find(co => co.clientId === c.id);
          return normalizeClientStage(contract?.status ?? '').stage === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED;
        }).length.toString(), change: 15, unit: '件' },
        { label: '成約率', value: monthConversionRate.toString(), change: 10, unit: '%' },
      ],
      '今週': [
        { label: '受注数', value: weekContracts.length.toString(), change: 25, unit: '件' },
        { label: '売上見込み', value: Math.round(weekRevenue / 10000).toLocaleString(), change: 18, unit: '万円' },
        { label: '商談数', value: monthNegotiating.toString(), change: 20, unit: '件' },
        { label: '成約率', value: monthConversionRate.toString(), change: 8, unit: '%' },
      ],
      '今月': [
        { label: '受注数', value: monthContracts.length.toString(), change: contractChange, unit: '件' },
        { label: '売上見込み', value: Math.round(monthRevenue / 10000).toLocaleString(), change: revenueChange, unit: '万円' },
        { label: '商談数', value: monthNegotiating.toString(), change: 12, unit: '件' },
        { label: '成約率', value: monthConversionRate.toString(), change: 5, unit: '%' },
      ],
    });
  };

  const kpis = kpiData[selectedPeriod];

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-card-foreground">KPI Snapshot</h3>
        
        {/* Period Filter */}
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          {(['今日', '今週', '今月'] as PeriodFilter[]).map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedPeriod === period
                  ? 'bg-card text-card-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-card-foreground'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* 4カラムグリッド */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        {kpis.map((kpi, index) => (
          <div key={index} className="space-y-2">
            <div className="text-xs text-muted-foreground">{kpi.label}</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl text-card-foreground">{kpi.value}</span>
              {kpi.unit && <span className="text-sm text-muted-foreground">{kpi.unit}</span>}
            </div>
            <div className={`flex items-center gap-1 text-xs ${
              kpi.change >= 0 ? 'text-success' : 'text-destructive'
            }`}>
              {kpi.change >= 0 ? (
                <TrendingUp className="w-3 h-3" strokeWidth={2} />
              ) : (
                <TrendingDown className="w-3 h-3" strokeWidth={2} />
              )}
              <span>{Math.abs(kpi.change)}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* View All Link */}
      <button
        onClick={onViewAllClick}
        className="w-full flex items-center justify-center gap-2 p-3 rounded-lg bg-muted hover:bg-accent text-muted-foreground hover:text-card-foreground transition-all group"
      >
        <span className="text-sm">詳細を見る</span>
        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
      </button>
    </div>
  );
}
