`src/docs/ssot-gate/TROUBLESHOOTING.md`

```md
# Troubleshooting — SSOT Gate（最短復旧）
Last updated: 2025-12-31

このファイルは、よく起きる詰まりを「最短で復旧」するための決定木です。

---

## 0) 最速の切り分け（最初に見る場所）
1) **Network**  
   - リクエストが出てるか（POST /clients、GET /clients）
   - Status（200/201/400/403）
2) **Console**  
   - PGRST204 / 42501 / TypeError 等
3) **Supabase SQL**  
   - 実際にDBに行が増えているか
   - members/org_id/role が揃っているか

---

## 1) PGRST204「列が存在しない」
例：
```json
{"code":"PGRST204","message":"Could not find the 'industry' column of 'clients'..."}
原因
create/update payload に含まれる列が DB に無い

対処（最短）
alter table public.clients add column if not exists industry text; のように列を追加

もしくはコード側で payload から該当キーを送らない

2) 42501「RLS違反」
例：

json
コードをコピーする
{"code":"42501","message":"new row violates row-level security policy for table \"clients\""}
原因
insert/update がRLSの with check / using を満たしていない

org_id/sales_rep_id の未セットが最多

対処（最短）
clients.org_id と clients.sales_rep_id が入っているか確認（SQL）

Salesのinsertは org_id = members.org_id かつ sales_rep_id=auth.uid を満たす必要がある

チェックSQL：

sql
コードをコピーする
select id,name,org_id,sales_rep_id,stage from public.clients order by created_at desc limit 10;
select id,email,role,org_id from public.members where id = auth.uid();
3) clientsが 0件になる（Networkは200なのに[]）
原因パターン
lastPulledAt / since が新しすぎて差分条件で全除外（以前のgt/gte問題）

org_id 条件で除外（Salesが他orgを見るのを防いでいる）

sales_rep_id/direction_rep_id のフィルタで除外

対処
since/lastPulledAt をユーザー/org単位にする（コード側）

DBの org_id/sales_rep_id を確認し、想定通りか見る

Supportで見えるならRLS/フィルタが原因と確定

4) Networkに clients リクエストが出ない
原因
dataMode が supabase になっていない

autoPull が起動していない

members/org未解決で早期returnしている

Networkフィルタで見えてない（Fetch/XHR）

対処
Consoleに Using Supabase mode があるか

autoPull Starting が出るか

NetworkをAllに戻す

5) 白画面（クラッシュ）
例：
Cannot read properties of undefined (reading 'substring')

原因
欠損データ（company等）を直参照して落ちる

state宣言前の参照（TDZ：currentBoard before initialization）

対処（最短）
エラーの stack 最上段のファイル/行を直す

Domain normalizer / cache migration を通す

ErrorBoundaryで“真っ白”を避ける（原因ログは必ず残す）

6) 「メンバー情報が見つかりません」「組織IDが設定されていません」
原因
members 行が無い / org_id がNULL

orgs テーブルが無い/空

RLSでmembersが読めない

対処
membersに org_id をセット（orgsのid）

Phase B適用時は members_select_own を必ず入れる

7) Directionが見えない（任命しても見えない）
原因
clients.direction_rep_id が directionの auth.uid になっていない

Direction role が members.role に入っていない

RLSが direction_rep_id 一致を要求している

対処
SQLで direction_rep_id を更新

sql
コードをコピーする
update public.clients set direction_rep_id = '<direction_uid>' where id='<client_id>';
8) client_events が増えない / update/deleteが通ってしまう
原因
insertポリシーが無い、actor_id/org_id一致条件を満たしていない

append-onlyトリガーが未適用

対処
Phase B の client_events_insert_visible を確認

トリガー確認

sql
コードをコピーする
select trigger_name from information_schema.triggers
where event_object_schema='public' and event_object_table='client_events';
yaml
コードをコピーする

9) client_events は増えるが clients.stage が更新されない
原因
updateが contract_status 等の別カラムに向いている

set_updated_at() が NEW を返しておらず更新が反映されない

対処
set_updated_at() の定義確認 → NEWを返す形に差し替え

stage更新は RPC（transition_client_stage）経由に統一

---

# 次のステップ
docs化が終わったら、次は **Direction任命のE2E**（Salesが任命→Directionで見える→更新→client_events）を潰していくのが最短ルートです。


