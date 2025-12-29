import { NextAction } from './sales-board/NextAction';
import { AlertsWidget } from './sales-board/AlertsWidget';
import { KPISnapshot } from './sales-board/KPISnapshot';
import { PipelineStepper } from './sales-board/PipelineStepper';
import { WeeklyActions } from './sales-board/WeeklyActions';
import { BottleneckAnalysis } from './sales-board/BottleneckAnalysis';
import { useState, useEffect } from 'react';
import { 
  executeDashboardQuery,
  getClientEvents,
  getCurrentUserContext,
  type AlertItem,
} from '../core/application';
import { getAllClients, getAllApprovals, getAllTasks } from '../utils/clientData';
import { getAllContracts } from '../utils/contractData';

interface SalesBoardProps {
  onNavigate?: (view: string) => void;
}

export function SalesBoard({ onNavigate }: SalesBoardProps) {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        // ✅ Hotfix: getCurrentUserContext()経由でcurrentUser取得（storage優先、fallback: mock）
        const currentUser = getCurrentUserContext();
        if (!currentUser) return;

        // ✅ Hotfix: DashboardQueryInputに統一（DirectionDashboardと揃える）
        const allClients = getAllClients();
        const allContracts = getAllContracts();
        const allApprovals = getAllApprovals();
        const allTasks = getAllTasks();
        const allEvents = await getClientEvents();

        const queryResult = executeDashboardQuery({
          user: {
            id: currentUser.id,
            role: currentUser.role,
            linkedClientId: currentUser.linkedClientId,
          },
          clients: allClients,
          contracts: allContracts,
          approvals: allApprovals,
          tasks: allTasks,
          events: allEvents,
        });
        
        setAlerts(queryResult.alerts || []);
      } catch (error) {
        console.error('[SalesBoard] Failed to load alerts:', error);
        setAlerts([]);
      }
    };
    
    loadDashboard();
  }, []);

  return (
    <div className="space-y-6">
      {/* 上段：KPI 4カラムグリッド（コンパクト） */}
      <KPISnapshot onViewAllClick={() => onNavigate?.('kpi-reports')} />

      {/* Derived Alerts（Query生成、可視範囲フィルタ済み） */}
      {alerts.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-card-foreground">Alerts</h3>
            <span className="text-xs text-muted-foreground">{alerts.length}件</span>
          </div>
          <div className="space-y-3">
            {alerts.map((alert) => {
              const severityColors = {
                info: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
                warning: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
                critical: 'bg-red-500/10 text-red-600 border-red-500/20',
              };
              const colorClass = severityColors[alert.severity] || severityColors.info;

              return (
                <div
                  key={alert.id}
                  className={`border rounded-lg p-4 ${colorClass} ${alert.link ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                  onClick={() => alert.link && onNavigate?.(alert.link)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-medium mb-1">{alert.title}</div>
                      {alert.body && (
                        <div className="text-xs opacity-80">{alert.body}</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 中段：Pipeline Stepper（フル幅） */}
      <PipelineStepper onViewAllClick={() => onNavigate?.('pipeline')} />

      {/* 下段3カラム：アクション系 */}
      <div className="grid grid-cols-3 gap-6">
        <NextAction onViewAllClick={() => onNavigate?.('tasks')} />
        <AlertsWidget onViewAllClick={() => onNavigate?.('inbox-alerts')} />
        <BottleneckAnalysis />
      </div>

      {/* 最下段：Weekly Actions（フル幅） */}
      <WeeklyActions />
    </div>
  );
}
