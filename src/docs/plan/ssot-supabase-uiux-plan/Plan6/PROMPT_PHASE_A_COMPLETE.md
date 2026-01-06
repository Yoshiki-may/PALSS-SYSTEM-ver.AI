# PROMPT_PHASE_A_COMPLETE.md — Phase Aを一貫して完了させるCodex実行プロンプト（日本語）
以下を Codex にそのまま貼り付けて実行してください。

---

あなたはPALSS SYSTEMのDB設計・SSOT準拠のプロです。  
`PHASE_A_PLANNING.md` に従い、Phase A（DB前提整備＋docs固定）を **省略せず** 完了してください。  
このPhaseでは **RLSは適用しない**（Phase Bで実施）。UI/UXは変更しない。Figma参照禁止。

## 目的（Phase A）
- `clients/client_events/members/orgs` のDB契約を本番寄せSSOTゲートに必要な形へ揃え、
- 実行順つきSQLとして `src/docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` を完成させる。

## 絶対条件
- 推測でSQLを書かない：まず schema introspection を行い、存在しない列/テーブル参照を作らない
- `organizations` 参照は禁止：orgの参照先は `public.orgs`
- NOT NULL は「NULL補完→SET NOT NULL」の順番で安全に
- `member_role` enum を尊重し、role補完は必ず `::member_role` を付ける
- 最後に `REPORT — Phase A`（日本語）＋ `git diff`（省略禁止）＋ 検証手順を出す

---

# 作業手順（順番固定）
## Step A-1: schema introspection（真実の取得）
以下のSQLを docs に“確認用”として記載し、必要な差分を確定せよ：
- publicテーブル一覧
- clients/members/client_events/orgs のカラム一覧
- clients_stage_check 等の制約確認
- client_events の参照先FK確認

この結果を踏まえ、以降のSQLを「この環境で必ず通る形」に調整すること。

## Step A-2: orgs の保険
- orgs が無ければ作る（IF NOT EXISTS）
- 以後、client_events.org_id の参照先は必ず orgs(id)

## Step A-3: clients の契約整備
- 以下が無ければ add column if not exists で追加：
  - org_id uuid
  - sales_rep_id uuid
  - direction_rep_id uuid
  - industry text
  - stage text（運用する場合）
- stage:
  - stage列が無ければ追加
  - stageがNULLなら 'lead' で補完
  - contract_status列が存在する場合のみ、stageがNULLのときに同期（存在チェックDO $$ で安全に）
  - default 'lead'
  - stage許可値チェックは既存運用値に合わせて docs に入れる（conname重複チェック付き）

## Step A-4: client_events の契約整備（append-only器）
- client_events が無ければ作成（orgs参照、clients参照）
- 既存がある場合は不足列を追加（IF NOT EXISTS）
- payloadはjsonb推奨、created_atはtimestamptz default now()

## Step A-5: members のNULL補完→NOT NULL
- org_idがNULLの行は既存demo orgに寄せる（開発用）
- roleがNULLの行は 'sales'::member_role などで補完（enum値は実在するもの）
- 補完後に org_id/role を SET NOT NULL

## Step A-6: 検証SQLをdocsに添付
- 各テーブルのカラム確認SQL
- clientsのサンプルSELECT（org_id/sales_rep_id/stage/industry）
- membersのサンプルSELECT（role/org_id）
- client_eventsのサンプルSELECT

---

# 出力（必須）
1) `REPORT — Phase A`（日本語）
   - 目的
   - 変更したdocsの要点
   - 実行順（SQLのRun順）
   - 検証手順（SQL Editorで何をRunするか）
   - Phase Bへ渡す前提
2) `git diff`（省略禁止）
3) 触ったファイル一覧

---

# 実装開始
`src/docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` を Phase Aの完全版として作成/更新し、上記をすべて満たして完了してください。
