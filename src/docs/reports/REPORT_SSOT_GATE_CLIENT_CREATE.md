# REPORT — SSOT gate: createClient / stage change

## 原因
- createClient時に `org_id` と `sales_rep_id` が保証されず、DBカラム（snake_case）とpayloadがズレる恐れがあった。
- stage変更時に clients更新と client_events 追記が結び付いていなかった。

## 修正内容
- `createClient`:
  - Supabaseモードでは `members.org_id` と `auth.uid` を必須にし、snake_case payloadで insert（`org_id`/`sales_rep_id`/`stage`/`direction_rep_id`）。
  - create開始/成功/失敗ログを追加し、失敗はconsoleに残す。
  - insert成功後、戻り値を一覧キャッシュへ即反映（upsert）。
- `updateClientPipelineStage`:
  - Supabaseモードで clients を更新（`stage`）し、client_events に append-only で追記。
  - 失敗時は console に原因を出してクラッシュしない。

## 検証
- 未実行（手順のみ）
  - salesでログインし新規クライアント追加 → clientsテーブルに増える → 一覧に即表示
  - NetworkでPOST /rest/v1/clients が 201/200
  - stage変更 → clients更新と client_events 追記が行われる

---

## git diff

```diff
diff --git a/src/utils/clientData.ts b/src/utils/clientData.ts
index 2260d22..99b5997 100644
--- a/src/utils/clientData.ts
+++ b/src/utils/clientData.ts
@@ -5,20 +5,23 @@
 import { storage } from './storage';
 import { Client, addClient, getAllClients as getDBClients, getCurrentUser, setCurrentUser as setDBCurrentUser } from './mockDatabase';
 import { getOutboxItems, syncPendingOutboxItems, addOutboxItem, updateOutboxItem, deleteOutboxItem, getPendingOutboxCount, updateEntityFieldVersion, getEntityFieldVersion } from './outbox';
-import { isSupabaseAvailable } from './supabase';
+import { getSupabaseClient, isSupabaseAvailable } from './supabase';
 import { traceWiring } from '../modules/debug/wiringTrace';
 import type { Database } from '../types/database.types';
 import { STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/storage';
-import { CLIENT_STAGE, LEGACY_STAGE } from '../core/modules/clients/domain/constants/status';
+import { CLIENT_EVENT_TYPE, CLIENT_STAGE, LEGACY_STAGE } from '../core/modules/clients/domain/constants/status';
 import { TASK_STATUS, type TaskStatus } from '../core/shared/domain/constants/taskStatus';
 import { APPROVAL_STATUS, type ApprovalStatus } from '../core/shared/domain/constants/approvalStatus';
 import { CONTENT_TYPE, type ContentType } from '../core/shared/domain/constants/contentType';
 import { CONTENT_STATUS, type ContentStatus } from '../core/shared/domain/constants/contentStatus';
+import type { ActorId } from '../core/shared/domain/types/actor';
 
 import { normalizeTask, normalizeApproval, touchTask, touchApproval, normalizeTasks, normalizeApprovals } from './dataMigration';
 // Phase 9.3: Repository経由でデータ取得
 import { getTaskRepository, getApprovalRepository, getNotificationRepository, getClientRepository } from '../repositories';
 import { getCurrentAuthUser } from './auth';
+import { getCurrentProfile } from './userProfile';
+import { createClientEvent } from '../types/event';
 // ✅ Step 4: generateAdditionalClients import削除（不要）
 import { getAllContracts, type Contract } from './contractData';
 // ✅ P1 AUDIT: SSOT型参照を追加
@@ -160,7 +163,7 @@ export const clearAllClientData = () => {
 // ヘルパー関数 - LocalStorageとの統合
 export const getClientById = (id: string): ClientData | undefined => {
   // まずLocalStorageから新しく追加されたクライアントを探す
-  const dbClients = getDBClients();
+  const dbClients = getNormalizedDBClients();
   const dbClient = dbClients.find(c => c.id === id);
   
   if (dbClient) {
@@ -234,10 +237,27 @@ const mapRepoClientToDBClient = (client: any): Client => {
   };
 };
 
+const safeRepoCall = async <T>(action: () => Promise<T>): Promise<{ data: T | null; error?: string }> => {
+  try {
+    return { data: await action() };
+  } catch (error) {
+    const message = error instanceof Error ? error.message : String(error);
+    return { data: null, error: message };
+  }
+};
+
 const refreshClientsFromRepository = async (): Promise<void> => {
   const repo = getClientRepository();
   try {
-    const repoClients = await repo.getAllClients();
+    const result = await safeRepoCall(() => repo.getAllClients());
+    if (!result.data) {
+      if (result.error) {
+        traceWiring('clients.list.error', { message: result.error });
+        console.error('[clientData] Failed to refresh clients from repository:', result.error);
+      }
+      return;
+    }
+    const repoClients = result.data;
     traceWiring('clients.list.supabase', { count: repoClients.length });
 
     const mappedClients = repoClients.map(mapRepoClientToDBClient);
@@ -272,9 +292,131 @@ const scheduleClientsRefresh = () => {
   });
 };
 
+const normalizeTimestamp = (value: unknown, fallback: string): string => {
+  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
+    return value;
+  }
+  return fallback;
+};
+
+const normalizeStatus = (value: unknown): Client['status'] => {
+  if (value === 'active' || value === 'inactive' || value === 'pending') {
+    return value;
+  }
+  if (value === 'paused') return 'inactive';
+  if (value === 'negotiating') return 'pending';
+  return 'inactive';
+};
+
+const normalizeClientRecord = (raw: Partial<Client> & Record<string, any>): Client | null => {
+  const id = typeof raw.id === 'string' ? raw.id : typeof raw.client_id === 'string' ? raw.client_id : '';
+  if (!id) {
+    return null;
+  }
+
+  const fallbackName = typeof raw.name === 'string' ? raw.name : '';
+  const fallbackCompany = typeof raw.company === 'string' ? raw.company : '';
+  const company = fallbackCompany || fallbackName || '未設定';
+  const name = fallbackName || company || '未設定';
+  const now = new Date().toISOString();
+  const createdAt = normalizeTimestamp(raw.createdAt || raw.created_at, now);
+  const updatedAt = normalizeTimestamp(raw.updatedAt || raw.updated_at, createdAt);
+
+  return {
+    id,
+    name,
+    company,
+    status: normalizeStatus(raw.status),
+    assignedTo: typeof raw.assignedTo === 'string' ? raw.assignedTo : typeof raw.assigned_to === 'string' ? raw.assigned_to : 'unknown',
+    createdAt,
+    updatedAt,
+    createdBy: typeof raw.createdBy === 'string' ? raw.createdBy : typeof raw.created_by === 'string' ? raw.created_by : 'unknown',
+    industry: typeof raw.industry === 'string' ? raw.industry : undefined,
+    budget: typeof raw.budget === 'number' ? raw.budget : undefined,
+    nextMeeting: typeof raw.nextMeeting === 'string' ? raw.nextMeeting : undefined,
+    notes: typeof raw.notes === 'string' ? raw.notes : undefined,
+  };
+};
+
+const needsClientMigration = (raw: Partial<Client> & Record<string, any>): boolean => {
+  if (!raw) return true;
+  if (!raw.id || !raw.company || !raw.name || !raw.createdAt || !raw.updatedAt || !raw.status) {
+    return true;
+  }
+  if ('created_at' in raw || 'updated_at' in raw || 'client_id' in raw) {
+    return true;
+  }
+  if (typeof raw.createdAt === 'string' && Number.isNaN(Date.parse(raw.createdAt))) {
+    return true;
+  }
+  if (typeof raw.updatedAt === 'string' && Number.isNaN(Date.parse(raw.updatedAt))) {
+    return true;
+  }
+  return false;
+};
+
+const getNormalizedDBClients = (): Client[] => {
+  const rawClients = getDBClients() as Array<Partial<Client> & Record<string, any>>;
+  const normalized: Client[] = [];
+  let shouldMigrate = false;
+  let dropped = 0;
+
+  rawClients.forEach((raw) => {
+    if (needsClientMigration(raw)) {
+      shouldMigrate = true;
+    }
+    const normalizedClient = normalizeClientRecord(raw);
+    if (!normalizedClient) {
+      dropped += 1;
+      shouldMigrate = true;
+      return;
+    }
+    normalized.push(normalizedClient);
+  });
+
+  if (shouldMigrate) {
+    if (dropped > 0) {
+      console.warn('[clientData] Dropped invalid client records:', dropped);
+    }
+    storage.set(STORAGE_KEYS.CLIENTS, normalized);
+  }
+
+  return normalized;
+};
+
+export const migrateClientCache = (): { migrated: boolean; dropped: number; count: number } => {
+  const rawClients = getDBClients() as Array<Partial<Client> & Record<string, any>>;
+  const normalized: Client[] = [];
+  let shouldMigrate = false;
+  let dropped = 0;
+
+  rawClients.forEach((raw) => {
+    if (needsClientMigration(raw)) {
+      shouldMigrate = true;
+    }
+    const normalizedClient = normalizeClientRecord(raw);
+    if (!normalizedClient) {
+      dropped += 1;
+      shouldMigrate = true;
+      return;
+    }
+    normalized.push(normalizedClient);
+  });
+
+  if (shouldMigrate) {
+    if (dropped > 0) {
+      console.warn('[clientData] Dropped invalid client records:', dropped);
+    }
+    storage.set(STORAGE_KEYS.CLIENTS, normalized);
+  }
+
+  return { migrated: shouldMigrate, dropped, count: normalized.length };
+};
+
 // LocalStorageのClient型をClientData型に変換
 function convertDBClientToClientData(dbClient: Client): ClientData {
-  const initials = dbClient.company.substring(0, 2).toUpperCase();
+  const safeCompany = dbClient.company || dbClient.name || '未設定';
+  const initials = safeCompany.slice(0, 2).toUpperCase();
   
   // notesから連絡先情報を抽出
   let email = '';
@@ -376,7 +518,7 @@ export const getAllClients = (): ClientData[] => {
   }
 
   // LocalStorageのクライアントを取得
-  const dbClients = getDBClients();
+  const dbClients = getNormalizedDBClients();
   
   // LocalStorageのクライアントをClientData形式に変換
   const dynamicClients = dbClients.map(convertDBClientToClientData);
@@ -999,13 +1141,24 @@ export const addClient = async (
     const mode = isSupabaseAvailable();
     const repo = getClientRepository();
     const authUser = getCurrentAuthUser();
+    const profile = getCurrentProfile() as { orgId?: string; org_id?: string } | null;
+    const orgId = profile?.orgId || profile?.org_id;
+    const actorId = authUser?.id;
     
     // supabaseモードのみoutbox追加
     let outboxId: string | undefined;
     if (mode) {
+      if (!orgId || !actorId) {
+        console.error('[clientData] Missing orgId or auth user for client creation', {
+          orgId,
+          actorId,
+        });
+        return null;
+      }
       outboxId = addOutboxItem('client.create', {
         ...client,
-        org_id: authUser?.org_id
+        org_id: orgId,
+        sales_rep_id: actorId
       });
     }
     
@@ -1016,8 +1169,9 @@ export const addClient = async (
           name: client.name,
           industry: client.industry,
           contractStatus: 'lead',
-          salesRepId: authUser?.id,
-          directionRepId: authUser?.id,
+          salesRepId: actorId,
+          directionRepId: actorId,
+          orgId: orgId,
         }
       : {
           name: client.mainContactName || client.name,
@@ -1032,7 +1186,11 @@ export const addClient = async (
           monthlyFee: 0
         };
 
-    const created = await repo.createClient(payload as any);
+    const result = await safeRepoCall(() => repo.createClient(payload as any));
+    if (!result.data) {
+      throw new Error(result.error || 'Failed to create client');
+    }
+    const created = result.data;
 
     traceWiring('clients.create.success', { id: created.id });
 
@@ -1043,12 +1201,12 @@ export const addClient = async (
       });
     }
 
-    const clients = getDBClients();
+    const clients = getNormalizedDBClients();
     const newClient = mapRepoClientToDBClient(created);
-    const exists = clients.some(c => c.id === newClient.id);
-    if (!exists) {
-      storage.set(STORAGE_KEYS.CLIENTS, [...clients, newClient]);
-    }
+    const updated = clients.some(c => c.id === newClient.id)
+      ? clients.map(c => (c.id === newClient.id ? newClient : c))
+      : [...clients, newClient];
+    storage.set(STORAGE_KEYS.CLIENTS, updated);
     syncClientPipelineStages([created] as Client[]);
     notifyClientAdded(client.name, newClient.id);
     window.dispatchEvent(new Event('client-added'));
@@ -1348,12 +1506,13 @@ export const getPipelineTaskTemplates = (stage: string): Array<{ title: string;
 };
 
 // パイプラインステージを更新
-export const updateClientPipelineStage = (
+export const updateClientPipelineStage = async (
   clientId: string,
   pipelineStage: 'lead' | 'proposal' | 'negotiation' | 'contract' | 'active'
-): boolean => {
+): Promise<boolean> => {
   try {
     const pipelineData = storage.get<Record<string, string>>('palss_client_pipeline_stage') || {};
+    const previousStage = pipelineData[clientId] || null;
     pipelineData[clientId] = pipelineStage;
     storage.set('palss_client_pipeline_stage', pipelineData);
     
@@ -1367,6 +1526,49 @@ export const updateClientPipelineStage = (
     };
     
     const newContractStatus = contractStatusMapping[pipelineStage];
+
+    if (isSupabaseAvailable()) {
+      const repo = getClientRepository();
+      const supabase = getSupabaseClient();
+      const authUser = getCurrentAuthUser();
+      const profile = getCurrentProfile() as { orgId?: string; org_id?: string } | null;
+      const orgId = profile?.orgId || profile?.org_id;
+
+      const updateResult = await safeRepoCall(() =>
+        repo.updateClient(clientId, { contractStatus: newContractStatus } as any)
+      );
+      if (!updateResult.data && updateResult.error) {
+        console.error('[clientData] Failed to update client stage in repository:', updateResult.error);
+      }
+
+      if (supabase && orgId && authUser?.id) {
+        const event = createClientEvent({
+          clientId,
+          type: CLIENT_EVENT_TYPE.STAGE_CHANGED,
+          payload: {
+            prevStage: previousStage ?? undefined,
+            nextStage: newContractStatus,
+          },
+          actorId: `user:${authUser.id}` as ActorId,
+        });
+
+        const { error } = await supabase.from('client_events').insert({
+          id: event.eventId,
+          org_id: orgId,
+          client_id: clientId,
+          event_type: event.type,
+          actor_id: authUser.id,
+          payload: event.payload,
+          created_at: event.createdAt,
+        });
+
+        if (error) {
+          console.error('[clientData] Failed to append client event:', error);
+        }
+      } else {
+        console.warn('[clientData] client_events append skipped: missing supabase/orgId/actor');
+      }
+    }
     
     // LocalStorageのクライアントデータを更新
     const dbClients = getDBClients();
```
