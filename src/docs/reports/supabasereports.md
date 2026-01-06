# supabasereports
Last updated: 2025-12-31

## 概要
Plan1（Supabase優先の認証/モード統合）と Plan2（SupabaseスキーマSSOT化）を実施。

## PLAN1 — Step 1
目的: DataModeとSupabase初期化を単一入口に統一
対象: src/utils/supabase.ts
検証: 静的確認のみ（Supabase configがあればsupabase優先）

```diff
diff --git a/src/utils/supabase.ts b/src/utils/supabase.ts
index fdfef92..80c9c02 100644
--- a/src/utils/supabase.ts
+++ b/src/utils/supabase.ts
@@ -1,59 +1,100 @@
-import { createClient, type SupabaseClient } from '@supabase/supabase-js'
-import type { Database } from './database.types'
+import { createClient, type SupabaseClient } from '@supabase/supabase-js';
+import type { Database } from './database.types';
 import { SYSTEM_STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/systemStorageKeys';
 
-// 環境変数から接続情報を取得
-// Vite環境では import.meta.env が使えないため、空文字列をデフォルトにする
-const supabaseUrl = '';
-const supabaseAnonKey = '';
+// 環境変数から接続情報を取得（Vite: import.meta.env）
+const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
+const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
 
 // Supabaseクライアント（接続情報が無い場合はnull）
-let supabaseClient: SupabaseClient | null = null;
+let supabaseClient: SupabaseClient<Database> | null = null;
 
 // 接続情報が設定されているかチェック
 export function hasSupabaseConfig(): boolean {
-  return !!(supabaseUrl && supabaseAnonKey && 
-    supabaseUrl !== 'your-project-url.supabase.co' &&
-    supabaseAnonKey !== 'your-anon-key-here');
+  if (!supabaseUrl || !supabaseAnonKey) {
+    return false;
+  }
+
+  const normalizedUrl = supabaseUrl.replace(/^https?:\/\//, '');
+  if (normalizedUrl === 'your-project-url.supabase.co') {
+    return false;
+  }
+
+  if (supabaseAnonKey === 'your-anon-key-here') {
+    return false;
+  }
+
+  return true;
+}
+
+// Supabaseクライアントを生成（設定がない場合は例外）
+export function createSupabaseClient(): SupabaseClient<Database> {
+  if (!hasSupabaseConfig()) {
+    throw new Error('Supabase config is missing');
+  }
+
+  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
+    auth: {
+      persistSession: true,
+      autoRefreshToken: true,
+    },
+  });
 }
 
 // Supabaseクライアントを取得（初期化）
-export function getSupabaseClient(): SupabaseClient | null {
+export function getSupabaseClient(): SupabaseClient<Database> | null {
   if (!hasSupabaseConfig()) {
-    // Supabase未設定 - Mockモードで動作
     return null;
   }
-  
+
   if (!supabaseClient) {
-    supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
-      auth: {
-        persistSession: true,
-        autoRefreshToken: true,
-      },
-    });
+    supabaseClient = createSupabaseClient();
   }
-  
+
   return supabaseClient;
 }
 
 // データモードの型定義
 export type DataMode = 'mock' | 'supabase';
 
-// 現在のデータモードを取得
-export function getCurrentDataMode(): DataMode {
-  // QAパネルで設定されたモードを優先
-  if (typeof localStorage !== 'undefined') {
-    const qaMode = localStorage.getItem(SYSTEM_STORAGE_KEYS.DATA_MODE);
-    if (qaMode === 'supabase' || qaMode === 'mock') {
-      return qaMode;
-    }
+const readStoredMode = (): DataMode | null => {
+  if (typeof localStorage === 'undefined') {
+    return null;
+  }
+
+  const stored = localStorage.getItem(SYSTEM_STORAGE_KEYS.DATA_MODE);
+  if (stored === 'supabase' || stored === 'mock') {
+    return stored;
+  }
+
+  return null;
+};
+
+// 最終的なデータモードを決定（Supabase優先）
+export function resolveDataMode(): DataMode {
+  if (hasSupabaseConfig()) {
+    return 'supabase';
+  }
+
+  const stored = readStoredMode();
+  if (stored === 'supabase') {
+    console.warn('[DataMode] Supabase config missing; falling back to mock.');
   }
-  
-  // デフォルトはMock（Supabase接続情報が無い場合は必ずMock）
+
   return 'mock';
 }
 
-// データモードを設定
+// アプリ全体が参照するデータモード
+export function getDataMode(): DataMode {
+  return resolveDataMode();
+}
+
+// 互換用（既存の呼び出しを維持）
+export function getCurrentDataMode(): DataMode {
+  return getDataMode();
+}
+
+// データモードを設定（QA/Dev用）
 export function setDataMode(mode: DataMode): void {
   if (typeof localStorage !== 'undefined') {
     localStorage.setItem(SYSTEM_STORAGE_KEYS.DATA_MODE, mode);
@@ -63,8 +104,8 @@ export function setDataMode(mode: DataMode): void {
 
 // Supabaseが利用可能かチェック
 export function isSupabaseAvailable(): boolean {
-  return hasSupabaseConfig() && getCurrentDataMode() === 'supabase';
+  return hasSupabaseConfig() && getDataMode() === 'supabase';
 }
 
 // Export client for direct access
-export const supabase = getSupabaseClient();
\ No newline at end of file
+export const supabase = getSupabaseClient();
```

## PLAN1 — Step 2
目的: SupabaseモードでinvitedUsersチェックを無効化
対象: src/components/LoginModal.tsx
検証: 静的確認のみ（supabase時にメール確認で招待判定をスキップ）

```diff
diff --git a/src/components/LoginModal.tsx b/src/components/LoginModal.tsx
index 5cadd08..c470d1d 100644
--- a/src/components/LoginModal.tsx
+++ b/src/components/LoginModal.tsx
@@ -36,6 +36,13 @@ export function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps)
 
     // Simulate API call
     setTimeout(() => {
+      const dataMode = getCurrentDataMode();
+      if (dataMode === 'supabase') {
+        setStep('enterPassword');
+        setIsLoading(false);
+        return;
+      }
+
       const user = invitedUsers[email as keyof typeof invitedUsers];
       
       if (!user) {
@@ -102,12 +109,12 @@ export function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps)
         return;
       }
       
-      // Get user profile from users table
+      // Get user profile from members table
       if (result.user) {
         const profile = await getUserProfileByAuthUid(result.user.id);
         
         if (!profile) {
-          setError('ユーザープロファイルが見つかりません。usersテーブルを確認してください。');
+          setError('ユーザープロファイルが見つかりません。membersテーブルを確認してください。');
           setIsLoading(false);
           return;
         }
@@ -445,4 +452,4 @@ export function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps)
       </div>
     </div>
   );
-}
\ No newline at end of file
+}
```

## PLAN1 — Step 3
目的: Supabase session起点でmembers.roleを反映
対象: src/App.tsx, src/utils/userProfile.ts, src/components/dev/AuthTab.tsx
検証: 静的確認のみ（members参照とauth listener統合）

```diff
diff --git a/src/App.tsx b/src/App.tsx
index baca6e3..3de0cb7 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -10,7 +10,8 @@ import { initializeOnce } from './utils/seedInitializer';
 import { LandingPage } from './components/LandingPage';
 import { initializeAuthListener, onAuthStateChange } from './utils/auth';
 import { getCurrentUser } from './utils/mockDatabase';
-import { getCurrentDataMode } from './utils/supabase';
+import { clearProfileFromAppState, getUserProfileByAuthUid, syncProfileToAppState } from './utils/userProfile';
+import { getDataMode } from './utils/supabase';
 import { startAutoPull, stopAutoPull } from './utils/autoPull';
 
 // Board components
@@ -91,6 +92,8 @@ import { PalssAiSystem } from './components/PalssAiSystem';
 
 // PALSS SYSTEM - Main Application Component
 export default function App() {
+  const dataMode = getDataMode();
+
   // エラーハンドリング
   useEffect(() => {
     const handleError = (event: ErrorEvent) => {
@@ -114,12 +117,14 @@ export default function App() {
   useEffect(() => {
     console.log('App component mounted');
     try {
-      const currentUser = getCurrentUser();
-      console.log('Current user:', currentUser);
+      if (dataMode === 'mock') {
+        const currentUser = getCurrentUser();
+        console.log('Current user:', currentUser);
+      }
     } catch (error) {
       console.error('Error getting current user:', error);
     }
-  }, []);
+  }, [dataMode]);
   
   const [isLoggedIn, setIsLoggedIn] = useState(false);
   const [isClientRegistered, setIsClientRegistered] = useState(false);
@@ -151,84 +156,100 @@ export default function App() {
   // DEV: QAパネル表示状態
   const [showQAPanel, setShowQAPanel] = useState(false);
   
-  // ページロード時にLocalStorageからログイン状態を復元
+  const applyUserRole = (role: typeof userRole) => {
+    setUserRole(role);
+    setIsClientRegistered(false);
+
+    switch (role) {
+      case 'sales':
+        setCurrentBoard('sales');
+        setCurrentView('home');
+        break;
+      case 'direction':
+        setCurrentBoard('direction');
+        setCurrentView('direction-dashboard');
+        break;
+      case 'editor':
+        setCurrentBoard('editor');
+        setCurrentView('editor-home');
+        break;
+      case 'creator':
+        setCurrentBoard('creator');
+        setCurrentView('creator-home');
+        break;
+      case 'support':
+        setCurrentBoard('support');
+        setCurrentView('management-home');
+        break;
+      case 'client':
+        setCurrentBoard('client');
+        setCurrentView('client-home');
+        setIsClientRegistered(true);
+        break;
+    }
+  };
+
+  // ページロード時にLocalStorageからログイン状態を復元（Mockのみ）
   useEffect(() => {
+    if (dataMode !== 'mock') {
+      return;
+    }
+
     const currentUser = getCurrentUser();
     if (currentUser) {
-      // ユーザーが存在する場合はログイン済みとして扱う
       setIsLoggedIn(true);
-      setUserRole(currentUser.role);
-      
-      // ロールに応じてボードを設定
-      switch (currentUser.role) {
-        case 'sales':
-          setCurrentBoard('sales');
-          setCurrentView('home');
-          break;
-        case 'direction':
-          setCurrentBoard('direction');
-          setCurrentView('direction-dashboard');
-          break;
-        case 'editor':
-          setCurrentBoard('editor');
-          setCurrentView('editor-home');
-          break;
-        case 'creator':
-          setCurrentBoard('creator');
-          setCurrentView('creator-home');
-          break;
-        case 'support':
-          setCurrentBoard('support');
-          setCurrentView('management-home');
-          break;
-        case 'client':
-          setCurrentBoard('client');
-          setCurrentView('client-home');
-          setIsClientRegistered(true);
-          break;
-      }
+      applyUserRole(currentUser.role);
     }
-  }, []); // 初回マウント時のみ実行
+  }, [dataMode]); // 初回マウント時のみ実行
   
-  // 初回起動時にSeedデータを初期化（Comment/Contract）
+  // 初回起動時にSeedデータを初期化（Comment/Contract, Mockのみ）
   useEffect(() => {
-    initializeOnce();
-  }, []);
+    if (dataMode === 'mock') {
+      initializeOnce();
+    }
+  }, [dataMode]);
   
   // Initialize Auth listener (Supabase mode)
   useEffect(() => {
-    const dataMode = getCurrentDataMode();
-    if (dataMode === 'supabase') {
-      initializeAuthListener();
-      
-      // Listen to auth state changes
-      const unsubscribe = onAuthStateChange((authState) => {
-        if (authState.isAuthenticated && !isLoggedIn) {
-          // Auto-login if authenticated
-          const user = getCurrentUser();
-          if (user) {
-            setIsLoggedIn(true);
-            setUserRole(user.role);
-            
-            // Phase 9.3: Start autoPull after auth
-            startAutoPull();
-          }
-        } else if (!authState.isAuthenticated && isLoggedIn && dataMode === 'supabase') {
-          // Auto-logout if session expired
+    if (dataMode !== 'supabase') {
+      return;
+    }
+
+    initializeAuthListener();
+
+    const unsubscribe = onAuthStateChange(async (authState) => {
+      if (authState.loading) {
+        return;
+      }
+
+      if (authState.isAuthenticated && authState.user) {
+        const profile = await getUserProfileByAuthUid(authState.user.id);
+
+        if (!profile) {
+          console.warn('[AUTH] member profile not found for user', authState.user.id);
+          clearProfileFromAppState();
           setIsLoggedIn(false);
-          
-          // Phase 9.3: Stop autoPull on logout
-          stopAutoPull();
+          return;
         }
-      });
-      
-      return () => {
-        unsubscribe();
-        // Phase 9.3: Cleanup autoPull on unmount
-        stopAutoPull();
-      };
-    }
-  }, [isLoggedIn]);
+
+        syncProfileToAppState(profile);
+        setIsLoggedIn(true);
+        applyUserRole(profile.role);
+        startAutoPull();
+        return;
+      }
+
+      clearProfileFromAppState();
+      setIsLoggedIn(false);
+      setIsClientRegistered(false);
+      stopAutoPull();
+    });
+
+    return () => {
+      unsubscribe();
+      stopAutoPull();
+    };
+  }, [dataMode]);
 
   // Apply theme class to document root
   useEffect(() => {
@@ -286,8 +307,8 @@ export default function App() {
         setIsMaximized(false);
       }
       
-      // DEV: Ctrl+Shift+D でQAパネルを表示/非表示
-      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
+      // DEV: Ctrl+Shift+D でQAパネルを表示/非表示（Mockのみ）
+      if (dataMode === 'mock' && e.ctrlKey && e.shiftKey && e.key === 'D') {
         e.preventDefault();
         setShowQAPanel(prev => !prev);
       }
@@ -295,7 +316,7 @@ export default function App() {
 
     window.addEventListener('keydown', handleKeyDown);
     return () => window.removeEventListener('keydown', handleKeyDown);
-  }, [isMaximized]);
+  }, [isMaximized, dataMode]);
 
   // AI SYSTEMへの遷移イベントリスナー
   useEffect(() => {
@@ -317,37 +338,15 @@ export default function App() {
   if (!isLoggedIn) {
     return <LandingPage 
       onLogin={(selectedRole?: string) => {
+        if (dataMode === 'supabase') {
+          return;
+        }
+
         setIsLoggedIn(true);
-        // 選択された役割に応じてボードを設定
         if (selectedRole) {
-          setCurrentBoard(selectedRole);
-          setUserRole(selectedRole as 'sales' | 'direction' | 'editor' | 'creator' | 'support' | 'client');
-          // 各ボードの初期ビューを設定
-          switch (selectedRole) {
-            case 'sales':
-              setCurrentView('home');
-              break;
-            case 'direction':
-              setCurrentView('direction-dashboard');
-              break;
-            case 'editor':
-              setCurrentView('editor-home');
-              break;
-            case 'creator':
-              setCurrentView('creator-home');
-              break;
-            case 'support':
-              setCurrentView('management-home');
-              break;
-            case 'client':
-              setIsClientRegistered(true); // Clientアカウントは登録済みとして扱う
-              setCurrentView('client-home');
-              break;
-            default:
-              setCurrentView('home');
-          }
+          applyUserRole(selectedRole as typeof userRole);
         }
-      }} 
+      }}
       theme={theme} 
     />;
   }
@@ -928,7 +927,7 @@ export default function App() {
       )}
       <ToastContainer />
       {/* DEV: QAパネル */}
-      {showQAPanel && (
+      {dataMode === 'mock' && showQAPanel && (
         <QAPanel 
           isOpen={showQAPanel} 
           onClose={() => setShowQAPanel(false)}
@@ -942,4 +941,4 @@ export default function App() {
       )}
     </div>
   );
-}
\ No newline at end of file
+}
diff --git a/src/components/dev/AuthTab.tsx b/src/components/dev/AuthTab.tsx
index 7a11801..10da41d 100644
--- a/src/components/dev/AuthTab.tsx
+++ b/src/components/dev/AuthTab.tsx
@@ -56,7 +56,7 @@ export function AuthTab() {
       if (userProfile) {
         setProfile(userProfile);
       } else {
-        setProfileError('usersテーブルにプロファイルが見つかりません');
+        setProfileError('membersテーブルにプロファイルが見つかりません');
       }
     } catch (error: any) {
       setProfileError(error.message || 'プロファイル取得エラー');
@@ -168,11 +168,11 @@ export function AuthTab() {
             </div>
           )}
           
-          {/* User Profile (from users table) */}
+          {/* User Profile (from members table) */}
           <div className="bg-accent/30 rounded-xl p-4">
             <h3 className="text-sm text-card-foreground mb-3 flex items-center gap-2">
               <UsersIcon className="w-4 h-4" />
-              ユーザープロファイル (usersテーブル)
+              ユーザープロファイル (membersテーブル)
             </h3>
             
             {profileLoading && (
@@ -186,7 +186,7 @@ export function AuthTab() {
                   <div className="font-medium mb-1">プロファイル取得エラー</div>
                   <div>{profileError}</div>
                   <div className="mt-2 text-muted-foreground">
-                    ※ usersテーブルに該当するレコードを作成してください
+                    ※ membersテーブルに該当するレコードを作成してください
                   </div>
                 </div>
               </div>
@@ -328,7 +328,7 @@ export function AuthTab() {
         <h3 className="text-sm text-card-foreground mb-2">Auth統合の確認手順</h3>
         <div className="space-y-2 text-xs text-muted-foreground">
           <div>1. Supabaseプロジェクトでユーザーを作成（Authentication）</div>
-          <div>2. usersテーブルにレコードを追加（auth_uidを一致させる）</div>
+                  <div>2. membersテーブルにレコードを追加（auth_uidを一致させる）</div>
           <div>3. LandingPageからログイン</div>
           <div>4. このAuthタブで状態を確認</div>
           <div>5. RLS準拠チェックで問題がないことを確認</div>
diff --git a/src/utils/userProfile.ts b/src/utils/userProfile.ts
index 26ecb91..c4973e4 100644
--- a/src/utils/userProfile.ts
+++ b/src/utils/userProfile.ts
@@ -1,9 +1,9 @@
 // User Profile Resolution
-// Phase 9.2: usersテーブルからrole/org_id/client_idを解決
+// Phase 9.2: membersテーブルからrole/org_id/client_idを解決（Supabase SSOT）
 
 import { getSupabaseClient } from './supabase';
 import { getCurrentUser, setCurrentUser } from './mockDatabase';
-import type { User } from '../types';
+import type { User } from './mockDatabase';
 import { STORAGE_KEYS, SYSTEM_STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/storage';
 import { MEMBER_ROLE, type MemberRole } from '../core/shared/domain/constants/memberRole';
 
@@ -36,29 +36,52 @@ export async function getUserProfileByAuthUid(authUid: string): Promise<UserProf
   }
   
   try {
-    // usersテーブルからauth_uidで検索
     const { data, error } = await supabase
-      .from('users')
+      .from('members')
       .select('*')
       .eq('auth_uid', authUid)
-      .single();
-    
-    if (error) {
-      console.error('Failed to get user profile:', error);
-      return null;
-    }
+      .maybeSingle();
     
     if (!data) {
-      console.warn('User profile not found for auth_uid:', authUid);
+      const fallback = await supabase
+        .from('members')
+        .select('*')
+        .eq('id', authUid)
+        .maybeSingle();
+
+      if (!fallback.data) {
+        if (fallback.error) {
+          console.error('Failed to get member profile:', fallback.error);
+        }
+        console.warn('Member profile not found for auth uid:', authUid);
+        return null;
+      }
+
+      const fallbackData = fallback.data as Record<string, any>;
+      return {
+        id: fallbackData.id,
+        authUid: fallbackData.auth_uid || fallbackData.auth_id || fallbackData.id,
+        email: fallbackData.email,
+        name: fallbackData.name || fallbackData.display_name || fallbackData.email,
+        role: fallbackData.role,
+        orgId: fallbackData.org_id,
+        clientId: fallbackData.client_id || undefined,
+        createdAt: fallbackData.created_at,
+        updatedAt: fallbackData.updated_at,
+      };
+    }
+
+    if (error) {
+      console.error('Failed to get member profile:', error);
       return null;
     }
     
     // UserProfile型に変換
     return {
       id: data.id,
-      authUid: data.auth_uid,
+      authUid: (data as any).auth_uid || (data as any).auth_id || data.id,
       email: data.email,
-      name: data.name || data.email,
+      name: (data as any).name || (data as any).display_name || data.email,
       role: data.role,
       orgId: data.org_id,
       clientId: data.client_id || undefined,
@@ -84,7 +107,7 @@ export async function getUserProfileById(userId: string): Promise<UserProfile |
   
   try {
     const { data, error } = await supabase
-      .from('users')
+      .from('members')
       .select('*')
       .eq('id', userId)
       .single();
@@ -95,9 +118,9 @@ export async function getUserProfileById(userId: string): Promise<UserProfile |
     
     return {
       id: data.id,
-      authUid: data.auth_uid,
+      authUid: (data as any).auth_uid || (data as any).auth_id || data.id,
       email: data.email,
-      name: data.name || data.email,
+      name: (data as any).name || (data as any).display_name || data.email,
       role: data.role,
       orgId: data.org_id,
       clientId: data.client_id || undefined,
@@ -187,7 +210,7 @@ export function validateProfile(profile: UserProfile | null): ProfileValidation
   }
   
   if (!profile.authUid) {
-    issues.push('auth_uidが設定されていません（usersテーブルに登録が必要）');
+    issues.push('auth_uidが設定されていません（membersテーブルに登録が必要）');
   }
   
   return {
@@ -209,7 +232,7 @@ export async function getAllUserProfiles(): Promise<UserProfile[]> {
   
   try {
     const { data, error } = await supabase
-      .from('users')
+      .from('members')
       .select('*')
       .order('created_at', { ascending: false });
     
@@ -218,11 +241,11 @@ export async function getAllUserProfiles(): Promise<UserProfile[]> {
       return [];
     }
     
-    return (data || []).map(user => ({
+    return (data || []).map((user: any) => ({
       id: user.id,
-      authUid: user.auth_uid,
+      authUid: user.auth_uid || user.auth_id || user.id,
       email: user.email,
-      name: user.name || user.email,
+      name: user.name || user.display_name || user.email,
       role: user.role,
       orgId: user.org_id,
       clientId: user.client_id || undefined,
@@ -264,11 +287,11 @@ export async function createUserProfile(profile: Omit<UserProfile, 'id' | 'creat
   
   try {
     const { data, error } = await supabase
-      .from('users')
+      .from('members')
       .insert({
         auth_uid: profile.authUid,
         email: profile.email,
-        name: profile.name,
+        display_name: profile.name,
         role: profile.role,
         org_id: profile.orgId,
         client_id: profile.clientId || null,
@@ -287,9 +310,9 @@ export async function createUserProfile(profile: Omit<UserProfile, 'id' | 'creat
       success: true,
       profile: {
         id: data.id,
-        authUid: data.auth_uid,
+        authUid: (data as any).auth_uid || (data as any).auth_id || data.id,
         email: data.email,
-        name: data.name,
+        name: (data as any).name || (data as any).display_name || data.email,
         role: data.role,
         orgId: data.org_id,
         clientId: data.client_id || undefined,
@@ -303,4 +326,4 @@ export async function createUserProfile(profile: Omit<UserProfile, 'id' | 'creat
       error: error.message || 'ユーザープロファイルの作成に失敗しました',
     };
   }
-}
\ No newline at end of file
+}
```

## PLAN1 — Step 4
目的: mock初期化/開発UIをmock専用に限定
対象: src/components/LandingPage.tsx, src/utils/seedInitializer.ts
検証: 静的確認のみ（dataModeでガード）

```diff
diff --git a/src/components/LandingPage.tsx b/src/components/LandingPage.tsx
index e99091b..027497d 100644
--- a/src/components/LandingPage.tsx
+++ b/src/components/LandingPage.tsx
@@ -3,6 +3,7 @@ import { LoginModal } from './LoginModal';
 import palssLogo from '../assets/869398b811842ccb3602a1752f76d11ea2045851.png';
 import { Layers, Sparkles, RefreshCw } from 'lucide-react';
 import { initializeMockDatabase, getUserByRole, setCurrentUser } from '../utils/mockDatabase';
+import { getDataMode } from '../utils/supabase';
 
 interface LandingPageProps {
   onLogin: (selectedRole?: string) => void;
@@ -11,13 +12,16 @@ interface LandingPageProps {
 }
 
 export function LandingPage({ onLogin, theme }: LandingPageProps) {
+  const dataMode = getDataMode();
   const [showLoginModal, setShowLoginModal] = useState(false);
   const [showDevAccountModal, setShowDevAccountModal] = useState(false);
 
   // Initialize mock database on component mount
   useEffect(() => {
-    initializeMockDatabase();
-  }, []);
+    if (dataMode === 'mock') {
+      initializeMockDatabase();
+    }
+  }, [dataMode]);
 
   const handleLoginClick = () => {
     setShowLoginModal(true);
@@ -124,19 +128,21 @@ export function LandingPage({ onLogin, theme }: LandingPageProps) {
         onLoginSuccess={handleLoginSuccess}
       />
 
-      {/* 仮画面遷移ボタン（開発用） */}
-      <button
-        onClick={() => setShowDevAccountModal(true)}
-        className="fixed bottom-6 right-6 px-6 py-3 bg-[#2d5f4f] hover:bg-[#234739] text-white rounded-full shadow-lg hover:shadow-xl transition-all font-medium z-50 hover:scale-105 flex items-center gap-2"
-      >
-        <span>画面遷移（開発用）</span>
-        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
-          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
-        </svg>
-      </button>
+      {/* 仮画面遷移ボタン（開発用, Mockのみ） */}
+      {dataMode === 'mock' && (
+        <button
+          onClick={() => setShowDevAccountModal(true)}
+          className="fixed bottom-6 right-6 px-6 py-3 bg-[#2d5f4f] hover:bg-[#234739] text-white rounded-full shadow-lg hover:shadow-xl transition-all font-medium z-50 hover:scale-105 flex items-center gap-2"
+        >
+          <span>画面遷移（開発用）</span>
+          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
+            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
+          </svg>
+        </button>
+      )}
 
       {/* Dev Account Selection Modal */}
-      {showDevAccountModal && (
+      {dataMode === 'mock' && showDevAccountModal && (
         <>
           {/* Backdrop */}
           <div 
@@ -214,4 +220,4 @@ export function LandingPage({ onLogin, theme }: LandingPageProps) {
       )}
     </div>
   );
-}
\ No newline at end of file
+}
diff --git a/src/utils/seedInitializer.ts b/src/utils/seedInitializer.ts
index 43807d3..b4204db 100644
--- a/src/utils/seedInitializer.ts
+++ b/src/utils/seedInitializer.ts
@@ -4,6 +4,7 @@
 import { seedCommentsIfEmpty } from './commentData';
 import { seedContractsIfEmpty } from './contractData';
 import { isInitialized, markAsInitialized } from './qaConfig';
+import { getDataMode } from './supabase';
 
 /**
  * 初回起動時に全Seedデータを自動投入
@@ -22,6 +23,10 @@ export const initializeAllSeeds = (): void => {
  * 既存システムに影響を与えず、Comment/Contractのみ初期化
  */
 export const initializeOnce = (): void => {
+  if (getDataMode() !== 'mock') {
+    return;
+  }
+
   // Comment/Contractは既存のタスク/承認システムと独立
   // 初回のみ自動投入（QAConfigの初期化フラグは使わない）
   initializeAllSeeds();
```

## PLAN1 — Step 5
目的: members正本の最小ドキュメント化
対象: src/docs/architecture/AUTH_SUPABASE_ROLE_SSOT.md
検証: ドキュメント追加のみ

```diff
```

## PLAN2 — Step 1
目的: Supabase schemaをSSOT準拠へ更新
対象: src/supabase/schema.sql, src/supabase/indexes.sql
検証: 静的確認のみ（構文チェックは未実施）

```diff
diff --git a/src/supabase/indexes.sql b/src/supabase/indexes.sql
index 7ddb67a..ef465d2 100644
--- a/src/supabase/indexes.sql
+++ b/src/supabase/indexes.sql
@@ -159,20 +159,20 @@ CREATE INDEX IF NOT EXISTS idx_notifications_org_read_created
 ON notifications(org_id, read, created_at) WHERE read = false;
 
 -- ========================================
--- Users Table Indexes
+-- Members Table Indexes
 -- ========================================
 
 -- RLS絞り込み用（org_id）
-CREATE INDEX IF NOT EXISTS idx_users_org_id 
-ON users(org_id);
+CREATE INDEX IF NOT EXISTS idx_members_org_id 
+ON members(org_id);
 
 -- ロール検索用（org_id, role）
-CREATE INDEX IF NOT EXISTS idx_users_org_role 
-ON users(org_id, role);
+CREATE INDEX IF NOT EXISTS idx_members_org_role 
+ON members(org_id, role);
 
 -- メール検索用（email）
 -- ※emailはUNIQUE制約があるため、自動的にインデックスが作成されるが、明示的に確認
--- CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);
+-- CREATE UNIQUE INDEX IF NOT EXISTS idx_members_email ON members(email);
 
 -- ========================================
 -- 実行結果確認
@@ -187,7 +187,7 @@ ON users(org_id, role);
 --   indexdef
 -- FROM pg_indexes
 -- WHERE schemaname = 'public'
---   AND tablename IN ('clients', 'tasks', 'approvals', 'comments', 'contracts', 'notifications', 'users')
+--   AND tablename IN ('clients', 'tasks', 'approvals', 'comments', 'contracts', 'notifications', 'members')
 -- ORDER BY tablename, indexname;
 
 -- ========================================
diff --git a/src/supabase/schema.sql b/src/supabase/schema.sql
index e66ee6e..3d913d0 100644
--- a/src/supabase/schema.sql
+++ b/src/supabase/schema.sql
@@ -12,10 +12,11 @@ CREATE TABLE IF NOT EXISTS organizations (
 );
 
 -- ==============================
--- 2. Users（ユーザー）
+-- 2. Members（メンバー/SSOT正本）
 -- ==============================
-CREATE TABLE IF NOT EXISTS users (
+CREATE TABLE IF NOT EXISTS members (
   id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
+  auth_uid UUID, -- 互換/移行用（idと同値推奨）
   org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
   email TEXT NOT NULL UNIQUE,
   role TEXT NOT NULL CHECK (role IN ('sales', 'direction', 'editor', 'creator', 'support', 'client')),
@@ -25,9 +26,9 @@ CREATE TABLE IF NOT EXISTS users (
   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
 );
 
-CREATE INDEX idx_users_org_id ON users(org_id);
-CREATE INDEX idx_users_role ON users(role);
-CREATE INDEX idx_users_client_id ON users(client_id);
+CREATE INDEX idx_members_org_id ON members(org_id);
+CREATE INDEX idx_members_role ON members(role);
+CREATE INDEX idx_members_client_id ON members(client_id);
 
 -- ==============================
 -- 3. Clients（クライアント）
@@ -39,6 +40,23 @@ CREATE TABLE IF NOT EXISTS clients (
   industry TEXT,
   company_url TEXT,
   logo_url TEXT,
+  contract_status TEXT NOT NULL DEFAULT 'lead' CHECK (contract_status IN (
+    'lead',
+    'first-appointment-scheduled',
+    'ai-url-issued',
+    'hearing-completed',
+    'proposal-preparing',
+    'proposal-meeting-scheduled',
+    'proposed',
+    'contracted',
+    'active',
+    'paused',
+    'lost',
+    'terminated'
+  )),
+  sales_rep_id UUID REFERENCES members(id) ON DELETE SET NULL,
+  direction_rep_id UUID REFERENCES members(id) ON DELETE SET NULL,
+  linked_client_user_id UUID REFERENCES members(id) ON DELETE SET NULL,
   priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
@@ -56,11 +74,11 @@ CREATE TABLE IF NOT EXISTS tasks (
   client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
   title TEXT NOT NULL,
   description TEXT,
-  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'review', 'approved', 'completed', 'cancelled')),
+  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'approval', 'rejected', 'completed')),
   platform TEXT CHECK (platform IN ('Instagram', 'Facebook', 'Twitter', 'LinkedIn', 'YouTube', 'TikTok')),
   due_date TIMESTAMP WITH TIME ZONE,
   post_date TIMESTAMP WITH TIME ZONE,
-  assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
+  assignee_id UUID REFERENCES members(id) ON DELETE SET NULL,
   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
   last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
@@ -83,9 +101,10 @@ CREATE TABLE IF NOT EXISTS approvals (
   client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
   title TEXT NOT NULL,
   description TEXT,
-  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
+  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'revision')),
+  type TEXT CHECK (type IN ('video', 'image', 'copy')),
   due_date TIMESTAMP WITH TIME ZONE,
-  submitter_id UUID REFERENCES users(id) ON DELETE SET NULL,
+  submitter_id UUID REFERENCES members(id) ON DELETE SET NULL,
   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
   completed_at TIMESTAMP WITH TIME ZONE
@@ -105,7 +124,7 @@ CREATE TABLE IF NOT EXISTS comments (
   client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
   task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
   approval_id UUID REFERENCES approvals(id) ON DELETE CASCADE,
-  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
+  user_id UUID REFERENCES members(id) ON DELETE SET NULL,
   content TEXT NOT NULL,
   is_from_client BOOLEAN DEFAULT FALSE,
   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
@@ -145,7 +164,7 @@ CREATE INDEX idx_contracts_renewal_date ON contracts(renewal_date);
 CREATE TABLE IF NOT EXISTS notifications (
   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
-  target_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
+  target_user_id UUID REFERENCES members(id) ON DELETE CASCADE,
   type TEXT NOT NULL,
   title TEXT NOT NULL,
   message TEXT,
@@ -171,7 +190,7 @@ BEGIN
 END;
 $$ LANGUAGE plpgsql;
 
-CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
+CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
   FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
 
 CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
@@ -193,21 +212,86 @@ CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
 -- 現在のユーザーのorg_idを取得
 CREATE OR REPLACE FUNCTION auth.user_org_id()
 RETURNS UUID AS $$
-  SELECT org_id FROM users WHERE id = auth.uid();
+  SELECT org_id FROM members WHERE id = auth.uid();
 $$ LANGUAGE SQL SECURITY DEFINER;
 
 -- 現在のユーザーのroleを取得
 CREATE OR REPLACE FUNCTION auth.user_role()
 RETURNS TEXT AS $$
-  SELECT role FROM users WHERE id = auth.uid();
+  SELECT role FROM members WHERE id = auth.uid();
 $$ LANGUAGE SQL SECURITY DEFINER;
 
 -- 現在のユーザーのclient_idを取得
 CREATE OR REPLACE FUNCTION auth.user_client_id()
 RETURNS UUID AS $$
-  SELECT client_id FROM users WHERE id = auth.uid();
+  SELECT client_id FROM members WHERE id = auth.uid();
 $$ LANGUAGE SQL SECURITY DEFINER;
 
+-- ==============================
+-- 11. Client Events（append-only）
+-- ==============================
+CREATE TABLE IF NOT EXISTS client_events (
+  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
+  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
+  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
+  event_type TEXT NOT NULL,
+  actor_id UUID REFERENCES members(id) ON DELETE SET NULL,
+  notes TEXT,
+  payload JSONB,
+  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
+);
+
+CREATE INDEX idx_client_events_org_id ON client_events(org_id);
+CREATE INDEX idx_client_events_client_id ON client_events(client_id);
+CREATE INDEX idx_client_events_event_type ON client_events(event_type);
+
+-- ==============================
+-- 12. AI Input Ledger（append-only）
+-- ==============================
+CREATE TABLE IF NOT EXISTS ai_input_ledger (
+  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
+  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
+  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
+  questionnaire_id TEXT NOT NULL,
+  schema_version TEXT NOT NULL,
+  answers_raw JSONB NOT NULL,
+  answers_normalized JSONB NOT NULL,
+  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
+  submitted_by TEXT NOT NULL,
+  source TEXT NOT NULL,
+  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
+);
+
+CREATE INDEX idx_ai_input_ledger_org_id ON ai_input_ledger(org_id);
+CREATE INDEX idx_ai_input_ledger_client_id ON ai_input_ledger(client_id);
+CREATE INDEX idx_ai_input_ledger_questionnaire_id ON ai_input_ledger(questionnaire_id);
+
+-- ==============================
+-- 13. AI Outputs（append-only）
+-- ==============================
+CREATE TABLE IF NOT EXISTS ai_outputs (
+  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
+  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
+  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
+  client_name TEXT NOT NULL,
+  input_record_id UUID REFERENCES ai_input_ledger(id) ON DELETE SET NULL,
+  type TEXT NOT NULL,
+  subtype TEXT,
+  prompt_version TEXT,
+  model TEXT,
+  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
+  sections JSONB NOT NULL,
+  evaluation_decision TEXT,
+  evaluation_reason_tags TEXT[],
+  reviewer_id UUID REFERENCES members(id) ON DELETE SET NULL,
+  evaluation_notes TEXT,
+  evaluated_at TIMESTAMP WITH TIME ZONE
+);
+
+CREATE INDEX idx_ai_outputs_org_id ON ai_outputs(org_id);
+CREATE INDEX idx_ai_outputs_client_id ON ai_outputs(client_id);
+CREATE INDEX idx_ai_outputs_type ON ai_outputs(type);
+
 -- ==============================
 -- 完了
 -- ==============================
```

## PLAN2 — Step 2
目的: RLSをmembers正本/append-onlyに整合
対象: src/supabase/rls.sql
検証: 静的確認のみ（構文チェックは未実施）

```diff
diff --git a/src/supabase/rls.sql b/src/supabase/rls.sql
index 3400604..564a22f 100644
--- a/src/supabase/rls.sql
+++ b/src/supabase/rls.sql
@@ -7,13 +7,16 @@
 -- RLSを有効化
 -- ==============================
 ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
-ALTER TABLE users ENABLE ROW LEVEL SECURITY;
+ALTER TABLE members ENABLE ROW LEVEL SECURITY;
 ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
 ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
 ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
 ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
 ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
 ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
+ALTER TABLE client_events ENABLE ROW LEVEL SECURITY;
+ALTER TABLE ai_input_ledger ENABLE ROW LEVEL SECURITY;
+ALTER TABLE ai_outputs ENABLE ROW LEVEL SECURITY;
 
 -- ==============================
 -- Organizations ポリシー
@@ -25,17 +28,17 @@ CREATE POLICY "Users can view their organization"
   USING (id = auth.user_org_id());
 
 -- ==============================
--- Users ポリシー
+-- Members ポリシー
 -- ==============================
 
 -- 同じ組織のユーザーを閲覧可能
-CREATE POLICY "Users can view users in same organization"
-  ON users FOR SELECT
+CREATE POLICY "Members can view members in same organization"
+  ON members FOR SELECT
   USING (org_id = auth.user_org_id());
 
 -- 自分のプロフィールを更新可能
-CREATE POLICY "Users can update own profile"
-  ON users FOR UPDATE
+CREATE POLICY "Members can update own profile"
+  ON members FOR UPDATE
   USING (id = auth.uid());
 
 -- ==============================
@@ -177,7 +180,7 @@ CREATE POLICY "Clients can view own comments"
   );
 
 -- 全員: コメント作成可能
-CREATE POLICY "All users can create comments"
+CREATE POLICY "All members can create comments"
   ON comments FOR INSERT
   WITH CHECK (
     org_id = auth.user_org_id()
@@ -237,7 +240,7 @@ CREATE POLICY "Sales/Direction/Support can update contracts"
 -- ==============================
 
 -- 自分宛の通知を閲覧可能
-CREATE POLICY "Users can view own notifications"
+CREATE POLICY "Members can view own notifications"
   ON notifications FOR SELECT
   USING (
     org_id = auth.user_org_id()
@@ -245,20 +248,110 @@ CREATE POLICY "Users can view own notifications"
   );
 
 -- 全員: 通知作成可能（システムから送信）
-CREATE POLICY "All users can create notifications"
+CREATE POLICY "All members can create notifications"
   ON notifications FOR INSERT
   WITH CHECK (
     org_id = auth.user_org_id()
   );
 
 -- 自分宛の通知: 更新可能（既読化）
-CREATE POLICY "Users can update own notifications"
+CREATE POLICY "Members can update own notifications"
   ON notifications FOR UPDATE
   USING (
     org_id = auth.user_org_id()
     AND target_user_id = auth.uid()
   );
 
+-- ==============================
+-- Client Events（append-only）
+-- ==============================
+
+-- Team members: 同じ組織の全イベントを閲覧可能
+CREATE POLICY "Team members can view all client events in organization"
+  ON client_events FOR SELECT
+  USING (
+    org_id = auth.user_org_id()
+    AND auth.user_role() IN ('sales', 'direction', 'editor', 'creator', 'support')
+  );
+
+-- Client: 自分のクライアントのイベントのみ閲覧可能
+CREATE POLICY "Clients can view own client events"
+  ON client_events FOR SELECT
+  USING (
+    org_id = auth.user_org_id()
+    AND auth.user_role() = 'client'
+    AND client_id = auth.user_client_id()
+  );
+
+-- Team members: イベント追加のみ許可（append-only）
+CREATE POLICY "Team members can insert client events"
+  ON client_events FOR INSERT
+  WITH CHECK (
+    org_id = auth.user_org_id()
+    AND auth.user_role() IN ('sales', 'direction', 'editor', 'creator', 'support')
+  );
+
+-- ==============================
+-- AI Input Ledger（append-only）
+-- ==============================
+
+-- Team members: 同じ組織の全入力履歴を閲覧可能
+CREATE POLICY "Team members can view all ai input ledger in organization"
+  ON ai_input_ledger FOR SELECT
+  USING (
+    org_id = auth.user_org_id()
+    AND auth.user_role() IN ('sales', 'direction', 'editor', 'creator', 'support')
+  );
+
+-- Client: 自分のクライアントの入力履歴のみ閲覧可能
+CREATE POLICY "Clients can view own ai input ledger"
+  ON ai_input_ledger FOR SELECT
+  USING (
+    org_id = auth.user_org_id()
+    AND auth.user_role() = 'client'
+    AND client_id = auth.user_client_id()
+  );
+
+-- Team members/Client: 入力履歴の追加のみ許可（append-only）
+CREATE POLICY "Members can insert ai input ledger"
+  ON ai_input_ledger FOR INSERT
+  WITH CHECK (
+    org_id = auth.user_org_id()
+    AND (
+      auth.user_role() IN ('sales', 'direction', 'editor', 'creator', 'support')
+      OR (auth.user_role() = 'client' AND client_id = auth.user_client_id())
+    )
+  );
+
+-- ==============================
+-- AI Outputs（append-only）
+-- ==============================
+
+-- Team members: 同じ組織の全AI出力を閲覧可能
+CREATE POLICY "Team members can view all ai outputs in organization"
+  ON ai_outputs FOR SELECT
+  USING (
+    org_id = auth.user_org_id()
+    AND auth.user_role() IN ('sales', 'direction', 'editor', 'creator', 'support')
+  );
+
+-- Client: 自分のクライアントのAI出力のみ閲覧可能
+CREATE POLICY "Clients can view own ai outputs"
+  ON ai_outputs FOR SELECT
+  USING (
+    org_id = auth.user_org_id()
+    AND auth.user_role() = 'client'
+    AND client_id = auth.user_client_id()
+  );
+
+-- Team members: AI出力の追加のみ許可（append-only）
+CREATE POLICY "Team members can insert ai outputs"
+  ON ai_outputs FOR INSERT
+  WITH CHECK (
+    org_id = auth.user_org_id()
+    AND auth.user_role() IN ('sales', 'direction', 'editor', 'creator', 'support')
+  );
+
 -- ==============================
 -- 完了
 -- ==============================
```

## PLAN2 — Step 3
目的: seedと型定義を新スキーマに整合
対象: src/supabase/seed.sql, src/utils/database.types.ts
検証: 静的確認のみ

```diff
diff --git a/src/supabase/seed.sql b/src/supabase/seed.sql
index 8defe20..905f5b9 100644
--- a/src/supabase/seed.sql
+++ b/src/supabase/seed.sql
@@ -17,7 +17,7 @@ ON CONFLICT (id) DO NOTHING;
 -- ==============================
 -- 注意：実際のSupabase Authユーザーは、Supabaseダッシュボードまたは
 -- サインアップフローで作成する必要があります。
--- ここではusersテーブルのみ準備します。
+-- ここではmembersテーブルのみ準備します。
 
 -- 以下のコメントは、Supabase Authで作成すべきユーザーのリストです：
 -- 1. sales@palss.com (Sales)
@@ -29,8 +29,8 @@ ON CONFLICT (id) DO NOTHING;
 
 -- Supabase Authでユーザーを作成した後、そのUIDをここに記録してください。
 -- 例：
--- INSERT INTO users (id, org_id, email, role, display_name, client_id) VALUES
---   ('auth-user-id-from-supabase', '00000000-0000-0000-0000-000000000001', 'sales@palss.com', 'sales', '営業 太郎', NULL);
+-- INSERT INTO members (id, auth_uid, org_id, email, role, display_name, client_id) VALUES
+--   ('auth-user-id-from-supabase', 'auth-user-id-from-supabase', '00000000-0000-0000-0000-000000000001', 'sales@palss.com', 'sales', '営業 太郎', NULL);
 
 -- ==============================
 -- 3. クライアントの作成
@@ -64,7 +64,7 @@ INSERT INTO tasks (id, org_id, client_id, title, description, status, platform,
     '10000000-0000-0000-0000-000000000002',
     'Facebook広告キャンペーン',
     'Q1キャンペーンの広告クリエイティブ作成',
-    'in_progress',
+    'in-progress',
     'Facebook',
     NOW() + INTERVAL '5 days',
     NOW() + INTERVAL '8 days'
@@ -105,5 +105,5 @@ ON CONFLICT (id) DO NOTHING;
 -- 次のステップ：
 -- 1. Supabase ダッシュボードで6人のユーザーを作成
 -- 2. 各ユーザーのAuth UIDを取得
--- 3. usersテーブルに手動でレコードを追加（上記のコメント参照）
+-- 3. membersテーブルに手動でレコードを追加（上記のコメント参照）
 -- 4. アプリケーションからログインテスト
diff --git a/src/utils/database.types.ts b/src/utils/database.types.ts
index 0b5a817..9b4c78b 100644
--- a/src/utils/database.types.ts
+++ b/src/utils/database.types.ts
@@ -5,25 +5,90 @@
 export type Database = {
   public: {
     Tables: {
+      members: {
+        Row: {
+          id: string;
+          auth_uid?: string | null;
+          auth_id?: string | null;
+          email: string;
+          name?: string | null;
+          display_name?: string | null;
+          role: string;
+          org_id: string;
+          client_id?: string | null;
+          created_at?: string;
+          updated_at?: string;
+        };
+        Insert: {
+          id?: string;
+          auth_uid?: string | null;
+          auth_id?: string | null;
+          email: string;
+          name?: string | null;
+          display_name?: string | null;
+          role: string;
+          org_id: string;
+          client_id?: string | null;
+          created_at?: string;
+          updated_at?: string;
+        };
+        Update: {
+          id?: string;
+          auth_uid?: string | null;
+          auth_id?: string | null;
+          email?: string;
+          name?: string | null;
+          display_name?: string | null;
+          role?: string;
+          org_id?: string;
+          client_id?: string | null;
+          created_at?: string;
+          updated_at?: string;
+        };
+      };
       clients: {
         Row: {
           id: string;
+          org_id: string;
           name: string;
           industry: string | null;
-          created_at: string;
-          updated_at: string;
+          company_url?: string | null;
+          logo_url?: string | null;
+          contract_status: string;
+          sales_rep_id?: string | null;
+          direction_rep_id?: string | null;
+          linked_client_user_id?: string | null;
+          priority?: string | null;
+          created_at?: string;
+          updated_at?: string;
         };
         Insert: {
           id?: string;
+          org_id: string;
           name: string;
           industry?: string | null;
+          company_url?: string | null;
+          logo_url?: string | null;
+          contract_status?: string;
+          sales_rep_id?: string | null;
+          direction_rep_id?: string | null;
+          linked_client_user_id?: string | null;
+          priority?: string | null;
           created_at?: string;
           updated_at?: string;
         };
         Update: {
           id?: string;
+          org_id?: string;
           name?: string;
           industry?: string | null;
+          company_url?: string | null;
+          logo_url?: string | null;
+          contract_status?: string;
+          sales_rep_id?: string | null;
+          direction_rep_id?: string | null;
+          linked_client_user_id?: string | null;
+          priority?: string | null;
           created_at?: string;
           updated_at?: string;
         };
@@ -31,27 +96,335 @@ export type Database = {
       tasks: {
         Row: {
           id: string;
+          org_id: string;
           client_id: string;
           title: string;
+          description?: string | null;
           status: string;
-          created_at: string;
-          updated_at: string;
+          platform?: string | null;
+          due_date?: string | null;
+          post_date?: string | null;
+          assignee_id?: string | null;
+          created_at?: string;
+          updated_at?: string;
+          last_activity_at?: string | null;
+          completed_at?: string | null;
         };
         Insert: {
           id?: string;
+          org_id: string;
           client_id: string;
           title: string;
+          description?: string | null;
           status?: string;
+          platform?: string | null;
+          due_date?: string | null;
+          post_date?: string | null;
+          assignee_id?: string | null;
           created_at?: string;
           updated_at?: string;
+          last_activity_at?: string | null;
+          completed_at?: string | null;
         };
         Update: {
           id?: string;
+          org_id?: string;
           client_id?: string;
           title?: string;
+          description?: string | null;
           status?: string;
+          platform?: string | null;
+          due_date?: string | null;
+          post_date?: string | null;
+          assignee_id?: string | null;
           created_at?: string;
           updated_at?: string;
+          last_activity_at?: string | null;
+          completed_at?: string | null;
+        };
+      };
+      approvals: {
+        Row: {
+          id: string;
+          org_id: string;
+          client_id: string;
+          title: string;
+          description?: string | null;
+          status: string;
+          type?: string | null;
+          due_date?: string | null;
+          submitter_id?: string | null;
+          created_at?: string;
+          updated_at?: string;
+          completed_at?: string | null;
+        };
+        Insert: {
+          id?: string;
+          org_id: string;
+          client_id: string;
+          title: string;
+          description?: string | null;
+          status?: string;
+          type?: string | null;
+          due_date?: string | null;
+          submitter_id?: string | null;
+          created_at?: string;
+          updated_at?: string;
+          completed_at?: string | null;
+        };
+        Update: {
+          id?: string;
+          org_id?: string;
+          client_id?: string;
+          title?: string;
+          description?: string | null;
+          status?: string;
+          type?: string | null;
+          due_date?: string | null;
+          submitter_id?: string | null;
+          created_at?: string;
+          updated_at?: string;
+          completed_at?: string | null;
+        };
+      };
+      comments: {
+        Row: {
+          id: string;
+          org_id: string;
+          client_id: string;
+          task_id?: string | null;
+          approval_id?: string | null;
+          user_id?: string | null;
+          content: string;
+          is_from_client?: boolean | null;
+          created_at?: string;
+        };
+        Insert: {
+          id?: string;
+          org_id: string;
+          client_id: string;
+          task_id?: string | null;
+          approval_id?: string | null;
+          user_id?: string | null;
+          content: string;
+          is_from_client?: boolean | null;
+          created_at?: string;
+        };
+        Update: {
+          id?: string;
+          org_id?: string;
+          client_id?: string;
+          task_id?: string | null;
+          approval_id?: string | null;
+          user_id?: string | null;
+          content?: string;
+          is_from_client?: boolean | null;
+          created_at?: string;
+        };
+      };
+      contracts: {
+        Row: {
+          id: string;
+          org_id: string;
+          client_id: string;
+          status: string;
+          monthly_fee?: number | null;
+          start_date?: string | null;
+          end_date?: string | null;
+          renewal_date?: string | null;
+          created_at?: string;
+          updated_at?: string;
+        };
+        Insert: {
+          id?: string;
+          org_id: string;
+          client_id: string;
+          status?: string;
+          monthly_fee?: number | null;
+          start_date?: string | null;
+          end_date?: string | null;
+          renewal_date?: string | null;
+          created_at?: string;
+          updated_at?: string;
+        };
+        Update: {
+          id?: string;
+          org_id?: string;
+          client_id?: string;
+          status?: string;
+          monthly_fee?: number | null;
+          start_date?: string | null;
+          end_date?: string | null;
+          renewal_date?: string | null;
+          created_at?: string;
+          updated_at?: string;
+        };
+      };
+      notifications: {
+        Row: {
+          id: string;
+          org_id: string;
+          target_user_id: string;
+          type: string;
+          title: string;
+          message?: string | null;
+          read?: boolean | null;
+          related_client_id?: string | null;
+          related_item_id?: string | null;
+          created_at?: string;
+        };
+        Insert: {
+          id?: string;
+          org_id: string;
+          target_user_id: string;
+          type: string;
+          title: string;
+          message?: string | null;
+          read?: boolean | null;
+          related_client_id?: string | null;
+          related_item_id?: string | null;
+          created_at?: string;
+        };
+        Update: {
+          id?: string;
+          org_id?: string;
+          target_user_id?: string;
+          type?: string;
+          title?: string;
+          message?: string | null;
+          read?: boolean | null;
+          related_client_id?: string | null;
+          related_item_id?: string | null;
+          created_at?: string;
+        };
+      };
+      client_events: {
+        Row: {
+          id: string;
+          org_id: string;
+          client_id: string;
+          event_type: string;
+          actor_id?: string | null;
+          notes?: string | null;
+          payload?: unknown | null;
+          created_at?: string;
+        };
+        Insert: {
+          id?: string;
+          org_id: string;
+          client_id: string;
+          event_type: string;
+          actor_id?: string | null;
+          notes?: string | null;
+          payload?: unknown | null;
+          created_at?: string;
+        };
+        Update: {
+          id?: string;
+          org_id?: string;
+          client_id?: string;
+          event_type?: string;
+          actor_id?: string | null;
+          notes?: string | null;
+          payload?: unknown | null;
+          created_at?: string;
+        };
+      };
+      ai_input_ledger: {
+        Row: {
+          id: string;
+          org_id: string;
+          client_id: string;
+          questionnaire_id: string;
+          schema_version: string;
+          answers_raw: unknown;
+          answers_normalized: unknown;
+          submitted_at?: string;
+          submitted_by: string;
+          source: string;
+          created_at?: string;
+        };
+        Insert: {
+          id?: string;
+          org_id: string;
+          client_id: string;
+          questionnaire_id: string;
+          schema_version: string;
+          answers_raw: unknown;
+          answers_normalized: unknown;
+          submitted_at?: string;
+          submitted_by: string;
+          source: string;
+          created_at?: string;
+        };
+        Update: {
+          id?: string;
+          org_id?: string;
+          client_id?: string;
+          questionnaire_id?: string;
+          schema_version?: string;
+          answers_raw?: unknown;
+          answers_normalized?: unknown;
+          submitted_at?: string;
+          submitted_by?: string;
+          source?: string;
+          created_at?: string;
+        };
+      };
+      ai_outputs: {
+        Row: {
+          id: string;
+          org_id: string;
+          client_id: string;
+          client_name: string;
+          input_record_id?: string | null;
+          type: string;
+          subtype?: string | null;
+          prompt_version?: string | null;
+          model?: string | null;
+          generated_at?: string;
+          sections: unknown;
+          evaluation_decision?: string | null;
+          evaluation_reason_tags?: string[] | null;
+          reviewer_id?: string | null;
+          evaluation_notes?: string | null;
+          evaluated_at?: string | null;
+        };
+        Insert: {
+          id?: string;
+          org_id: string;
+          client_id: string;
+          client_name: string;
+          input_record_id?: string | null;
+          type: string;
+          subtype?: string | null;
+          prompt_version?: string | null;
+          model?: string | null;
+          generated_at?: string;
+          sections: unknown;
+          evaluation_decision?: string | null;
+          evaluation_reason_tags?: string[] | null;
+          reviewer_id?: string | null;
+          evaluation_notes?: string | null;
+          evaluated_at?: string | null;
+        };
+        Update: {
+          id?: string;
+          org_id?: string;
+          client_id?: string;
+          client_name?: string;
+          input_record_id?: string | null;
+          type?: string;
+          subtype?: string | null;
+          prompt_version?: string | null;
+          model?: string | null;
+          generated_at?: string;
+          sections?: unknown;
+          evaluation_decision?: string | null;
+          evaluation_reason_tags?: string[] | null;
+          reviewer_id?: string | null;
+          evaluation_notes?: string | null;
+          evaluated_at?: string | null;
         };
       };
       // 必要に応じて他のテーブル型を追加
@@ -67,4 +440,3 @@ export type Database = {
     };
   };
 };
-
```

## PLAN2 — Step 4
目的: SSOT_REGISTRYにAI input ledger/outputsを追記
対象: src/docs/ssot/SSOT_REGISTRY.md
検証: ドキュメント更新のみ

```diff
diff --git a/src/docs/ssot/SSOT_REGISTRY.md b/src/docs/ssot/SSOT_REGISTRY.md
index b5eb152..0fc5b11 100644
--- a/src/docs/ssot/SSOT_REGISTRY.md
+++ b/src/docs/ssot/SSOT_REGISTRY.md
@@ -169,6 +169,17 @@ AI URL generated time:
 - builder: buildAIUrlGeneratedAtKey(clientId) => `ai_url_generated_at_${clientId}`
 Read policy: builder only (string must match legacy behavior)
 
+### 4.4 AI Input Ledger (Supabase SSOT)
+- Table: `ai_input_ledger`
+- Append-only（UPDATE/DELETE禁止）
+- Fields: `id`, `client_id`, `questionnaire_id`, `schema_version`, `answers_raw`, `answers_normalized`, `submitted_at`, `submitted_by`, `source`
+
+### 4.5 AI Outputs (Supabase SSOT)
+- Table: `ai_outputs`
+- Append-only（UPDATE/DELETE禁止）
+- Fields: `id`, `client_id`, `client_name`, `input_record_id`, `type`, `subtype`, `prompt_version`, `model`, `generated_at`, `sections`
+- Evaluation: `evaluation_decision`, `evaluation_reason_tags`, `reviewer_id`, `evaluated_at`, `evaluation_notes`
+
 ---
 
 ## 5) Audit Params Contract (actorId / notes)
@@ -194,4 +205,4 @@ Rule:
 ## 6) Change Control
 - SSOT value rename: forbidden
 - SSOT value add: requires registry update + constants update + migrate plan + audit update
-- Storage key rename: forbidden (alias only)
\ No newline at end of file
+- Storage key rename: forbidden (alias only)
```

## Supabase実行チェック（Step4）
- 実環境でのSQL実行/ログイン検証は未実施
- 仕様/SQL/型定義の整合は静的に確認

## 次にやるアクション
1) Supabase SQLエディタで schema.sql → rls.sql → seed.sql の順に実行
2) membersにauth UIDを登録し、Supabaseログインでroleが反映されるか検証
3) AI input ledger/outputsのINSERT/SELECTがRLSで通るか確認
