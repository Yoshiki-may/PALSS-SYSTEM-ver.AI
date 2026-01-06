1) 今回やったこと全部まとめ（Phase A→B + Direction E2E）
1-1. 目的（再掲）

「新規クライアント追加＝SSOTゲート」を本番寄せするために、Supabase を正本として

作れる（INSERT）

見える（SELECT）

更新できる（ステージ変更など UPDATE）

監査ログが残る（client_events append-only）

権限が正しく効く（RLS）

を成立させる。

1-2. Phase A（DB契約）・Phase B（RLS本番寄せ）の確定（前提の“正”）

あなたのメモで確定していたものを前提として進行（Phase A/B は “Go 判定”済み）。

1-3. 新規で出た致命課題と解決（今回の作業の核）
A) Auth UI でユーザー作成が落ちる（Database error creating new user）

原因（構造）

auth.users 作成時に走る自動作成トリガーが members に行を作る

そこで members.org_id / role の NOT NULL 要件を満たせず失敗しうる

暫定解（E2Eを進めるための最短）

members.org_id に default を付与（既定 org = cc1dbc44-49be-4c47-99db-8c3bc77e6b7a）

role は enum public.member_role で default が既に sales

direction@palss.com を作成 → members.role = direction に更新

B) members のRLSで 42P17 infinite recursion（無限再帰）

現象

ERROR: 42P17: infinite recursion detected in policy for relation "members"

原因

members_select_support_all の policy qual が members を参照していた
→ RLS評価中に members を参照 → さらにRLS…で自己再帰

修正（本番寄せの“正”）

再帰原因のポリシーを削除
drop policy members_select_support_all on public.members;

Support 全件参照を SECURITY DEFINER 関数経由で復活

public.is_support() を追加（members直接参照を policy から排除）

policy qual は is_support() のみ（再帰しない）

検証（実行済み）

Step10（ROLLBACK検証）: is_support()=true / members_visible_count=6

Step11（Direction検証）: is_support()=false / members_visible_count=1

C) “SQLが成功してるのに 0行” 問題（RLS検証の罠）

原因

set_config() を CTE に入れても、そのCTEが最適化で消えると JWT注入が実行されない

結果として、RLS下の UPDATE/SELECT が 0行になり「成功っぽいが何も起きない」

今回確定した安全な検証パターン

DO $$ begin perform set_config(...); end $$; を使う
または

FROM _jwt / JOIN _jwt ON true で CTE を強制参照する

D) “stage更新したのに lead のまま” に見える問題（検証の罠）

結論

set_updated_at() は正常（return new）で犯人ではない

“同一SQL文内の参照”で古い見え方になるケースがあり、別SQLで確定するのが正解

最終確定

対象 client 91a4fd11-... の stage は ai-url-issued に更新済み（別SQLで確認）

1-4. Direction E2E（DB側）で “PASS” になったこと

今回のDB側 E2E は、必要条件をすべて満たしました。

✅ Sales が clients.direction_rep_id を更新（任命）できた

✅ Direction は 任命済みクライアントのみ可視（RLS合格）

✅ Direction が clients.stage を更新できた（ai-url-issued 反映確認）

✅ client_events に type = stage-changed を INSERT（payload含む）

✅ client_events は append-only（UPDATE/DELETE が P0001 で拒否）

1-5. docs への反映（Codex側成果）

src/docs/implementation/supabase/PHASE_B_RLS_PROD.md

members の support 全件参照は public.is_support() 経由で復活

検証ログ（Step10）は “実行済” に更新（※ Step11 も追記推奨）

src/docs/plan/ssot-gate/DIRECTION_E2E.md

Direction E2E 手順を追記

※ Codex出力の体裁面で「検証ログが ```sql ブロック内に混入」しやすいので、ログは必ずコードブロック外に出す運用が安全です。

2) 現時点の“確定ステータス”

DB側（SSOT Gate / RLS / append-only / Direction E2E）
→ 完了（PASS）。次は “アプリ側で同じE2Eが踏める” を作りに行ける状態。

3) 次のステップ候補（全部）

ここから先は、漏れなく “やること候補” を並べます（優先度つき）。

P0（最優先）アプリ側で同じE2Eを踏めるようにする

App E2E: Sales 任命 → Direction 可視 → Stage変更 → events追記

UI/UXは変えない

Mode AB（local/SSOT切り替え）前提で、Supabase時のみSSOT経路へ

アプリのRLS前提ガード

“0件は正常” の扱い（Direction未任命時）

例外で白画面にならない（undefined系ガード）

監査ログ（client_events）を画面 or 開発用ログで確認できる導線（最低限）

今は開発者用でOK（UI追加は最小）

P0（最優先）ユーザー作成フローを“本番の正解”へ（default方式を卒業）

invites（招待）テーブル＋登録フロー

role/org を確定しないとログイン完了できない

“勝手にsalesになる default” を本番で廃止

members自動生成トリガーの方針確定

“仮 members を作る” or “members は作らない（invites完了まで）”

どちらもSSOT Gateとして設計

P1（強化）atomic化（事故らないDB更新）＝RPC/関数化

RPC化：stage変更を1発にする

rpc.transition_client_stage(client_id, next_stage)

中で UPDATE clients + INSERT client_events を同一トランザクションで保証

ログと実状態の不整合を根絶

RPC化：任命も1発にする

rpc.assign_direction_rep(client_id, direction_uid)

direction-owner-changed をeventsに残す

P1（品質）検証を自動化・手順を固定

VERIFICATIONスクリプト化

SQL Editor で手で叩かずに、検証SQLを “再実行可能なセット” にする

期待結果（PASS条件）も併記

docs整備の最終形

README → PhaseA → PhaseB → DirectionE2E → Troubleshooting

“検証ログはコードブロック外” をルール化

P1（運用）監査ログの運用設計

client_events.payload のスキーマ統一（最低限の共通キー）

from_stage / to_stage

assigned_from / assigned_to など

監査閲覧の“運用”を決める（誰がいつ見る？）

P2（UI/UX改善）SSOT準拠のまま、フローに沿って改善

UI/UX改善の設計（Mode ABのルールに沿って）

Step A: SSOT/Usecase統制を崩さない

Step B: UI改善は提案→許可範囲のみ実装

画面遷移/表示名/入力フォームなど、フロー準拠の改善案出し

P2（拡張）フロー全体へ展開

他のイベント（ai-url-issued / hearing-completed / proposal-ready…）のE2E化

Sales→Direction→Support の業務フロー全体 E2E（複数ロール連動）

4) 「終わり（Definition of Done）」の候補

“どこで一区切りにするか”を選べるように、DoD（終わり）をパッケージ化します。

DoD-1：DB側 SSOT Gate 完了（いま到達）

DB契約 / RLS / append-only / Direction E2E（SQL検証） / docs
✅ すでにここは達成

DoD-2：アプリ側E2Eまで完了（MVPとして価値が出る）

DoD-1 +

アプリUIで「任命→可視→ステージ変更→events」まで通る（UI/UX変更なし）

DoD-3：本番オンボーディングまで完了（運用できる）

DoD-2 +

invites/登録フロー確立（default廃止）

ロール/組織未確定ユーザーの扱いが安全

トラブルシュート手順と検証が固定化

DoD-4：atomic RPC + 自動検証 + 監査運用まで完了（堅牢）

DoD-3 +

RPC化で update+event を原子的に保証

検証スクリプト化（再現性100%）

監査ログ運用まで決定

5) 次の提案（あなたが“終わり”を決めるための進め方）

あなたが「全部把握してから終わりを決めたい」意図に沿うなら、次はこれが一番速いです：

DoD候補（1〜4）のうち、今回の区切りをどこに置くか決める

そのDoDに必要な “P0だけ” を切り出して、実装→検証→docs反映まで一気に通す

個人的には、プロダクト価値の出方で見ると
**DoD-2（アプリ側E2E）**か、運用想定まで行くなら DoD-3 が現実的な区切りになりやすいです。