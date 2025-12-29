// User-Client Linkage Manager Component (RM-025: Client roleユーザーのlinkedClientId設定UI)
// Mode B: UI追加（最小差分）
// 依存: useUserUsecases（Usecase統制）

import { useState, useEffect } from 'react';
import { Users, Link as LinkIcon, Check, AlertCircle } from 'lucide-react';
import { getAllTeamMembers, getCurrentUser } from '../utils/mockDatabase';
import { getAllClients } from '../utils/clientData';
import type { User } from '../utils/mockDatabase';
import type { ClientData } from '../utils/clientData';
import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
import { useUserUsecases } from '../core/modules/users/adapters/controllers/useUserUsecases';
import { toast } from './ui/Toast';

/**
 * User-Client Linkage Manager
 * 
 * CLIENT roleユーザーとクライアントの紐付け管理UI
 * - RM-025: linkedClientId設定機能
 * - Usecase統制（linkUserToClient経由）
 * - MEMBER_ROLE定数参照（直書き禁止）
 */
export function UserLinkageManager() {
  const { linkUserToClient } = useUserUsecases();
  const [teamMembers, setTeamMembers] = useState<User[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const members = getAllTeamMembers();
    setTeamMembers(members);
    
    const clientList = getAllClients();
    setClients(clientList);
  }, []);

  // CLIENT roleユーザーのみフィルタ
  const clientRoleUsers = teamMembers.filter(m => m.role === MEMBER_ROLE.CLIENT);

  const handleLinkChange = async (userId: string, linkedClientId: string | null) => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      toast.error('ログインユーザーが取得できません');
      return;
    }

    setIsSaving(true);
    try {
      const actorId = `user:${currentUser.id}`;
      
      await linkUserToClient({
        userId,
        linkedClientId,
        actorId,
      });

      // ローカル状態更新
      setTeamMembers(prev =>
        prev.map(m =>
          m.id === userId ? { ...m, linkedClientId } : m
        )
      );

      toast.success('クライアントリンクを更新しました');
    } catch (error) {
      console.error('[UserLinkageManager] Link error:', error);
      toast.error('クライアントリンクの更新に失敗しました');
    } finally {
      setIsSaving(false);
    }
  };

  if (clientRoleUsers.length === 0) {
    return (
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-primary" />
          <h3 className="text-lg text-card-foreground">クライアントユーザー管理</h3>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <AlertCircle className="w-4 h-4" />
          <span>CLIENT roleのユーザーが登録されていません</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-5 h-5 text-primary" />
        <h3 className="text-lg text-card-foreground">クライアントユーザー管理</h3>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        CLIENT roleユーザーを特定のクライアントに紐付けることで、そのクライアントのデータのみ閲覧可能になります。
      </p>

      <div className="space-y-3">
        {clientRoleUsers.map((user) => {
          const linkedClient = user.linkedClientId
            ? clients.find(c => c.id === user.linkedClientId)
            : null;

          return (
            <div
              key={user.id}
              className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                  {user.name.substring(0, 2)}
                </div>
                <div>
                  <div className="text-sm text-foreground font-medium">{user.name}</div>
                  <div className="text-xs text-muted-foreground">{user.email}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-muted-foreground" />
                <select
                  value={user.linkedClientId || ''}
                  onChange={(e) => {
                    const newValue = e.target.value || null;
                    handleLinkChange(user.id, newValue);
                  }}
                  disabled={isSaving}
                  className="px-3 py-1.5 text-sm border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 min-w-[200px]"
                >
                  <option value="">未リンク</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
                {linkedClient && <Check className="w-4 h-4 text-green-500" />}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}