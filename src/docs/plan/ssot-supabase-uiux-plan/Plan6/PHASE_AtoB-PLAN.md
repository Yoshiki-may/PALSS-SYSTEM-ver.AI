# PHASE_A_PLAN.md — Phase A 完了判定 → 検証 → Phase Bへ進むためのゲートプラン
Date: 2025-12-31  
Scope: Supabase DB（public）＋ docs 正本化（SQL手順固定）  
Goal: Phase A を「完了した」と言える状態にする（Phase BのRLS本番寄せを安全に適用できる前提を揃える）

---

## 0. Phase Aの目的（再定義）
Phase Aは **“SSOTゲートを本番寄せで成立させるためのDB契約（schema）を揃え、実行順つきSQLとして docs に固定する”** フェーズ。  
Phase B（RLS）は Phase A が満たされていないと **確実に詰まる**（見えない/作れない/42501 連発）ので、ここで「DBの正本」を確定する。

---

## 1. Phase Aの完了条件（Go/No-Go Gate）
Phase Bに進むには、以下すべてが **YES** であること。

### A-1 テーブル存在
- [ ] `public.orgs` が存在
- [ ] `public.members` が存在
- [ ] `public.clients` が存在
- [ ] `public.client_events` が存在（※無ければPhase Aで作成）

### A-2 必須カラム（最小SSOTゲート契約）
#### members
- [ ] `members.id`（uuid） exists（= auth.users.id と同値運用）
- [ ] `members.role` exists（enum member_role）
- [ ] `members.org_id` exists（uuid）
- [ ] `members.role` が **NOT NULL**
- [ ] `members.org_id` が **NOT NULL**

#### clients（本番寄せ運用に必須）
- [ ] `clients.org_id` exists（uuid）
- [ ] `clients.sales_rep_id` exists（uuid）
- [ ] `clients.direction_rep_id` exists（uuid / nullable可）
- [ ] `clients.stage` exists（text or enum）
- [ ] `clients.industry` exists（text / nullable可）

#### client_events（append-only器）
- [ ] `client_events.org_id` exists（uuid）
- [ ] `client_events.client_id` exists（uuid）
- [ ] `client_events.event_type` exists（text）
- [ ] `client_events.actor_id` exists（uuid）
- [ ] `client_events.payload` exists（jsonb）
- [ ] `client_events.created_at` exists（timestamptz）

### A-3 データ整合（RLS適用後に“見えない地雷”を残さない）
- [ ] `members` の対象ユーザー（support/sales/direction）で `org_id` が NULL ではない
- [ ] `clients` の既存データで `org_id` が NULL の行がない（※本番寄せの推奨）
  - もし NULL が残るなら、**Phase BでSales/Directionに見えない**ため「見えないデータ」として扱うか、Phase Aで必ずバックフィルする

### A-4 docs 正本化（Phase Bが参照できる）
- [ ] `src/docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` が存在し、以下を含む
  - 実行順つきSQL（上から順にRun可能）
  - organizations参照は一切無く、org参照は `public.orgs` に統一
  - `contract_status` 依存は「存在する場合のみ同期」の安全版
  - NOT NULLは「補完 → NOT NULL」の安全版
  - 検証SQL（カラム一覧・サンプルSELECT）

---

## 2. Phase A 検証（SQL Editorで実行）
> ここを通ったら “Phase Aは完了” と判断する。  
> NGが出たら Phase Bへ進まず Phase Aの修正に戻る。

### 2-1 テーブル一覧
```sql
select table_name
from information_schema.tables
where table_schema='public'
order by table_name;
2-2 各テーブルのカラム一覧
sql
コードをコピーする
select table_name, column_name, data_type
from information_schema.columns
where table_schema='public'
  and table_name in ('orgs','members','clients','client_events')
order by table_name, ordinal_position;
2-3 members NOT NULL確認（NULLが残っていないこと）
sql
コードをコピーする
select
  count(*) filter (where org_id is null) as org_id_null,
  count(*) filter (where role is null) as role_null
from public.members;
2-4 clients org_id欠損確認（推奨）
sql
コードをコピーする
select count(*) as org_id_null
from public.clients
where org_id is null;
2-5 clients 代表行確認（org_id/sales_rep_id/stage/industry）
sql
コードをコピーする
select id, name, org_id, sales_rep_id, direction_rep_id, stage, industry, created_at, updated_at
from public.clients
order by created_at desc
limit 20;
2-6 client_events 代表行確認（存在＆列）
sql
コードをコピーする
select id, org_id, client_id, event_type, actor_id, created_at
from public.client_events
order by created_at desc
limit 20;
3. Phase Bへ進む判断（Go/No-Go）
Go（進んでOK）
2-1〜2-6がすべて通り、A-1〜A-4が満たされている

No-Go（Phase Aへ戻る）
organizations参照が残っている（docs/SQL内）

contract_status列が無いのに同期SQLが入っていて失敗する

membersにNULLが残ってNOT NULLが適用できない

clients.org_id が無く、Sales org制限が成立しない

client_eventsが存在しない/列不足で append-only 設計に入れない

4. Phase Bへ進むための「準備」（ここまで済んだらPhase B開始）
Phase A検証結果（SQLの出力）を REPORT — Phase A Verification として残す（docs/reports 推奨）

Phase BはRLS適用なので、アプリ側で「急に見えない」状態が出る
→ support/sales/direction の3アカウントでログイン検証を必ず行う

pgsql
コードをコピーする

```md
# PHASE_A_PROMPT.md — Codex用：Phase A（docs正本化）を完璧に仕上げる実行プロンプト
あなたはPALSS SYSTEMのDB設計/SSOT準拠のプロです。Phase Aを完了させてください。

## 入力（参照すべき前提）
- Phase Aは「DB契約を揃え、実行順SQLを docs に固定する」フェーズ
- organizations参照は禁止（org参照は public.orgs）
- `contract_status` が無い環境でも落ちない安全SQLにする
- NOT NULLは必ず「補完→NOT NULL」の順序
- UI/UX変更禁止、Figma参照禁止

## やること（順番固定）
1) `src/docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` を“実DBに確実に通る安全版”として完成させる
   - orgs保険（pgcrypto含む）
   - clients必要列（org_id, sales_rep_id, direction_rep_id, industry, stage）
   - stage補完（contract_statusは存在する場合のみ同期）
   - client_events作成/不足列追加（FKは orgs と clients）
   - members NULL補完→NOT NULL（roleは member_role enumに合わせる）
   - 検証SQLを添付（table/column/NULLカウント/サンプルselect）
2) `PHASE_A_PLAN.md` の完了条件（Go/No-Go）に合う内容になっていることを自己レビューし、REPORTに記載
3) `REPORT — Phase A`（日本語）を出力し、docsに残す（例：`src/docs/reports/REPORT_PHASE_A.md`）

## 出力（必須）
- REPORT — Phase A（日本語、目的/修正点/SQL適用順/検証手順/次Phase前提）
- git diff（省略禁止）
- 触ったファイル一覧

開始してください。
md
コードをコピーする
# PHASE_A_VERIFICATION.md — Phase A 検証確認（実行チェックリスト）
このファイルは「Phase Aを完了した」と言えるかを **あなたが手元で検証**するための手順書。

---

## A0. 検証準備
- Supabase Dashboard → SQL Editor を開く
- 実行前に現在のスキーマを控える（任意）
- `src/docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` のSQLを上から順にRun済みであること

---

## A1. テーブル存在確認（必須）
```sql
select table_name
from information_schema.tables
where table_schema='public'
order by table_name;
合格:

orgs / members / clients / client_events が存在

A2. カラム存在確認（必須）
sql
コードをコピーする
select table_name, column_name, data_type
from information_schema.columns
where table_schema='public'
  and table_name in ('orgs','members','clients','client_events')
order by table_name, ordinal_position;
合格:

members: id, role, org_id（role/org_idが存在）

clients: org_id, sales_rep_id, direction_rep_id, industry, stage が存在

client_events: org_id, client_id, event_type, actor_id, payload, created_at が存在

A3. members の NULL が残っていない（必須）
sql
コードをコピーする
select
  count(*) filter (where org_id is null) as org_id_null,
  count(*) filter (where role is null) as role_null
from public.members;
合格:

org_id_null = 0

role_null = 0

A4. clients の org_id が埋まっている（推奨）
sql
コードをコピーする
select count(*) as org_id_null
from public.clients
where org_id is null;
合格（推奨）:

org_id_null = 0

※ もし0でない場合：

Phase B適用後、Sales/Directionからそのclientが見えない
→ 「見えないデータ」として扱うのか、Phase Aでバックフィルするのか決める

A5. clients の代表行で stage/industry が崩れていない（必須）
sql
コードをコピーする
select id, name, org_id, sales_rep_id, direction_rep_id, stage, industry, created_at, updated_at
from public.clients
order by created_at desc
limit 20;
合格:

stage が NULL でない（lead等）

org_id が NULL でない（本番寄せ推奨）

industry が無くてもよい（NULL可）

A6. client_events の器が存在する（必須）
sql
コードをコピーする
select id, org_id, client_id, event_type, actor_id, created_at
from public.client_events
order by created_at desc
limit 20;
合格:

クエリが通る（テーブル/列が揃っている）

A7. Phase Bへ進む最終判定（Go/No-Go）
Go:

A1〜A6がすべて合格（A4は推奨だが、本番寄せなら0にするのが理想）
→　Phase Bへ以降

No-Go:

column不足、organizations参照、members NULL、clients org_id未整備などがある
→ Phase Aへ戻る