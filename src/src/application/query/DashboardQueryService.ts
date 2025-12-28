// DashboardQueryService — Dashboard Query統一SSOT
// Mode A: CP3_QUERY_UNIFICATION (RM-030〜034) + CP4_ALERTS (RM-040)
// Last updated: 2025-12-27
// Reference: docs/METRICS_CATALOG.md, docs/OWNERSHIP_MODEL.md, docs/ALERTS_AND_NOTIFICATIONS.md

import { MEMBER_ROLE, type MemberRole } from '../../shared/domain/constants/memberRole';
import { CLIENT_STAGE, type ClientStage } from '../../modules/clients/domain/constants/status';
import { APPROVAL_STATUS, type ApprovalStatus } from '../../shared/domain/constants/approvalStatus';
import { TASK_STATUS, type TaskStatus } from '../../shared/domain/constants/taskStatus';
import { CONTENT_STATUS, type ContentStatus } from '../../shared/domain/constants/contentStatus';
import { CLIENT_EVENT_TYPE, type ClientEventType } from '../../modules/clients/domain/constants/status';
import type { ClientBasicInfo, ClientApproval, ClientTask, ClientContent } from '../../../utils/clientData';
import type { Contract } from '../../../utils/contractData';
import type { Comment } from '../../../utils/commentData';
import type { ClientEvent } from '../../modules/clients/domain/entities/clientEvent';
import { getVisibleClientsForUser, type UserContext } from '../ownership/ownershipPolicy';

/**
 * Alert Severity (Application層のみ、永続化しないのでSSOT追加不要)
 * CP4_ALERTS: RM-040 MVP Derived Alerts
 */
export type AlertSeverity = 'info' | 'warning' | 'critical';

/**
 * Alert Item (Application層のみ、永続化しないのでSSOT追加不要)
 * CP4_ALERTS: RM-040 MVP Derived Alerts
 */
export interface AlertItem {
  id: string;              // 一意ID（dedup用、例: `A-010-${role}`）
  severity: AlertSeverity; // 重要度
  title: string;           // タイトル
  body?: string;           // 詳細メッセージ
  link?: string;           // 遷移先URL
  createdAt?: string;      // 生成日時（オプション）
}

/**
 * Dashboard Query Input
 */
export interface DashboardQueryInput {
  user: UserContext;
  clients: ClientBasicInfo[];
  contracts: Contract[];
  approvals?: Array<ClientApproval & { clientId: string }>; // Direction/Client用（getAllApprovals()で拡張済み）
  tasks?: Array<ClientTask & { clientId: string }>; // Direction/Support用（getAllTasks()で拡張済み）
  comments?: Comment[]; // Support用（P-020: Client Waiting Response）
  content?: Array<ClientContent & { clientId: string }>; // Client用（C-010: getAllContent()で拡張済み）
  events?: ClientEvent[]; // CP4_ALERTS: A-001 New Client Created用（RM-040 Step B）
}

/**
 * Sales KPIs (S-xxx in METRICS_CATALOG)
 */
export interface SalesKPIs {
  assignedClientCount: number; // S-001
  stageDistribution: Record<ClientStage, number>; // S-010
  mrrActual: number; // S-020: 確定MRR (ACTIVE only)
  mrrForecast: number; // S-021: 見込みMRR (CONTRACTED + ACTIVE)
}

/**
 * Direction KPIs (D-xxx in METRICS_CATALOG)
 */
export interface DirectionKPIs {
  assignedClientCount: number; // 担当クライアント数
  pendingApprovalCount: number; // D-001: 承認待ち数
  overdueTaskCount: number; // D-010: 期限切れタスク数
  // RM-034: UI集計撤去のためのstats追加
  approvalStats?: {
    total: number;
    pending: number;
    urgent: number; // ⚠️ APPROVAL_STATUSに存在しないため常に0
    overdue: number; // ⚠️ APPROVAL_STATUSに存在しないため常に0
  };
  taskStats?: {
    completed: number;
    inProgress: number;
    pending: number;
  };
}

/**
 * Support KPIs (P-xxx in METRICS_CATALOG)
 */
export interface SupportKPIs {
  assignedClientCount: number; // P-001: 担当クライアント数
  overdueTaskCount: number; // P-010: 期限切れタスク数
  clientWaitingResponseCount: number; // P-020: 未返信コメント数
}

/**
 * Client KPIs (C-xxx in METRICS_CATALOG)
 */
export interface ClientKPIs {
  // 後で実装
  pendingApprovalCount?: number; // C-001
  scheduledContentCount?: number; // C-010: スケジュールされたコンテンツ数
}

/**
 * Dashboard Query Output
 */
export interface DashboardQueryOutput {
  visibleClients: ClientBasicInfo[];
  sales?: SalesKPIs;
  direction?: DirectionKPIs;
  support?: SupportKPIs;
  client?: ClientKPIs;
  alerts?: AlertItem[]; // CP4_ALERTS: RM-040 MVP Derived Alerts
}

/**
 * DashboardQueryService（Query統一SSOT）
 * 
 * - すべてのダッシュボードKPIをここで計算
 * - UI内での集計禁止
 * - OwnershipPolicyを使用した可視範囲フィルタリング
 * - SSOT定数参照のみ（status/role/type直書き禁止）
 * 
 * @param input - DashboardQueryInput
 * @returns DashboardQueryOutput
 */
export function executeDashboardQuery(input: DashboardQueryInput): DashboardQueryOutput {
  const { user, clients, contracts, approvals, tasks, comments, content, events } = input;

  // 可視範囲フィルタリング（OwnershipPolicy使用）
  const visibleClients = getVisibleClientsForUser(user, clients);
  const visibleClientIds = new Set(visibleClients.map(c => c.id));

  // 可視範囲のcontracts（join: contract.clientId === client.id）
  const visibleContracts = contracts.filter(contract => visibleClientIds.has(contract.clientId));

  const output: DashboardQueryOutput = {
    visibleClients,
  };

  // Role別にKPIを計算
  switch (user.role) {
    case MEMBER_ROLE.SALES:
      output.sales = calculateSalesKPIs(visibleClients, visibleContracts);
      break;

    case MEMBER_ROLE.DIRECTION:
      output.direction = calculateDirectionKPIs(visibleClients, approvals || [], tasks || []);
      break;

    case MEMBER_ROLE.SUPPORT:
      output.support = calculateSupportKPIs(visibleClients, tasks || [], comments || []);
      break;

    case MEMBER_ROLE.CLIENT:
      // TODO: Client KPI実装
      output.client = calculateClientKPIs(visibleClients, approvals || [], content || []);
      break;

    default:
      // Editor/Creator等は後で実装
      break;
  }

  // CP4_ALERTS: Derived Alerts生成（RM-040 MVP）
  output.alerts = buildDerivedAlerts({
    role: user.role,
    visibleClients,
    approvals: approvals || [],
    comments: comments || [],
    events: events || [],
  });

  return output;
}

/**
 * Sales KPI計算（S-xxx in METRICS_CATALOG）
 * 
 * - S-001: Assigned client count
 * - S-010: Stage distribution
 * - S-020: MRR（確定 / Actual）= ACTIVE only
 * - S-021: MRR（見込み / Forecast）= CONTRACTED + ACTIVE
 * 
 * @param visibleClients - 可視範囲のクライアント
 * @param visibleContracts - 可視範囲の契約
 * @returns SalesKPIs
 */
function calculateSalesKPIs(
  visibleClients: ClientBasicInfo[],
  visibleContracts: Contract[]
): SalesKPIs {
  // S-001: Assigned client count
  const assignedClientCount = visibleClients.length;

  // S-010: Stage distribution
  const stageDistribution: Record<ClientStage, number> = {} as Record<ClientStage, number>;
  for (const stage of Object.values(CLIENT_STAGE)) {
    stageDistribution[stage] = 0;
  }
  for (const client of visibleClients) {
    const stage = client.contractStatus as ClientStage;
    if (stage in stageDistribution) {
      stageDistribution[stage]++;
    }
  }

  // S-020: MRR（確定 / Actual）
  // Definition: sum(monthlyFee) for contracts where status == CLIENT_STAGE.ACTIVE
  const mrrActual = visibleContracts
    .filter(contract => contract.status === CLIENT_STAGE.ACTIVE)
    .reduce((sum, contract) => sum + contract.monthlyFee, 0);

  // S-021: MRR（見込み / Forecast）
  // Definition: sum(monthlyFee) for contracts where status in {CLIENT_STAGE.CONTRACTED, CLIENT_STAGE.ACTIVE}
  const mrrForecast = visibleContracts
    .filter(contract => 
      contract.status === CLIENT_STAGE.CONTRACTED || 
      contract.status === CLIENT_STAGE.ACTIVE
    )
    .reduce((sum, contract) => sum + contract.monthlyFee, 0);

  return {
    assignedClientCount,
    stageDistribution,
    mrrActual,
    mrrForecast,
  };
}

/**
 * Direction KPI計算（D-xxx in METRICS_CATALOG）
 * 
 * - D-001: Pending approval count（承認待ち数）
 * - D-010: Overdue task count（期限切れタスク数）
 * - RM-034: UI集計撤去のためのstats追加
 * 
 * @param visibleClients - 可視範囲のクライアント
 * @param approvals - 全承認データ
 * @param tasks - 全タスクデータ
 * @returns DirectionKPIs
 */
function calculateDirectionKPIs(
  visibleClients: ClientBasicInfo[],
  approvals: Array<ClientApproval & { clientId: string }>,
  tasks: Array<ClientTask & { clientId: string }>
): DirectionKPIs {
  const visibleClientIds = new Set(visibleClients.map(c => c.id));

  // 担当クライアント数
  const assignedClientCount = visibleClients.length;

  // D-001: Pending approval count
  // Definition: count(approvals where status == APPROVAL_STATUS.PENDING within VisibleClients)
  const pendingApprovalCount = approvals.filter(approval => 
    visibleClientIds.has(approval.clientId) && 
    approval.status === APPROVAL_STATUS.PENDING
  ).length;

  // D-010: Overdue task count
  // Definition: TaskStatus != COMPLETED && dueDate < now within VisibleClients
  const now = new Date();
  const overdueTaskCount = tasks.filter(task => {
    if (!visibleClientIds.has(task.clientId)) return false;
    if (task.status === TASK_STATUS.COMPLETED) return false;
    
    // dueDate判定（postDateを期限として扱う）
    const dueDate = new Date(task.postDate);
    return dueDate < now;
  }).length;

  // RM-034: UI集計撤去のためのstats追加
  const approvalStats = {
    total: approvals.filter(approval => visibleClientIds.has(approval.clientId)).length,
    pending: pendingApprovalCount,
    urgent: 0, // ⚠️ APPROVAL_STATUSに存在しないため常に0
    overdue: 0, // ⚠️ APPROVAL_STATUSに存在しないため常に0
  };

  const taskStats = {
    completed: tasks.filter(task => visibleClientIds.has(task.clientId) && task.status === TASK_STATUS.COMPLETED).length,
    inProgress: tasks.filter(task => visibleClientIds.has(task.clientId) && task.status === TASK_STATUS.IN_PROGRESS).length,
    pending: tasks.filter(task => visibleClientIds.has(task.clientId) && task.status === TASK_STATUS.PENDING).length,
  };

  return {
    assignedClientCount,
    pendingApprovalCount,
    overdueTaskCount,
    approvalStats,
    taskStats,
  };
}

/**
 * Support KPI計算（P-xxx in METRICS_CATALOG）
 * 
 * - P-001: Assigned client count（担当クライアント数）
 * - P-010: Overdue task count（期限切れタスク数）
 * - P-020: Client Waiting Response（クライアントからの返答待ち数）
 * 
 * @param visibleClients - 可視範囲のクライアント
 * - P-020: Client Waiting Response（クライアントからの返答待ち数）
 * @param tasks - 全タスクデータ
 * @param comments - 全コメントデータ
 * @returns SupportKPIs
 */
function calculateSupportKPIs(
  visibleClients: ClientBasicInfo[],
  tasks: Array<ClientTask & { clientId: string }>,
  comments: Comment[]
): SupportKPIs {
  const visibleClientIds = new Set(visibleClients.map(c => c.id));

  // 担当クライアント数
  const assignedClientCount = visibleClients.length;

  // P-010: Overdue task count
  // Definition: TaskStatus != COMPLETED && dueDate < now within VisibleClients
  const now = new Date();
  const overdueTaskCount = tasks.filter(task => {
    if (!visibleClientIds.has(task.clientId)) return false;
    if (task.status === TASK_STATUS.COMPLETED) return false;
    
    // dueDate判定（postDateを期限として扱う）
    const dueDate = new Date(task.postDate);
    return dueDate < now;
  }).length;

  // P-020: Client Waiting Response
  // Definition: 各clientIdごとに最後のコメントがisFromClient===trueならカウント
  // 実装: commentsを一度走査してlastCommentByClientIdを作成（高性能化）
  const lastCommentByClientId = new Map<string, Comment>();
  
  for (const comment of comments) {
    if (!visibleClientIds.has(comment.clientId)) continue;
    
    const existing = lastCommentByClientId.get(comment.clientId);
    if (!existing || new Date(comment.createdAt) > new Date(existing.createdAt)) {
      lastCommentByClientId.set(comment.clientId, comment);
    }
  }
  
  // 最後のコメントがisFromClient===trueのclient数をカウント
  let clientWaitingResponseCount = 0;
  for (const [clientId, lastComment] of lastCommentByClientId.entries()) {
    if (lastComment.isFromClient === true) {
      clientWaitingResponseCount++;
    }
  }

  return {
    assignedClientCount,
    overdueTaskCount,
    clientWaitingResponseCount,
  };
}

/**
 * Client KPI計算（C-xxx in METRICS_CATALOG）
 * 
 * - C-001: Pending approval count（承認待ち数）
 * - C-010: Scheduled content count（スケジュールされたコンテンツ数）
 * 
 * @param visibleClients - 可視範囲のクライアント
 * @param approvals - 全承認データ
 * @param content - 全コンテンツデータ
 * @returns ClientKPIs
 */
function calculateClientKPIs(
  visibleClients: ClientBasicInfo[],
  approvals: Array<ClientApproval & { clientId: string }>,
  content: Array<ClientContent & { clientId: string }>
): ClientKPIs {
  const visibleClientIds = new Set(visibleClients.map(c => c.id));

  // C-001: Pending approval count
  // Definition: count(approvals where status == APPROVAL_STATUS.PENDING within VisibleClients)
  const pendingApprovalCount = approvals.filter(approval => 
    visibleClientIds.has(approval.clientId) && 
    approval.status === APPROVAL_STATUS.PENDING
  ).length;

  // C-010: Scheduled content count
  // Definition: count(content where status == CONTENT_STATUS.SCHEDULED within VisibleClients)
  const scheduledContentCount = content.filter(contentItem => 
    visibleClientIds.has(contentItem.clientId) && 
    contentItem.status === CONTENT_STATUS.SCHEDULED
  ).length;

  return {
    pendingApprovalCount,
    scheduledContentCount,
  };
}

/**
 * Derived Alerts生成（CP4_ALERTS: RM-040 MVP）
 * 
 * @param role - ユーザーの役割
 * @param visibleClients - 可視範囲のクライアント
 * @param approvals - 全承認データ
 * @param comments - 全コメントデータ
 * @param events - 全イベントデータ
 * @returns AlertItem[]
 */
function buildDerivedAlerts({
  role,
  visibleClients,
  approvals,
  comments,
  events,
}: {
  role: MemberRole;
  visibleClients: ClientBasicInfo[];
  approvals: Array<ClientApproval & { clientId: string }>;
  comments: Comment[];
  events: ClientEvent[];
}): AlertItem[] {
  const alerts: AlertItem[] = [];

  // A-010: Pending Approvals (Direction/Client向け)
  // Trigger: approvals where status === APPROVAL_STATUS.PENDING
  // Recipients: Direction（承認者）/ Client（申請者）
  // Severity: warning
  if (role === MEMBER_ROLE.DIRECTION || role === MEMBER_ROLE.CLIENT) {
    const visibleClientIds = new Set(visibleClients.map(c => c.id));
    const pendingApprovalCount = approvals.filter(approval => 
      visibleClientIds.has(approval.clientId) && 
      approval.status === APPROVAL_STATUS.PENDING
    ).length;

    if (pendingApprovalCount > 0) {
      alerts.push({
        id: `A-010-${role}`,
        severity: 'warning',
        title: '承認待ち',
        body: `${pendingApprovalCount}件の承認待ちがあります`,
        link: role === MEMBER_ROLE.DIRECTION ? '/direction/approvals' : '/client/approvals',
        createdAt: new Date().toISOString(),
      });
    }
  }

  // A-020: Waiting Response (Support/Direction向け)
  // Trigger: clients where lastComment.isFromClient === true
  // Recipients: Support（担当者）/ Direction（統括）
  // Severity: warning
  if (role === MEMBER_ROLE.SUPPORT || role === MEMBER_ROLE.DIRECTION) {
    const visibleClientIds = new Set(visibleClients.map(c => c.id));
    
    // clientId ごとに最新コメントを取得
    const clientLastComments = new Map<string, Comment>();
    for (const comment of comments) {
      if (!visibleClientIds.has(comment.clientId)) continue;
      
      const existing = clientLastComments.get(comment.clientId);
      if (!existing || comment.createdAt > existing.createdAt) {
        clientLastComments.set(comment.clientId, comment);
      }
    }

    // lastComment.isFromClient === true の client数を算出
    const waitingResponseCount = Array.from(clientLastComments.values())
      .filter(comment => comment.isFromClient === true)
      .length;

    if (waitingResponseCount > 0) {
      alerts.push({
        id: `A-020-${role}`,
        severity: 'warning',
        title: '返信待ち',
        body: `${waitingResponseCount}件のクライアントが返信待ちです`,
        link: role === MEMBER_ROLE.SUPPORT ? '/support' : '/direction',
        createdAt: new Date().toISOString(),
      });
    }
  }

  // A-001: New Client Created (Sales/Direction/Support向け)
  // Trigger: ClientEvent where type === CLIENT_EVENT_TYPE.CLIENT_CREATED && createdAt within 24h
  // Recipients: Sales/Direction/Support（owner assigned）
  // Severity: info
  if (role === MEMBER_ROLE.SALES || role === MEMBER_ROLE.DIRECTION || role === MEMBER_ROLE.SUPPORT) {
    const visibleClientIds = new Set(visibleClients.map(c => c.id));
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    // CLIENT_CREATED events within 24h
    const recentClientCreatedEvents = events.filter(event => {
      if (!visibleClientIds.has(event.clientId)) return false;
      if (event.type !== CLIENT_EVENT_TYPE.CLIENT_CREATED) return false;
      
      const eventDate = new Date(event.createdAt);
      return eventDate >= twentyFourHoursAgo;
    });

    if (recentClientCreatedEvents.length > 0) {
      // owner(s)が存在するクライアントのみ対象
      const newClientsWithOwners = recentClientCreatedEvents.filter(event => {
        const client = visibleClients.find(c => c.id === event.clientId);
        if (!client) return false;
        
        // role別にowner判定
        if (role === MEMBER_ROLE.SALES && client.salesRepId) return true;
        if (role === MEMBER_ROLE.DIRECTION && client.directionRepId) return true;
        if (role === MEMBER_ROLE.SUPPORT && client.supportRepId) return true;
        
        return false;
      });

      if (newClientsWithOwners.length > 0) {
        // クライアント名を取得（最初の1件のみ表示、複数なら件数表示）
        const firstClient = visibleClients.find(c => c.id === newClientsWithOwners[0].clientId);
        const clientName = firstClient?.name || '不明';
        
        const body = newClientsWithOwners.length === 1
          ? `${clientName} が追加されました`
          : `${newClientsWithOwners.length}件の新規クライアントが追加されました`;

        alerts.push({
          id: `A-001-${role}`,
          severity: 'info',
          title: '新規クライアント追加',
          body,
          link: role === MEMBER_ROLE.SALES ? '/sales' : role === MEMBER_ROLE.DIRECTION ? '/direction' : '/support',
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  return alerts;
}