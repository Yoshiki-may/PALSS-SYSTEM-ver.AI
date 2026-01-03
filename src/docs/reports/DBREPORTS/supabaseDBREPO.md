PALSS SYSTEM — Supabase DB仕様書（完成版 / SSOT Gate + AI Hearing Portal）

Last updated: 2026-01-03
Status: Production-ready spec（SSOT Gate準拠）

0. 目的

PALSS SYSTEM を 壊れないSSOTとして運用するために、以下をDBで保証する：

**テナント境界（org）**と ロール権限（Sales/Direction/Support） をDBで強制

監査ログ（client_events）は append-only（改ざん不可）

契約前クライアントに対して、Salesが PALSS AI URLを発行し、

未登録・未ログインで要求定義チャットに回答できる

回答は クライアント（client_id）に紐づいてDBへ保存され

Salesダッシュボードへ戻す（レポート反映の素材としてSSOTに蓄積）

1. 基本原則（SSOT Gate）
1.1 SSOTの層

State（現在値）：clients（stage/owner/ai_url等）

Event（監査ログ）：client_events（append-only、変更の証跡）

External pre-login intake（契約前入力）：

client_ai_portals（発行URLのSSOT）

client_ai_submissions（回答原本のSSOT）

1.2 Append-only

client_events は INSERTのみ許可し、UPDATE/DELETEはトリガーで拒否

client_ai_submissions は “原本” として基本は INSERT-only（必要なら同じく禁止トリガー追加）

1.3 匿名導線の原則

未ログインユーザーは RLSでDB直書きをさせない

送信は Edge Function（service_role）経由で行う
→ anon権限を開放しない

2. スキーマ全体像（public）
2.1 コア（SSOT）

orgs：テナント

members：社内メンバー（auth.usersと1:1）

clients：クライアント（現在値）

client_events：監査ログ（append-only）

2.2 AI Hearing Portal（契約前導線）

client_ai_portals：発行URL管理（token_hash / 7日 / 1回 / revoke）

client_ai_submissions：回答原本（payload v1）

2.3 未統合（箱の可能性）

approvals / comments / contracts / notifications / tasks
現状は RLS/参照/責務が未確定のため、本番SSOTとしては “隔離 or 設計後編入” を推奨。

3. テーブル定義（確定）
3.1 orgs

id uuid PK

name text NOT NULL

created_at / updated_at

RLS推奨：authenticatedは自orgのみ参照（supportは全件）

3.2 members（auth.usersと1:1）

id uuid PK（auth.users.id参照 / ON DELETE CASCADE）

email text

role member_role NOT NULL

org_id uuid NOT NULL

auth_uid uuid UNIQUE（冗長になりやすいので将来整理候補）

created_at / updated_at

RLS

本人のみ SELECT

supportのみ全件 SELECT

3.3 clients（SSOTの現在値）

id uuid PK

name text NOT NULL

stage client_stage NOT NULL default 'lead'

sales_rep_id uuid FK members(id)

direction_rep_id uuid FK members(id)

linked_client_user_id uuid FK auth.users(id)（契約後ログイン運用で使用）

ai_url text NULL（旧方式の名残。token方式に完全移行したら将来廃止候補）

org_id uuid（本番では NOT NULL 推奨）

industry text NULL

created_at / updated_at

RLS（確定方針）

support：全件

sales：自orgのみ

direction：任命済みのみ（direction_rep_id = auth.uid）

3.4 client_events（監査ログ / append-only）

id uuid PK

client_id uuid FK clients(id) ON DELETE CASCADE

org_id uuid（本番では NOT NULL 推奨）

type client_event_type NOT NULL

actor_id uuid FK auth.users(id)

契約前の匿名イベントを許すため NULL許容推奨

ユーザー削除を通すため FKは ON DELETE SET NULL 推奨

payload jsonb NOT NULL default '{}'

created_at timestamptz NOT NULL default now()

event_type text NULL（typeと二重。廃止候補）

トリガー（確定）

UPDATE/DELETE禁止（append-only強制）

3.5 client_ai_portals（契約前URLのSSOT）

id uuid PK

org_id uuid NOT NULL FK orgs(id)

client_id uuid NOT NULL FK clients(id) ON DELETE CASCADE

token_hash text NOT NULL UNIQUE（平文tokenは保存しない）

issued_by uuid NULL FK auth.users(id) ON DELETE SET NULL

issued_at timestamptz NOT NULL default now()

expires_at timestamptz NOT NULL（発行から7日）

revoked_at timestamptz NULL（再発行時や無効化）

last_used_at timestamptz NULL

max_submissions int NOT NULL default 1（固定：1）

submission_count int NOT NULL default 0（0→1で消費）

制約

max_submissions=1

submission_count ∈ [0,1]

3.6 client_ai_submissions（回答原本SSOT）

id uuid PK

org_id uuid NOT NULL

client_id uuid NOT NULL

portal_id uuid NULL FK client_ai_portals(id)

created_at timestamptz NOT NULL default now()

respondent jsonb NOT NULL default '{}'（任意：氏名/メール等）

payload jsonb NOT NULL（v1固定）

payload v1（確定）

{
  "v": 1,
  "kind": "palss-chat",
  "messages": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}

4. Enum（確定）
4.1 member_role

sales | direction | editor | creator | support | client

4.2 client_stage

lead | first-appointment-scheduled | ai-url-issued | hearing-completed | proposal-preparing | proposal-meeting-scheduled | proposed | contracted | active | paused | lost | terminated

4.3 client_event_type（例）

client-created | stage-changed | sales-owner-changed | direction-owner-changed | support-owner-changed | ai-url-issued | hearing-completed | proposal-ready

5. SSOT Gate（RLS/関数）
5.1 権限判定関数（確定）

can_access_client(client_id)：support全件 / sales自org / direction任命済み

5.2 監査ログ（append-only）

block_client_events_mutation() により UPDATE/DELETE を拒否

5.3 注意：pgcrypto（extensionsスキーマ）

token生成で gen_random_bytes / digest を使う場合、SECURITY DEFINER SET search_path='public' だと見えなくなるため、
必ず extensions.gen_random_bytes / extensions.digest を明示する。

6. AI Hearing Portal（AIフロー：詳細）
6.1 全体フロー（E2E）
Step A：SalesがURL発行（契約前）

Salesが clients のクライアント詳細から「AI URL 発行」

DB RPC：rpc_issue_ai_portal(client_id) を呼ぶ

7日期限の portal を作成

clients.stage を ai-url-issued に更新（状態のズレ防止）

client_events に ai-url-issued を append

返却された token を使って URL を生成：
/hearing?token=...

Salesがクライアントへ送付（未登録・未ログインOK）

既に未使用の有効portalがある場合：issueは拒否される。
UIは自動で rpc_reissue_ai_portal にフォールバックし、旧portalをrevoke→新token発行。

Step B：クライアントがヒアリング（未ログイン）

クライアントが /hearing?token=... を開く

PALSSChatClientPage が最小レイアウトで PALSSChat を描画

“送信” ボタンで Edge Function を呼ぶ：ai-hearing-submit

Step C：Edge FunctionがSSOTへ保存（service_role）

Edge Function：ai-hearing-submit

token を sha256 → token_hash

client_ai_portals を検索し、以下を検証

revoked_at is null

expires_at > now()

submission_count < 1

競合に強い 1回消費（claim） を行う

UPDATE ... WHERE submission_count=0 で submission_count=1 / last_used_at=now()

client_ai_submissions に原本を INSERT（payload v1）

client_events に hearing-completed を append（actor_idはnullでも可）

戻り値：{ ok: true }

Step D：Sales側に反映（閲覧）

Salesダッシュボードは client_ai_submissions を参照して最新提出を表示

追加でAI要約（report化）を行う場合は以下推奨：

推奨設計（拡張）

client_ai_reports（report生成物）を append-only で追加

reportは「生成物」なので “原本（submissions）” と分離がSSOT的に強い

生成のトリガーは

Edge Function内で同期生成（簡易）

または別Function/Jobで非同期生成（本番推奨）

7. 運用仕様
7.1 URL期限（7日）

expires_at = issued_at + interval '7 days'

期限切れは再発行導線へ

7.2 1回のみ

submission_count を 0→1 にすることで消費

2回目は already used として拒否

7.3 再発行

rpc_reissue_ai_portal は

既存の未revoke portal を revoke

新しい portal を作成

イベント ai-url-issued を append（reissued=true）

7.4 JWT検証（Edge Function）

公開ページ（未ログイン）から呼ぶため、Edge Functionは

Verify JWT をOFF推奨
もしくは

Authorization: Bearer <anon key> を明示送信（運用負荷↑）

認可は token_hash が担保する（JWTは不要）

8. 検証（SQL）
8.1 発行確認（portals）
select id, client_id, expires_at, submission_count, revoked_at, issued_at
from public.client_ai_portals
order by issued_at desc
limit 10;

8.2 提出確認（submissions）
select id, portal_id, client_id, created_at, payload
from public.client_ai_submissions
order by created_at desc
limit 10;

8.3 監査確認（events）
select id, client_id, type, actor_id, created_at, payload
from public.client_events
where type in ('ai-url-issued'::client_event_type, 'hearing-completed'::client_event_type)
order by created_at desc
limit 20;

9. 本番化TODO（仕様として確定してよい項目）

clients.org_id / client_events.org_id を NOT NULL に寄せる（本番の整合性）

旧関数と新RPCを統一（EXECUTE剥奪 or 廃止）

client_events.event_type の廃止（type一本化）

未統合テーブル群を

隔離（revoke）してSSOT対象外にするか

org_id/client_id/RLS込みで統合するか決める

付録：実装コア（COPY用）
COPY THIS: rpc_issue_ai_portal / rpc_reissue_ai_portal の重要注意点（要点）

token生成は extensions.gen_random_bytes / extensions.digest を明示する
（search_pathがpublic固定でも壊れない）

COPY THIS: Edge Function（概念仕様）

token_hash検証（revoked/expired/used）

claim更新（submission_count=0条件付きUPDATE）

submissions insert（payload v1）

client_events append（hearing-completed）