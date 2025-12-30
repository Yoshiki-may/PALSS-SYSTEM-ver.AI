import { useState } from 'react';
import { 
  Building2, 
  Edit, 
  Save, 
  X,
  AlertCircle
} from 'lucide-react';
import { 
  CLIENT_STAGE,
  LEGACY_STAGE,
  ContractStatus,
  normalizeClientStage
} from '../core/modules/clients/domain/constants/status';
import { 
  CLIENT_DISPLAY_STATUS, 
  ClientDisplayStatus 
} from '../core/modules/clients/presentation/constants/clientDisplayStatus';
import { useClientUsecases } from '../core/modules/clients/adapters/controllers/useClientUsecases';
import type { User } from '../utils/mockDatabase';
import { mustActorId, optionalActorId } from '../types/actor';

// Contract status display mapping (UI select value → label)
const CONTRACT_STATUS_DISPLAY = {
  [CLIENT_DISPLAY_STATUS.ACTIVE]: { label: '契約済', ssotValue: CLIENT_STAGE.ACTIVE },
  [CLIENT_DISPLAY_STATUS.PENDING]: { label: '商談中', ssotValue: LEGACY_STAGE.NEGOTIATING },
  [CLIENT_DISPLAY_STATUS.PAUSED]: { label: '一時停止', ssotValue: CLIENT_STAGE.PAUSED },
} as const;

type ContractStatusDisplayKey = ClientDisplayStatus;

// Helper: Get display key from SSOT status
const getDisplayKeyFromStatus = (status: string): ContractStatusDisplayKey => {
  if (status === CLIENT_STAGE.ACTIVE || status === CLIENT_STAGE.CONTRACTED) return CLIENT_DISPLAY_STATUS.ACTIVE;
  if (status === CLIENT_STAGE.PAUSED) return CLIENT_DISPLAY_STATUS.PAUSED;
  return CLIENT_DISPLAY_STATUS.PENDING;
};

interface ClientHeaderProps {
  clientId: string;
  clientData: any;
  contract: any;
  canEdit: boolean;
  clientTemperature: 'hot' | 'warm' | 'cold';
  onTemperatureChange: (temp: 'hot' | 'warm' | 'cold') => void;
  onContractStatusChange: (newStatus: string) => void;
  allUsers: any[];
  salesUsers: any[];
  directionUsers: any[];
  currentUser?: User | null; // P2: Owner変更のactorId用（型安全）
}

export function ClientHeader({
  clientId,
  clientData,
  contract,
  canEdit,
  clientTemperature,
  onTemperatureChange,
  onContractStatusChange,
  allUsers,
  salesUsers,
  directionUsers,
  currentUser, // P2: Owner変更のactorId用
}: ClientHeaderProps) {
  // Usecase hook取得（P2: Owner変更統制、P3: name/monthlyFee変更統制）
  const { setSalesOwner, setDirectionOwner, updateClientName, updateMonthlyFee } = useClientUsecases();

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempClientName, setTempClientName] = useState('');
  const [isEditingMonthlyFee, setIsEditingMonthlyFee] = useState(false);
  const [tempMonthlyFee, setTempMonthlyFee] = useState('');
  
  // 改善案 #2: 契約ステータス変更時の確認ダイアログ
  const [showStatusConfirmDialog, setShowStatusConfirmDialog] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    displayKey: ContractStatusDisplayKey;
    label: string;
  } | null>(null);

  const handleStatusChangeRequest = (displayKey: ContractStatusDisplayKey) => {
    const newLabel = CONTRACT_STATUS_DISPLAY[displayKey].label;
    const currentLabel = CONTRACT_STATUS_DISPLAY[getDisplayKeyFromStatus(clientData.contractStatus)].label;
    
    if (newLabel === currentLabel) {
      return; // 同じステータスなので何もしない
    }
    
    setPendingStatusChange({ displayKey, label: newLabel });
    setShowStatusConfirmDialog(true);
  };

  const confirmStatusChange = () => {
    if (pendingStatusChange && contract) {
      const ssotValue = CONTRACT_STATUS_DISPLAY[pendingStatusChange.displayKey].ssotValue;
      onContractStatusChange(ssotValue);
    }
    setShowStatusConfirmDialog(false);
    setPendingStatusChange(null);
  };

  const cancelStatusChange = () => {
    setShowStatusConfirmDialog(false);
    setPendingStatusChange(null);
  };

  return (
    <>
      <div className="bg-card/80 backdrop-blur-xl rounded-2xl border border-border/50 p-8 shadow-lg shadow-black/5">
        <div className="flex items-start justify-between gap-8">
          {/* 左側：社名とロゴ */}
          <div className="flex items-start gap-6">
            {/* ロゴ */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white shadow-xl shadow-primary/30 flex-shrink-0">
              <Building2 className="w-10 h-10" strokeWidth={2} />
            </div>
            
            {/* 社名と基本情報 */}
            <div className="flex-1">
              {!isEditingName ? (
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-foreground text-2xl">{clientData.name}</h1>
                  {canEdit && (
                    <button
                      onClick={() => {
                        setIsEditingName(true);
                        setTempClientName(clientData.name);
                      }}
                      className="p-1.5 rounded-lg hover:bg-accent transition-colors"
                    >
                      <Edit className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
                    </button>
                  )}
                  
                  {/* 温度感プルダウン */}
                  <div className="flex items-center gap-2">
                    <select
                      value={clientTemperature}
                      onChange={(e) => {
                        if (canEdit) {
                          onTemperatureChange(e.target.value as 'hot' | 'warm' | 'cold');
                        }
                      }}
                      disabled={!canEdit}
                      className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${
                        clientTemperature === 'hot'
                          ? 'bg-gradient-to-br from-red-500/15 to-red-500/5 border-red-500/30 text-red-600'
                          : clientTemperature === 'warm'
                          ? 'bg-gradient-to-br from-amber-500/15 to-amber-500/5 border-amber-500/30 text-amber-600'
                          : 'bg-gradient-to-br from-blue-500/15 to-blue-500/5 border-blue-500/30 text-blue-600'
                      } ${!canEdit ? 'cursor-not-allowed opacity-60' : 'hover:scale-105 cursor-pointer'}`}
                    >
                      <option value="hot">🔥 ホット</option>
                      <option value="warm">🌡️ ウォーム</option>
                      <option value="cold">❄️ コールド</option>
                    </select>
                  </div>
                  
                  {/* ステータスプルダウン */}
                  <div className="flex items-center gap-2">
                    <select
                      value={getDisplayKeyFromStatus(clientData.contractStatus)}
                      onChange={(e) => {
                        if (canEdit && contract) {
                          handleStatusChangeRequest(e.target.value as ContractStatusDisplayKey);
                        }
                      }}
                      disabled={!canEdit}
                      className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${
                        (clientData.contractStatus === CLIENT_STAGE.ACTIVE || clientData.contractStatus === CLIENT_STAGE.CONTRACTED)
                          ? 'bg-gradient-to-br from-green-500/15 to-green-500/5 border-green-500/30 text-green-600'
                          : clientData.contractStatus === CLIENT_STAGE.PAUSED
                          ? 'bg-gradient-to-br from-gray-500/15 to-gray-500/5 border-gray-500/30 text-gray-600'
                          : 'bg-gradient-to-br from-yellow-500/15 to-yellow-500/5 border-yellow-500/30 text-yellow-600'
                      } ${!canEdit ? 'cursor-not-allowed opacity-60' : 'hover:scale-105 cursor-pointer'}`}
                    >
                      <option value={CLIENT_DISPLAY_STATUS.PENDING}>{CONTRACT_STATUS_DISPLAY[CLIENT_DISPLAY_STATUS.PENDING].label}</option>
                      <option value={CLIENT_DISPLAY_STATUS.ACTIVE}>{CONTRACT_STATUS_DISPLAY[CLIENT_DISPLAY_STATUS.ACTIVE].label}</option>
                      <option value={CLIENT_DISPLAY_STATUS.PAUSED}>{CONTRACT_STATUS_DISPLAY[CLIENT_DISPLAY_STATUS.PAUSED].label}</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={tempClientName}
                    onChange={(e) => setTempClientName(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-primary bg-background text-foreground text-xl"
                    autoFocus
                  />
                  <button
                    onClick={async () => {
                      try {
                        // P3-A: updateClientName Usecase経由（name更新）
                        // actorId optional化により、currentUser未定義でも保存継続（Mode A挙動不変）
                        // notes追加により、actorId未定義時でも変更経路追跡可能（監査性向上）
                        await updateClientName({
                          clientId,
                          name: tempClientName,
                          actorId: optionalActorId(currentUser?.id),
                          notes: 'ui:client-header'
                        });
                        
                        console.log('[ClientHeader] クライアント名が更新されました');
                        setIsEditingName(false);
                        window.location.reload();
                      } catch (error) {
                        console.error('[ClientHeader] クライアント名の更新に失敗しました:', error);
                      }
                    }}
                    className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <Save className="w-4 h-4" strokeWidth={2} />
                  </button>
                  <button
                    onClick={() => setIsEditingName(false)}
                    className="p-2 rounded-lg bg-secondary hover:bg-secondary/80"
                  >
                    <X className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>
              )}
              
              {/* 業種・担当者情報 */}
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span>{clientData.industry}</span>
                <span>•</span>
                <span>{clientData.contactPerson}</span>
                <span>•</span>
                <span>{clientData.contactEmail}</span>
              </div>
            </div>
          </div>

          {/* 右側：自社担当者と月額料金 */}
          <div className="flex items-start gap-8 flex-shrink-0">
            {/* 自社担当者 */}
            <div className="grid grid-cols-2 gap-4">
              {/* 営業担当 */}
              <div>
                <div className="text-xs text-muted-foreground mb-2">営業担当</div>
                {canEdit ? (
                  <select
                    value={clientData.salesRepId || ''}
                    onChange={async (e) => {
                      if (!currentUser) {
                        console.warn('[ClientHeader] Cannot change sales owner: no current user');
                        return;
                      }
                      
                      try {
                        // P2-1: setSalesOwner Usecase経由（owner更新 + event append）
                        await setSalesOwner({
                          clientId,
                          salesRepId: e.target.value || null,
                          actorId: mustActorId(currentUser.id)
                        });
                        
                        console.log(`[ClientHeader] Sales owner changed to: ${e.target.value || 'unassigned'}`);
                        window.location.reload();
                      } catch (error) {
                        console.error('[ClientHeader] Error changing sales owner:', error);
                      }
                    }}
                    className="px-3 py-2 rounded-lg border border-border bg-background text-foreground hover:border-primary/50 transition-colors text-sm"
                  >
                    <option value="">未設定</option>
                    {salesUsers.map(user => (
                      <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="text-sm text-foreground">
                    {allUsers.find(u => u.id === clientData.salesRepId)?.name || '未設定'}
                  </div>
                )}
              </div>
              
              {/* ディレクション担当 */}
              <div>
                <div className="text-xs text-muted-foreground mb-2">ディレクション担当</div>
                {canEdit ? (
                  <select
                    value={clientData.directionRepId || ''}
                    onChange={async (e) => {
                      if (!currentUser) {
                        console.warn('[ClientHeader] Cannot change direction owner: no current user');
                        return;
                      }
                      
                      try {
                        // P2-2: setDirectionOwner Usecase経由（owner更新 + event append）
                        await setDirectionOwner({
                          clientId,
                          directionRepId: e.target.value || null,
                          actorId: mustActorId(currentUser.id)
                        });
                        
                        console.log(`[ClientHeader] Direction owner changed to: ${e.target.value || 'unassigned'}`);
                        window.location.reload();
                      } catch (error) {
                        console.error('[ClientHeader] Error changing direction owner:', error);
                      }
                    }}
                    className="px-3 py-2 rounded-lg border border-border bg-background text-foreground hover:border-primary/50 transition-colors text-sm"
                  >
                    <option value="">未設定</option>
                    {directionUsers.map(user => (
                      <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="text-sm text-foreground">
                    {allUsers.find(u => u.id === clientData.directionRepId)?.name || '未設定'}
                  </div>
                )}
              </div>
            </div>

            {/* 月額料金 */}
            <div className="text-right">
              <div className="text-xs text-muted-foreground mb-1">月額料金</div>
              {!isEditingMonthlyFee ? (
                <div className="flex items-center gap-2 justify-end">
                  <div className="text-2xl text-foreground font-semibold">
                    ¥{contract?.monthlyFee?.toLocaleString() || '0'}
                  </div>
                  {canEdit && (
                    <button
                      onClick={() => {
                        setIsEditingMonthlyFee(true);
                        setTempMonthlyFee(String(contract?.monthlyFee || 0));
                      }}
                      className="p-1.5 rounded-lg hover:bg-accent transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 justify-end">
                  <input
                    type="number"
                    value={tempMonthlyFee}
                    onChange={(e) => setTempMonthlyFee(e.target.value)}
                    className="w-32 px-2 py-1 rounded-lg border border-primary bg-background text-foreground text-sm text-right"
                    autoFocus
                  />
                  <button
                    onClick={async () => {
                      if (!contract) {
                        console.warn('[ClientHeader] Cannot change monthly fee: no contract');
                        return;
                      }
                      
                      try {
                        // P3-B: updateMonthlyFee Usecase経由（monthlyFee更新）
                        // actorId optional化により、currentUser未定義でも保存継続（Mode A挙動不変）
                        // notes追加により、actorId未定義時でも変更経路追跡可能（監査性向上）
                        await updateMonthlyFee({
                          clientId,
                          contractId: contract.id,
                          monthlyFee: Number(tempMonthlyFee),
                          actorId: optionalActorId(currentUser?.id),
                          notes: 'ui:client-header'
                        });
                        
                        console.log('[ClientHeader] 月額料金が更新されました');
                        setIsEditingMonthlyFee(false);
                        window.location.reload();
                      } catch (error) {
                        console.error('[ClientHeader] 月額料金の更新に失敗しました:', error);
                      }
                    }}
                    className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <Save className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                  <button
                    onClick={() => setIsEditingMonthlyFee(false)}
                    className="p-1.5 rounded-lg bg-secondary hover:bg-secondary/80"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 改善案 #2: 契約ステータス変更確認ダイアログ */}
      {showStatusConfirmDialog && pendingStatusChange && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-card rounded-2xl border border-border shadow-2xl p-6 max-w-md w-full mx-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-amber-600" strokeWidth={2} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-foreground mb-2">契約ステータス変更の確認</h3>
                <p className="text-sm text-muted-foreground">
                  契約ステータスを <span className="font-semibold text-foreground">「{pendingStatusChange.label}」</span> に変更してもよろしいですか？
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={cancelStatusChange}
                className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-background text-foreground hover:bg-accent transition-all"
              >
                キャンセル
              </button>
              <button
                onClick={confirmStatusChange}
                className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
              >
                変更する
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
