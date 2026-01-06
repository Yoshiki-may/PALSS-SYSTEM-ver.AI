# PROMPT_SSOT_GATE_PROD.md — Codex実行プロンプト（本番寄せ／省略なし／一気通貫）
以下を **Codexにそのまま貼り付け**、Planを完遂してください。  
（UI/UX変更禁止、Figma参照禁止、白画面禁止。出力は必ず日本語レポート＋diff）

---

あなたはPALSS SYSTEMのSSOT実装・リファクタリングのプロです。  
`PLAN_SSOT_GATE_PROD.md` の Phase A〜E を **順番固定**で実行し、SSOTゲートを本番寄せで完成させてください。

## 本番寄せの権限要件（絶対）
- Sales：自分の org の clients のみ閲覧/作成/更新可能
- Direction：Salesから任命された clients のみ閲覧/更新可能（direction_rep_id = auth.uid()）
- Support：全 clients を閲覧/作成/更新可能（管理者）
※ UI側で隠すのではなく、**DB RLS で担保**する（SSOT準拠）

## 絶対条件
- UI/UX変更禁止（見た目/導線/文言は原則維持。必要な最小通知のみ許可）
- Figma参照禁止
- 白画面禁止（例外throwで落とさず、失敗はconsole+最小通知）
- 正本はSupabase（clients/client_events/members/orgs）
- LocalStorageはキャッシュ（壊れても再生成可能）
- 各フェーズごとに **REPORT（日本語）＋git diff＋検証手順/結果＋触ったファイル一覧** を必ず出す（省略禁止）
- 既存の `GLOBAL_STABILITY report` と SSOTゲートレポートを最後に更新する（必須）

---

# Phase A — DBスキーマ整備（SQLを作り、docsに保存）
1) 現在の `clients` / `client_events` / `members` / `orgs` のカラムを確認し、必要な不足を列挙する
2) `clients` に最低限必要な列が無ければ追加する（例：org_id, sales_rep_id, direction_rep_id, stage, industry）
3) `client_events` が無ければ作成、または必要列を追加する
   - append-only前提（UPDATE/DELETEは禁止方針）
4) これらのSQLを `docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` に追記する（実際に適用するSQLと、適用順）

出力（Phase A）:
- REPORT — Phase A（日本語）
- git diff（docs追加含む）

---

# Phase B — RLS（本番寄せ）を設計・適用（SQL＋docs）
要件に従い、RLSポリシーを設計する。

## B1 clients SELECT
- Support：全件
- Sales：org一致のみ（clients.org_id = members.org_id）
- Direction：任命済みのみ（clients.direction_rep_id = auth.uid()）
（Support判定は members.role = 'support' を利用）

## B2 clients INSERT
- Support：可
- Sales：org_idが自分のmembers.org_idと一致する場合のみ可
- Direction：原則不可（必要なら明記して可にするが、要件上は不可で良い）

## B3 clients UPDATE
- Support：可（全件）
- Sales：自分org内で、原則 sales_rep_id = auth.uid() のもののみ（※方針をREPORTに明記）
- Direction：direction_rep_id = auth.uid() のもののみ

## B4 client_events（append-only）
- insertのみ許可
- update/deleteは禁止
- insertは「そのclientが SELECT可能である」ことを前提に許可する（org一致/任命/管理者）
- eventには actor_id / org_id / client_id / payload / created_at を必須

実装:
- SQL Editorに適用するためのSQLを `docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` に追記し、適用順も書く
- コード側でも必要ならRLSエラーを可視化（白画面禁止）

出力（Phase B）:
- REPORT — Phase B（日本語）
- git diff（docs更新含む）

---

# Phase C — コード：SSOTゲート（createClient）の単一入口化＋即時反映＋イベント記録
## C1 createClientの入口を一本化
- Salesでの「新規クライアント追加」ボタンから必ず同じ関数/Usecaseを通るようにする
- Supabaseモードでは必須：
  - org_id = members.org_id（getCurrentProfile/resolveMemberContext 等）
  - sales_rep_id = auth.uid()
  - stage = 'lead'（または既存定数）
  - name = 入力
  - industry があるなら送る（DB列がある前提）
- DBへは snake_case で insert（org_id, sales_rep_id, stage, industry, name）
- 失敗時は PGRST204/42501 などの message をconsoleに出し、UIは最小の失敗通知（白画面禁止）

## C2 作成成功後の即時反映
- create成功の戻り値（created row）を使い、一覧キャッシュ/ストアへ即反映する
- incremental pull（since）に依存して “作ったのに一覧で見えない” を起こさない

## C3 client_events へ client-created を append-only
- create成功直後に必ず client_events insert
- payloadには name/org_id/sales_rep_id/stage など最低限入れる
- actor_idは auth.uid（または `user:${uid}` でも良いが統一）

出力（Phase C）:
- REPORT — Phase C（日本語）
- git diff
- 触ったファイル一覧
- 検証手順（Salesログイン→追加→一覧即反映→リロード保持→events残る）

---

# Phase D — コード：ステージ変更＆Direction任命（SSOT + append-only）
## D1 stage変更
- clientsの更新だけで終わらせず、必ず client_events に stage-changed を追記
- 失敗時は握りつぶさずconsoleに出す、白画面禁止

## D2 Direction任命（Sales→Direction）
- Salesが任命したとき、clients.direction_rep_id を設定
- その瞬間に client_events に assigned-direction（or direction-assigned）を追記
- Directionでログインした場合、任命済みのclientだけが見えること（RLSと整合）

出力（Phase D）:
- REPORT — Phase D（日本語）
- git diff
- 検証手順（Salesが任命→Directionで見える→stage変更→events）

---

# Phase E — 再発防止（列不足/スキーマズレ/RLSエラー/運用docs/レポート更新）
## E1 PGRST204対策（列不足防止）
- create/update payload を “許可カラムのホワイトリスト” で整形して送信する（未知キー送信禁止）
- DB列が無い場合は送らない（or 失敗を明確に出す）

## E2 docs更新（本番寄せ運用）
- `docs/ssot/runtime/SSOT_RUNTIME_RULES.md` に以下を追記/整備：
  - 権限（Sales/Direction/Support）の本番寄せ仕様
  - SSOTゲート（create/stage/assign）の操作が必ずeventsに残ること
  - 失敗時の確認ポイント（RLS/列不足/Network）
- `docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` を完成させる（SQL＋適用順＋ロール別確認）

## E3 レポート更新（必須）
- `GLOBAL_STABILITY report` を最新化
- `REPORT — SSOT gate` を最新化（今回の変更点、検証手順、残課題）

出力（Phase E）:
- REPORT — Phase E（日本語）
- git diff（docsとreports）
- 検証手順（E2E）

---

# 最終E2E検証（必須で手順を書く）
- Supportログイン：全clients閲覧/作成/更新可能
- Salesログイン：自分orgのみ閲覧/作成/更新可能
- Salesで作成→即一覧→リロード保持→client_eventsにclient-created
- SalesがDirection任命→Directionで見える（任命済みのみ）→stage変更→eventsに残る
- 失敗時も白画面にならず、原因がconsole/Networkで追える

---

# 最後に必ずやること
- すべてのフェーズを完了したら、`GLOBAL_STABILITY report` と SSOTゲートのレポートを更新して完了として出してください。
- REPORTの終盤で省略しないこと。必ずdiff・検証手順・残課題まで書き切ること。

以上を満たす形で `PLAN_SSOT_GATE_PROD.md` を完遂してください。
