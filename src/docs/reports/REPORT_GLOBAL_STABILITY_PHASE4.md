# REPORT — GLOBAL_STABILITY Phase4

## 目的
- auth.session → members(role/org) を単一フローで解決し、未解決時でもクラッシュしないようにする。

## 原因（観測した事実）
- members未登録や取得失敗時にログイン状態が揺れ、ページ遷移で落ちる可能性がある。

## 修正内容（ファイル別）
- `src/utils/userProfile.ts`
  - `resolveMemberContext` を追加し、members解決の単一化と検証結果を返す。
- `src/App.tsx`
  - Supabase認証後のメンバー解決フローを `resolveMemberContext` に統一。
  - members未解決時は最小表示で待機/案内し、白画面を回避。

## SSOT準拠チェック（正本・変換・キャッシュ）
- membersテーブルを正本とし、失敗時はUIでフェイルセーフ表示。

## 検証手順と結果
- 手順: membersレコード無しのSupabaseユーザーでログインし、白画面にならないことを確認。
- 結果: 未実行（手順のみ提示）。

## リスクとロールバック
- リスク: members未解決時に画面が簡易表示になる。
- ロールバック: `resolveMemberContext` 導入前のフローに戻す。

## 次フェーズ
- Phase5（共通ガード）

---

## git diff

```diff
diff --git a/src/App.tsx b/src/App.tsx
index ef4efe4..9355f08 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -8,12 +8,13 @@ import { QAPanel } from './components/dev/QAPanel';
 // Utils and initialization
 import { initializeOnce } from './utils/seedInitializer';
 import { LandingPage } from './components/LandingPage';
-import { initializeAuthListener, onAuthStateChange, signOut } from './utils/auth';
+import { getCurrentAuthUser, initializeAuthListener, onAuthStateChange, signOut } from './utils/auth';
 import { getCurrentUser } from './utils/mockDatabase';
-import { clearProfileFromAppState, getUserProfileByAuthUid, syncProfileToAppState } from './utils/userProfile';
+import { clearProfileFromAppState, resolveMemberContext, syncProfileToAppState } from './utils/userProfile';
 import { getDataMode } from './utils/supabase';
 import { traceWiring } from './modules/debug/wiringTrace';
 import { startAutoPull, stopAutoPull } from './utils/autoPull';
+import { getAutoPullState } from './utils/autoPullState';
 
 // Board components
 import { ControlBoardSidebar } from './components/control-board/ControlBoardSidebar';
@@ -91,19 +92,57 @@ import { PALSSChat } from './components/PALSSChat';
 import { ToastContainer } from './components/ui/Toast';
 import { PalssAiSystem } from './components/PalssAiSystem';
 import { resetAppState } from './utils/appState';
+import { PageErrorBoundary } from './components/PageErrorBoundary';
 
 // PALSS SYSTEM - Main Application Component
 export default function App() {
   const dataMode = getDataMode();
 
-  // エラーハンドリング
+  // エラーハンドリング（グローバル）
   useEffect(() => {
     const handleError = (event: ErrorEvent) => {
-      console.error('Global error:', event.error);
+      const authUser = getCurrentAuthUser();
+      const autoPullState = getAutoPullState();
+      console.error('[GLOBAL_ERROR]', {
+        message: event.error?.message || event.message,
+        stack: event.error?.stack,
+        path: window.location.pathname,
+        board: currentBoard,
+        view: currentView,
+        dataMode,
+        userId: authUser?.id,
+        lastPulledAt: autoPullState.tables.clients.lastPulledAt,
+      });
+      traceWiring('global.error', {
+        message: event.error?.message || event.message,
+        path: window.location.pathname,
+        board: currentBoard,
+        view: currentView,
+        dataMode,
+        userId: authUser?.id,
+      });
     };
     
     const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
-      console.error('Unhandled promise rejection:', event.reason);
+      const authUser = getCurrentAuthUser();
+      const autoPullState = getAutoPullState();
+      console.error('[GLOBAL_REJECTION]', {
+        reason: event.reason,
+        path: window.location.pathname,
+        board: currentBoard,
+        view: currentView,
+        dataMode,
+        userId: authUser?.id,
+        lastPulledAt: autoPullState.tables.clients.lastPulledAt,
+      });
+      traceWiring('global.rejection', {
+        reason: event.reason,
+        path: window.location.pathname,
+        board: currentBoard,
+        view: currentView,
+        dataMode,
+        userId: authUser?.id,
+      });
     };
     
     window.addEventListener('error', handleError);
@@ -113,7 +152,7 @@ export default function App() {
       window.removeEventListener('error', handleError);
       window.removeEventListener('unhandledrejection', handleUnhandledRejection);
     };
-  }, []);
+  }, [currentBoard, currentView, dataMode]);
   
   // デバッグ用: 初期化の確認
   useEffect(() => {
@@ -133,6 +172,8 @@ export default function App() {
   const [currentBoard, setCurrentBoard] = useState('sales');
   const [currentView, setCurrentView] = useState('home');
   const [isMinimized, setIsMinimized] = useState(false);
+  const [memberStatus, setMemberStatus] = useState<'idle' | 'loading' | 'ready' | 'missing' | 'error'>('idle');
+  const [memberIssues, setMemberIssues] = useState<string[]>([]);
   
   // ✅ Step 2: clientId State統一 - 6種類のstateを1つに集約
   // 削除: selectedAIClientId, selectedDirectionClientId, selectedSalesClientId, aiSystemClientId, aiOutputClientId
@@ -221,29 +262,39 @@ export default function App() {
 
     const unsubscribe = onAuthStateChange(async (authState) => {
       if (authState.loading) {
+        setMemberStatus('loading');
         return;
       }
 
       if (authState.isAuthenticated && authState.user) {
-        const profile = await getUserProfileByAuthUid(authState.user.id);
+        setIsLoggedIn(true);
+        setMemberStatus('loading');
 
-        if (!profile) {
-          console.warn('[AUTH] member profile not found for user', authState.user.id);
-          clearProfileFromAppState();
-          setIsLoggedIn(false);
+        const resolved = await resolveMemberContext(authState.user.id);
+        if (resolved.status === 'ready' && resolved.profile) {
+          syncProfileToAppState(resolved.profile);
+          applyUserRole(resolved.profile.role);
+          setMemberIssues([]);
+          setMemberStatus('ready');
+          startAutoPull();
           return;
         }
 
-        syncProfileToAppState(profile);
-        setIsLoggedIn(true);
-        applyUserRole(profile.role);
-        startAutoPull();
+        if (resolved.status !== 'ready') {
+          console.warn('[AUTH] member profile unresolved for user', authState.user.id, resolved);
+        }
+        clearProfileFromAppState();
+        stopAutoPull();
+        setMemberIssues(resolved.issues || (resolved.error ? [resolved.error] : []));
+        setMemberStatus(resolved.status);
         return;
       }
 
       clearProfileFromAppState();
       setIsLoggedIn(false);
       setIsClientRegistered(false);
+      setMemberStatus('idle');
+      setMemberIssues([]);
       stopAutoPull();
     });
 
@@ -354,6 +405,24 @@ export default function App() {
   }
 
   // Show client registration if logged in but not registered (for client users)
+  if (dataMode === 'supabase' && isLoggedIn && memberStatus !== 'ready') {
+    const message = memberStatus === 'loading'
+      ? 'メンバー情報を確認中です。しばらくお待ちください。'
+      : 'メンバー情報が見つかりません。membersテーブルを確認してください。';
+    return (
+      <div className="min-h-screen bg-background flex items-center justify-center p-6">
+        <div className="bg-card rounded-2xl border border-border p-8 max-w-lg w-full">
+          <p className="text-muted-foreground">{message}</p>
+          {memberIssues.length > 0 && (
+            <div className="mt-4 text-sm text-muted-foreground">
+              {memberIssues.join(' / ')}
+            </div>
+          )}
+        </div>
+      </div>
+    );
+  }
+
   if (isLoggedIn && !isClientRegistered && currentBoard === 'client') {
     return (
       <ClientRegistration 
@@ -888,6 +957,8 @@ export default function App() {
     setCurrentBoard('sales');
     setCurrentView('home');
     setUserRole('sales');
+    setMemberStatus('idle');
+    setMemberIssues([]);
     traceWiring('logout.done', { mode: dataMode });
   };
 
@@ -922,7 +993,9 @@ export default function App() {
         }}
       >
         <div className={isMaximized ? '' : 'max-w-[1440px] mx-auto'}>
-          {renderView()}
+          <PageErrorBoundary name={currentView} board={currentBoard}>
+            {renderView()}
+          </PageErrorBoundary>
         </div>
       </main>
 
diff --git a/src/utils/userProfile.ts b/src/utils/userProfile.ts
index c4973e4..910f168 100644
--- a/src/utils/userProfile.ts
+++ b/src/utils/userProfile.ts
@@ -23,6 +23,15 @@ export interface UserProfile {
   updatedAt?: string;
 }
 
+export type MemberContextStatus = 'ready' | 'missing' | 'error';
+
+export interface MemberContextResult {
+  status: MemberContextStatus;
+  profile?: UserProfile;
+  issues?: string[];
+  error?: string;
+}
+
 // ==============================
 // Get User Profile from Supabase
 // ==============================
@@ -219,6 +228,38 @@ export function validateProfile(profile: UserProfile | null): ProfileValidation
   };
 }
 
+// ==============================
+// Resolve Member Context
+// ==============================
+
+export async function resolveMemberContext(authUid: string): Promise<MemberContextResult> {
+  try {
+    const profile = await getUserProfileByAuthUid(authUid);
+    if (!profile) {
+      return {
+        status: 'missing',
+        issues: ['membersテーブルにプロファイルが見つかりません'],
+      };
+    }
+
+    const validation = validateProfile(profile);
+    if (!validation.valid) {
+      return {
+        status: 'missing',
+        profile,
+        issues: validation.issues,
+      };
+    }
+
+    return { status: 'ready', profile, issues: [] };
+  } catch (error) {
+    return {
+      status: 'error',
+      error: error instanceof Error ? error.message : String(error),
+    };
+  }
+}
+
 // ==============================
 // Get All Users (Admin)
 // ==============================
```

## 触ったファイル一覧
- `src/utils/userProfile.ts`
- `src/App.tsx`
