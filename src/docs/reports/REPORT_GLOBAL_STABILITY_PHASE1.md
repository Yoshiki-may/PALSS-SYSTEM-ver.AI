# REPORT — GLOBAL_STABILITY Phase1

## 目的
- Clientデータの形崩れ（undefined参照）を正規化で根絶し、LocalStorageキャッシュを安全に移行する。

## 原因（観測した事実）
- `convertDBClientToClientData` が `company.substring` を直呼びし、欠損時にクラッシュする。
- LocalStorageにsnake_caseや欠損フィールドが混入するとUIが落ちる。

## 修正内容（ファイル別）
- `src/utils/clientData.ts`
  - `normalizeClientRecord` を追加し、必須フィールド（id/name/company/createdAt/updatedAt/status）を補完。
  - `getNormalizedDBClients` を追加し、`getAllClients`/`getClientById` 入口でキャッシュ移行（欠損補完＋再保存）。
  - `convertDBClientToClientData` の `substring` を `slice` + フォールバックへ置換。

## SSOT準拠チェック（正本・変換・キャッシュ）
- Supabase → LocalStorage キャッシュの流れは維持。
- LocalStorageは正規化済みのdomain相当へ移行し、rawの崩れを吸収。

## 検証手順と結果
- 手順: localStorageのclientsに company欠損レコードを入れ、画面遷移時にクラッシュしないことを確認。
- 結果: 未実行（手順のみ提示）。

## リスクとロールバック
- リスク: 正規化時に欠損レコードが除外される可能性。
- ロールバック: `getNormalizedDBClients` を解除し、`convertDBClientToClientData` の変更を戻す。

## 次フェーズ
- Phase2（Repository入口統一）

---

## git diff

```diff
diff --git a/src/utils/clientData.ts b/src/utils/clientData.ts
index 2260d22..0fd2dce 100644
--- a/src/utils/clientData.ts
+++ b/src/utils/clientData.ts
@@ -160,7 +160,7 @@ export const clearAllClientData = () => {
 // ヘルパー関数 - LocalStorageとの統合
 export const getClientById = (id: string): ClientData | undefined => {
   // まずLocalStorageから新しく追加されたクライアントを探す
-  const dbClients = getDBClients();
+  const dbClients = getNormalizedDBClients();
   const dbClient = dbClients.find(c => c.id === id);
   
   if (dbClient) {
@@ -272,9 +272,102 @@ const scheduleClientsRefresh = () => {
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
 // LocalStorageのClient型をClientData型に変換
 function convertDBClientToClientData(dbClient: Client): ClientData {
-  const initials = dbClient.company.substring(0, 2).toUpperCase();
+  const safeCompany = dbClient.company || dbClient.name || '未設定';
+  const initials = safeCompany.slice(0, 2).toUpperCase();
   
   // notesから連絡先情報を抽出
   let email = '';
@@ -376,7 +469,7 @@ export const getAllClients = (): ClientData[] => {
   }
 
   // LocalStorageのクライアントを取得
-  const dbClients = getDBClients();
+  const dbClients = getNormalizedDBClients();
   
   // LocalStorageのクライアントをClientData形式に変換
   const dynamicClients = dbClients.map(convertDBClientToClientData);
```

## 触ったファイル一覧
- `src/utils/clientData.ts`
