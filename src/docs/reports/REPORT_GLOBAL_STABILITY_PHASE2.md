# REPORT — GLOBAL_STABILITY Phase2

## 目的
- Clientsの取得/作成入口をRepository経由に統一し、UI側への例外伝播を防ぐ。

## 原因（観測した事実）
- Repository呼び出しで例外が発生するとUIまで伝播する恐れがある。
- 取得/作成の入口が揺れるとSSOT準拠が崩れやすい。

## 修正内容（ファイル別）
- `src/utils/clientData.ts`
  - `safeRepoCall` を追加し、Repository呼び出しを data/error で扱う。
  - `refreshClientsFromRepository` / `addClient` の呼び出しを安全化。
  - `addClient` のキャッシュ更新時に正規化済みの一覧を利用。

## SSOT準拠チェック（正本・変換・キャッシュ）
- Supabase取得時はRepository経由 → 正規化 → LocalStorageキャッシュへ更新。
- UI側は例外で落ちないように `null` を返して制御。

## 検証手順と結果
- 手順: Supabaseモードで clients 取得/作成が失敗した場合にUIが落ちないことを確認。
- 結果: 未実行（手順のみ提示）。

## リスクとロールバック
- リスク: Repositoryエラー時にログのみで気づきにくい可能性。
- ロールバック: `safeRepoCall` 導入前の try/catch 直呼びに戻す。

## 次フェーズ
- Phase3（Incremental Pull恒久修正）

---

## git diff

```diff
diff --git a/src/utils/clientData.ts b/src/utils/clientData.ts
index 2260d22..b984a32 100644
--- a/src/utils/clientData.ts
+++ b/src/utils/clientData.ts
@@ -163 +163 @@ export const getClientById = (id: string): ClientData | undefined => {
+  const dbClients = getNormalizedDBClients();
@@ -236,0 +237,9 @@ const mapRepoClientToDBClient = (client: any): Client => {
+const safeRepoCall = async <T>(action: () => Promise<T>): Promise<{ data: T | null; error?: string }> => {
+  try {
+    return { data: await action() };
+  } catch (error) {
+    const message = error instanceof Error ? error.message : String(error);
+    return { data: null, error: message };
+  }
+};
+
@@ -240 +249,9 @@ const refreshClientsFromRepository = async (): Promise<void> => {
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
@@ -274,0 +292,92 @@ const scheduleClientsRefresh = () => {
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
@@ -379 +489 @@ export const getAllClients = (): ClientData[] => {
+  const dbClients = getNormalizedDBClients();
@@ -1035 +1145,5 @@ export const addClient = async (
-    const created = await repo.createClient(payload as any);
+    const result = await safeRepoCall(() => repo.createClient(payload as any));
+    if (!result.data) {
+      throw new Error(result.error || 'Failed to create client');
+    }
+    const created = result.data;
@@ -1046 +1160 @@ export const addClient = async (
+    const clients = getNormalizedDBClients();
```

## 触ったファイル一覧
- `src/utils/clientData.ts`
