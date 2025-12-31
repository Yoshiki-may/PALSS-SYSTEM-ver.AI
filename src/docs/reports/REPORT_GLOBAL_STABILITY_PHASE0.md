# REPORT — GLOBAL_STABILITY Phase0

## 目的
- 白画面時の初期例外を必ず捕捉し、ページ単位でフェイルセーフ表示にする。

## 原因（観測した事実）
- グローバル例外はログ出力があるが、ページ単位のフェイルセーフがなく真っ白になりうる。

## 修正内容（ファイル別）
- `src/App.tsx`
  - グローバル例外捕捉のログに `board/view/dataMode/userId/lastPulledAt` を付与し、`[GLOBAL_ERROR]` / `[GLOBAL_REJECTION]` で統一。
  - `PageErrorBoundary` をページ単位で適用。
- `src/components/PageErrorBoundary.tsx`
  - ページ単位のErrorBoundaryを追加（最小のフェイル表示）。

## SSOT準拠チェック（正本・変換・キャッシュ）
- 変更なし（観測・フェイルセーフのみ）。

## 検証手順と結果
- 手順: 任意ページで例外が発生した際に `[GLOBAL_ERROR]` が出ること、ページが真っ白にならないことを確認。
- 結果: 未実行（手順のみ提示）。

## リスクとロールバック
- リスク: ErrorBoundaryのフォールバック表示が増える可能性。
- ロールバック: `src/components/PageErrorBoundary.tsx` の削除と `src/App.tsx` のラップ解除。

## 次フェーズ
- Phase1（Client正規化＋キャッシュ移行）

---

## git diff

```diff
diff --git a/src/App.tsx b/src/App.tsx
index ef4efe4..690db9c 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -8,12 +8,13 @@ import { QAPanel } from './components/dev/QAPanel';
 // Utils and initialization
 import { initializeOnce } from './utils/seedInitializer';
 import { LandingPage } from './components/LandingPage';
-import { initializeAuthListener, onAuthStateChange, signOut } from './utils/auth';
+import { getCurrentAuthUser, initializeAuthListener, onAuthStateChange, signOut } from './utils/auth';
 import { getCurrentUser } from './utils/mockDatabase';
 import { clearProfileFromAppState, getUserProfileByAuthUid, syncProfileToAppState } from './utils/userProfile';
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
@@ -922,7 +961,9 @@ export default function App() {
         }}
       >
         <div className={isMaximized ? '' : 'max-w-[1440px] mx-auto'}>
-          {renderView()}
+          <PageErrorBoundary name={currentView} board={currentBoard}>
+            {renderView()}
+          </PageErrorBoundary>
         </div>
       </main>
 
```

## 触ったファイル一覧
- `src/App.tsx`
- `src/components/PageErrorBoundary.tsx`
