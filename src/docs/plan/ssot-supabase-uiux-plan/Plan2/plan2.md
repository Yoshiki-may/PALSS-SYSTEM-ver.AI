# PLAN2.md — Supabase SSOT最終形態まで到達するための実装計画
Date: 2025-12-31  
Target: PALSS SYSTEM（Supabase + React/Vite）  
Scope: Supabase schema/RLS/seed、SSOT整合ドキュメント、DB型定義  
Reference: `src/docs/architecture/spec/PALSS_SYSTEM_SPEC_v0.2.md`, `src/docs/architecture/spec/SSOT_AI.md`  
Goal: **Supabaseで実行可能なSSOT準拠の最終仕様形態**をDB/ドキュメントに固定する  
Non-Goal: UI/UX変更、画面実装、Supabase運用の自動化

---

## 0. 背景
Plan1で「Supabase優先のDataMode」「members正本」「mock混在排除」を完了したため、  
Plan2では **Supabase側の仕様（schema/rls/seed）をSSOT仕様に整合**させる。

---

# Step 1 — Supabase SchemaをSSOT準拠に更新
## 目的
- `members` をSSOT正本として明文化
- ClientStage / ClientEvent / AI input ledger / AI output をDBに反映

## 実装要件（Must）
1) `members` テーブルをSSOT正本として定義  
2) `clients.contract_status` をSSOTのClientStageで固定  
3) `client_events`（append-only）テーブル追加  
4) `ai_input_ledger` / `ai_outputs` を仕様通り追加  
5) 既存のFK参照は `members` に統一（必要に応じて移行方針をコメント）

## 対象ファイル
- `src/supabase/schema.sql`

---

# Step 2 — RLSをSSOT仕様に合わせて更新
## 目的
- `members` 正本とorgスコープをRLSで一貫させる
- append-onlyテーブル（AI input ledger / client_events / ai_outputs）の更新/削除を抑止

## 実装要件（Must）
1) `members` 用RLSを追加  
2) 既存ポリシーの参照先を `members` に更新  
3) `client_events` / `ai_input_ledger` / `ai_outputs` のRLS追加  
4) append-only方針をSQLコメントとして明文化

## 対象ファイル
- `src/supabase/rls.sql`

---

# Step 3 — SeedとDB型定義を更新
## 目的
- Supabase seed/型定義をmembers/AI ledgerに合わせる

## 実装要件（Must）
1) `seed.sql` の users → members に置換  
2) `src/utils/database.types.ts` に新規テーブル型を追加  
3) 既存テーブルのrole/stage/status値がSSOTと矛盾しないように確認

## 対象ファイル
- `src/supabase/seed.sql`
- `src/utils/database.types.ts`

---

# Step 4 — SSOTドキュメントの整合
## 目的
- Supabase側のSSOT正本ルールをドキュメント化

## 実装要件（Must）
1) `SSOT_REGISTRY.md` にAI input ledger/AI outputs（Supabase側）の記載を追加  
2) Supabase優先/append-only/role正本の記述を明文化

## 対象ファイル
- `src/docs/ssot/SSOT_REGISTRY.md`

---

## Done条件（最終合格）
- schema.sqlに `members` / `client_events` / `ai_input_ledger` / `ai_outputs` が存在
- rls.sqlに新テーブルのRLSが追加され、orgスコープで統一
- seed.sqlとdatabase.types.tsが整合している
- SSOT_REGISTRY.mdがAI input ledger/AI outputを含む
