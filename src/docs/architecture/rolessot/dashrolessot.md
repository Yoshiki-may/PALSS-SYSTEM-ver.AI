PALSS SYSTEM — Dashboards / Assignments / Authority SSOT（確定版 v1.0）

Last updated: 2026-01-06 (JST)
Status: Final（Supabase実装→安定後にUI/UX改善へ）
イベントtypeの正本は src/docs/ssot/events/SSOT_EVENT_CATALOG.md（DB実測）とする。
本書の記述が矛盾する場合は Event Catalog を優先する。


1. 目的

PALSS SYSTEM の ダッシュボード権限（UI） と データ権限（DB/RLS） を、同じSSOTに揃えて運用崩壊を防ぐ。
特に以下を“確定”として固定する：

ロールは 単数 で統一（support/editor/creator 等）

members.role がSSOT（唯一の真実）

Clientへの担当（アサイン）は clientsテーブルの主担当カラムで管理（v1）

direction 担当変更は Salesが1回目までOK / 2回目以降はSupport承認フロー必須

将来のユーザー作成は supportのみがrole指定で作成できる（User SSOT GATE）

2. 用語とSSOT
2.1 ロール（SSOT: public.members.role）

社内

sales

direction

support（役員含む：会社状況の俯瞰と最終権限）

editor

creator

社外

client

ロール名は単数に統一する（UIルート名や画面名は別でもよい）。

2.2 エンティティ命名（推奨の整合）

Concept（仕様/UI/会話）：Client（単数概念）

DB Table（集合）：clients（複数集合）

2.3 SSOTの優先順位

public.members.role（誰が何者か）

public.clients.*_rep_id（誰がどのClient担当か）

public.client_events（履歴：append-onlyの監査ログ）

public.direction_change_requests / public.user_provision_requests（承認・作成の監査）

3. ダッシュボード構成（権限と役割）

ダッシュボードは「UIの見え方」。実データ保護はRLSが最終防衛線。

3.1 社内ダッシュボード
A) Sales Dashboard（role=sales）

自分担当Client（clients.sales_rep_id = auth.uid()）の一覧と管理

リード作成、基本情報更新、ステージ進行（範囲はRLSで制御）

direction 任命/変更（※変更は回数制限あり：後述）

B) Direction-Clients Dashboard（role=direction）

自分が任命されたClient（clients.direction_rep_id = auth.uid()）の一覧と管理

制作体制の構築：editor / creator のアサイン（自分担当Clientのみ）

進行状況、課題、次アクションの管理（社内のディレクション視点）

C) Support Dashboard（role=support）※役員ダッシュボード

全Client横断の可視化（会社状況の俯瞰）

ロール別の稼働・進行・停滞を把握（KPI/カードの母艦）

最終権限：

アサイン上書き

direction 変更の承認/却下

ユーザー作成（User SSOT GATE）

D) Editor Dashboard（role=editor）

アサインされたClientのみ閲覧（clients.editor_rep_id = auth.uid()）

編集タスク、素材、チェック、納品など制作ライン

E) Creator Dashboard（role=creator）

アサインされたClientのみ閲覧（clients.creator_rep_id = auth.uid()）

撮影/制作、素材、投稿準備など制作ライン

3.2 社外ダッシュボード
F) Clients-Direction Dashboard（role=client）

クライアント自身の情報のみ閲覧

“ディレクション視点で整形した情報（進行/依頼/成果）” を社外に提供

注意：

direction-clients（社内）＝DirectionがClient群を見る

clients-direction（社外）＝ClientがDirection用に整形された情報を見る
同じ語が混じっても意味は別。命名衝突に注意。

4. アサインの持ち方（v1：主担当方式）
4.1 v1（最短・運用が壊れない）

clients に役割ごとの 主担当（1名） を持つ：

clients.sales_rep_id

clients.direction_rep_id

clients.editor_rep_id（追加）

clients.creator_rep_id（追加）

support は原則アサイン対象ではない（全体俯瞰＋最終権限のため）。

4.2 v2（将来拡張：複数アサイン）

複数人編集・チーム運用が必要になったら、N:N 中間テーブルへ拡張：

client_assignments(client_id, member_id, role, is_primary, ...)

v1を壊さずにv2に移行できるように、まずは v1 をSSOTとして確立する。

5. アサイン付与/変更の権限（Authority SSOT）
5.1 権限マトリクス（確定）
操作対象	sales	direction	support	editor/creator	client
sales_rep_id の変更	✖︎（原則不可／移管申請）	✖︎	✅（上書き可）	✖︎	✖︎
direction_rep_id 初回設定	✅（自分担当Clientのみ）	✖︎	✅	✖︎	✖︎
direction_rep_id 変更（1回目）	✅（自分担当Clientのみ）	✖︎	✅	✖︎	✖︎
direction_rep_id 変更（2回目以降）	✖︎（承認フロー必須）	✖︎	✅（承認→適用）	✖︎	✖︎
editor_rep_id / creator_rep_id の変更	✖︎	✅（自分担当Clientのみ）	✅（上書き可）	✖︎	✖︎

ポイント：

UIでボタンを隠すだけではなく、DBで禁止/許可を強制する

editor/creatorが自分で担当を書き換えるのは禁止（権限奪取防止）

supportは“見れる＋整えられる”最終権限（ただし監査ログは必須）

6. 重要ルール：SalesによるDirection変更（回数制限＋承認フロー）
6.1 仕様（確定）

clients.direction_rep_id の変更は 回数で制御

clients.direction_change_count（int, default 0）を追加

NULL → 値（初回セット）：カウント増やさない

A → B（変更）：+1

Salesが直接変更できるのは 1回目の変更まで（count=0の変更）

2回目以降（count>=1）は support承認フロー経由のみ

6.2 承認フロー（SSOT: direction_change_requests）

Sales：自分担当Clientに対して 変更申請を作成

Support：申請を 承認/却下

承認時：

clients.direction_rep_id を更新（support権限で適用）

client_events に append-only 記録（監査）

7. 監査ログ：client_events（append-only）

現在の client_events（確認済み）

id uuid NOT NULL

client_id uuid NOT NULL

type USER-DEFINED（enum） NOT NULL

payload jsonb NOT NULL

created_at timestamptz NOT NULL

actor_id uuid NULL（ただし監査のため原則入れる）

org_id uuid NULL（推奨：常に入れる）

event_type text NULL（推奨：可読ラベルとして入れる）

確定方針

“重要操作（アサイン/承認/ユーザー作成等）”は必ず client_events に残す

type は enum のため、利用する値は SSOT Event Catalog（CONFIRMED）に列挙されたものに限る（例：direction-owner-changed）。
※ DBには過去の誤追加による未承認typeが存在し得るが、現行運用では使用禁止（INSERTはDBトリガーで拒否）。

8. User SSOT GATE（supportのみがrole指定でユーザー作成）
8.1 ゴール（確定）

今後のユーザー作成は supportダッシュボードからのみ（role指定）

“auth.users作成”と“members付与”のズレ（role誤設定/未作成）を根絶

作成の全履歴をSSOTとして残す

8.2 推奨実装（最も安全）

Support UI → Edge Function（Admin API）

呼び出し元が support か検証（JWT→members）

Admin APIで auth user 作成（招待/パスワード）

public.members を org_id + role 指定で upsert

user_provision_requests に監査ログ（requested/created/failed）

DB単体では auth.users の作成ができないため、Edge Functionが唯一の正規ルートになる。

9. 実装順序（UI/UX変更は“この後”）
9.1 Supabase側（先に完了させる範囲）

members.role を単数ロールで確定（support/editor/creator含む）

clients に editor_rep_id / creator_rep_id 追加（v1主担当方式）

direction_change_count + “Sales1回目までOK” ガードトリガー

direction_change_requests + support承認で適用（+ client_events記録）

client_events.type enum 許可値棚卸し → 必要値追加

user_provision_requests（User SSOT GATEの監査テーブル）＋RLS

9.2 UI/UX変更プラン（後工程）

Supabaseのメールアドレス/認証/権限/RLS/承認フローが安定してから
Support（役員）中心にUI/UX改善プランを提案する（この順序で進める）

10. 不変条件（運用のガードレール）

UIの出し分け＝便利機能 / セキュリティではない（最終的にRLSで守る）

client_events は append-only（更新/削除しない方針）

editor/creator は自己アサイン変更不可（奪取防止）

support は最終権限（ただし重要操作は必ずログ）