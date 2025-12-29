// PALSS SYSTEM — Test Data Generator (Dev専用 / SSOT準拠)
// Mode A: UI不変、QAパネルからの呼び出し用
// Clean Architecture: Infrastructure Layer（Dev専用）

import { addClientTask, getAllClients, type ClientTask } from '../../../utils/clientData';
import { getStagnantThreshold, getNoReplyThreshold, getRenewalThreshold } from '../../../utils/qaConfig';
import { getCurrentUser } from '../../../utils/mockDatabase';
import { addComment } from '../../../utils/commentData';
import { addContract } from '../../../utils/contractData';
import { TASK_STATUS } from '../../shared/domain/constants/taskStatus';

/**
 * 停滞タスクを生成（stagnant検証用）
 * 
 * Policy:
 * - lastActivityAt を stagnantDays + 1 日前に設定
 * - status は TASK_STATUS.IN_PROGRESS を使用（SSOT準拠）
 * 
 * @returns {boolean} 生成成功/失敗
 */
export function generateStagnantTask(): boolean {
  const clients = getAllClients();
  if (clients.length === 0) {
    console.error('[TestDataGenerator] クライアントが存在しません');
    return false;
  }
  
  const currentUser = getCurrentUser();
  const targetClient = clients[0]; // 最初のクライアントに追加
  const stagnantThreshold = getStagnantThreshold();
  
  const now = new Date();
  const stagnantDate = new Date(now);
  stagnantDate.setDate(stagnantDate.getDate() - (stagnantThreshold + 1));
  
  const createdDate = new Date(stagnantDate);
  createdDate.setDate(createdDate.getDate() - 5); // さらに5日前に作成
  
  const postDate = new Date(now);
  postDate.setDate(postDate.getDate() + 3); // 3日後に投稿予定
  
  const testTask: ClientTask = {
    id: `test-stagnant-${Date.now()}`,
    title: `[TEST] 停滞タスク（${stagnantThreshold + 1}日間更新なし）`,
    status: TASK_STATUS.IN_PROGRESS, // ✅ SSOT準拠
    postDate: postDate.toISOString().split('T')[0],
    platform: 'Instagram',
    assignee: currentUser?.name || 'テスト担当者',
    initials: 'TT',
    createdAt: createdDate.toISOString(),
    updatedAt: stagnantDate.toISOString(),
    lastActivityAt: stagnantDate.toISOString()
  };
  
  return addClientTask(targetClient.id, testTask);
}

/**
 * 期限切れタスクを生成（overdue検証用）
 * 
 * Policy:
 * - dueDate を 3日前に設定
 * - status は TASK_STATUS.IN_PROGRESS を使用（SSOT準拠）
 * 
 * @returns {boolean} 生成成功/失敗
 */
export function generateOverdueTask(): boolean {
  const clients = getAllClients();
  if (clients.length === 0) {
    console.error('[TestDataGenerator] クライアントが存在しません');
    return false;
  }
  
  const currentUser = getCurrentUser();
  const targetClient = clients[0];
  
  const now = new Date();
  const overdueDate = new Date(now);
  overdueDate.setDate(overdueDate.getDate() - 3); // 3日前が期限
  
  const createdDate = new Date(overdueDate);
  createdDate.setDate(createdDate.getDate() - 7); // 期限の7日前に作成
  
  const testTask: ClientTask = {
    id: `test-overdue-${Date.now()}`,
    title: '[TEST] 期限切れタスク（3日超過）',
    status: TASK_STATUS.IN_PROGRESS, // ✅ SSOT準拠
    postDate: overdueDate.toISOString().split('T')[0],
    dueDate: overdueDate.toISOString().split('T')[0],
    platform: 'Twitter',
    assignee: currentUser?.name || 'テスト担当者',
    initials: 'TT',
    createdAt: createdDate.toISOString(),
    updatedAt: now.toISOString(),
    lastActivityAt: now.toISOString()
  };
  
  return addClientTask(targetClient.id, testTask);
}

/**
 * 通常タスクを生成（正常動作確認用）
 * 
 * Policy:
 * - 7日後に投稿予定
 * - status は TASK_STATUS.IN_PROGRESS を使用（SSOT準拠）
 * 
 * @returns {boolean} 生成成功/失敗
 */
export function generateNormalTask(): boolean {
  const clients = getAllClients();
  if (clients.length === 0) {
    console.error('[TestDataGenerator] クライアントが存在しません');
    return false;
  }
  
  const currentUser = getCurrentUser();
  const targetClient = clients[0];
  
  const now = new Date();
  const postDate = new Date(now);
  postDate.setDate(postDate.getDate() + 7); // 7日後に投稿予定
  
  const testTask: ClientTask = {
    id: `test-normal-${Date.now()}`,
    title: '[TEST] 通常タスク（問題なし）',
    status: TASK_STATUS.IN_PROGRESS, // ✅ SSOT準拠
    postDate: postDate.toISOString().split('T')[0],
    platform: 'TikTok',
    assignee: currentUser?.name || 'テスト担当者',
    initials: 'TT',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    lastActivityAt: now.toISOString()
  };
  
  return addClientTask(targetClient.id, testTask);
}

/**
 * 未返信コメントを生成（noReply検証用）
 * 
 * Policy:
 * - クライアントからのコメント（isFromClient=true）を noReplyDays + 1 日前に追加
 * 
 * @returns {boolean} 生成成功/失敗
 */
export function generateNoReplyComment(): boolean {
  const clients = getAllClients();
  if (clients.length === 0) {
    console.error('[TestDataGenerator] クライアントが存在しません');
    return false;
  }
  
  const targetClient = clients[0];
  const noReplyThreshold = getNoReplyThreshold();
  
  const now = new Date();
  const commentDate = new Date(now);
  commentDate.setDate(commentDate.getDate() - (noReplyThreshold + 1));
  
  return addComment({
    clientId: targetClient.id,
    userId: 'client_user_test',
    content: `[TEST] ${noReplyThreshold + 1}日前のクライアントコメント（未返信）`,
    isFromClient: true,
    createdAt: commentDate.toISOString()
  });
}

/**
 * チームからの返信を追加（noReply解消検証用）
 * 
 * Policy:
 * - チームからの返信（isFromClient=false）を追加
 * - noReplyCountが減ることを確認するため
 * 
 * @returns {boolean} 生成成功/失敗
 */
export function generateTeamReply(): boolean {
  const clients = getAllClients();
  if (clients.length === 0) {
    console.error('[TestDataGenerator] クライアントが存在しません');
    return false;
  }
  
  const currentUser = getCurrentUser();
  const targetClient = clients[0];
  
  return addComment({
    clientId: targetClient.id,
    userId: currentUser?.id || 'user_test',
    content: '[TEST] チームからの返信（noReply解消）',
    isFromClient: false,
    createdAt: new Date().toISOString()
  });
}

/**
 * 更新期限が近い契約を生成（contractRenewal検証用）
 * 
 * Policy:
 * - renewalDate を now + (renewalDays - 1) 日に設定
 * - status は 'active' を使用（契約は独自status）
 * 
 * @returns {boolean} 生成成功/失敗
 */
export function generateUpcomingRenewalContract(): boolean {
  const clients = getAllClients();
  if (clients.length === 0) {
    console.error('[TestDataGenerator] クライアントが存在しません');
    return false;
  }
  
  const targetClient = clients[0];
  const renewalThreshold = getRenewalThreshold();
  
  const now = new Date();
  const renewalDate = new Date(now);
  renewalDate.setDate(renewalDate.getDate() + (renewalThreshold - 1)); // 閾値-1日後（対象内）
  
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - 180); // 180日前に契約開始
  
  return addContract({
    clientId: targetClient.id,
    status: 'active', // 契約statusは独自（CLIENT_STAGEとは別）
    monthlyFee: 350000,
    startDate: startDate.toISOString(),
    renewalDate: renewalDate.toISOString(),
    createdAt: startDate.toISOString()
  });
}

/**
 * 更新期限が遠い契約を生成（contractRenewal対象外検証用）
 * 
 * Policy:
 * - renewalDate を now + (renewalDays + 30) 日に設定
 * - 対象外であることを確認するため
 * 
 * @returns {boolean} 生成成功/失敗
 */
export function generateDistantRenewalContract(): boolean {
  const clients = getAllClients();
  if (clients.length === 0) {
    console.error('[TestDataGenerator] クライアントが存在しません');
    return false;
  }
  
  const targetClient = clients[0];
  const renewalThreshold = getRenewalThreshold();
  
  const now = new Date();
  const renewalDate = new Date(now);
  renewalDate.setDate(renewalDate.getDate() + (renewalThreshold + 30)); // 閾値+30日後（対象外）
  
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - 90); // 90日前に契約開始
  
  return addContract({
    clientId: targetClient.id,
    status: 'active', // 契約statusは独自（CLIENT_STAGEとは別）
    monthlyFee: 280000,
    startDate: startDate.toISOString(),
    renewalDate: renewalDate.toISOString(),
    createdAt: startDate.toISOString()
  });
}

/**
 * 期限内完了タスクを生成（KPI検証用）
 * 
 * Policy:
 * - completedAt <= dueDate の条件を満たす
 * - status は TASK_STATUS.COMPLETED を使用（SSOT準拠）
 * 
 * @returns {boolean} 生成成功/失敗
 */
export function generateOnTimeCompletedTask(): boolean {
  const clients = getAllClients();
  if (clients.length === 0) {
    console.error('[TestDataGenerator] クライアントが存在しません');
    return false;
  }
  
  const currentUser = getCurrentUser();
  const targetClient = clients[0];
  
  const now = new Date();
  const dueDate = new Date(now);
  dueDate.setDate(dueDate.getDate() + 5); // 5日後が期限
  
  const completedDate = new Date(dueDate);
  completedDate.setDate(completedDate.getDate() - 1); // 期限の1日前に完了（期限内）
  
  const createdDate = new Date(now);
  createdDate.setDate(createdDate.getDate() - 3); // 3日前に作成
  
  const testTask: ClientTask = {
    id: `test-ontime-${Date.now()}`,
    title: '[TEST KPI] 期限内完了タスク',
    status: TASK_STATUS.COMPLETED, // ✅ SSOT準拠
    postDate: dueDate.toISOString().split('T')[0],
    dueDate: dueDate.toISOString().split('T')[0],
    platform: 'Instagram',
    assignee: currentUser?.name || 'テスト担当者',
    initials: 'TT',
    createdAt: createdDate.toISOString(),
    updatedAt: completedDate.toISOString(),
    completedAt: completedDate.toISOString(),
    lastActivityAt: completedDate.toISOString()
  };
  
  return addClientTask(targetClient.id, testTask);
}

/**
 * 期限超過完了タスクを生成（KPI検証用）
 * 
 * Policy:
 * - completedAt > dueDate の条件を満たす
 * - status は TASK_STATUS.COMPLETED を使用（SSOT準拠）
 * 
 * @returns {boolean} 生成成功/失敗
 */
export function generateOverdueCompletedTask(): boolean {
  const clients = getAllClients();
  if (clients.length === 0) {
    console.error('[TestDataGenerator] クライアントが存在しません');
    return false;
  }
  
  const currentUser = getCurrentUser();
  const targetClient = clients[0];
  
  const now = new Date();
  const dueDate = new Date(now);
  dueDate.setDate(dueDate.getDate() - 5); // 5日前が期限（既に過ぎている）
  
  const completedDate = new Date(dueDate);
  completedDate.setDate(completedDate.getDate() + 2); // 期限の2日後に完了（期限超過）
  
  const createdDate = new Date(dueDate);
  createdDate.setDate(createdDate.getDate() - 7); // 期限の7日前に作成
  
  const testTask: ClientTask = {
    id: `test-overdue-completed-${Date.now()}`,
    title: '[TEST KPI] 期限超過完了タスク',
    status: TASK_STATUS.COMPLETED, // ✅ SSOT準拠
    postDate: dueDate.toISOString().split('T')[0],
    dueDate: dueDate.toISOString().split('T')[0],
    platform: 'Facebook',
    assignee: currentUser?.name || 'テスト担当者',
    initials: 'TT',
    createdAt: createdDate.toISOString(),
    updatedAt: completedDate.toISOString(),
    completedAt: completedDate.toISOString(),
    lastActivityAt: completedDate.toISOString()
  };
  
  return addClientTask(targetClient.id, testTask);
}
