# REPORT — GLOBAL_STABILITY Phase3

## 目的
- Incremental Pullの取りこぼしとlastPulledAt汚染を防止し、初回Full Pull/同値取りこぼしゼロを保証する。

## 原因（観測した事実）
- `gt` 条件で `updated_at == since` の行が取得されず0件になる。
- lastPulledAtの不正値や未来値が混入すると差分取得が崩れる。
- 連続0件時の安全弁がなく、取りこぼしが続く可能性がある。

## 修正内容（ファイル別）
- `src/repositories/SupabaseRepository.ts`
  - `gt` → `gte` に変更（updated_at/created_atの同値取りこぼし防止）。
- `src/utils/autoPullState.ts`
  - lastPulledAtの妥当性チェック（未来値やパース不可を不正扱い）。
  - emptyPullsを追加し、連続0件の検知を可能化。
- `src/utils/autoPull.ts`
  - clientsのIncrementalで0件時に1回だけFull Pullへフォールバック。

## SSOT準拠チェック（正本・変換・キャッシュ）
- 差分取得はSupabase正本前提、LocalStorageはキャッシュ更新のみ。
- lastPulledAtは取得データの最大updated_atのみを保存。

## 検証手順と結果
- 手順: 同一updated_atの行がある状態でIncremental Pullを実行し、0件にならないことを確認。
- 手順: lastPulledAtに未来値/不正値を設定し、Full Pullにフォールバックすることを確認。
- 結果: 未実行（手順のみ提示）。

## リスクとロールバック
- リスク: gteで重複取得が発生する可能性（マージで上書き解決）。
- ロールバック: `gte` を `gt` に戻し、emptyPullsロジックを削除。

## 次フェーズ
- Phase4（members解決の単一化）

---

## git diff

```diff
diff --git a/src/repositories/SupabaseRepository.ts b/src/repositories/SupabaseRepository.ts
index e793be5..f73c5fb 100644
--- a/src/repositories/SupabaseRepository.ts
+++ b/src/repositories/SupabaseRepository.ts
@@ -127,7 +127,7 @@ class SupabaseTaskRepository implements ITaskRepository {
       .order('updated_at', { ascending: true });
     
     if (options?.since) {
-      query = query.gt('updated_at', options.since);
+      query = query.gte('updated_at', options.since);
     }
     
     if (options?.limit) {
@@ -227,7 +227,7 @@ class SupabaseApprovalRepository implements IApprovalRepository {
       .order('updated_at', { ascending: true });
     
     if (options?.since) {
-      query = query.gt('updated_at', options.since);
+      query = query.gte('updated_at', options.since);
     }
     
     if (options?.limit) {
@@ -334,7 +334,7 @@ class SupabaseCommentRepository implements ICommentRepository {
       .order('created_at', { ascending: true });
     
     if (options?.since) {
-      query = query.gt('created_at', options.since);
+      query = query.gte('created_at', options.since);
     }
     
     if (options?.limit) {
@@ -434,7 +434,7 @@ class SupabaseContractRepository implements IContractRepository {
       .order('updated_at', { ascending: true });
     
     if (options?.since) {
-      query = query.gt('updated_at', options.since);
+      query = query.gte('updated_at', options.since);
     }
     
     if (options?.limit) {
@@ -537,7 +537,7 @@ class SupabaseNotificationRepository implements INotificationRepository {
       .order('created_at', { ascending: true });
     
     if (options?.since) {
-      query = query.gt('created_at', options.since);
+      query = query.gte('created_at', options.since);
     }
     
     if (options?.limit) {
@@ -633,7 +633,7 @@ class SupabaseClientRepository implements IClientRepository {
       .order('updated_at', { ascending: true });
     
     if (options?.since) {
-      query = query.gt('updated_at', options.since);
+      query = query.gte('updated_at', options.since);
     }
     
     if (options?.limit) {
@@ -678,4 +678,4 @@ export class SupabaseRepositoryFactory implements IRepositoryFactory {
 }
 
 // Export singleton instance
-export const supabaseRepositoryFactory = new SupabaseRepositoryFactory();
\ No newline at end of file
+export const supabaseRepositoryFactory = new SupabaseRepositoryFactory();
diff --git a/src/utils/autoPull.ts b/src/utils/autoPull.ts
index abe658b..a297dab 100644
--- a/src/utils/autoPull.ts
+++ b/src/utils/autoPull.ts
@@ -15,6 +15,8 @@ import {
   setLastPulledAt,
   setLastFullPulledAt,
   setTableError,
+  incrementEmptyPulls,
+  resetTableState,
   shouldFullPull
 } from './autoPullState';
 
@@ -181,6 +183,12 @@ async function pullClients(repos: any, breakdown: any): Promise<number> {
         if (latestTimestamp) {
           setLastPulledAt(tableName, latestTimestamp);
         }
+      } else if (since) {
+        const emptyPulls = incrementEmptyPulls(tableName);
+        if (emptyPulls >= 1) {
+          console.warn(`[autoPull] ${tableName}: empty incremental pull; forcing full pull next time`);
+          resetTableState(tableName);
+        }
       }
       
       breakdown.clients = Math.round(performance.now() - t0);
diff --git a/src/utils/autoPullState.ts b/src/utils/autoPullState.ts
index a3a8d30..36dd93d 100644
--- a/src/utils/autoPullState.ts
+++ b/src/utils/autoPullState.ts
@@ -11,6 +11,7 @@ export interface TablePullState {
   lastPulledAt: string | null; // 最後に差分取得した時刻（ISO 8601）
   lastFullPulledAt: string | null; // 最後に全件取得した時刻（ISO 8601）
   lastError?: string; // 最後のエラー
+  emptyPulls?: number; // 連続0件の回数
 }
 
 // autoPull全体の状態
@@ -29,12 +30,12 @@ export interface AutoPullState {
 function getDefaultState(): AutoPullState {
   return {
     tables: {
-      clients: { lastPulledAt: null, lastFullPulledAt: null },
-      tasks: { lastPulledAt: null, lastFullPulledAt: null },
-      approvals: { lastPulledAt: null, lastFullPulledAt: null },
-      comments: { lastPulledAt: null, lastFullPulledAt: null },
-      contracts: { lastPulledAt: null, lastFullPulledAt: null },
-      notifications: { lastPulledAt: null, lastFullPulledAt: null }
+      clients: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
+      tasks: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
+      approvals: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
+      comments: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
+      contracts: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
+      notifications: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 }
     }
   };
 }
@@ -50,6 +51,14 @@ export function setAutoPullState(state: AutoPullState): void {
   storage.set(STATE_KEY, state);
 }
 
+function isValidTimestamp(value: string | null): boolean {
+  if (!value) return false;
+  const parsed = Date.parse(value);
+  if (Number.isNaN(parsed)) return false;
+  const now = Date.now();
+  return parsed <= now + 60000;
+}
+
 // テーブル別lastPulledAt取得
 export function getLastPulledAt(table: keyof AutoPullState['tables']): string | null {
   const state = getAutoPullState();
@@ -61,6 +70,7 @@ export function setLastPulledAt(table: keyof AutoPullState['tables'], timestamp:
   const state = getAutoPullState();
   state.tables[table].lastPulledAt = timestamp;
   state.tables[table].lastError = undefined;
+  state.tables[table].emptyPulls = 0;
   setAutoPullState(state);
 }
 
@@ -70,6 +80,7 @@ export function setLastFullPulledAt(table: keyof AutoPullState['tables'], timest
   state.tables[table].lastFullPulledAt = timestamp;
   state.tables[table].lastPulledAt = timestamp;
   state.tables[table].lastError = undefined;
+  state.tables[table].emptyPulls = 0;
   setAutoPullState(state);
 }
 
@@ -83,7 +94,21 @@ export function setTableError(table: keyof AutoPullState['tables'], error: strin
 // 状態リセット（Full Pullを強制）
 export function resetTableState(table: keyof AutoPullState['tables']): void {
   const state = getAutoPullState();
-  state.tables[table] = { lastPulledAt: null, lastFullPulledAt: null };
+  state.tables[table] = { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 };
+  setAutoPullState(state);
+}
+
+export function incrementEmptyPulls(table: keyof AutoPullState['tables']): number {
+  const state = getAutoPullState();
+  const current = state.tables[table].emptyPulls || 0;
+  state.tables[table].emptyPulls = current + 1;
+  setAutoPullState(state);
+  return state.tables[table].emptyPulls || 0;
+}
+
+export function resetEmptyPulls(table: keyof AutoPullState['tables']): void {
+  const state = getAutoPullState();
+  state.tables[table].emptyPulls = 0;
   setAutoPullState(state);
 }
 
@@ -95,5 +120,5 @@ export function resetAllTableStates(): void {
 // Full Pull判定
 export function shouldFullPull(table: keyof AutoPullState['tables']): boolean {
   const lastPulledAt = getLastPulledAt(table);
-  return lastPulledAt === null;
+  return !isValidTimestamp(lastPulledAt);
 }
```

## 触ったファイル一覧
- `src/repositories/SupabaseRepository.ts`
- `src/utils/autoPullState.ts`
- `src/utils/autoPull.ts`
