import { useState } from 'react';
import { getClientById, updateClientTemperature, getClientPipelineStage, getClientEstimatedValue, getClientTemperature } from '../utils/clientData';
import { getClientContract } from '../utils/contractData';
import { getAllUsers, getCurrentUser } from '../utils/mockDatabase';
import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
import { 
  CLIENT_STAGE,
  LEGACY_STAGE,
  CONTRACT_STATUS,
  ContractStatus,
  getClientStageLabel,
  normalizeClientStage
} from '../core/modules/clients/domain/constants/status';
import { useClientUsecases } from '../core/modules/clients/adapters/controllers/useClientUsecases';
import { mustActorId, optionalActorId } from '../types/actor';

import { 
  Building2, 
  ArrowLeft,
  FileText,
  CheckCircle2,
  Edit
} from 'lucide-react';

// Components
import { ClientHeader } from './ClientHeader';
import { PipelineProgress } from './PipelineProgress';
import { AIUrlSection } from './AIUrlSection';
import { ClientBasicInfo } from './ClientBasicInfo';
import { ClientAssignment } from './ClientAssignment';
import { ActivityTimeline } from './ActivityTimeline';
import { SalesTaskSection } from './SalesTaskSection';

interface ClientDetailPageProps {
  clientId: string;
  fromScope?: 'mine' | 'team';
  onGenerateAIUrl?: () => void;
  onBack?: () => void;
}

// Stage mapping: contractStatus (SSOT) → UI pipeline ID (for backward compat with UI)
// UI uses different IDs ('lead', 'proposal', 'negotiation', etc.) but internally saves SSOT values
const getUIPipelineIdFromStatus = (status: string): string => {
  const mapping: Record<string, string> = {
    [CLIENT_STAGE.LEAD]: 'lead',
    [CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED]: 'firstAppointmentScheduled',
    [LEGACY_STAGE.FIRST_APPOINTMENT]: 'firstAppointment',
    [LEGACY_STAGE.PALSS_AI]: 'palssAi',
    [CLIENT_STAGE.AI_URL_ISSUED]: 'palssAi',
    [LEGACY_STAGE.PROPOSAL]: 'proposal',
    [CLIENT_STAGE.PROPOSAL_PREPARING]: 'proposal',
    [LEGACY_STAGE.CONTRACT]: 'contract',
    [CLIENT_STAGE.CONTRACTED]: 'contract',
    [LEGACY_STAGE.NEGOTIATING]: 'negotiation',
    [CLIENT_STAGE.ACTIVE]: 'active',
    [CLIENT_STAGE.PAUSED]: 'paused',
  };
  return mapping[status] || 'negotiation';
};

export function ClientDetailPage({ clientId, fromScope = 'mine', onGenerateAIUrl, onBack }: ClientDetailPageProps) {
  // Usecase hook取得（P1+P2: Stage/Owner変更統制）
  const { transitionStage } = useClientUsecases();
  
  // 共通データから取得
  const clientData = getClientById(clientId);
  
  // タスク取得
  const tasks = clientData?.tasks || [];
  
  // 契約情報取得
  const contract = getClientContract(clientId);
  
  // LocalStorageから保存されたデータを読み込み
  const savedPipelineStage = getClientPipelineStage(clientId);
  const savedEstimatedValue = getClientEstimatedValue(clientId);
  const savedTemperature = getClientTemperature(clientId);
  
  // Initialize pipeline stage (UI ID for display)
  // savedPipelineStage is likely a UI ID ('lead', 'negotiation', etc.), not SSOT value
  const initialPipelineStage = (() => {
    if (!savedPipelineStage) return 'negotiation'; // Default UI ID
    
    // Check if it's a valid UI ID (most common case)
    const validUIIds = ['lead', 'firstAppointmentScheduled', 'firstAppointment', 'palssAi', 'proposal', 'contract', 'negotiation', 'active'];
    if (validUIIds.includes(savedPipelineStage)) {
      return savedPipelineStage;
    }
    
    // Not a UI ID - might be an SSOT value, try to convert
    const uiId = getUIPipelineIdFromStatus(savedPipelineStage);
    if (uiId !== 'negotiation' || savedPipelineStage === 'negotiation') {
      return uiId;
    }
    
    // Unknown value - log warning and use default
    console.warn(`[ClientDetailPage] Unknown pipeline stage: ${savedPipelineStage}, using default 'negotiation'`);
    return 'negotiation';
  })();
  
  const [pipelineStage, setPipelineStage] = useState<string>(initialPipelineStage);
  const [clientTemperature, setClientTemperature] = useState<'hot' | 'warm' | 'cold'>(
    (savedTemperature as any) || 'warm'
  );
  const [estimatedValue, setEstimatedValue] = useState(savedEstimatedValue || 500000);

  // 全ユーザーを取得
  const allUsers = getAllUsers();
  const salesUsers = allUsers.filter(u => u.role === MEMBER_ROLE.SALES);
  const directionUsers = allUsers.filter(u => u.role === MEMBER_ROLE.DIRECTION);
  
  // 現在のユーザーを取得
  const currentUser = getCurrentUser();
  
  // 編集権限の判定: MyClientsからの遷移 かつ 自分が担当者の場合のみ編集可能
  const canEdit = fromScope === 'mine' && currentUser && clientData && (
    clientData.assignedTo === currentUser.id ||
    clientData.salesRepId === currentUser.id ||
    clientData.directionRepId === currentUser.id
  );

  // クライアントが見つからない場合
  if (!clientData) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl text-foreground mb-2">クライアントが見つかりません</h2>
          <p className="text-sm text-muted-foreground">指定されたクライアントIDが存在しません</p>
        </div>
      </div>
    );
  }

  // P1-1: 契約ステータス変更ハンドラー（transitionStage 経由）
  const handleContractStatusChange = async (newStatus: string) => {
    if (!contract || !currentUser) return;
    
    // P0-1: 保存前に必ずnormalizeしてSSOT汚染を防ぐ（二重防波堤の親側）
    const { stage: normalizedStage, warnings } = normalizeClientStage(newStatus);
    
    if (warnings.length > 0) {
      warnings.forEach(w => console.warn(`[ClientDetailPage] Contract status change: ${w}`));
    }
    
    // unknown値は保存しない（SSOT汚染防止）
    if (!normalizedStage) {
      console.error(`[ClientDetailPage] Cannot save unknown contract status: ${newStatus}`);
      return;
    }
    
    try {
      // P1-1: transitionStage Usecase経由（stage更新 + event append）
      await transitionStage({
        clientId,
        nextStage: normalizedStage,
        actorId: mustActorId(currentUser.id),
        notes: `Contract status changed via UI`
      });
      
      console.log(`[ClientDetailPage] Stage transitioned to: ${normalizedStage}`);
      
      // サイドバー更新イベントを発火
      window.dispatchEvent(new CustomEvent('contract-status-updated', {
        detail: { clientId, contractId: contract.id, newStatus: normalizedStage }
      }));
      
      // パイプラインステージも更新 (convert SSOT status to UI pipeline ID)
      const uiPipelineId = getUIPipelineIdFromStatus(normalizedStage);
      setPipelineStage(uiPipelineId);
      
      setTimeout(() => {
        window.location.reload();
      }, 300);
    } catch (error) {
      console.error('[ClientDetailPage] Error transitioning stage:', error);
    }
  };

  const handleTemperatureChange = (temp: 'hot' | 'warm' | 'cold') => {
    setClientTemperature(temp);
    updateClientTemperature(clientId, temp);
  };

  // P1-2: パイプラインステージ保存（transitionStage 経由）
  const handleSavePipelineStage = async (clientId: string, ssotStage: string) => {
    if (!currentUser) {
      console.warn('[ClientDetailPage] Cannot save pipeline stage: no current user');
      return;
    }
    
    try {
      // P1-2: transitionStage Usecase経由（stage更新 + event append）
      await transitionStage({
        clientId,
        nextStage: ssotStage,
        actorId: mustActorId(currentUser.id),
        notes: `Pipeline stage changed via UI`
      });
      
      console.log(`[ClientDetailPage] Pipeline stage transitioned to: ${ssotStage}`);
    } catch (error) {
      console.error('[ClientDetailPage] Error saving pipeline stage:', error);
    }
  };

  // PALSSヒアリング結果レポート
  const hearingReportSections = [
    { 
      id: '1', 
      title: '会社概要', 
      content: clientData.description || `${clientData.industry}業界で活躍する企業です。`
    },
    { 
      id: '2', 
      title: 'ブランド/提供価値', 
      content: `${clientData.industry}における革新的なソリューションを提供しています。`
    },
    { 
      id: '3', 
      title: '事業課題', 
      content: 'SNSでの認知度向上とエンゲージメント強化が課題です。'
    },
    { 
      id: '4', 
      title: '主要目標/成功の定義', 
      content: `フォロワー数${clientData.kpi.followers.target.toLocaleString()}人達成、エンゲージメント率${clientData.kpi.engagement.target}%以上を目指します。`
    },
    { 
      id: '5', 
      title: 'ターゲット層', 
      content: `${clientData.industry}に関心のある20-40代をメインターゲットとしています。`
    },
    { 
      id: '6', 
      title: 'コンテンツの方向性', 
      content: `${clientData.platforms.join('、')}を活用し、月${clientData.monthlyPosts}投稿を展開します。`
    },
    { 
      id: '7', 
      title: '現在のアカウント', 
      content: `現在フォロワー数${clientData.followers.toLocaleString()}人`
    },
    { 
      id: '8', 
      title: '競合の認識', 
      content: '主要競合を分析済み。差別化ポイントを明確化しました。'
    },
    { 
      id: '9', 
      title: '好みのトーン/スタイル', 
      content: 'プロフェッショナルでありながら親しみやすい印象を重視。'
    },
    { 
      id: '10', 
      title: '使用したくないテーマ', 
      content: '過度なセールス色を避け、価値提供を重視します。'
    },
    { 
      id: '11', 
      title: '法規制/タブー', 
      content: '関連法規制に準拠したコンテンツ制作を徹底します。'
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-br from-background via-background to-secondary/20 p-6">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Back Button */}
        {onBack && (
          <button
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-foreground transition-all duration-300 border-2 border-[#C8E6C9] bg-[#E8F5E9]/80 hover:bg-[#C8E6C9] hover:border-[#0C8A5F] hover:shadow-lg hover:shadow-[#C8E6C9]/50 hover:-translate-y-0.5"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" strokeWidth={2} />
            <span className="font-medium">見込み案件一覧に戻る</span>
          </button>
        )}

        {/* クライアント情報ヘッダー */}
        <div className="space-y-6">
          {/* ClientHeader Component (改善案 #2 含む) */}
          <ClientHeader
            clientId={clientId}
            clientData={clientData}
            contract={contract}
            canEdit={!!canEdit}
            clientTemperature={clientTemperature}
            onTemperatureChange={handleTemperatureChange}
            onContractStatusChange={handleContractStatusChange}
            allUsers={allUsers}
            salesUsers={salesUsers}
            directionUsers={directionUsers}
            currentUser={currentUser}
          />

          {/* PipelineProgress Component (改善案 #1 含む) */}
          <PipelineProgress
            clientId={clientId}
            pipelineStage={pipelineStage}
            canEdit={!!canEdit}
            onStageChange={setPipelineStage}
            onSaveStage={handleSavePipelineStage}
          />
        </div>

        {/* AIUrlSection Component (改善案 #5 含む) */}
        <AIUrlSection
          clientId={clientId}
          clientStage={pipelineStage}
          onGenerateAIUrl={onGenerateAIUrl}
        />

        {/* メインコンテンツ - 2カラムレイアウト */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左カラム - PALSSヒアリング結果レポート */}
          <div className="space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-card-foreground flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" strokeWidth={2} />
                  <span>PALSSヒアリング結果</span>
                </h2>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-chart-2/10">
                  <CheckCircle2 className="w-4 h-4 text-chart-2" strokeWidth={2} />
                  <span className="text-xs text-chart-2">完了</span>
                </div>
              </div>

              <div className="space-y-3 max-h-[800px] overflow-y-auto pr-2">
                {hearingReportSections.map((section) => (
                  <div
                    key={section.id}
                    className="group p-4 rounded-lg border border-border hover:border-primary/50 transition-all"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="text-sm text-foreground">{section.title}</h3>
                      {canEdit && (
                        <button className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-accent transition-all">
                          <Edit className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{section.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 右カラム - 営業活動情報 */}
          <div className="space-y-6">
            {/* ClientBasicInfo Component (改善案 #4 含む) */}
            <ClientBasicInfo
              clientId={clientId}
              clientData={clientData}
              canEdit={!!canEdit}
            />

            {/* ClientAssignment Component (RM-024: Support担当者割り当てUI) */}
            <ClientAssignment
              clientId={clientId}
              currentSalesRepId={clientData.salesRepId}
              currentDirectionRepId={clientData.directionRepId}
              currentSupportRepId={clientData.supportRepId}
              canEdit={!!canEdit}
            />

            {/* ActivityTimeline Component (改善案 #3 含む) */}
            <ActivityTimeline />

            {/* SalesTaskSection Component */}
            <SalesTaskSection
              clientId={clientId}
              clientName={clientData.name}
              pipelineStage={pipelineStage}
              canEdit={!!canEdit}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
