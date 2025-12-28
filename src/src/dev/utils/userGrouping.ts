// PALSS SYSTEM — Dev Tooling: User Grouping Helper
// Mode AB Step B: ユーザーを役割ごとにグループ化（QAパネル用）

import { type User } from '../../../utils/mockDatabase';
import { 
  MEMBER_ROLE_DISPLAY_ORDER, 
  MEMBER_ROLE_LABEL,
  MEMBER_ROLE,
  type MemberRole 
} from '../../shared/domain/constants/memberRole';

/**
 * 役割グループ（UI表示用）
 */
export interface RoleGroup {
  role: MemberRole;
  label: string;
  users: User[];
}

/**
 * ユーザーを役割ごとにグループ化（表示順序準拠）
 * 
 * - MEMBER_ROLE_DISPLAY_ORDER の順序で並べる
 * - ユーザー数が0のroleは除外
 * - 各グループに日本語ラベルを付与
 * 
 * @param users - 全ユーザー
 * @returns RoleGroup[]
 */
export function groupUsersByRole(users: User[]): RoleGroup[] {
  return MEMBER_ROLE_DISPLAY_ORDER
    .map(role => ({
      role,
      label: MEMBER_ROLE_LABEL[role],
      users: users.filter(u => u.role === role),
    }))
    .filter(group => group.users.length > 0); // 0名のroleは非表示
}

/**
 * 内部ユーザーと外部ユーザーに分離
 * 
 * - 内部: SALES / DIRECTION / EDITOR / CREATOR / SUPPORT
 * - 外部: CLIENT
 * 
 * @param users - 全ユーザー
 * @returns { internal: RoleGroup[], external: RoleGroup[] }
 */
export function splitInternalExternalUsers(users: User[]): {
  internal: RoleGroup[];
  external: RoleGroup[];
} {
  const allGroups = groupUsersByRole(users);
  
  return {
    internal: allGroups.filter(g => g.role !== MEMBER_ROLE.CLIENT),
    external: allGroups.filter(g => g.role === MEMBER_ROLE.CLIENT),
  };
}