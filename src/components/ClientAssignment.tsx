// Client Assignment Component (RM-024: Support担当者割り当てUI)
// Mode B: UI追加（最小差分）
// 依存: useClientUsecases（Usecase統制）

import { useState, useEffect } from 'react';
import { User, Check } from 'lucide-react';
import { getAllTeamMembers, getCurrentUser } from '../utils/mockDatabase';
import type { User as UserType } from '../utils/mockDatabase';
import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
import { useClientUsecases } from '../core/modules/clients/adapters/controllers/useClientUsecases';
import { mustActorId, optionalActorId } from '../types/actor';
import { toast } from './ui/Toast';

interface ClientAssignmentProps {
  clientId: string;
  currentSalesRepId?: string;
  currentDirectionRepId?: string;
  currentSupportRepId?: string;
  canEdit: boolean;
}

/**
 * Client Assignment Component
 * 
 * 担当者（Sales/Direction/Support）の割り当てUI
 * - RM-024: Support担当者割り当て機能追加
 * - Usecase統制（setSupportOwner経由）
 * - MEMBER_ROLE定数参照（直書き禁止）
 */
export function ClientAssignment({
  clientId,
  currentSalesRepId,
  currentDirectionRepId,
  currentSupportRepId,
  canEdit,
}: ClientAssignmentProps) {
  const { setSalesOwner, setDirectionOwner, setSupportOwner } = useClientUsecases();
  const [teamMembers, setTeamMembers] = useState<UserType[]>([]);
  const [salesRepId, setSalesRepId] = useState<string | undefined>(currentSalesRepId);
  const [directionRepId, setDirectionRepId] = useState<string | undefined>(currentDirectionRepId);
  const [supportRepId, setSupportRepId] = useState<string | undefined>(currentSupportRepId);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const members = getAllTeamMembers();
    setTeamMembers(members);
  }, []);

  useEffect(() => {
    setSalesRepId(currentSalesRepId);
    setDirectionRepId(currentDirectionRepId);
    setSupportRepId(currentSupportRepId);
  }, [currentSalesRepId, currentDirectionRepId, currentSupportRepId]);

  // role別フィルタ（MEMBER_ROLE定数参照）
  const salesMembers = teamMembers.filter(m => m.role === MEMBER_ROLE.SALES);
  const directionMembers = teamMembers.filter(m => m.role === MEMBER_ROLE.DIRECTION);
  const supportMembers = teamMembers.filter(m => m.role === MEMBER_ROLE.SUPPORT);

  const handleSave = async (type: 'sales' | 'direction' | 'support', newRepId: string | undefined) => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      toast.error('ログインユーザーが取得できません');
      return;
    }

    setIsSaving(true);
    try {
      const actorId = mustActorId(`user:${currentUser.id}`);
      
      if (type === 'sales') {
        await setSalesOwner({
          clientId,
          salesRepId: newRepId || null,
          actorId,
        });
        toast.success('営業担当者を更新しました');
      } else if (type === 'direction') {
        await setDirectionOwner({
          clientId,
          directionRepId: newRepId || null,
          actorId,
        });
        toast.success('ディレクション担当者を更新しました');
      } else if (type === 'support') {
        await setSupportOwner({
          clientId,
          supportRepId: newRepId || null,
          actorId,
        });
        toast.success('サポート担当者を更新しました');
      }
    } catch (error) {
      console.error('[ClientAssignment] Save error:', error);
      toast.error('担当者の更新に失敗しました');
    } finally {
      setIsSaving(false);
    }
  };

  const renderAssignmentRow = (
    label: string,
    currentRepId: string | undefined,
    members: UserType[],
    onChange: (repId: string | undefined) => void,
    type: 'sales' | 'direction' | 'support'
  ) => {
    const selectedMember = members.find(m => m.id === currentRepId);

    return (
      <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-foreground">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          {canEdit ? (
            <select
              value={currentRepId || ''}
              onChange={(e) => {
                const newValue = e.target.value || undefined;
                onChange(newValue);
                handleSave(type, newValue);
              }}
              disabled={isSaving}
              className="px-3 py-1.5 text-sm border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            >
              <option value="">未割り当て</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-sm text-muted-foreground">
              {selectedMember ? selectedMember.name : '未割り当て'}
            </span>
          )}
          {selectedMember && <Check className="w-4 h-4 text-green-500" />}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h3 className="text-lg text-card-foreground mb-4">担当者</h3>
      <div className="space-y-0">
        {renderAssignmentRow(
          '営業担当',
          salesRepId,
          salesMembers,
          setSalesRepId,
          'sales'
        )}
        {renderAssignmentRow(
          'ディレクション担当',
          directionRepId,
          directionMembers,
          setDirectionRepId,
          'direction'
        )}
        {renderAssignmentRow(
          'サポート担当',
          supportRepId,
          supportMembers,
          setSupportRepId,
          'support'
        )}
      </div>
    </div>
  );
}
