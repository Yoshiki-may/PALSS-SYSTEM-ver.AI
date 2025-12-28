import { ArrowRight, TrendingUp, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { DetailDrawer } from '../DetailDrawer';
import { getAllClients } from '../../utils/clientData';
import { getAllContracts } from '../../utils/contractData';
import { getCurrentUser } from '../../utils/mockDatabase';

interface PipelineStage {
  id: string;
  name: string;
  count: number;
  amount: number; // in 万円
  avgDays: number;
  color: string;
}

interface PipelineStepperProps {
  onViewAllClick?: () => void;
}

export function PipelineStepper({ onViewAllClick }: PipelineStepperProps) {
  const [selectedStage, setSelectedStage] = useState<PipelineStage | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [stages, setStages] = useState<PipelineStage[]>([]);
  
  useEffect(() => {
    calculatePipelineStages();
  }, []);

  const calculatePipelineStages = () => {
    const currentUser = getCurrentUser();
    const allClients = getAllClients();
    const allContracts = getAllContracts();
    
    // ユーザーのクライアントのみをフィルタ
    const userClients = currentUser 
      ? allClients.filter(c => c.assignedTo === currentUser.id || c.createdBy === currentUser.id)
      : allClients;

    // 新しい6段階パイプライン（contractStatus）に基づいて集計
    const leadClients = userClients.filter(c => c.contractStatus === 'lead');
    const firstAppointmentScheduledClients = userClients.filter(c => c.contractStatus === 'first-appointment-scheduled');
    const firstAppointmentClients = userClients.filter(c => c.contractStatus === 'first-appointment');
    const palssAiClients = userClients.filter(c => c.contractStatus === 'palss-ai');
    const proposalClients = userClients.filter(c => c.contractStatus === 'proposal');
    const contractClients = userClients.filter(c => c.contractStatus === 'contract');

    // 金額を計算（budget or monthlyFee）
    const calculateAmount = (clients: typeof userClients) => {
      return clients.reduce((sum, c) => {
        const contract = allContracts.find(co => co.clientId === c.id);
        const amount = contract?.monthlyFee || c.budget || 0;
        return sum + amount;
      }, 0) / 10000; // 万円に変換
    };

    const pipelineStages: PipelineStage[] = [
      {
        id: 'lead',
        name: 'リード獲得',
        count: leadClients.length,
        amount: Math.round(calculateAmount(leadClients)),
        avgDays: 2,
        color: 'bg-gray-500',
      },
      {
        id: 'firstAppointmentScheduled',
        name: '初回アポ日確定',
        count: firstAppointmentScheduledClients.length,
        amount: Math.round(calculateAmount(firstAppointmentScheduledClients)),
        avgDays: 3,
        color: 'bg-indigo-500',
      },
      {
        id: 'firstAppointment',
        name: '初回アポ',
        count: firstAppointmentClients.length,
        amount: Math.round(calculateAmount(firstAppointmentClients)),
        avgDays: 5,
        color: 'bg-blue-500',
      },
      {
        id: 'palssAi',
        name: 'PALSS AI',
        count: palssAiClients.length,
        amount: Math.round(calculateAmount(palssAiClients)),
        avgDays: 4,
        color: 'bg-purple-500',
      },
      {
        id: 'proposal',
        name: '提案',
        count: proposalClients.length,
        amount: Math.round(calculateAmount(proposalClients)),
        avgDays: 7,
        color: 'bg-amber-500',
      },
      {
        id: 'contract',
        name: '契約',
        count: contractClients.length,
        amount: Math.round(calculateAmount(contractClients)),
        avgDays: 3,
        color: 'bg-green-500',
      },
    ];

    setStages(pipelineStages);
  };

  const handleStageClick = (stage: PipelineStage) => {
    setSelectedStage(stage);
    setDrawerOpen(true);
  };

  return (
    <>
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-medium text-card-foreground">Pipeline Stepper</h3>
          <span className="text-xs text-muted-foreground">営業プロセス全体</span>
        </div>

        <div className="relative">
          {/* ステージ概要 */}
          <div className="grid grid-cols-6 gap-3 mb-4">
            {stages.map((stage) => (
              <button
                key={stage.id}
                onClick={() => handleStageClick(stage)}
                className="p-3 rounded-lg border border-border hover:border-primary hover:shadow-sm transition-all group bg-card text-left"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-2 h-2 rounded-full ${stage.color}`} />
                  <span className="text-xs font-medium text-card-foreground">{stage.name}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-semibold text-card-foreground">{stage.count}</span>
                    <span className="text-xs text-muted-foreground">件</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{stage.amount.toLocaleString()}万円</div>
                  <div className="text-xs text-muted-foreground">平均{stage.avgDays}日</div>
                </div>
              </button>
            ))}
          </div>

          {/* CTA Button to Pipeline */}
          {onViewAllClick && (
            <button
              onClick={onViewAllClick}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-all group"
            >
              <span className="text-sm font-medium">Pipelineへ</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {selectedStage && (
        <DetailDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          data={{
            id: selectedStage.id,
            title: `${selectedStage.name}ステージの案件`,
            clientName: '複数のクライアント',
            status: '進行中',
            deadline: '2024/12/20',
            assignee: '営業チーム',
            type: selectedStage.name,
            priority: 'medium',
            description: `${selectedStage.name}ステージに${selectedStage.count}件の案件があります。次のアクション: 次のステージへ`,
            kpi: [
              { label: '案件数', value: `${selectedStage.count}件` },
              { label: '平均滞留日数', value: `${selectedStage.avgDays}日` },
              { label: '金額', value: `${selectedStage.amount}万円` },
            ],
            deliverables: [
              '次のステージへ進める',
              '進捗レポート',
            ],
          }}
        />
      )}
    </>
  );
}