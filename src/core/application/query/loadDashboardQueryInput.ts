/**
 * loadDashboardQueryInput — DashboardQueryInput組み立て関数
 * 
 * 目的:
 * - UI層がutils（Infrastructure層）を直接importせずに、Application層経由でDashboardQueryInputを組み立てる
 * - getAllClients/getAllContracts/getAllApprovals/getAllTasks/getAllComments をApplication層に集約
 * 
 * 使用例:
 * ```typescript
 * const currentUser = getCurrentUserContext();
 * const input = await loadDashboardQueryInput({ role: currentUser.role, userId: currentUser.id });
 * const result = executeDashboardQuery(input);
 * ```
 */

import { getAllClients, getAllApprovals, getAllTasks } from '../../../utils/clientData';
import { getAllContracts } from '../../../utils/contractData';
import { getAllComments } from '../../../utils/commentData';
import { getClientEvents } from './getClientEvents';
import { getCurrentUserContext } from '../auth/getCurrentUserContext';
import type { DashboardQueryInput } from './DashboardQueryService';
import type { MemberRole } from '../../shared/domain/constants/memberRole';

export interface LoadDashboardQueryInputParams {
  role: MemberRole;
  userId: string;
}

/**
 * DashboardQueryInput組み立て（Application層の入口）
 * 
 * @param params - role / userId（getCurrentUserContext()から取得）
 * @returns DashboardQueryInput（user/clients/contracts/approvals/tasks/comments/events）
 */
export async function loadDashboardQueryInput(
  params: LoadDashboardQueryInputParams
): Promise<DashboardQueryInput> {
  const { role, userId } = params;

  // currentUser取得（getCurrentUserContext経由）
  const currentUser = getCurrentUserContext();
  if (!currentUser) {
    throw new Error('[loadDashboardQueryInput] currentUser not found');
  }

  // データ取得（utils経由、Application層に集約）
  const allClients = getAllClients();
  const allContracts = getAllContracts();
  const allApprovals = getAllApprovals();
  const allTasks = getAllTasks();
  const allComments = getAllComments();
  const allEvents = await getClientEvents();

  // DashboardQueryInput組み立て
  return {
    user: {
      id: currentUser.id,
      role: currentUser.role,
      linkedClientId: currentUser.linkedClientId,
    },
    clients: allClients,
    contracts: allContracts,
    approvals: allApprovals,
    tasks: allTasks,
    comments: allComments,
    events: allEvents,
  };
}
