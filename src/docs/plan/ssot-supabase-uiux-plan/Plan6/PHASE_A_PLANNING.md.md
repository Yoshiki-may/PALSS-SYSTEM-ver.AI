# PHASE_A_PLANNING.md — SSOTゲート本番寄せ（Phase A）プランニング
Date: 2025-12-31  
Scope: Supabase DB（publicスキーマ）差分の“安全な確定”＋docs固定  
Goal: Phase B（RLS本番寄せ）へ進める前提として、**DBの契約（schema）を確実に揃える**。  
Non-goal: UI/UX変更、Figma参照、RLS適用（Phase Bで実施）

---

## 0. Phase Aの目的（何を終わらせるか）
Phase Aは「SSOTゲートを本番寄せで成立させるためのDB前提を整え、docsに正本SQLとして固定する」フェーズ。

**このフェーズで“必ず揃える”もの**
- `clients`：org/担当/ステージ/業種を表現でき、アプリが送るpayloadと矛盾しない
- `client_events`：append-onlyの監査ログを残せる（FKは `orgs` を参照）
- `members`：org_id/role が NULL にならない（SSOT Gateの前提）
- `orgs`：members.org_id が参照できる（organizationsは使わない）

---

## 1. 現状の事実（あなたの環境で確認済みの前提）
- `public.orgs` が存在し、demoメンバーの `members.org_id` はセット済み
- `public.clients` に `org_id` は追加済み（取得レスポンスで確認済み）
- `public.client_events` は存在する可能性があるが、定義は揺れている（要確認）
- `public.members` は `id=auth.users.id` を参照する設計で動いている（members_id_fkey→auth.users 確認済み）
- `PGRST204`（industry列が無い）を経験済み → schema差分が実害として顕在化した

---

## 2. Phase Aの成果物（Deliverables）
### 2.1 docs（必須）
- `src/docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md`
  - **実DBに完全整合するSQL**
  - Supabase SQL Editorで **上から順に実行できる**形式
  - 失敗しないための安全策（IF NOT EXISTS / 存在チェック / NULL補完→NOT NULL）込み
  - 実行後の検証SQL（カラム一覧、サンプルSELECT）を含む

### 2.2 REPORT（必須）
- `REPORT — Phase A`
  - 目的
  - 事実（現状のschema差分・過去エラー）
  - 追加/修正したSQLの要点（なぜ必要か）
  - 検証手順（SQL Editorで何をRunするか）
  - 次のPhase Bに渡す前提（RLS設計の入力条件）

---

## 3. Phase Aの作業分解（順番固定）
### A-1) “真実”の取得（schema introspection）
目的：推測でSQLを書かない。存在しない列/テーブル参照を作らない。

- publicテーブル一覧を取得（clients, client_events, members, orgs）
- 各テーブルのカラム一覧を取得
- 重要制約（FK/NOT NULL/enum/constraint）を確認

**Done(A-1)**: どの列が既にあり、何が足りないかが確定する

---

### A-2) orgsの保険（FK整合の基盤）
目的：`client_events.org_id` の参照先を `orgs` に統一する（organizations参照禁止）

- `orgs` が無ければ作成（IF NOT EXISTS）
- 既存運用に影響しない（create only）

**Done(A-2)**: orgsが確実に存在し、参照先が固定される

---

### A-3) clientsの契約を揃える（列不足で落ちない）
目的：PGRST204を二度と出さない。アプリのSSOTゲートpayloadが通るDBにする。

最低限揃える列（無ければ追加）：
- `org_id uuid`
- `sales_rep_id uuid`
- `direction_rep_id uuid`
- `industry text`
- `stage text`（運用するなら）
  - stageが無い場合は追加し、既存データをNULL補完
  - もし `contract_status` が存在するなら初期同期（存在チェックしてから）
  - `stage` 既定値 'lead'
  - 可能なら `clients_stage_check` を付ける（実運用値に合わせる）

**Done(A-3)**: create/update payloadが列不足で落ちない

---

### A-4) client_eventsの契約（append-onlyの器を確実にする）
目的：create/stage/assign の監査ログが必ず残せる器を作る。

- client_eventsが無ければ作成
- 既にあれば不足列を追加（IF NOT EXISTS）
- FKは `orgs(id)` と `clients(id)` を参照
- payloadは `jsonb` を推奨

**Done(A-4)**: client_eventsが確実に存在し、必要列が揃う

---

### A-5) membersの前提を固める（NULL→補完→NOT NULL）
目的：アプリが org_id/role を必須として動くため、membersが欠けないようにする。

- `members.org_id` が NULL の行を補完（開発用に既存demo orgへ寄せる）
- `members.role` が NULL の行を補完（enum member_roleに合わせる）
- その後に `SET NOT NULL`

**Done(A-5)**: 「メンバー情報が見つからない」「組織IDが設定されていません」が出ない

---

### A-6) 検証SQLを docs に添付（実行後に即確認）
- 各テーブルのカラム一覧
- clientsのサンプルSELECT（org_id/sales_rep_id/stage/industry）
- membersのサンプルSELECT（role/org_id）
- client_eventsのサンプルSELECT

**Done(A-6)**: Phase A適用の成否を即確認できる

---

## 4. Phase A 完了条件（Acceptance）
- `clients` に org_id / sales_rep_id / direction_rep_id / industry が存在する
- `stage` を運用するなら、stageが存在し default/補完が定義されている
- `client_events` が存在し、orgs参照で作成可能になっている（organizations参照は禁止）
- `members.org_id/role` が NOT NULL になっている（適用前に補完済み）
- `src/docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` が **“この環境で実行可能”**なSQLとして完成している

---

## 5. Phase Bへ渡す前提（次に何ができるか）
- Phase Bでは `clients/client_events` に RLS を本番寄せで適用する
- そのために `clients.org_id` と `members.org_id` が存在することが必須
- Support/Sales/Direction の role 判定は members.role を正本にする
