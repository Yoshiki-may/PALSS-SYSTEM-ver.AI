# REPORT — GLOBAL_STABILITY Phase6

## 目的
- LocalStorageキャッシュにバージョンを付与し、壊れたキャッシュでも安全に移行できるようにする。

## 原因（観測した事実）
- キャッシュ破損や旧スキーマが残ると、画面クラッシュの原因になる。

## 修正内容（ファイル別）
- `src/utils/cacheVersion.ts`
  - `ensureCacheVersion` を追加し、バージョン不一致時に移行を実行。
- `src/utils/clientData.ts`
  - `migrateClientCache` を追加し、clientsキャッシュを補完移行できるようにした。
- `src/core/infrastructure/persistence/localStorage/storage.ts`
  - `CACHE_VERSION` キーを追加。
- `src/App.tsx`
  - 起動時に `ensureCacheVersion` を実行。

## SSOT準拠チェック（正本・変換・キャッシュ）
- Supabaseが正本、LocalStorageは移行・補完できるキャッシュとして運用。

## 検証手順と結果
- 手順: `palss.cache.version` を削除し起動、clientsキャッシュが補完されることを確認。
- 結果: 未実行（手順のみ提示）。

## リスクとロールバック
- リスク: 初回起動時に移行処理が走る。
- ロールバック: `ensureCacheVersion` 呼び出しとキャッシュ移行ロジックを削除。

## 次フェーズ
- Phase7（SSOTルールdoc＋監査）

---

## git diff

```diff
diff --git a/src/App.tsx b/src/App.tsx
index ef4efe4..89dc255 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -93,0 +95,2 @@ import { resetAppState } from './utils/appState';
+import { ensureCacheVersion } from './utils/cacheVersion';
@@ -115,0 +156,5 @@ export default function App() {
+    ensureCacheVersion();
diff --git a/src/core/infrastructure/persistence/localStorage/storage.ts b/src/core/infrastructure/persistence/localStorage/storage.ts
index 9324597..9bb63b1 100644
--- a/src/core/infrastructure/persistence/localStorage/storage.ts
+++ b/src/core/infrastructure/persistence/localStorage/storage.ts
@@ -85,0 +86 @@ export const STORAGE_KEYS = {
+  CACHE_VERSION: 'palss.cache.version',      // キャッシュバージョン
diff --git a/src/utils/clientData.ts b/src/utils/clientData.ts
index 2260d22..df72da3 100644
--- a/src/utils/clientData.ts
+++ b/src/utils/clientData.ts
@@ -274,0 +292,121 @@ const scheduleClientsRefresh = () => {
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
```

## 触ったファイル一覧
- `src/utils/cacheVersion.ts`
- `src/utils/clientData.ts`
- `src/core/infrastructure/persistence/localStorage/storage.ts`
- `src/App.tsx`
