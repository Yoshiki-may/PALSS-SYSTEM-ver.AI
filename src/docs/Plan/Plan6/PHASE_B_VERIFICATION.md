# PHASE_B_VERIFICATION.md — Phase B 検証確認（ロール別E2E + DB確認）
このファイルは Phase B（RLS本番寄せ）が正しく効いているかを **あなたが手元で検証**する手順書。

---

## B0. 検証準備
- Phase A が Go（PHASE_A_VERIFICATION.md）
- 以下のアカウントが作成済み：
  - support（demo@palss.com / role=support）
  - sales（sales@palss.com / role=sales / org_id=cc1…）
  - direction（direction@palss.com / role=direction / org_id=cc1…） ※まだなら作成
- Salesが任命できるよう、directionユーザーの `members.id` を把握しておく

---

## B1. DB側：ポリシー存在確認（SQL Editor）
> Supabase SQL Editor（service role）なのでここは見える。ポリシーの“定義”を確認する。

```sql
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('members','orgs','clients','client_events')
order by tablename, policyname;
合格:

clients: select/insert/update のポリシーが想定どおり存在

client_events: select/insert だけ存在（update/deleteが無い）

members: select own + support all

orgs: select policy（必要なら）

B2. アプリ側：Supportの動作確認（最重要）
B2-1 Supportでログイン
期待：

全クライアントが見える（org関係なく）

新規クライアント追加が成功する

ステージ変更が成功する

B2-2 Supportで “別orgのダミー” が見えるか（できれば）
SQL Editorで別orgを作って client を作ってみる（任意）

Supportで見えること

B3. アプリ側：Salesの動作確認（本番寄せの本命）
B3-1 Salesでログイン
期待：

自分org（members.org_id）以外のクライアントが見えない

新規クライアント追加が成功し、作成後に一覧へ即反映＆リロードで残る

B3-2 別orgクライアントが見えない確認（強テスト）
SQL Editorで別orgを作成し、そのorg_idで clients をinsert（service role）

Sales画面で見えないことを確認

B4. アプリ側：Directionの動作確認（“任命された時だけ”の本命）
B4-1 Directionでログイン（任命前）
期待：

クライアント一覧が空（または任命済みのみ）

B4-2 Salesで任命（direction_rep_id をセット）
Salesで特定クライアントに direction_rep_id を directionのauth.uidで設定（UI or SQL）

期待：

Directionでログインすると、そのクライアントだけ見える

B4-3 Directionでステージ変更
期待：

任命済みクライアントのステージ変更は成功

任命されていないクライアントの更新は失敗（RLSで拒否、42501/403相当）

B5. client_events（append-only）検証
B5-1 insertが残る
create/stage/assign を行った後に SQLで確認：

sql
コードをコピーする
select event_type, actor_id, client_id, org_id, created_at
from public.client_events
order by created_at desc
limit 50;
合格:

client-created / stage-changed / direction-assigned などが増えている

B5-2 update/delete ができない
（SQL Editorはbypassするのでアプリから確認が理想）

アプリ側（authenticated）で update/delete が失敗すること

もしくはトリガーを入れているなら SQLでも拒否される

B6. 合否判定
合格:

Supportは全件可視＋操作可

Salesは自orgのみ可視＋作成可

Directionは任命済みのみ可視＋更新可

client_eventsはappend-onlyが守られている（insertのみ）

不合格:

Salesが他orgを見てしまう

Directionが任命前に見えてしまう

create/updateがRLSで拒否される（org_idやsales_rep_id付与が欠けている可能性）

client_eventsのupdate/deleteが通ってしまう（ポリシー/トリガー不足）