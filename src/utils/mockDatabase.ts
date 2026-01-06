// Mock Database for testing cross-account data sharing
import { storage, STORAGE_KEYS } from './storage';
import { getDataMode } from './supabase';
import { assertNotSupabaseMode } from '../core/guards/assertDataMode';
import { CLIENT_STAGE, type ClientStage, type ClientEventType } from '../core/modules/clients/domain/constants/status';
import { MEMBER_ROLE, type MemberRole } from '../core/shared/domain/constants/memberRole';

export interface User {
  id: string;
  authUid?: string;
  role: MemberRole;
  name: string;
  email: string;
  displayName?: string | null;
  profileCompletedAt?: string | null;
  mustChangePassword?: boolean | null;
  avatar?: string;
  department?: string;
  orgId?: string;
  clientId?: string | null;
  linkedClientId?: string | null; // RM-012: CLIENT roleの場合のみ使用（OWNERSHIP_MODEL準拠）
}

export interface Client {
  id: string;
  orgId?: string;
  name: string;
  company: string;
  status: 'active' | 'inactive' | 'pending';
  stage?: ClientStage;
  assignedTo: string; // User ID
  createdAt: string;
  updatedAt: string;
  createdBy: string; // User ID
  industry?: string;
  budget?: number;
  nextMeeting?: string;
  notes?: string;
  salesRepId?: string;
  directionRepId?: string;
  editorRepId?: string;
  creatorRepId?: string;
  supportRepId?: string;
  directionChangeCount?: number;
}

export interface ClientEvent {
  id: string;
  clientId: string;
  orgId?: string;
  actorId?: string | null;
  type: ClientEventType;
  payload?: Record<string, any>;
  createdAt: string;
}

export interface Contract {
  id: string;
  orgId: string;
  clientId: string;
  name: string;
  status: 'negotiation' | 'active' | 'expired';
  monthlyFee?: number;
  startDate?: string;
  endDate?: string;
  renewalDate?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

const MOCK_ORG_ID = 'org_mock_001';

// Mock users - each account has a realistic name
export const MOCK_USERS: User[] = [
  {
    id: 'user_sales_001',
    authUid: 'user_sales_001',
    role: MEMBER_ROLE.SALES,
    name: '田中 太郎',
    displayName: '田中 太郎',
    email: 'tanaka@palss.co.jp',
    department: '営業部',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false
  },
  {
    id: 'user_sales_002',
    authUid: 'user_sales_002',
    role: MEMBER_ROLE.SALES,
    name: '鈴木 一郎',
    displayName: '鈴木 一郎',
    email: 'suzuki.sales@palss.co.jp',
    department: '営業部',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false
  },
  {
    id: 'user_sales_003',
    authUid: 'user_sales_003',
    role: MEMBER_ROLE.SALES,
    name: '伊藤 健太',
    displayName: '伊藤 健太',
    email: 'ito.sales@palss.co.jp',
    department: '営業部',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false
  },
  {
    id: 'user_direction_001',
    authUid: 'user_direction_001',
    role: MEMBER_ROLE.DIRECTION,
    name: '佐藤 花子',
    displayName: '佐藤 花子',
    email: 'sato@palss.co.jp',
    department: 'ディレクション部',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false
  },
  {
    id: 'user_direction_002',
    authUid: 'user_direction_002',
    role: MEMBER_ROLE.DIRECTION,
    name: '山本 次郎',
    displayName: '山本 次郎',
    email: 'yamamoto@palss.co.jp',
    department: 'ディレクション部',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false
  },
  {
    id: 'user_direction_003',
    authUid: 'user_direction_003',
    role: MEMBER_ROLE.DIRECTION,
    name: '中村 三郎',
    displayName: '中村 三郎',
    email: 'nakamura@palss.co.jp',
    department: 'ディレクション部',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false
  },
  {
    id: 'user_editor_001',
    authUid: 'user_editor_001',
    role: MEMBER_ROLE.EDITOR,
    name: '鈴木 次郎',
    displayName: '鈴木 次郎',
    email: 'suzuki@palss.co.jp',
    department: '編集部',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false
  },
  {
    id: 'user_creator_001',
    authUid: 'user_creator_001',
    role: MEMBER_ROLE.CREATOR,
    name: '高橋 美咲',
    displayName: '高橋 美咲',
    email: 'takahashi@palss.co.jp',
    department: '制作部',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false
  },
  {
    id: 'user_support_001',
    authUid: 'user_support_001',
    role: MEMBER_ROLE.SUPPORT,
    name: '伊藤 健大',
    displayName: '伊藤 健大',
    email: 'ito@palss.co.jp',
    department: '管理部',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false
  },
  {
    id: 'user_client_001',
    authUid: 'user_client_001',
    role: MEMBER_ROLE.CLIENT,
    name: '山田 商事',
    displayName: '山田 商事',
    email: 'yamada@example.com',
    department: 'クライアント',
    orgId: MOCK_ORG_ID,
    profileCompletedAt: '2025-01-01T00:00:00.000Z',
    mustChangePassword: false,
    clientId: 'client_001',
    linkedClientId: 'client_1234567890', // RM-012: CLIENT roleの場合のみ使用（OWNERSHIP_MODEL準拠）
  },
];

// Initialize mock database
export function initializeMockDatabase() {
  assertNotSupabaseMode('initializeMockDatabase');
  // 🔧 常に最新のMOCK_USERSをstorageに保存（既存データを上書き）
  storage.set(STORAGE_KEYS.TEAM_MEMBERS, MOCK_USERS);

  // クライアントと契約は初期状態では0件（ユーザーが手動で追加する）
  const existingClients = storage.get<Client[]>(STORAGE_KEYS.CLIENTS);
  if (!existingClients) {
    storage.set(STORAGE_KEYS.CLIENTS, []);
  }

  const existingContracts = storage.get<Contract[]>(STORAGE_KEYS.CONTRACTS);
  if (!existingContracts) {
    storage.set(STORAGE_KEYS.CONTRACTS, []);
  }
}

const PALSS_CURRENT_USER_KEY = 'palss_current_user';
const LEGACY_CURRENT_USER_KEY = 'current_user';

export function getCurrentUser(): User | null {
  const mode = getDataMode();

  if (mode === 'supabase') {
    if (typeof localStorage === 'undefined') return null;

    const raw = localStorage.getItem(PALSS_CURRENT_USER_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as User;
      } catch (e) {
        console.warn('[mockDatabase] Failed to parse palss_current_user', e);
        return null;
      }
    }

    const legacy = localStorage.getItem(LEGACY_CURRENT_USER_KEY);
    if (legacy) {
      try {
        return JSON.parse(legacy) as User;
      } catch (e) {
        console.warn('[mockDatabase] Failed to parse current_user', e);
      }
    }

    return null;
  }

  return storage.get<User>(STORAGE_KEYS.CURRENT_USER);
}

export function setCurrentUser(user: User): boolean {
  const mode = getDataMode();

  if (mode === 'supabase') {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PALSS_CURRENT_USER_KEY, JSON.stringify(user));
    }
    return true;
  }

  return storage.set(STORAGE_KEYS.CURRENT_USER, user);
}


// Get user by ID
export function getUserById(userId: string): User | null {
  const members = storage.get<User[]>(STORAGE_KEYS.TEAM_MEMBERS) || [];
  if (members.length === 0 && getDataMode() !== 'mock') {
    return null;
  }
  const fallback = members.length > 0 ? members : MOCK_USERS;
  return fallback.find(user => user.id === userId) || null;
}

// Get user by role
export function getUserByRole(role: string): User | null {
  const members = storage.get<User[]>(STORAGE_KEYS.TEAM_MEMBERS) || [];
  if (members.length === 0 && getDataMode() !== 'mock') {
    return null;
  }
  const fallback = members.length > 0 ? members : MOCK_USERS;
  return fallback.find(user => user.role === role) || null;
}

// Get all team members
export function getAllTeamMembers(): User[] {
  const members = storage.get<User[]>(STORAGE_KEYS.TEAM_MEMBERS);
  if (members && members.length > 0) {
    return members;
  }
  return getDataMode() === 'mock' ? MOCK_USERS : [];
}

// Get all clients
export function getAllClients(): Client[] {
  return storage.get<Client[]>(STORAGE_KEYS.CLIENTS) || [];
}

// Get all users
export function getAllUsers(): User[] {
  const storedUsers = storage.get<User[]>(STORAGE_KEYS.TEAM_MEMBERS);
  if (storedUsers && storedUsers.length > 0) {
    return storedUsers;
  }
  if (getDataMode() === 'mock') {
    return MOCK_USERS;
  }
  return [];
}

// Add new client
export function addClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Client {
  assertNotSupabaseMode('addClient (mock)');
  const clients = getAllClients();
  const newClient: Client = {
    ...client,
    id: `client_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    stage: client.stage ?? CLIENT_STAGE.LEAD
  };
  clients.push(newClient);
  storage.set(STORAGE_KEYS.CLIENTS, clients);
  return newClient;
}

// Update client
export function updateClient(clientId: string, updates: Partial<Client>): Client | null {
  assertNotSupabaseMode('updateClient (mock)');
  const clients = getAllClients();
  const index = clients.findIndex(c => c.id === clientId);
  if (index === -1) return null;

  clients[index] = {
    ...clients[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  storage.set(STORAGE_KEYS.CLIENTS, clients);
  return clients[index];
}

// Delete client
export function deleteClient(clientId: string): boolean {
  assertNotSupabaseMode('deleteClient (mock)');
  const clients = getAllClients();
  const filtered = clients.filter(c => c.id !== clientId);
  if (filtered.length === clients.length) return false;
  
  storage.set(STORAGE_KEYS.CLIENTS, filtered);
  return true;
}

// Get clients assigned to specific user
export function getClientsByAssignee(userId: string): Client[] {
  const clients = getAllClients();
  return clients.filter(c => c.assignedTo === userId || c.salesRepId === userId || c.directionRepId === userId);
}

// Get all contracts
export function getAllContracts(): Contract[] {
  return storage.get<Contract[]>(STORAGE_KEYS.CONTRACTS) || [];
}

// Add new contract
export function addContract(contract: Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>): Contract {
  assertNotSupabaseMode('addContract (mock)');
  const contracts = getAllContracts();
  const newContract: Contract = {
    ...contract,
    id: `contract_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  contracts.push(newContract);
  storage.set(STORAGE_KEYS.CONTRACTS, contracts);
  return newContract;
}

// Update contract
export function updateContract(contractId: string, updates: Partial<Contract>): Contract | null {
  assertNotSupabaseMode('updateContract (mock)');
  const contracts = getAllContracts();
  const index = contracts.findIndex(c => c.id === contractId);
  if (index === -1) return null;

  contracts[index] = {
    ...contracts[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  storage.set(STORAGE_KEYS.CONTRACTS, contracts);
  return contracts[index];
}

// Delete contract
export function deleteContract(contractId: string): boolean {
  assertNotSupabaseMode('deleteContract (mock)');
  const contracts = getAllContracts();
  const filtered = contracts.filter(c => c.id !== contractId);
  if (filtered.length === contracts.length) return false;
  
  storage.set(STORAGE_KEYS.CONTRACTS, filtered);
  return true;
}

// Get contracts assigned to specific client
export function getContractsByClientId(clientId: string): Contract[] {
  const contracts = getAllContracts();
  return contracts.filter(c => c.clientId === clientId);
}
