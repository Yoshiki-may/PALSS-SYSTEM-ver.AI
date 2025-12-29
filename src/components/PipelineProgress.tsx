import { Target, Calendar, Video, Sparkles, FileText, CheckCircle2 } from 'lucide-react';
import { 
  CLIENT_STAGE,
  LEGACY_STAGE,
  ContractStatus,
  normalizeClientStage
} from '../core/modules/clients/domain/constants/status';

// Reverse mapping: UI pipeline ID → SSOT status (for saving)
const getStatusFromUIPipelineId = (uiId: string): ContractStatus => {
  const mapping: Record<string, ContractStatus> = {
    'lead': CLIENT_STAGE.LEAD,
    'firstAppointmentScheduled': CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED,
    'firstAppointment': LEGACY_STAGE.FIRST_APPOINTMENT,
    'palssAi': LEGACY_STAGE.PALSS_AI,
    'proposal': LEGACY_STAGE.PROPOSAL,
    'contract': LEGACY_STAGE.CONTRACT,
    'negotiation': LEGACY_STAGE.NEGOTIATING,
    'active': CLIENT_STAGE.ACTIVE,
  };
  return mapping[uiId] || LEGACY_STAGE.NEGOTIATING;
};

interface PipelineProgressProps {
  clientId: string;
  pipelineStage: string;
  canEdit: boolean;
  onStageChange: (stage: string) => void;
  onSaveStage: (clientId: string, ssotStage: string) => void; // P0-2: Usecase経由での保存
}

export function PipelineProgress({
  clientId,
  pipelineStage,
  canEdit,
  onStageChange,
  onSaveStage
}: PipelineProgressProps) {
  // パイプラインステージの定義（6段階）
  // UI display only - internal values use SSOT
  const pipelineStages = [
    { id: 'lead', label: 'リード獲得', icon: Target },
    { id: 'firstAppointmentScheduled', label: '初回アポ日確定', icon: Calendar },
    { id: 'firstAppointment', label: '初回アポ', icon: Video },
    { id: 'palssAi', label: 'PALSS AI', icon: Sparkles },
    { id: 'proposal', label: '提案', icon: FileText },
    { id: 'contract', label: '契約', icon: CheckCircle2 },
  ];

  const currentStageIndex = pipelineStages.findIndex(s => s.id === pipelineStage);
  
  // P3-9: 不正なindexを安全に処理（findIndex が -1 を返す場合）
  const safeIndex = Math.max(0, currentStageIndex);

  const handleStageClick = (stageId: string) => {
    if (canEdit) {
      onStageChange(stageId);
      
      // Convert UI pipeline ID to ContractStatus, then normalize to SSOT before saving
      const statusToSave = getStatusFromUIPipelineId(stageId);
      const { stage: normalizedStage, warnings } = normalizeClientStage(statusToSave);
      
      if (warnings.length > 0) {
        warnings.forEach(w => console.warn(`[PipelineProgress] Pipeline stage save: ${w}`));
      }
      
      if (normalizedStage) {
        // Save SSOT value only (no legacy values)
        onSaveStage(clientId, normalizedStage);
      } else {
        console.warn(`[PipelineProgress] Cannot save unknown stage: ${statusToSave}`);
      }
    }
  };

  return (
    <div className="bg-card/80 backdrop-blur-xl rounded-2xl border border-border/50 p-6 shadow-lg shadow-black/5">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm text-muted-foreground flex items-center gap-2">
          <div className="w-1 h-4 bg-primary rounded-full" />
          パイプライン進捗
        </h3>
        
        {/* 改善案 #1: 進捗率表示 */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {safeIndex + 1} / {pipelineStages.length}
          </span>
          <div className="w-24 h-2 bg-border rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((safeIndex + 1) / pipelineStages.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
      
      {/* ステージボタン */}
      <div className="grid grid-cols-6 gap-3">
        {pipelineStages.map((stage, index) => {
          const StageIcon = stage.icon;
          const isActive = index <= currentStageIndex;
          const isCurrent = index === currentStageIndex;
          
          // 各ステージのカラースタイル
          let colorClasses = '';
          if (stage.id === 'lead') {
            colorClasses = isActive
              ? 'bg-gradient-to-br from-gray-500/15 to-gray-500/5 border-gray-500/30 text-gray-700'
              : 'bg-secondary/50 border-border/50 text-muted-foreground';
          } else if (stage.id === 'firstAppointmentScheduled') {
            colorClasses = isActive
              ? 'bg-gradient-to-br from-indigo-500/15 to-indigo-500/5 border-indigo-500/30 text-indigo-700'
              : 'bg-secondary/50 border-border/50 text-muted-foreground';
          } else if (stage.id === 'firstAppointment') {
            colorClasses = isActive
              ? 'bg-gradient-to-br from-blue-500/15 to-blue-500/5 border-blue-500/30 text-blue-700'
              : 'bg-secondary/50 border-border/50 text-muted-foreground';
          } else if (stage.id === 'palssAi') {
            colorClasses = isActive
              ? 'bg-gradient-to-br from-purple-500/15 to-purple-500/5 border-purple-500/30 text-purple-700'
              : 'bg-secondary/50 border-border/50 text-muted-foreground';
          } else if (stage.id === 'proposal') {
            colorClasses = isActive
              ? 'bg-gradient-to-br from-amber-500/15 to-amber-500/5 border-amber-500/30 text-amber-700'
              : 'bg-secondary/50 border-border/50 text-muted-foreground';
          } else if (stage.id === 'contract') {
            colorClasses = isActive
              ? 'bg-gradient-to-br from-primary/15 to-primary/5 border-primary/30 text-primary'
              : 'bg-secondary/50 border-border/50 text-muted-foreground';
          }
          
          return (
            <button
              key={stage.id}
              onClick={() => handleStageClick(stage.id)}
              disabled={!canEdit}
              className={`relative rounded-2xl border-2 p-4 transition-all duration-300 flex flex-col items-center gap-3 w-full ${colorClasses} ${
                isCurrent ? 'ring-2 ring-offset-2 ring-primary/50' : ''
              } ${canEdit ? 'hover:scale-105 hover:shadow-lg' : 'cursor-not-allowed opacity-60'}`}
            >
              {/* アイコン */}
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
                isActive ? 'bg-white/60 backdrop-blur-sm' : 'bg-secondary/30'
              }`}>
                <StageIcon className="w-7 h-7" strokeWidth={2.5} />
              </div>
              
              {/* ラベル */}
              <span className="text-xs text-center font-medium leading-tight">
                {stage.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}