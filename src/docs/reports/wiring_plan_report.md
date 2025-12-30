# WIRING_PLAN Report (Fixes)
Last updated: 2025-12-31

## REPORT — Phase 0
目的: supabase.ts のconflict除去とDataMode入口確定
変更点: resolveDataMode/getDataModeを一本化、トレースと整合
影響範囲: src/utils/supabase.ts
検証: 静的確認のみ（競合記号なし）
リスク: 低

```diff
diff --git a/src/utils/supabase.ts b/src/utils/supabase.ts
index f0a728f..a4d4232 100644
--- a/src/utils/supabase.ts
+++ b/src/utils/supabase.ts
@@ -1,36 +1,23 @@
 import { createClient, type SupabaseClient } from '@supabase/supabase-js';
 import type { Database } from './database.types';
 import { SYSTEM_STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/systemStorageKeys';
+import { traceWiring } from '../modules/debug/wiringTrace';
 
-<<<<<<< HEAD
-// 環境変数から接続情報を取得
-// Vite環境では import.meta.env が使えないため、空文字列をデフォルトにする
+// 環境変数から接続情報を取得（Vite: import.meta.env）
+// 未設定なら空文字にしておく（hasSupabaseConfig() で弾く）
 const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
 const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';
 
-=======
-// 環境変数から接続情報を取得（Vite: import.meta.env）
-const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
-const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
->>>>>>> chore/backup
-
 // Supabaseクライアント（接続情報が無い場合はnull）
 let supabaseClient: SupabaseClient<Database> | null = null;
 
 // 接続情報が設定されているかチェック
 export function hasSupabaseConfig(): boolean {
-  if (!supabaseUrl || !supabaseAnonKey) {
-    return false;
-  }
+  if (!supabaseUrl || !supabaseAnonKey) return false;
 
   const normalizedUrl = supabaseUrl.replace(/^https?:\/\//, '');
-  if (normalizedUrl === 'your-project-url.supabase.co') {
-    return false;
-  }
-
-  if (supabaseAnonKey === 'your-anon-key-here') {
-    return false;
-  }
+  if (normalizedUrl === 'your-project-url.supabase.co') return false;
+  if (supabaseAnonKey === 'your-anon-key-here') return false;
 
   return true;
 }
@@ -38,9 +25,11 @@ export function hasSupabaseConfig(): boolean {
 // Supabaseクライアントを生成（設定がない場合は例外）
 export function createSupabaseClient(): SupabaseClient<Database> {
   if (!hasSupabaseConfig()) {
+    traceWiring('supabase.client.missing_config');
     throw new Error('Supabase config is missing');
   }
 
+  traceWiring('supabase.client.create', { url: supabaseUrl });
   return createClient<Database>(supabaseUrl, supabaseAnonKey, {
     auth: {
       persistSession: true,
@@ -52,52 +41,46 @@ export function createSupabaseClient(): SupabaseClient<Database> {
 // Supabaseクライアントを取得（初期化）
 export function getSupabaseClient(): SupabaseClient<Database> | null {
   if (!hasSupabaseConfig()) {
+    traceWiring('supabase.client.unavailable');
     return null;
   }
 
   if (!supabaseClient) {
     supabaseClient = createSupabaseClient();
   }
-
+  traceWiring('supabase.client.ready');
   return supabaseClient;
 }
 
 // データモードの型定義
 export type DataMode = 'mock' | 'supabase';
 
+// localStorage に保存されたモードを読むだけ（なければ null）
 const readStoredMode = (): DataMode | null => {
-  if (typeof localStorage === 'undefined') {
-    return null;
-  }
-<<<<<<< HEAD
-  
-  // デフォルトはMock（Supabase接続情報が無い場合は必ずMock）
-  // デフォルト：設定があれば supabase / なければ mock
-return hasSupabaseConfig() ? 'supabase' : 'mock';
-
-=======
+  if (typeof localStorage === 'undefined') return null;
 
   const stored = localStorage.getItem(SYSTEM_STORAGE_KEYS.DATA_MODE);
-  if (stored === 'supabase' || stored === 'mock') {
-    return stored;
-  }
+  if (stored === 'supabase' || stored === 'mock') return stored;
 
   return null;
 };
 
-// 最終的なデータモードを決定（Supabase優先）
+// 最終的なデータモードを決定
 export function resolveDataMode(): DataMode {
+  // 設定があるなら supabase が使える
   if (hasSupabaseConfig()) {
+    traceWiring('dataMode.resolve', { mode: 'supabase', reason: 'config' });
     return 'supabase';
   }
 
+  // 設定がないのに stored が supabase の場合は警告して mock に落とす
   const stored = readStoredMode();
   if (stored === 'supabase') {
     console.warn('[DataMode] Supabase config missing; falling back to mock.');
   }
 
+  traceWiring('dataMode.resolve', { mode: 'mock', reason: 'no-config' });
   return 'mock';
->>>>>>> chore/backup
 }
 
 // アプリ全体が参照するデータモード
```

## REPORT — Phase 1
目的: Phase2完了（invitedUsersとauth復元）
変更点: 既存実装の整合を維持
影響範囲: src/components/LoginModal.tsx, src/App.tsx, src/utils/userProfile.ts
検証: 静的確認のみ
リスク: 低

```diff
diff --git a/src/App.tsx b/src/App.tsx
index 3de0cb7..ef4efe4 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -8,10 +8,11 @@ import { QAPanel } from './components/dev/QAPanel';
 // Utils and initialization
 import { initializeOnce } from './utils/seedInitializer';
 import { LandingPage } from './components/LandingPage';
-import { initializeAuthListener, onAuthStateChange } from './utils/auth';
+import { initializeAuthListener, onAuthStateChange, signOut } from './utils/auth';
 import { getCurrentUser } from './utils/mockDatabase';
 import { clearProfileFromAppState, getUserProfileByAuthUid, syncProfileToAppState } from './utils/userProfile';
 import { getDataMode } from './utils/supabase';
+import { traceWiring } from './modules/debug/wiringTrace';
 import { startAutoPull, stopAutoPull } from './utils/autoPull';
 
 // Board components
@@ -89,6 +90,7 @@ import { Settings } from './components/Settings';
 import { PALSSChat } from './components/PALSSChat';
 import { ToastContainer } from './components/ui/Toast';
 import { PalssAiSystem } from './components/PalssAiSystem';
+import { resetAppState } from './utils/appState';
 
 // PALSS SYSTEM - Main Application Component
 export default function App() {
@@ -868,6 +870,27 @@ export default function App() {
     }
   };
 
+  const handleLogout = async () => {
+    traceWiring('logout.start', { mode: dataMode, board: currentBoard, view: currentView });
+
+    if (dataMode === 'supabase') {
+      const result = await signOut();
+      if (!result.success) {
+        console.error('[logout] Supabase signOut failed:', result.error);
+      }
+    }
+
+    clearProfileFromAppState();
+    resetAppState();
+    setIsLoggedIn(false);
+    setIsClientRegistered(false);
+    setSelectedClientId(null);
+    setCurrentBoard('sales');
+    setCurrentView('home');
+    setUserRole('sales');
+    traceWiring('logout.done', { mode: dataMode });
+  };
+
   return (
     <div className="min-h-screen bg-background">
       {!isMaximized && (
@@ -877,12 +900,7 @@ export default function App() {
           theme={theme}
           userRole={userRole}
           onSettingsClick={() => setCurrentView('settings-appearance')}
-          onLogout={() => {
-            setIsLoggedIn(false);
-            setIsClientRegistered(false);
-            setCurrentBoard('sales');
-            setCurrentView('home');
-          }}
+          onLogout={handleLogout}
         />
       )}
       {/* Only show sidebar if NOT on PALSS CHAT board and NOT maximized */}
```

## REPORT — Phase 2
目的: Phase3再発防止（clients mapping/return整合）
変更点: mapRepoClientToDBClientとpipeline同期、addClient呼び出しの非同期整合
影響範囲: src/utils/clientData.ts, src/components/Clients.tsx, src/components/control-board/ClientIntelligence.tsx
検証: 静的確認のみ
リスク: 低

```diff
diff --git a/src/components/Clients.tsx b/src/components/Clients.tsx
index f437084..1248247 100644
--- a/src/components/Clients.tsx
+++ b/src/components/Clients.tsx
@@ -24,8 +24,8 @@ import {
   Flame
 } from 'lucide-react';
 import { AddClientModal, NewClientData } from './AddClientModal';
-import { getAllClients, ClientData, getSalesActionTasks, getNextAction } from '../utils/clientData';
-import { addClient as addDBClient, getCurrentUser } from '../utils/mockDatabase';
+import { getAllClients, ClientData, getSalesActionTasks, getNextAction, addClient } from '../utils/clientData';
+import { getCurrentUser } from '../utils/mockDatabase';
 import { addContract } from '../utils/contractData';
 import { 
   getContractStatusLabel, 
@@ -281,7 +281,7 @@ export function Clients({ onClientSelect }: ClientsProps) {
     return '¥' + amount.toLocaleString();
   };
 
-  const handleAddClient = (newClientData: NewClientData) => {
+  const handleAddClient = async (newClientData: NewClientData) => {
     if (!newClientData.name || !newClientData.contactPerson) {
       return; // Validation
     }
@@ -293,26 +293,24 @@ export function Clients({ onClientSelect }: ClientsProps) {
       return;
     }
 
-    // LocalStorageに保存
-    const dbStatus = newClientData.contractStatus === 'active' ? 'active' : 'pending';
-    
     // monthlyFeeを数値に変換（「未定」の場合は0）
     const feeValue = typeof newClientData.monthlyFee === 'number' 
       ? newClientData.monthlyFee 
       : newClientData.monthlyFee === '未定' ? 0 : parseInt(newClientData.monthlyFee) || 0;
     
     // クライアントを追加した人が必ず担当者として設定される
-    const newDBClient = addDBClient({
-      name: newClientData.contactPerson,
-      company: newClientData.name,
-      status: dbStatus,
-      assignedTo: currentUser.id,
-      createdBy: currentUser.id,
+    const newDBClient = await addClient({
+      name: newClientData.name,
       industry: newClientData.industry,
-      budget: feeValue,
-      notes: `Email: ${newClientData.email || '未登録'}\n電話: ${newClientData.phone}\n住所: ${newClientData.location}`,
+      mainContactName: newClientData.contactPerson,
+      mainContactEmail: newClientData.email,
     });
 
+    if (!newDBClient) {
+      console.error('クライアント作成に失敗しました');
+      return;
+    }
+
     console.log('[Clients] 新規クライアント作成:', { 
       clientId: newDBClient.id, 
       name: newDBClient.company,
diff --git a/src/components/control-board/ClientIntelligence.tsx b/src/components/control-board/ClientIntelligence.tsx
index 0c13ce5..5c36d29 100644
--- a/src/components/control-board/ClientIntelligence.tsx
+++ b/src/components/control-board/ClientIntelligence.tsx
@@ -7,7 +7,7 @@ export function ClientIntelligence() {
   const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
   
   const handleAddClient = (client: NewClientData) => {
-    addClient({
+    void addClient({
       name: client.name,
       industry: client.industry,
       mainContactName: client.contactPerson,
@@ -213,4 +213,4 @@ export function ClientIntelligence() {
       />
     </div>
   );
-}
\ No newline at end of file
+}
diff --git a/src/utils/clientData.ts b/src/utils/clientData.ts
index dd126a6..2260d22 100644
--- a/src/utils/clientData.ts
+++ b/src/utils/clientData.ts
@@ -6,6 +6,7 @@ import { storage } from './storage';
 import { Client, addClient, getAllClients as getDBClients, getCurrentUser, setCurrentUser as setDBCurrentUser } from './mockDatabase';
 import { getOutboxItems, syncPendingOutboxItems, addOutboxItem, updateOutboxItem, deleteOutboxItem, getPendingOutboxCount, updateEntityFieldVersion, getEntityFieldVersion } from './outbox';
 import { isSupabaseAvailable } from './supabase';
+import { traceWiring } from '../modules/debug/wiringTrace';
 import type { Database } from '../types/database.types';
 import { STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/storage';
 import { CLIENT_STAGE, LEGACY_STAGE } from '../core/modules/clients/domain/constants/status';
@@ -187,6 +188,90 @@ export const getClientById = (id: string): ClientData | undefined => {
   };
 };
 
+let clientsRefreshInFlight: Promise<void> | null = null;
+let lastClientsRefreshAt = 0;
+const CLIENTS_REFRESH_INTERVAL_MS = 10000;
+
+const syncClientPipelineStages = (clients: Client[]) => {
+  const pipelineData = storage.get<Record<string, string>>('palss_client_pipeline_stage') || {};
+  let hasUpdates = false;
+
+  clients.forEach((client) => {
+    const contractStatus = (client as any).contractStatus || (client as any).pipelineStage;
+    if (contractStatus && pipelineData[client.id] !== contractStatus) {
+      pipelineData[client.id] = contractStatus;
+      hasUpdates = true;
+    }
+  });
+
+  if (hasUpdates) {
+    storage.set('palss_client_pipeline_stage', pipelineData);
+  }
+};
+
+const mapRepoClientToDBClient = (client: any): Client => {
+  const contractStatus = client.contractStatus || client.pipelineStage;
+  const company = client.company || client.name || '未設定';
+  const contactName = client.contactPerson || client.mainContactName || client.name || company;
+  const email = client.email || client.contactEmail || '';
+  const phone = client.contactPhone || '';
+  const address = client.address || client.location || '';
+  const notes = client.notes || `Email: ${email || '未登録'}\n電話: ${phone || '未登録'}\n住所: ${address || '未登録'}`;
+  const status = client.status || (contractStatus === 'active' ? 'active' : 'pending');
+
+  return {
+    id: client.id,
+    name: contactName,
+    company,
+    status,
+    assignedTo: client.assignedTo || client.salesRepId || 'unknown',
+    createdAt: client.createdAt || new Date().toISOString(),
+    updatedAt: client.updatedAt || new Date().toISOString(),
+    createdBy: client.createdBy || client.salesRepId || 'unknown',
+    industry: client.industry,
+    budget: client.monthlyFee,
+    notes,
+  };
+};
+
+const refreshClientsFromRepository = async (): Promise<void> => {
+  const repo = getClientRepository();
+  try {
+    const repoClients = await repo.getAllClients();
+    traceWiring('clients.list.supabase', { count: repoClients.length });
+
+    const mappedClients = repoClients.map(mapRepoClientToDBClient);
+    storage.set(STORAGE_KEYS.CLIENTS, mappedClients);
+    syncClientPipelineStages(repoClients as Client[]);
+    traceWiring('clients.cache.update', { count: mappedClients.length });
+    window.dispatchEvent(new Event('client-added'));
+  } catch (error) {
+    const message = error instanceof Error ? error.message : String(error);
+    traceWiring('clients.list.error', { message });
+    console.error('[clientData] Failed to refresh clients from repository:', error);
+  } finally {
+    lastClientsRefreshAt = Date.now();
+  }
+};
+
+const scheduleClientsRefresh = () => {
+  if (!isSupabaseAvailable()) {
+    return;
+  }
+
+  if (clientsRefreshInFlight) {
+    return;
+  }
+
+  if (Date.now() - lastClientsRefreshAt < CLIENTS_REFRESH_INTERVAL_MS) {
+    return;
+  }
+
+  clientsRefreshInFlight = refreshClientsFromRepository().finally(() => {
+    clientsRefreshInFlight = null;
+  });
+};
+
 // LocalStorageのClient型をClientData型に変換
 function convertDBClientToClientData(dbClient: Client): ClientData {
   const initials = dbClient.company.substring(0, 2).toUpperCase();
@@ -286,6 +371,10 @@ export const getPinnedClients = (): ClientData[] => {
 };
 
 export const getAllClients = (): ClientData[] => {
+  if (isSupabaseAvailable()) {
+    scheduleClientsRefresh();
+  }
+
   // LocalStorageのクライアントを取得
   const dbClients = getDBClients();
   
@@ -313,6 +402,7 @@ export const getAllClients = (): ClientData[] => {
     return client;
   });
   
+  traceWiring('clients.list.cache', { count: clientsWithReps.length, mode: isSupabaseAvailable() ? 'supabase' : 'mock' });
   return clientsWithReps;
 };
 
@@ -897,14 +987,14 @@ export const notifyClientAdded = (clientName: string, clientId: string): boolean
 // ========================================
 
 // クライアント追加（Repository経由 + outbox統合）
-export const addClient = (
+export const addClient = async (
   client: {
     name: string;
     industry?: string;
     mainContactName?: string;
     mainContactEmail?: string;
   }
-): boolean => {
+): Promise<Client | null> => {
   try {
     const mode = isSupabaseAvailable();
     const repo = getClientRepository();
@@ -919,105 +1009,57 @@ export const addClient = (
       });
     }
     
-    // Repository経由で作成（非同期だが、fire-and-forgetで互換性維持）
-    repo.createClient({
-      name: client.name,
-      company: client.name,
-      status: 'pending',
-      assignedTo: authUser?.id || 'unknown',
-      createdBy: authUser?.id || 'unknown',
-      industry: client.industry,
-      // mainContactName/mainContactEmail をマッピング
-      contactPerson: client.mainContactName || '',
-      email: client.mainContactEmail || `temp-${Date.now()}@example.com`, // email必須のためダミー生成
-      contractStatus: 'pending',
-      monthlyFee: 0
-    } as any)
-      .then(created => {
-        console.log('[clientData] Client created via repository:', created.id);
-        
-        // outbox成功マーク
-        if (outboxId) {
-          updateOutboxItem(outboxId, {
-            status: 'sent',
-            lastAttemptAt: new Date().toISOString()
-          });
-        }
-        
-        // LocalStorageにも反映（mock mode互換性のため）
-        const clients = getDBClients();
-        const newClient: Client = {
-          id: created.id,
-          name: client.mainContactName || client.name,
-          company: client.name,
-          status: 'pending',
-          assignedTo: authUser?.id || 'unknown',
-          createdAt: created.createdAt || new Date().toISOString(),
-          updatedAt: created.updatedAt || new Date().toISOString(),
-          createdBy: authUser?.id || 'unknown',
-          industry: client.industry
-        };
-        
-        // 重複チェック
-        const exists = clients.some(c => c.id === newClient.id);
-        if (!exists) {
-          storage.set(STORAGE_KEYS.CLIENTS, [...clients, newClient]);
-        }
-        
-        // 通知を生成
-        notifyClientAdded(client.name, created.id);
-      })
-      .catch(error => {
-        console.error('[clientData] Failed to create client via repository:', error);
-        
-        // outbox失敗マーク（permanent failure判定）
-        if (outboxId) {
-          const errorMsg = error instanceof Error ? error.message : String(error);
-          const isPermanent = errorMsg.includes('RLS') || 
-                              errorMsg.includes('permission') || 
-                              errorMsg.includes('403') ||
-                              errorMsg.includes('unauthorized');
-          
-          updateOutboxItem(outboxId, {
-            status: isPermanent ? 'failed' : 'pending',
-            lastAttemptAt: new Date().toISOString(),
-            lastError: errorMsg,
-            retryCount: 0
-          });
-          
-          // permanent failureの場合、DEV通知を出す（フォールバックで成功扱いにしない）
-          if (isPermanent) {
-            console.error('[clientData] PERMANENT FAILURE: Client creation blocked by RLS/permission');
-            // フォールバックはスキップ（失敗を隠さない）
-            return;
-          }
+    traceWiring('clients.create.start', { mode: mode ? 'supabase' : 'mock' });
+
+    const payload = mode
+      ? {
+          name: client.name,
+          industry: client.industry,
+          contractStatus: 'lead',
+          salesRepId: authUser?.id,
+          directionRepId: authUser?.id,
         }
-        
-        // フォールバック: LocalStorageに直接書き込み（一時的な失敗の場合のみ）
-        const clients = getDBClients();
-        const newClient: Client = {
-          id: `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
+      : {
           name: client.mainContactName || client.name,
           company: client.name,
           status: 'pending',
           assignedTo: authUser?.id || 'unknown',
-          createdAt: new Date().toISOString(),
-          updatedAt: new Date().toISOString(),
           createdBy: authUser?.id || 'unknown',
-          industry: client.industry
+          industry: client.industry,
+          contactPerson: client.mainContactName || '',
+          email: client.mainContactEmail || `temp-${Date.now()}@example.com`,
+          contractStatus: 'pending',
+          monthlyFee: 0
         };
-        
-        storage.set(STORAGE_KEYS.CLIENTS, [...clients, newClient]);
-        
-        // 通知を生成
-        notifyClientAdded(client.name, newClient.id);
+
+    const created = await repo.createClient(payload as any);
+
+    traceWiring('clients.create.success', { id: created.id });
+
+    if (outboxId) {
+      updateOutboxItem(outboxId, {
+        status: 'sent',
+        lastAttemptAt: new Date().toISOString()
       });
-    
-    // 同期返却（既存互換性のため）
-    return true;
+    }
+
+    const clients = getDBClients();
+    const newClient = mapRepoClientToDBClient(created);
+    const exists = clients.some(c => c.id === newClient.id);
+    if (!exists) {
+      storage.set(STORAGE_KEYS.CLIENTS, [...clients, newClient]);
+    }
+    syncClientPipelineStages([created] as Client[]);
+    notifyClientAdded(client.name, newClient.id);
+    window.dispatchEvent(new Event('client-added'));
+
+    return newClient;
   } catch (error) {
+    traceWiring('clients.create.error', {
+      message: error instanceof Error ? error.message : String(error)
+    });
     console.error('Failed to add client:', error);
-    return false;
+    return null;
   }
 };
 
@@ -1412,4 +1454,4 @@ export const updateClientTemperature = (
 export const getClientTemperature = (clientId: string): string | null => {
   const temperatureData = storage.get<Record<string, string>>('palss_client_temperature') || {};
   return temperatureData[clientId] || null;
-};
\ No newline at end of file
+};
```

## REPORT — Phase 3
目的: ログアウト/ロール切替の白画面対策
変更点: signOut→state/resetAppState→初期遷移
影響範囲: src/App.tsx
検証: 静的確認のみ
リスク: 低

```diff
diff --git a/src/App.tsx b/src/App.tsx
index 3de0cb7..ef4efe4 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -8,10 +8,11 @@ import { QAPanel } from './components/dev/QAPanel';
 // Utils and initialization
 import { initializeOnce } from './utils/seedInitializer';
 import { LandingPage } from './components/LandingPage';
-import { initializeAuthListener, onAuthStateChange } from './utils/auth';
+import { initializeAuthListener, onAuthStateChange, signOut } from './utils/auth';
 import { getCurrentUser } from './utils/mockDatabase';
 import { clearProfileFromAppState, getUserProfileByAuthUid, syncProfileToAppState } from './utils/userProfile';
 import { getDataMode } from './utils/supabase';
+import { traceWiring } from './modules/debug/wiringTrace';
 import { startAutoPull, stopAutoPull } from './utils/autoPull';
 
 // Board components
@@ -89,6 +90,7 @@ import { Settings } from './components/Settings';
 import { PALSSChat } from './components/PALSSChat';
 import { ToastContainer } from './components/ui/Toast';
 import { PalssAiSystem } from './components/PalssAiSystem';
+import { resetAppState } from './utils/appState';
 
 // PALSS SYSTEM - Main Application Component
 export default function App() {
@@ -868,6 +870,27 @@ export default function App() {
     }
   };
 
+  const handleLogout = async () => {
+    traceWiring('logout.start', { mode: dataMode, board: currentBoard, view: currentView });
+
+    if (dataMode === 'supabase') {
+      const result = await signOut();
+      if (!result.success) {
+        console.error('[logout] Supabase signOut failed:', result.error);
+      }
+    }
+
+    clearProfileFromAppState();
+    resetAppState();
+    setIsLoggedIn(false);
+    setIsClientRegistered(false);
+    setSelectedClientId(null);
+    setCurrentBoard('sales');
+    setCurrentView('home');
+    setUserRole('sales');
+    traceWiring('logout.done', { mode: dataMode });
+  };
+
   return (
     <div className="min-h-screen bg-background">
       {!isMaximized && (
@@ -877,12 +900,7 @@ export default function App() {
           theme={theme}
           userRole={userRole}
           onSettingsClick={() => setCurrentView('settings-appearance')}
-          onLogout={() => {
-            setIsLoggedIn(false);
-            setIsClientRegistered(false);
-            setCurrentBoard('sales');
-            setCurrentView('home');
-          }}
+          onLogout={handleLogout}
         />
       )}
       {/* Only show sidebar if NOT on PALSS CHAT board and NOT maximized */}
```

## E2E検証（未実施）
- Supabase configあり: login→client追加→一覧→詳細→リロード→logout→別ロール
- configなし: mock従来通り

## 次にやるアクション
1) VITE_WIRING_TRACE=1でログ確認
2) Supabase環境でE2E動作確認
