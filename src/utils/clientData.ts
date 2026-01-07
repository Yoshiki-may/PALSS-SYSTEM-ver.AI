// Client Data Management Functions
// Handles all client-related data operations including KPI, tasks, content, and approvals
// Clean Architecture: Infrastructure Layer - Data Access

import { storage } from './storage';
import { Client, addClient, getAllClients as getDBClients, getCurrentUser, setCurrentUser as setDBCurrentUser } from './mockDatabase';
import { getOutboxItems, syncPendingOutboxItems, addOutboxItem, updateOutboxItem, deleteOutboxItem, getPendingOutboxCount, updateEntityFieldVersion, getEntityFieldVersion } from './outbox';
import { getSupabaseClient, isSupabaseAvailable } from './supabase';
import { traceWiring } from '../modules/debug/wiringTrace';
import type { Database } from '../types/database.types';
import { STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/storage';
import { CLIENT_EVENT_TYPE, CLIENT_STAGE, LEGACY_STAGE } from '../core/modules/clients/domain/constants/status';
import { TASK_STATUS, type TaskStatus } from '../core/shared/domain/constants/taskStatus';
import { APPROVAL_STATUS, type ApprovalStatus } from '../core/shared/domain/constants/approvalStatus';
import { CONTENT_TYPE, type ContentType } from '../core/shared/domain/constants/contentType';
import { CONTENT_STATUS, type ContentStatus } from '../core/shared/domain/constants/contentStatus';
import type { ActorId } from '../core/shared/domain/types/actor';

import { normalizeTask, normalizeApproval, touchTask, touchApproval, normalizeTasks, normalizeApprovals } from './dataMigration';
// Phase 9.3: Repository経由でデータ取得
import { getTaskRepository, getApprovalRepository, getNotificationRepository, getClientRepository } from '../repositories';
import { getClientsRepo } from '../core/main/di/appContainer';
import { getCurrentAuthUser } from './auth';
import { getCurrentProfile } from './userProfile';
import { createClientEvent } from '../types/event';
// ✅ Step 4: generateAdditionalClients import削除（不要）
import { getAllContracts, type Contract } from './contractData';
// ✅ P1 AUDIT: SSOT型参照を追加
import type { ClientStage, LegacyStage } from '../core/modules/clients/domain/constants/status';

export interface ClientBasicInfo {
  id: string;
  name: string;
  industry: string;
  initials: string;
  contractStart: string;
  monthlyPosts: number;
  platforms: ('Instagram' | 'Twitter' | 'TikTok' | 'Facebook' | 'YouTube')[];
  followers: number;
  followerChange: number;
  engagement: number;
  engagementChange: number;
  status: 'approval-delay' | 'extra-requests' | 'recent-delay' | 'healthy';
  statusLabel: string;
  activeTasks: number;
  isPinned: boolean;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  address?: string;
  description?: string;
  // 追加の基本情報
  companyUrl?: string;
  companyLocation?: string;
  employeeCount?: string;
  // 契約ステータス（サイドバーとメイン画面の同期用）
  // ✅ P1 AUDIT修正: SSOT型参照（kebab固定）に変更（UI直書きユニオン削除）
  contractStatus: ClientStage | LegacyStage;
  // ユーザー関連フィールド（KPI Reportsのフィルタリング用）
  assignedTo?: string;
  createdBy?: string;
  createdAt?: string;
  // 担当者フィールド
  salesRepId?: string; // 営業担当者ID
  directionRepId?: string; // ディレクション担当者ID
  editorRepId?: string; // 編集担当者ID
  creatorRepId?: string; // 制作担当者ID
  supportRepId?: string; // サポート担当者ID（RM-012: OWNERSHIP_MODEL準拠）
  directionChangeCount?: number; // 方向変更回数（SSOT gate）
}

export interface ClientKPI {
  followers: { current: number; change: number; target: number };
  engagement: { current: number; change: number; target: number };
  reach: { current: number; change: number; target: number };
  impressions: { current: number; change: number; target: number };
  posts: { current: number; monthlyTarget: number };
  satisfaction: { score: number; previousScore: number };
}

export interface ClientTask {
  id: string;
  title: string;
  status: TaskStatus;
  postDate: string;
  platform: 'Instagram' | 'Twitter' | 'TikTok' | 'Facebook' | 'YouTube';
  assignee: string;
  initials: string;
  rejectedCount?: number;
  dueDate?: string;
  delayReason?: string;
  nextAction?: string;
  // Phase 4: 追加フィールド（KPI/停滞検出用）
  createdAt?: string;
  updatedAt?: string;
  lastActivityAt?: string;
  completedAt?: string;
}

export interface ClientContent {
  id: string;
  title: string;
  platform: string;
  status: ContentStatus;
  date: string;
  engagement?: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
}

export interface ClientApproval {
  id: string;
  title: string;
  type: ContentType;
  submittedDate: string;
  status: ApprovalStatus;
  reviewer: string;
  comments?: string;
  platform: string;
  // Phase 4: 追加フィールド（KPI/停滞検出用）
  createdAt?: string;
  updatedAt?: string;
  completedAt?: string;
  rejectedCount?: number;
}

export interface ClientData extends ClientBasicInfo {
  kpi: ClientKPI;
  tasks: ClientTask[];
  recentContent: ClientContent[];
  pendingApprovals: ClientApproval[];
}

// ダミークライアントデータ
export const clientsData: ClientData[] = [
  // 初期状態は0社（ユーザーが手動で追加する）
];

// LocalStorageをクリアする関数（開発用）
export const clearAllClientData = () => {
  if (typeof window !== 'undefined') {
    // クライアント関連のLocalStorageをすべてクリア
    localStorage.removeItem(STORAGE_KEYS.CLIENTS);
    localStorage.removeItem(STORAGE_KEYS.CLIENT_TASKS);
    localStorage.removeItem(STORAGE_KEYS.CLIENT_CONTENT);
    localStorage.removeItem(STORAGE_KEYS.CLIENT_APPROVALS);
    localStorage.removeItem(STORAGE_KEYS.CLIENT_KPI);
    localStorage.removeItem(STORAGE_KEYS.CONTRACTS);
    
    // 明示的に空配列を設定（初期化時の再生成を防ぐ）
    storage.set(STORAGE_KEYS.CLIENTS, []);
    storage.set(STORAGE_KEYS.CONTRACTS, []);
    storage.set(STORAGE_KEYS.CLIENT_TASKS, {});
    storage.set(STORAGE_KEYS.CLIENT_CONTENT, {});
    storage.set(STORAGE_KEYS.CLIENT_APPROVALS, {});
    storage.set(STORAGE_KEYS.CLIENT_KPI, {});
    
    console.log('[clientData] All client data cleared from LocalStorage');
    return true;
  }
  return false;
};

// ヘルパー関数 - LocalStorageとの統合
export const getClientById = (id: string): ClientData | undefined => {
  // まずLocalStorageから新しく追加されたクライアントを探す
  const dbClients = getNormalizedDBClients();
  const dbClient = dbClients.find(c => c.id === id);
  
  if (dbClient) {
    // LocalStorageのクライアントデータをClientData形式に変換
    const baseClient = convertDBClientToClientData(dbClient);
    // LocalStorageからタスク、コンテンツ、承認待ちを取得して追加
    return {
      ...baseClient,
      tasks: getClientTasks(id),
      recentContent: getClientContent(id),
      pendingApprovals: getClientApprovals(id)
    };
  }
  
  // LocalStorageになければ、静的データから探す
  const staticClient = clientsData.find(client => client.id === id);
  if (!staticClient) return undefined;
  
  // 静的クライアントでもLocalStorageのデータを優先
  return {
    ...staticClient,
    tasks: getClientTasks(id),
    recentContent: getClientContent(id),
    pendingApprovals: getClientApprovals(id)
  };
};

let clientsRefreshInFlight: Promise<void> | null = null;
let lastClientsRefreshAt = 0;
const CLIENTS_REFRESH_INTERVAL_MS = 10000;

const syncClientPipelineStages = (clients: Client[]) => {
  const pipelineData = storage.get<Record<string, string>>('palss_client_pipeline_stage') || {};
  let hasUpdates = false;

  clients.forEach((client) => {
    const contractStatus =
      (client as any).contractStatus ||
      (client as any).pipelineStage ||
      (client as any).stage ||
      (client as any).contract_status ||
      (client as any).pipeline_stage;
    if (contractStatus && pipelineData[client.id] !== contractStatus) {
      pipelineData[client.id] = contractStatus;
      hasUpdates = true;
    }
  });

  if (hasUpdates) {
    storage.set('palss_client_pipeline_stage', pipelineData);
  }
};

const mapRepoClientToDBClient = (client: any): Client => {
  const contractStatus =
    client.contractStatus ||
    client.pipelineStage ||
    client.stage ||
    client.contract_status ||
    client.pipeline_stage;
  const company = client.company || client.name || '未設定';
  const contactName = client.contactPerson || client.mainContactName || client.name || company;
  const email = client.email || client.contactEmail || '';
  const phone = client.contactPhone || '';
  const address = client.address || client.location || '';
  const notes = client.notes || `Email: ${email || '未登録'}\n電話: ${phone || '未登録'}\n住所: ${address || '未登録'}`;
  const status = client.status || (contractStatus === 'active' ? 'active' : 'pending');

  return {
    id: client.id,
    orgId: client.orgId || client.org_id,
    name: contactName,
    company,
    status,
    assignedTo: client.assignedTo || client.salesRepId || client.sales_rep_id || 'unknown',
    salesRepId: client.salesRepId || client.sales_rep_id,
    directionRepId: client.directionRepId || client.direction_rep_id,
    editorRepId: client.editorRepId || client.editor_rep_id,
    creatorRepId: client.creatorRepId || client.creator_rep_id,
    supportRepId: client.supportRepId || client.support_rep_id,
    createdAt: client.createdAt || client.created_at || new Date().toISOString(),
    updatedAt: client.updatedAt || client.updated_at || new Date().toISOString(),
    createdBy: client.createdBy || client.salesRepId || client.sales_rep_id || 'unknown',
    directionChangeCount: client.directionChangeCount || client.direction_change_count,
    industry: client.industry,
    budget: client.monthlyFee,
    notes,
  };
};

const safeRepoCall = async <T>(action: () => Promise<T>): Promise<{ data: T | null; error?: string }> => {
  try {
    return { data: await action() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { data: null, error: message };
  }
};

const refreshClientsFromRepository = async (): Promise<void> => {
  const repo = getClientsRepo();
  try {
    const result = await safeRepoCall(() => repo.fetchVisibleClients());
    if (!result.data) {
      if (result.error) {
        traceWiring('clients.list.error', { message: result.error });
        console.error('[clientData] Failed to refresh clients from repository:', result.error);
      }
      return;
    }
    const repoClients = result.data;
    traceWiring('clients.list.supabase', { count: repoClients.length });

    const mappedClients = syncClientsCacheFromRepo(repoClients);
    window.dispatchEvent(new Event('client-added'));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    traceWiring('clients.list.error', { message });
    console.error('[clientData] Failed to refresh clients from repository:', error);
  } finally {
    lastClientsRefreshAt = Date.now();
  }
};

const scheduleClientsRefresh = () => {
  if (!isSupabaseAvailable()) {
    return;
  }

  if (clientsRefreshInFlight) {
    return;
  }

  if (Date.now() - lastClientsRefreshAt < CLIENTS_REFRESH_INTERVAL_MS) {
    return;
  }

  clientsRefreshInFlight = refreshClientsFromRepository().finally(() => {
    clientsRefreshInFlight = null;
  });
};

const normalizeTimestamp = (value: unknown, fallback: string): string => {
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
    return value;
  }
  return fallback;
};

const normalizeStatus = (value: unknown): Client['status'] => {
  if (value === 'active' || value === 'inactive' || value === 'pending') {
    return value;
  }
  if (value === 'paused') return 'inactive';
  if (value === 'negotiating') return 'pending';
  return 'inactive';
};

const normalizeClientRecord = (raw: Partial<Client> & Record<string, any>): Client | null => {
  const id = typeof raw.id === 'string' ? raw.id : typeof raw.client_id === 'string' ? raw.client_id : '';
  if (!id) {
    return null;
  }

  const fallbackName = typeof raw.name === 'string' ? raw.name : '';
  const fallbackCompany = typeof raw.company === 'string' ? raw.company : '';
  const company = fallbackCompany || fallbackName || '未設定';
  const name = fallbackName || company || '未設定';
  const now = new Date().toISOString();
  const createdAt = normalizeTimestamp(raw.createdAt || raw.created_at, now);
  const updatedAt = normalizeTimestamp(raw.updatedAt || raw.updated_at, createdAt);

  return {
    id,
    orgId: typeof raw.orgId === 'string' ? raw.orgId : typeof raw.org_id === 'string' ? raw.org_id : undefined,
    name,
    company,
    status: normalizeStatus(raw.status),
    assignedTo: typeof raw.assignedTo === 'string'
      ? raw.assignedTo
      : typeof raw.assigned_to === 'string'
        ? raw.assigned_to
        : typeof raw.salesRepId === 'string'
          ? raw.salesRepId
          : typeof raw.sales_rep_id === 'string'
            ? raw.sales_rep_id
            : 'unknown',
    salesRepId: typeof raw.salesRepId === 'string' ? raw.salesRepId : typeof raw.sales_rep_id === 'string' ? raw.sales_rep_id : undefined,
    directionRepId: typeof raw.directionRepId === 'string' ? raw.directionRepId : typeof raw.direction_rep_id === 'string' ? raw.direction_rep_id : undefined,
    editorRepId: typeof raw.editorRepId === 'string' ? raw.editorRepId : typeof raw.editor_rep_id === 'string' ? raw.editor_rep_id : undefined,
    creatorRepId: typeof raw.creatorRepId === 'string' ? raw.creatorRepId : typeof raw.creator_rep_id === 'string' ? raw.creator_rep_id : undefined,
    supportRepId: typeof raw.supportRepId === 'string' ? raw.supportRepId : typeof raw.support_rep_id === 'string' ? raw.support_rep_id : undefined,
    createdAt,
    updatedAt,
    createdBy: typeof raw.createdBy === 'string' ? raw.createdBy : typeof raw.created_by === 'string' ? raw.created_by : 'unknown',
    directionChangeCount: typeof raw.directionChangeCount === 'number'
      ? raw.directionChangeCount
      : typeof raw.direction_change_count === 'number'
        ? raw.direction_change_count
        : undefined,
    industry: typeof raw.industry === 'string' ? raw.industry : undefined,
    budget: typeof raw.budget === 'number' ? raw.budget : undefined,
    nextMeeting: typeof raw.nextMeeting === 'string' ? raw.nextMeeting : undefined,
    notes: typeof raw.notes === 'string' ? raw.notes : undefined,
  };
};

const needsClientMigration = (raw: Partial<Client> & Record<string, any>): boolean => {
  if (!raw) return true;
  if (!raw.id || !raw.company || !raw.name || !raw.createdAt || !raw.updatedAt || !raw.status) {
    return true;
  }
  if ('created_at' in raw || 'updated_at' in raw || 'client_id' in raw) {
    return true;
  }
  if (typeof raw.createdAt === 'string' && Number.isNaN(Date.parse(raw.createdAt))) {
    return true;
  }
  if (typeof raw.updatedAt === 'string' && Number.isNaN(Date.parse(raw.updatedAt))) {
    return true;
  }
  return false;
};

const getNormalizedDBClients = (): Client[] => {
  const rawClients = getDBClients() as Array<Partial<Client> & Record<string, any>>;
  const normalized: Client[] = [];
  let shouldMigrate = false;
  let dropped = 0;

  rawClients.forEach((raw) => {
    if (needsClientMigration(raw)) {
      shouldMigrate = true;
    }
    const normalizedClient = normalizeClientRecord(raw);
    if (!normalizedClient) {
      dropped += 1;
      shouldMigrate = true;
      return;
    }
    normalized.push(normalizedClient);
  });

  if (shouldMigrate) {
    if (dropped > 0) {
      console.warn('[clientData] Dropped invalid client records:', dropped);
    }
    storage.set(STORAGE_KEYS.CLIENTS, normalized);
  }

  return normalized;
};

export const migrateClientCache = (): { migrated: boolean; dropped: number; count: number } => {
  const rawClients = getDBClients() as Array<Partial<Client> & Record<string, any>>;
  const normalized: Client[] = [];
  let shouldMigrate = false;
  let dropped = 0;

  rawClients.forEach((raw) => {
    if (needsClientMigration(raw)) {
      shouldMigrate = true;
    }
    const normalizedClient = normalizeClientRecord(raw);
    if (!normalizedClient) {
      dropped += 1;
      shouldMigrate = true;
      return;
    }
    normalized.push(normalizedClient);
  });

  if (shouldMigrate) {
    if (dropped > 0) {
      console.warn('[clientData] Dropped invalid client records:', dropped);
    }
    storage.set(STORAGE_KEYS.CLIENTS, normalized);
  }

  return { migrated: shouldMigrate, dropped, count: normalized.length };
};

// LocalStorageのClient型をClientData型に変換
function convertDBClientToClientData(dbClient: Client): ClientData {
  const safeCompany = dbClient.company || dbClient.name || '未設定';
  const initials = safeCompany.slice(0, 2).toUpperCase();
  
  // notesから連絡先情報を抽出
  let email = '';
  let phone = '';
  let address = '';
  
  if (dbClient.notes) {
    const emailMatch = dbClient.notes.match(/Email:\s*([^\\n]+)/);
    const phoneMatch = dbClient.notes.match(/電話:\s*([^\\n]+)/);
    const addressMatch = dbClient.notes.match(/住所:\s*([^\\n]+)/);
    
    if (emailMatch) email = emailMatch[1].trim();
    if (phoneMatch) phone = phoneMatch[1].trim();
    if (addressMatch) address = addressMatch[1].trim();
  }
  
  // パイプラインステージからcontractStatusを決定（優先順位: palss_client_pipeline_stage > dbClient.status）
  const pipelineData = storage.get<Record<string, string>>('palss_client_pipeline_stage') || {};
  const savedPipelineStage = pipelineData[dbClient.id];
  
  let contractStatus: ClientBasicInfo['contractStatus'] = 'negotiating'; // デフォルト
  
  if (savedPipelineStage) {
    // palss_client_pipeline_stageに保存されている値を優先
    const pipelineToContractMapping: Record<string, ClientBasicInfo['contractStatus']> = {
      'lead': 'lead',
      'first-appointment-scheduled': 'first-appointment-scheduled',
      'first-appointment': 'first-appointment',
      'palss-ai': 'palss-ai',
      'proposal': 'proposal',
      'contract': 'contract',
      'active': 'active',
      // 旧パイプラインとの互換性
      'negotiation': 'first-appointment' // 旧「商談中」→「初回アポ」にマッピング
    };
    contractStatus = pipelineToContractMapping[savedPipelineStage] || 'lead';
  } else {
    // フォールバック: dbClient.statusから判定
    contractStatus = dbClient.status === 'active' ? 'active' : dbClient.status === 'pending' ? 'negotiating' : 'paused';
  }
  
  return {
    id: dbClient.id,
    name: dbClient.company,
    industry: dbClient.industry || '未設定',
    initials: initials,
    contractStart: new Date(dbClient.createdAt).toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '.'),
    monthlyPosts: 0,
    platforms: ['Instagram'],
    followers: 0,
    followerChange: 0,
    engagement: 0,
    engagementChange: 0,
    status: dbClient.status === 'active' ? 'healthy' : 'approval-delay',
    statusLabel: dbClient.status === 'active' ? '順調' : '要確認',
    activeTasks: 0,
    isPinned: false,
    contactPerson: dbClient.name,
    contactEmail: email,
    contactPhone: phone,
    address: address || '未設定',
    description: dbClient.notes || '',
    contractStatus: contractStatus,
    // ユーザー関連フィールド（KPI Reportsのフィルタリング用）
    assignedTo: dbClient.assignedTo,
    createdBy: dbClient.createdBy,
    createdAt: dbClient.createdAt,
    // 担当者情報
    salesRepId: dbClient.salesRepId || dbClient.assignedTo, // デフォルトはassignedTo
    directionRepId: dbClient.directionRepId,
    editorRepId: dbClient.editorRepId,
    creatorRepId: dbClient.creatorRepId,
    supportRepId: dbClient.supportRepId,
    directionChangeCount: dbClient.directionChangeCount,
    kpi: {
      followers: { current: 0, change: 0, target: 10000 },
      engagement: { current: 0, change: 0, target: 5.0 },
      reach: { current: 0, change: 0, target: 50000 },
      impressions: { current: 0, change: 0, target: 100000 },
      posts: { current: 0, monthlyTarget: 20 },
      satisfaction: { score: 0, previousScore: 0 }
    },
    tasks: [],
    recentContent: [],
    pendingApprovals: []
  };
}

export const getClientsByStatus = (status: ClientBasicInfo['status']): ClientData[] => {
  // 全クライアント（静的 + LocalStorage）を取得してフィルター
  return getAllClients().filter(client => client.status === status);
};

export const getPinnedClients = (): ClientData[] => {
  // 全クライアント（静的 + LocalStorage）を取得してフィルター
  return getAllClients().filter(client => client.isPinned);
};

export const getAllClients = (): ClientData[] => {
  if (isSupabaseAvailable()) {
    scheduleClientsRefresh();
  }

  // LocalStorageのクライアントを取得
  const dbClients = getNormalizedDBClients();
  
  // LocalStorageのクライアントをClientData形式に変換
  const dynamicClients = dbClients.map(convertDBClientToClientData);
  
  if (isSupabaseAvailable()) {
    traceWiring('clients.list.cache', { count: dynamicClients.length, mode: 'supabase' });
    return dynamicClients;
  }

  // 担当者情報を取得（Mock/LocalStorageのみ）
  const repsData = storage.get<Record<string, { salesRepId?: string; directionRepId?: string; supportRepId?: string }>>('palss_client_reps') || {};
  
  // ✅ Step 4: 静的データ削除 & LocalStorage SSOT化
  // 静的データ（clientsData, generateAdditionalClients）参照を削除
  // LocalStorageのみをSSOTとして使用
  
  // 担当者情報をマージ
  const clientsWithReps = dynamicClients.map(client => {
    const clientReps = repsData[client.id];
    if (!clientReps) return client;
    return {
      ...client,
      salesRepId: clientReps.salesRepId || client.salesRepId,
      directionRepId: clientReps.directionRepId || client.directionRepId,
      supportRepId: clientReps.supportRepId || client.supportRepId
    };
  });
  
  traceWiring('clients.list.cache', { count: clientsWithReps.length, mode: 'mock' });
  return clientsWithReps;
};

export const syncClientsCacheFromRepo = (repoClients: Array<Partial<Client> & Record<string, any>>): Client[] => {
  const mappedClients = repoClients.map(mapRepoClientToDBClient);
  storage.set(STORAGE_KEYS.CLIENTS, mappedClients);
  syncClientPipelineStages(repoClients as Client[]);
  traceWiring('clients.cache.update', { count: mappedClients.length });
  return mappedClients;
};

export const searchClients = (query: string): ClientData[] => {
  const lowerQuery = query.toLowerCase();
  // 全クライアント（静的 + LocalStorage）を取得して検索
  return getAllClients().filter(client => 
    client.name.toLowerCase().includes(lowerQuery) ||
    client.industry.toLowerCase().includes(lowerQuery)
  );
};

// クライアントのKPI更新
export const updateClientKPI = (clientId: string, kpi: Partial<ClientKPI>): boolean => {
  const allKPIs = storage.get<Record<string, ClientKPI>>(STORAGE_KEYS.CLIENT_KPI) || {};
  const currentKPI = allKPIs[clientId] || getClientById(clientId)?.kpi;
  
  if (!currentKPI) return false;
  
  allKPIs[clientId] = { ...currentKPI, ...kpi };
  return storage.set(STORAGE_KEYS.CLIENT_KPI, allKPIs);
};

// クライアントのタスクを追加（Phase 9.3: Repository経由 + outbox統合）
export const addClientTask = (clientId: string, task: ClientTask): boolean => {
  try {
    const mode = isSupabaseAvailable();
    const repo = getTaskRepository();
    const authUser = getCurrentAuthUser();
    
    // 新規タスクには createdAt/updatedAt/lastActivityAt を自動設定
    const now = new Date().toISOString();
    const normalizedTask: ClientTask = {
      ...task,
      createdAt: task.createdAt || now,
      updatedAt: task.updatedAt || now,
      lastActivityAt: task.lastActivityAt || now
    };
    
    // 即座にLocalStorageに保存（UI反映用）
    const allTasks = storage.get<Record<string, ClientTask[]>>(STORAGE_KEYS.CLIENT_TASKS) || {};
    const clientTasks = allTasks[clientId] || [];
    allTasks[clientId] = [...clientTasks, normalizedTask];
    storage.set(STORAGE_KEYS.CLIENT_TASKS, allTasks);
    
    console.log('[clientData] Task added to LocalStorage:', normalizedTask.id, 'for client:', clientId);
    
    // supabaseモードのみoutbox追加
    let outboxId: string | undefined;
    if (mode) {
      outboxId = addOutboxItem('task.create', {
        ...normalizedTask,
        clientId,
        org_id: authUser?.org_id,
        client_id: clientId,
        user_id: authUser?.id
      });
    }
    
    // Repository経由で作成（非同期だが、fire-and-forgetで互換性維持）
    repo.createTask({
      ...normalizedTask,
      clientId,
      org_id: authUser?.org_id,
      client_id: clientId,
      user_id: authUser?.id
    } as any)
      .then(created => {
        console.log('[clientData] Task created via repository:', created.id);
        
        // outbox成功マーク
        if (outboxId) {
          updateOutboxItem(outboxId, {
            status: 'sent',
            lastAttemptAt: new Date().toISOString()
          });
        }
      })
      .catch(error => {
        console.error('[clientData] Failed to create task via repository:', error);
        
        // outbox失敗マーク（permanent failure判定）
        if (outboxId) {
          const errorMsg = error instanceof Error ? error.message : String(error);
          const isPermanent = errorMsg.includes('RLS') || 
                              errorMsg.includes('permission') || 
                              errorMsg.includes('403') ||
                              errorMsg.includes('unauthorized');
          
          updateOutboxItem(outboxId, {
            status: isPermanent ? 'failed' : 'pending',
            lastAttemptAt: new Date().toISOString(),
            lastError: errorMsg,
            retryCount: 0
          });
          
          // permanent failureの場合、DEV通知を出す
          if (isPermanent) {
            console.error('[clientData] PERMANENT FAILURE: Task creation blocked by RLS/permission');
          }
        }
      });
    
    // 同期返却（既存互換性のため）
    return true;
  } catch (error) {
    console.error('Failed to add client task:', error);
    return false;
  }
};

// クライアントのタスクを更新（Phase 9.3: Repository経由 + outbox統合）
export const updateClientTask = (clientId: string, taskId: string, updates: Partial<ClientTask>): boolean => {
  try {
    const mode = isSupabaseAvailable();
    const repo = getTaskRepository();
    
    const now = new Date().toISOString();
    const updatesWithTimestamp = {
      ...updates,
      updatedAt: now,
      lastActivityAt: now
    };
    
    // supabaseモードのみoutbox追加
    let outboxId: string | undefined;
    if (mode) {
      outboxId = addOutboxItem('task.update', {
        id: taskId,
        updates: updatesWithTimestamp
      });
    }
    
    // Repository経由で更新（非同期だが、fire-and-forgetで互換性維持）
    repo.updateTask(taskId, updatesWithTimestamp as any)
      .then(updated => {
        console.log('[clientData] Task updated via repository:', updated.id);
        
        // outbox成功マーク
        if (outboxId) {
          updateOutboxItem(outboxId, {
            status: 'sent',
            lastAttemptAt: new Date().toISOString()
          });
        }
        
        // LocalStorageにも反映（mock mode互換性のため）
        const allTasks = storage.get<Record<string, ClientTask[]>>(STORAGE_KEYS.CLIENT_TASKS) || {};
        const clientTasks = allTasks[clientId] || [];
        
        const taskIndex = clientTasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
          clientTasks[taskIndex] = { ...clientTasks[taskIndex], ...updatesWithTimestamp };
          allTasks[clientId] = clientTasks;
          storage.set(STORAGE_KEYS.CLIENT_TASKS, allTasks);
        }
      })
      .catch(error => {
        console.error('[clientData] Failed to update task via repository:', error);
        
        // outbox失敗マーク（permanent failure判定）
        if (outboxId) {
          const errorMsg = error instanceof Error ? error.message : String(error);
          const isPermanent = errorMsg.includes('RLS') || 
                              errorMsg.includes('permission') || 
                              errorMsg.includes('403') ||
                              errorMsg.includes('unauthorized');
          
          updateOutboxItem(outboxId, {
            status: isPermanent ? 'failed' : 'pending',
            lastAttemptAt: new Date().toISOString(),
            lastError: errorMsg,
            retryCount: 0
          });
          
          // permanent failureの場合、DEV通知を出す（フォールバックで成功扱いにしない）
          if (isPermanent) {
            console.error('[clientData] PERMANENT FAILURE: Task update blocked by RLS/permission');
            // フォールバックはスキップ（失敗を隠さない）
            return;
          }
        }
        
        // フォールバック: LocalStorageに直接書き込み（一時的な失敗の場合のみ）
        const allTasks = storage.get<Record<string, ClientTask[]>>(STORAGE_KEYS.CLIENT_TASKS) || {};
        const clientTasks = allTasks[clientId] || [];
        
        const taskIndex = clientTasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
          clientTasks[taskIndex] = { ...clientTasks[taskIndex], ...updatesWithTimestamp };
          allTasks[clientId] = clientTasks;
          storage.set(STORAGE_KEYS.CLIENT_TASKS, allTasks);
        }
      });
    
    // 同期返却（既存互換性のため）
    return true;
  } catch (error) {
    console.error('Failed to update client task:', error);
    return false;
  }
};

// クライアントのコンテンツを追加
export const addClientContent = (clientId: string, content: ClientContent): boolean => {
  const allContent = storage.get<Record<string, ClientContent[]>>(STORAGE_KEYS.CLIENT_CONTENT) || {};
  const clientContent = allContent[clientId] || [];
  
  allContent[clientId] = [...clientContent, content];
  return storage.set(STORAGE_KEYS.CLIENT_CONTENT, allContent);
};

// クライアントの承認待ちを追加
export const addClientApproval = (clientId: string, approval: ClientApproval): boolean => {
  const allApprovals = storage.get<Record<string, ClientApproval[]>>(STORAGE_KEYS.CLIENT_APPROVALS) || {};
  const clientApprovals = allApprovals[clientId] || [];
  
  allApprovals[clientId] = [...clientApprovals, approval];
  return storage.set(STORAGE_KEYS.CLIENT_APPROVALS, allApprovals);
};

// クライアントの承認待ちを更新（Phase 9.3: Repository経由 + outbox統合）
export const updateClientApproval = (clientId: string, approvalId: string, updates: Partial<ClientApproval>): boolean => {
  try {
    const mode = isSupabaseAvailable();
    const repo = getApprovalRepository();
    
    const now = new Date().toISOString();
    const updatesWithTimestamp = {
      ...updates,
      updatedAt: now
    };
    
    // supabaseモードのみoutbox追加
    let outboxId: string | undefined;
    if (mode) {
      outboxId = addOutboxItem('approval.update', {
        id: approvalId,
        updates: updatesWithTimestamp
      });
    }
    
    // Repository経由で更新（非同期だが、fire-and-forgetで互換性維持）
    repo.updateApproval(approvalId, updatesWithTimestamp as any)
      .then(updated => {
        console.log('[clientData] Approval updated via repository:', updated.id);
        
        // outbox成功マーク
        if (outboxId) {
          updateOutboxItem(outboxId, {
            status: 'sent',
            lastAttemptAt: new Date().toISOString()
          });
        }
        
        // LocalStorageにも反映（mock mode互換性のため）
        const allApprovals = storage.get<Record<string, ClientApproval[]>>(STORAGE_KEYS.CLIENT_APPROVALS) || {};
        const clientApprovals = allApprovals[clientId] || [];
        
        const approvalIndex = clientApprovals.findIndex(a => a.id === approvalId);
        if (approvalIndex !== -1) {
          clientApprovals[approvalIndex] = { ...clientApprovals[approvalIndex], ...updatesWithTimestamp };
          allApprovals[clientId] = clientApprovals;
          storage.set(STORAGE_KEYS.CLIENT_APPROVALS, allApprovals);
        }
      })
      .catch(error => {
        console.error('[clientData] Failed to update approval via repository:', error);
        
        // outbox失敗マーク（permanent failure判定）
        if (outboxId) {
          const errorMsg = error instanceof Error ? error.message : String(error);
          const isPermanent = errorMsg.includes('RLS') || 
                              errorMsg.includes('permission') || 
                              errorMsg.includes('403') ||
                              errorMsg.includes('unauthorized');
          
          updateOutboxItem(outboxId, {
            status: isPermanent ? 'failed' : 'pending',
            lastAttemptAt: new Date().toISOString(),
            lastError: errorMsg,
            retryCount: 0
          });
          
          // permanent failureの場合、DEV通知を出す（フォールバックで成功扱いにしない）
          if (isPermanent) {
            console.error('[clientData] PERMANENT FAILURE: Approval update blocked by RLS/permission');
            // フォールバックはスキップ（失敗を隠さない）
            return;
          }
        }
        
        // フォールバック: LocalStorageに直接書き込み（一時的な失敗の場合のみ）
        const allApprovals = storage.get<Record<string, ClientApproval[]>>(STORAGE_KEYS.CLIENT_APPROVALS) || {};
        const clientApprovals = allApprovals[clientId] || [];
        
        const approvalIndex = clientApprovals.findIndex(a => a.id === approvalId);
        if (approvalIndex !== -1) {
          clientApprovals[approvalIndex] = { ...clientApprovals[approvalIndex], ...updatesWithTimestamp };
          allApprovals[clientId] = clientApprovals;
          storage.set(STORAGE_KEYS.CLIENT_APPROVALS, allApprovals);
        }
      });
    
    // 同期返却（既存互換性のため）
    return true;
  } catch (error) {
    console.error('Failed to update client approval:', error);
    return false;
  }
};

// クライアントのタスク一覧を取得
export const getClientTasks = (clientId: string): ClientTask[] => {
  const allTasks = storage.get<Record<string, ClientTask[]>>(STORAGE_KEYS.CLIENT_TASKS) || {};
  const storedTasks = allTasks[clientId] || [];
  
  console.log('[getClientTasks] clientId:', clientId, 'storedTasks:', storedTasks.length);
  
  // 静的データからもタスクを取得
  const staticClient = clientsData.find(c => c.id === clientId);
  const staticTasks = staticClient?.tasks || [];
  
  // LocalStorageのタスクを優先、なければ静的データを使用
  return storedTasks.length > 0 ? storedTasks : staticTasks;
};

// クライアントのコンテンツ一覧を取得
export const getClientContent = (clientId: string): ClientContent[] => {
  const allContent = storage.get<Record<string, ClientContent[]>>(STORAGE_KEYS.CLIENT_CONTENT) || {};
  const storedContent = allContent[clientId] || [];
  
  // 静的データからもコンテンツを取得
  const staticClient = clientsData.find(c => c.id === clientId);
  const staticContent = staticClient?.recentContent || [];
  
  return storedContent.length > 0 ? storedContent : staticContent;
};

// クライアントの承認待ち一覧を取得
export const getClientApprovals = (clientId: string): ClientApproval[] => {
  const allApprovals = storage.get<Record<string, ClientApproval[]>>(STORAGE_KEYS.CLIENT_APPROVALS) || {};
  const storedApprovals = allApprovals[clientId] || [];
  
  // 静的データからも承認待ちを取得
  const staticClient = clientsData.find(c => c.id === clientId);
  const staticApprovals = staticClient?.pendingApprovals || [];
  
  return storedApprovals.length > 0 ? storedApprovals : staticApprovals;
};

// 全承認待ちを取得（全クライアント）
// Phase 9.3: 同期版（既存コードとの互換性維持）
export const getAllApprovals = (): Array<ClientApproval & { clientId: string; clientName: string }> => {
  const allClients = getAllClients();
  const result: Array<ClientApproval & { clientId: string; clientName: string }> = [];
  
  allClients.forEach(client => {
    const approvals = getClientApprovals(client.id);
    approvals.forEach(approval => {
      result.push({
        ...approval,
        clientId: client.id,
        clientName: client.name
      });
    });
  });
  
  return result;
};

// 全タスクを取得（全クライアント）
// Phase 9.3: 同期版（既存コードとの互換性維持）
export const getAllTasks = (): Array<ClientTask & { clientId: string; clientName: string }> => {
  const allClients = getAllClients();
  console.log('[getAllTasks] Total clients:', allClients.length);
  console.log('[getAllTasks] Client IDs:', allClients.map(c => c.id));
  
  const result: Array<ClientTask & { clientId: string; clientName: string }> = [];
  
  allClients.forEach(client => {
    const tasks = getClientTasks(client.id);
    tasks.forEach(task => {
      result.push({
        ...task,
        clientId: client.id,
        clientName: client.name
      });
    });
  });
  
  console.log('[getAllTasks] Total tasks found:', result.length);
  
  return result;
};

// 全コンテンツを取得（全クライアント）
// Phase 9.3: 同期版（既存コードとの互換性維持）
export const getAllContent = (): Array<ClientContent & { clientId: string; clientName: string }> => {
  const allClients = getAllClients();
  const result: Array<ClientContent & { clientId: string; clientName: string }> = [];
  
  allClients.forEach(client => {
    const content = getClientContent(client.id);
    content.forEach(item => {
      result.push({
        ...item,
        clientId: client.id,
        clientName: client.name
      });
    });
  });
  
  return result;
};

// ========================================
// 通知管理
// ========================================

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  targetUserId?: string; // 特定のユーザー向け通知（未指定場合は全員）
  relatedClientId?: string;
  relatedItemId?: string; // タスクIDや承認ID
}

// 全通知を取得
export const getAllNotifications = (): Notification[] => {
  const notifications = storage.get<Notification[]>(STORAGE_KEYS.NOTIFICATIONS) || [];
  return notifications;
};

// 通知を追加
export const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>): boolean => {
  const notifications = getAllNotifications();
  const newNotification: Notification = {
    ...notification,
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString()
  };
  
  notifications.unshift(newNotification); // 最新を先頭に追加
  
  // 通知は最新100件まで保持
  const limitedNotifications = notifications.slice(0, 100);
  
  return storage.set(STORAGE_KEYS.NOTIFICATIONS, limitedNotifications);
};

// 通知を既読にする
export const markNotificationAsRead = (notificationId: string): boolean => {
  const notifications = getAllNotifications();
  const updated = notifications.map(n => 
    n.id === notificationId ? { ...n, read: true } : n
  );
  return storage.set(STORAGE_KEYS.NOTIFICATIONS, updated);
};

// 全通知を既読にする
export const markAllNotificationsAsRead = (): boolean => {
  const notifications = getAllNotifications();
  const updated = notifications.map(n => ({ ...n, read: true }));
  return storage.set(STORAGE_KEYS.NOTIFICATIONS, updated);
};

// 通知を削除
export const deleteNotification = (notificationId: string): boolean => {
  const notifications = getAllNotifications();
  const filtered = notifications.filter(n => n.id !== notificationId);
  return storage.set(STORAGE_KEYS.NOTIFICATIONS, filtered);
};

// 全通知をクリア
export const clearAllNotifications = (): boolean => {
  return storage.set(STORAGE_KEYS.NOTIFICATIONS, []);
};

// ========================================
// 自動通知生成ヘルパー
// ========================================

// タスク追加時の通知
export const notifyTaskAdded = (clientName: string, taskTitle: string, assignee: string, clientId: string, taskId: string): boolean => {
  return addNotification({
    type: 'info',
    title: '新しいタスクが追加されました',
    message: `${clientName}: ${taskTitle}（担当: ${assignee}）`,
    read: false,
    relatedClientId: clientId,
    relatedItemId: taskId
  });
};

// 承認要請時の通知
export const notifyApprovalRequested = (clientName: string, contentTitle: string, reviewer: string, clientId: string, approvalId: string): boolean => {
  return addNotification({
    type: 'warning',
    title: '承認要請があります',
    message: `${clientName}: ${contentTitle}の承認お願いします`,
    read: false,
    targetUserId: reviewer,
    relatedClientId: clientId,
    relatedItemId: approvalId
  });
};

// 承認完了時の通知
export const notifyApprovalCompleted = (clientName: string, contentTitle: string, submitter: string, clientId: string, approvalId: string): boolean => {
  return addNotification({
    type: 'success',
    title: 'コンテンツが承認されました',
    message: `${clientName}: ${contentTitle}が承認されました`,
    read: false,
    targetUserId: submitter,
    relatedClientId: clientId,
    relatedItemId: approvalId
  });
};

// 差し戻し時の通知
export const notifyApprovalRejected = (clientName: string, contentTitle: string, submitter: string, comments: string | undefined, clientId: string, approvalId: string): boolean => {
  const message = comments 
    ? `${clientName}: ${contentTitle}が差し戻されました（理由: ${comments}）`
    : `${clientName}: ${contentTitle}が差し戻されました`;
    
  return addNotification({
    type: 'error',
    title: 'コンテンツが差し戻されました',
    message,
    read: false,
    targetUserId: submitter,
    relatedClientId: clientId,
    relatedItemId: approvalId
  });
};

// タスク完時の通知
export const notifyTaskCompleted = (clientName: string, taskTitle: string, assignee: string, clientId: string, taskId: string): boolean => {
  return addNotification({
    type: 'success',
    title: 'タスクが完了しました',
    message: `${clientName}: ${taskTitle}が完了しました（担当: ${assignee}）`,
    read: false,
    relatedClientId: clientId,
    relatedItemId: taskId
  });
};

// 期限切れタスクの通知
export const notifyTaskOverdue = (clientName: string, taskTitle: string, assignee: string, clientId: string, taskId: string): boolean => {
  return addNotification({
    type: 'error',
    title: 'タスクが期限超過しています',
    message: `${clientName}: ${taskTitle}が期限を過ぎています（担当: ${assignee}）`,
    read: false,
    targetUserId: assignee,
    relatedClientId: clientId,
    relatedItemId: taskId
  });
};

// クライアント追時の通知
export const notifyClientAdded = (clientName: string, clientId: string): boolean => {
  return addNotification({
    type: 'info',
    title: '新しいクライアントが追加されました',
    message: `${clientName}が登録されました`,
    read: false,
    relatedClientId: clientId
  });
};

// ========================================
// クライアント管理（Phase 7-3）
// ========================================

// クライアント追加（Repository経由 + outbox統合）
export const addClient = async (
  client: {
    name: string;
    industry?: string;
    mainContactName?: string;
    mainContactEmail?: string;
  }
): Promise<Client | null> => {
  try {
    const mode = isSupabaseAvailable();
    const repo = getClientRepository();
    const authUser = getCurrentAuthUser();
    const profile = getCurrentProfile() as { orgId?: string; org_id?: string } | null;
    const orgId = profile?.orgId || profile?.org_id;
    const actorId = authUser?.id;
    const supabase = getSupabaseClient();
    
    // supabaseモードのみoutbox追加
    let outboxId: string | undefined;
    if (mode) {
      if (!orgId || !actorId) {
        console.error('[clientData] Missing orgId or auth user for client creation', {
          orgId,
          actorId,
        });
        return null;
      }
      if (!supabase) {
        console.error('[clientData] Supabase client unavailable for client creation');
        return null;
      }
      outboxId = addOutboxItem('client.create', {
        ...client,
        org_id: orgId,
        sales_rep_id: actorId
      });
    }
    
    console.info('[clientData] createClient.start', { mode: mode ? 'supabase' : 'mock' });
    traceWiring('clients.create.start', { mode: mode ? 'supabase' : 'mock' });

    if (mode) {
      const payload = {
        name: client.name,
        org_id: orgId,
        sales_rep_id: actorId,
        stage: CLIENT_STAGE.LEAD,
        direction_rep_id: null,
        industry: client.industry ?? null,
      };

      console.info('[clientData] createClient.request', payload);
      const { data, error } = await supabase
        .from('clients')
        .insert(payload)
        .select('*')
        .single();

      if (error || !data) {
        console.error('[clientData] createClient.failed', error);
        throw new Error(error?.message || 'Failed to create client');
      }

      console.info('[clientData] createClient.success', { id: data.id });
      traceWiring('clients.create.success', { id: data.id });

      if (outboxId) {
        updateOutboxItem(outboxId, {
          status: 'sent',
          lastAttemptAt: new Date().toISOString()
        });
      }

      const clients = getNormalizedDBClients();
      const newClient = mapRepoClientToDBClient(data);
      const updated = clients.some(c => c.id === newClient.id)
        ? clients.map(c => (c.id === newClient.id ? newClient : c))
        : [...clients, newClient];
      storage.set(STORAGE_KEYS.CLIENTS, updated);
      syncClientPipelineStages([data as Client]);
      notifyClientAdded(client.name, newClient.id);
      window.dispatchEvent(new Event('client-added'));

      return newClient;
    }

    const payload = {
      name: client.mainContactName || client.name,
      company: client.name,
      status: 'pending',
      assignedTo: authUser?.id || 'unknown',
      createdBy: authUser?.id || 'unknown',
      industry: client.industry,
      contactPerson: client.mainContactName || '',
      email: client.mainContactEmail || `temp-${Date.now()}@example.com`,
      contractStatus: 'pending',
      monthlyFee: 0
    };

    const result = await safeRepoCall(() => repo.createClient(payload as any));
    if (!result.data) {
      console.error('[clientData] createClient.failed', result.error);
      throw new Error(result.error || 'Failed to create client');
    }
    const created = result.data;

    console.info('[clientData] createClient.success', { id: created.id });
    traceWiring('clients.create.success', { id: created.id });

    if (outboxId) {
      updateOutboxItem(outboxId, {
        status: 'sent',
        lastAttemptAt: new Date().toISOString()
      });
    }

    const clients = getNormalizedDBClients();
    const newClient = mapRepoClientToDBClient(created);
    const updated = clients.some(c => c.id === newClient.id)
      ? clients.map(c => (c.id === newClient.id ? newClient : c))
      : [...clients, newClient];
    storage.set(STORAGE_KEYS.CLIENTS, updated);
    syncClientPipelineStages([created] as Client[]);
    notifyClientAdded(client.name, newClient.id);
    window.dispatchEvent(new Event('client-added'));

    return newClient;
  } catch (error) {
    traceWiring('clients.create.error', {
      message: error instanceof Error ? error.message : String(error)
    });
    console.error('[clientData] Failed to add client:', error);
    return null;
  }
};

// クライアントの担当者を更新
export const updateClientReps = (clientId: string, salesRepId?: string, directionRepId?: string, supportRepId?: string): boolean => {
  try {
    // LocalStorageのクライアントを確認
    const dbClients = getDBClients();
    const clientIndex = dbClients.findIndex(c => c.id === clientId);
    
    // LocalStorageにクライアントが存在する場合は更新
    if (clientIndex !== -1) {
      const client = dbClients[clientIndex];
      const updatedClient = {
        ...client,
        updatedAt: new Date().toISOString(),
        assignedTo: salesRepId || client.assignedTo,
      };
      
      dbClients[clientIndex] = updatedClient;
      storage.set(STORAGE_KEYS.CLIENTS, dbClients);
    } else {
      // LocalStorageにクライアントが存在しない場合（静的データのクライアント）
      console.log('[clientData] Client not in DB, saving reps to separate storage:', clientId);
    }
    
    // 担当者情報をLocalStorageに別途保存（すべてのクライアントに対応）
    const repsData = storage.get<Record<string, { salesRepId?: string; directionRepId?: string; supportRepId?: string }>>('palss_client_reps') || {};
    repsData[clientId] = { salesRepId, directionRepId, supportRepId };
    storage.set('palss_client_reps', repsData);
    
    console.log('[clientData] Client reps updated:', { clientId, salesRepId, directionRepId, supportRepId });
    
    return true;
  } catch (error) {
    console.error('[clientData] Failed to update client reps:', error);
    return false;
  }
};

// クライアント名を更新
export const updateClientName = (clientId: string, newName: string): boolean => {
  try {
    // LocalStorageのクライアントを確認
    const dbClients = getDBClients();
    const clientIndex = dbClients.findIndex(c => c.id === clientId);
    
    if (clientIndex !== -1) {
      const client = dbClients[clientIndex];
      const updatedClient = {
        ...client,
        company: newName,
        updatedAt: new Date().toISOString(),
      };
      
      dbClients[clientIndex] = updatedClient;
      storage.set(STORAGE_KEYS.CLIENTS, dbClients);
      console.log('[clientData] Client name updated:', { clientId, newName });
      return true;
    } else {
      // 静的データのクライアントの場合は別途保存
      const clientNames = storage.get<Record<string, string>>('palss_client_names') || {};
      clientNames[clientId] = newName;
      storage.set('palss_client_names', clientNames);
      console.log('[clientData] Client name updated (static):', { clientId, newName });
      return true;
    }
  } catch (error) {
    console.error('[clientData] Failed to update client name:', error);
    return false;
  }
};

// クライアントの基本情報を更新
export const updateClientBasicInfo = (
  clientId: string, 
  updates: { 
    contactPerson?: string; 
    contactEmail?: string; 
    contactPhone?: string; 
    companyUrl?: string;
    companyLocation?: string;
    employeeCount?: string;
  }
): boolean => {
  try {
    // LocalStorageのクライアントを確認
    const dbClients = getDBClients();
    const clientIndex = dbClients.findIndex(c => c.id === clientId);
    
    if (clientIndex !== -1) {
      const client = dbClients[clientIndex];
      
      // notesから連絡先情報を更新
      let notes = client.notes || '';
      
      // 既存のnotesから情報を抽出
      const emailMatch = notes.match(/Email:\s*([^\n]+)/);
      const phoneMatch = notes.match(/電話:\s*([^\n]+)/);
      const addressMatch = notes.match(/住所:\s*([^\n]+)/);
      const urlMatch = notes.match(/URL:\s*([^\n]+)/);
      const employeeMatch = notes.match(/従業員数:\s*([^\n]+)/);
      
      const currentEmail = emailMatch ? emailMatch[1].trim() : '';
      const currentPhone = phoneMatch ? phoneMatch[1].trim() : '';
      const currentAddress = addressMatch ? addressMatch[1].trim() : '';
      const currentUrl = urlMatch ? urlMatch[1].trim() : '';
      const currentEmployee = employeeMatch ? employeeMatch[1].trim() : '';
      
      // 新しいnotesを構築
      const newEmail = updates.contactEmail !== undefined ? updates.contactEmail : currentEmail;
      const newPhone = updates.contactPhone !== undefined ? updates.contactPhone : currentPhone;
      const newAddress = updates.companyLocation !== undefined ? updates.companyLocation : currentAddress;
      const newUrl = updates.companyUrl !== undefined ? updates.companyUrl : currentUrl;
      const newEmployee = updates.employeeCount !== undefined ? updates.employeeCount : currentEmployee;
      
      notes = `Email: ${newEmail}\n電話: ${newPhone}\n住所: ${newAddress}\nURL: ${newUrl}\n従業員数: ${newEmployee}`;
      
      const updatedClient = {
        ...client,
        name: updates.contactPerson !== undefined ? updates.contactPerson : client.name,
        notes: notes,
        updatedAt: new Date().toISOString(),
      };
      
      dbClients[clientIndex] = updatedClient;
      storage.set(STORAGE_KEYS.CLIENTS, dbClients);
      console.log('[clientData] Client basic info updated:', { clientId, updates });
      return true;
    } else {
      // 静的データのクライアントの場合は別途保存
      const clientInfos = storage.get<Record<string, any>>('palss_client_basic_info') || {};
      clientInfos[clientId] = {
        ...clientInfos[clientId],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      storage.set('palss_client_basic_info', clientInfos);
      console.log('[clientData] Client basic info updated (static):', { clientId, updates });
      return true;
    }
  } catch (error) {
    console.error('[clientData] Failed to update client basic info:', error);
    return false;
  }
};

// ========================================
// 営業アクションタスク管理
// ========================================

export interface SalesActionTask {
  id: string;
  clientId: string;
  title: string;
  description?: string;
  dueDate: string;
  status: TaskStatus | 'cancelled'; // ✅ P4: TASK_STATUS型参照 + 'cancelled'は既存値として保持
  priority: 'high' | 'medium' | 'low';
  assignedTo: string;
  pipelineStage: 'lead' | 'proposal' | 'negotiation' | 'contract' | 'active';
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

// クライアントの営業アクションタスクを取得
export const getSalesActionTasks = (clientId: string): SalesActionTask[] => {
  const allTasks = storage.get<Record<string, SalesActionTask[]>>('palss_sales_action_tasks') || {};
  return allTasks[clientId] || [];
};

// 営業アクシンタスを追加
export const addSalesActionTask = (task: Omit<SalesActionTask, 'id' | 'createdAt' | 'updatedAt'>): boolean => {
  try {
    const allTasks = storage.get<Record<string, SalesActionTask[]>>('palss_sales_action_tasks') || {};
    const clientTasks = allTasks[task.clientId] || [];
    
    const newTask: SalesActionTask = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    allTasks[task.clientId] = [...clientTasks, newTask];
    storage.set('palss_sales_action_tasks', allTasks);
    
    console.log('[clientData] Sales action task added:', newTask);
    return true;
  } catch (error) {
    console.error('[clientData] Failed to add sales action task:', error);
    return false;
  }
};

// 営業アクションタスクを更新
export const updateSalesActionTask = (clientId: string, taskId: string, updates: Partial<SalesActionTask>): boolean => {
  try {
    const allTasks = storage.get<Record<string, SalesActionTask[]>>('palss_sales_action_tasks') || {};
    const clientTasks = allTasks[clientId] || [];
    
    const taskIndex = clientTasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return false;
    
    const updatedTask = {
      ...clientTasks[taskIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
      completedAt: updates.status === TASK_STATUS.COMPLETED ? new Date().toISOString() : clientTasks[taskIndex].completedAt
    };
    
    clientTasks[taskIndex] = updatedTask;
    allTasks[clientId] = clientTasks;
    storage.set('palss_sales_action_tasks', allTasks);
    
    console.log('[clientData] Sales action task updated:', updatedTask);
    return true;
  } catch (error) {
    console.error('[clientData] Failed to update sales action task:', error);
    return false;
  }
};

// 営業アクションタスクを削除
export const deleteSalesActionTask = (clientId: string, taskId: string): boolean => {
  try {
    const allTasks = storage.get<Record<string, SalesActionTask[]>>('palss_sales_action_tasks') || {};
    const clientTasks = allTasks[clientId] || [];
    
    allTasks[clientId] = clientTasks.filter(t => t.id !== taskId);
    storage.set('palss_sales_action_tasks', allTasks);
    
    console.log('[clientData] Sales action task deleted:', taskId);
    return true;
  } catch (error) {
    console.error('[clientData] Failed to delete sales action task:', error);
    return false;
  }
};

// 次回アクションを取得（未完了タスクの中で最も期限が近いもの）
export const getNextAction = (clientId: string): SalesActionTask | null => {
  const tasks = getSalesActionTasks(clientId);
  const pendingTasks = tasks.filter(t => t.status === TASK_STATUS.PENDING || t.status === TASK_STATUS.IN_PROGRESS);
  
  if (pendingTasks.length === 0) return null;
  
  // 期限が近い順にソート
  pendingTasks.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  
  return pendingTasks[0];
};

// パイプラインステージごとのタスクテンプレート
export const getPipelineTaskTemplates = (stage: string): Array<{ title: string; description: string; priority: 'high' | 'medium' | 'low' }> => {
  const templates = {
    lead: [
      { title: '初回コンタクト', description: '電話またはメールで初回コンタクトを取る', priority: 'high' as const },
      { title: 'ニーズヒアリング', description: 'クライアントの課題とニーズを詳しくヒアリング', priority: 'high' as const },
      { title: 'PALSS AI ヒアリング実施', description: 'PALSS AIヒアリングURLを送付して回答を依頼', priority: 'medium' as const },
    ],
    proposal: [
      { title: '提案書作成', description: 'ヒアリング結果を基に提案書を作成', priority: 'high' as const },
      { title: '見積もり送付', description: '料金見積もりを作成して送付', priority: 'high' as const },
      { title: '提案プレゼン', description: '提案内容をプレゼンテーション', priority: 'medium' as const },
    ],
    negotiation: [
      { title: '商談ミーティング', description: '詳細な商談ミーティングを実施', priority: 'high' as const },
      { title: '条件交渉', description: '契約条件や料金について交渉', priority: 'high' as const },
      { title: 'フォローアップ', description: '定期的にフォローアップを実施', priority: 'medium' as const },
    ],
    contract: [
      { title: '契約書作成', description: '契約書を作成して送付', priority: 'high' as const },
      { title: '契約内容確認', description: 'クライアントと契約内容を確認', priority: 'high' as const },
      { title: '契約締結', description: '契約書に署名して契約締結', priority: 'high' as const },
    ],
    active: [
      { title: 'キックオフミーティング', description: 'プロジェクトキックオフミーティングを実施', priority: 'high' as const },
      { title: '初回コンテンツ納品', description: '初回コンテンツを作成して納品', priority: 'high' as const },
      { title: '定例MTG設定', description: '定例ミーティングのスケジュールを設定', priority: 'medium' as const },
    ],
  };
  
  return templates[stage as keyof typeof templates] || [];
};

// パイプラインステージを更新
export const updateClientPipelineStage = async (
  clientId: string,
  pipelineStage: 'lead' | 'proposal' | 'negotiation' | 'contract' | 'active'
): Promise<boolean> => {
  try {
    const pipelineData = storage.get<Record<string, string>>('palss_client_pipeline_stage') || {};
    const previousStage = pipelineData[clientId] || null;
    pipelineData[clientId] = pipelineStage;
    storage.set('palss_client_pipeline_stage', pipelineData);
    
    // パイプラインステージに応じてcontractStatusをマッピング
    const contractStatusMapping: Record<string, ClientBasicInfo['contractStatus']> = {
      'lead': 'lead',
      'proposal': 'proposal',
      'negotiation': 'negotiating',
      'contract': 'contracted',
      'active': 'active'
    };
    
    const newContractStatus = contractStatusMapping[pipelineStage];

    if (isSupabaseAvailable()) {
      const supabase = getSupabaseClient();
      const authUser = getCurrentAuthUser();
      const profile = getCurrentProfile() as { orgId?: string; org_id?: string } | null;
      const orgId = profile?.orgId || profile?.org_id;

      if (supabase) {
        const { error } = await supabase
          .from('clients')
          .update({ stage: pipelineStage })
          .eq('id', clientId)
          .select('id')
          .single();
        if (error) {
          console.error('[clientData] Failed to update client stage in Supabase:', error);
        }
      } else {
        console.warn('[clientData] Supabase client unavailable for stage update');
      }

      if (supabase && orgId && authUser?.id) {
        const event = createClientEvent({
          clientId,
          type: CLIENT_EVENT_TYPE.STAGE_CHANGED,
          payload: {
            prevStage: previousStage ?? undefined,
            nextStage: pipelineStage,
          },
          actorId: `user:${authUser.id}` as ActorId,
        });

        const { error } = await supabase.from('client_events').insert({
          id: event.eventId,
          org_id: orgId,
          client_id: clientId,
          event_type: event.type,
          actor_id: authUser.id,
          payload: event.payload,
          created_at: event.createdAt,
        });

        if (error) {
          console.error('[clientData] Failed to append client event:', error);
        }
      } else {
        console.warn('[clientData] client_events append skipped: missing supabase/orgId/actor');
      }
    }
    
    // LocalStorageのクライアントデータを更新
    const dbClients = getDBClients();
    const clientIndex = dbClients.findIndex(c => c.id === clientId);
    
    if (clientIndex !== -1) {
      // mockDatabase.tsのClient.statusを更新
      const dbStatusMapping: Record<string, 'active' | 'inactive' | 'pending'> = {
        'lead': 'pending',
        'proposal': 'pending',
        'negotiation': 'pending',
        'contract': 'pending',
        'active': 'active'
      };
      
      dbClients[clientIndex].status = dbStatusMapping[pipelineStage] || 'pending';
      storage.set(STORAGE_KEYS.CLIENTS, dbClients);
    }
    
    // 契約データも更新
    const contracts = getAllContracts();
    const contractIndex = contracts.findIndex(c => c.clientId === clientId);
    
    if (contractIndex !== -1) {
      contracts[contractIndex].status = newContractStatus;
      contracts[contractIndex].updatedAt = new Date().toISOString();
      storage.set(STORAGE_KEYS.CONTRACTS, contracts);
      console.log('[clientData] Contract status updated:', { clientId, status: newContractStatus });
    }
    
    console.log('[clientData] Client pipeline stage updated:', { clientId, pipelineStage, contractStatus: newContractStatus });
    return true;
  } catch (error) {
    console.error('[clientData] Failed to update client pipeline stage:', error);
    return false;
  }
};

// パイプラインステージを取得
export const getClientPipelineStage = (clientId: string): string | null => {
  const pipelineData = storage.get<Record<string, string>>('palss_client_pipeline_stage') || {};
  return pipelineData[clientId] || null;
};

// 予想契約金額を更新
export const updateClientEstimatedValue = (clientId: string, estimatedValue: number): boolean => {
  try {
    const valueData = storage.get<Record<string, number>>('palss_client_estimated_value') || {};
    valueData[clientId] = estimatedValue;
    storage.set('palss_client_estimated_value', valueData);
    
    console.log('[clientData] Client estimated value updated:', { clientId, estimatedValue });
    return true;
  } catch (error) {
    console.error('[clientData] Failed to update client estimated value:', error);
    return false;
  }
};

// 予想契約金額を取得
export const getClientEstimatedValue = (clientId: string): number | null => {
  const valueData = storage.get<Record<string, number>>('palss_client_estimated_value') || {};
  return valueData[clientId] || null;
};

// クライアント温度感を更新
export const updateClientTemperature = (
  clientId: string,
  temperature: 'hot' | 'warm' | 'cold'
): boolean => {
  try {
    const temperatureData = storage.get<Record<string, string>>('palss_client_temperature') || {};
    temperatureData[clientId] = temperature;
    storage.set('palss_client_temperature', temperatureData);
    
    console.log('[clientData] Client temperature updated:', { clientId, temperature });
    return true;
  } catch (error) {
    console.error('[clientData] Failed to update client temperature:', error);
    return false;
  }
};

// クライアント温度感を取得
export const getClientTemperature = (clientId: string): string | null => {
  const temperatureData = storage.get<Record<string, string>>('palss_client_temperature') || {};
  return temperatureData[clientId] || null;
};
