import { useState, useEffect } from 'react';
import { 
  executeDashboardQuery,
  loadDashboardQueryInput,
  getCurrentUserContext,
  type AlertItem,
} from '../core/application';
import { OpsDevPanel } from './dev/OpsDevPanel';

interface SupportDashboardProps {
  onNavigate?: (view: string) => void;
}

export function SupportDashboard({ onNavigate }: SupportDashboardProps) {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        // ✅ getCurrentUserContext()経由でcurrentUser取得（storage優先）
        const currentUser = getCurrentUserContext();
        if (!currentUser) return;

        // ✅ Hotfix: loadDashboardQueryInput()経由で入力組み立て（Application層に集約）
        const input = await loadDashboardQueryInput({
          role: currentUser.role,
          userId: currentUser.id,
        });

        const queryResult = executeDashboardQuery(input);
        
        setAlerts(queryResult.alerts || []);
      } catch (error) {
        console.error('[SupportDashboard] Failed to load alerts:', error);
        setAlerts([]);
      }
    };
    
    loadDashboard();
  }, []);

  return (
    <div className="space-y-6">
      {/* ヘッダ */}
      <div>
        <h1 className="text-2xl font-semibold text-card-foreground">Support Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">サポート担当のクライアント管理</p>
      </div>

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

      {/* Support KPI/カードは別タスク（今回はalerts表示のみ） */}
      <div className="bg-card border border-border rounded-xl p-6">
        <p className="text-sm text-muted-foreground">Support KPI/カードは別タスクで実装予定です。</p>
      </div>

      <OpsDevPanel />
    </div>
  );
}
