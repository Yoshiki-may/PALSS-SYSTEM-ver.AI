実行プラン（Phaseごとに丁寧・漏れなし・Gate付き）
Phase 0：Baseline 固定（いまの“正”を凍結）
目的

「今のDBは正しい」という基準点を docs に固定して、以後の変更が 比較・復旧できる状態にする。

実行タスク

DBメタ（policy/function/enum）をダンプして docs 化

重要な検証ログ（Step10/11、append-only）を docs に反映

Gate（完了条件）

Baseline doc に policy/function/enum の現状と 検証ログが残っている

誰が見ても「今のDBはこの状態」と説明できる

Phase 1：Docs 入口（索引）を完成
目的

社内共有で迷子をなくす。入口（README）から全ドキュメントへ辿れる。

実行タスク

src/docs/README.md を作成（読む順番＋目的別リンク）

PHASE_B_RLS_PROD.md と DIRECTION_E2E.md の体裁を整える

検証SQL と 検証ログ は必ず分離（SQLコードブロック内にログを書かない）

Gate

READMEから3クリック以内で目的の仕様に到達できる

Phase 2：CLIENT_DATA_DICTIONARY（DBデータ辞書）作成
目的

AI/社内エンジニアが「どのテーブルのどの列が何か」を迷わない状態を作る。

実行タスク

clients / client_events / members / orgs の列一覧（型/NULL/default）を抽出

各列に 意味・更新者・イベント を付与

enum の全値と意味（業務フロー上の定義）を明記

Gate

AI担当が「何を引けばいいか」をこのファイルだけで決められる

Phase 3：SSOT_EVENT_CATALOG（イベント規約）作成
目的

client_events が「溜まるだけ」ではなく、AIが解釈可能な形になる。

実行タスク

client_events.type（enum）を正とし、event_type（text）はレガシー扱いを明記

typeごとに payload 推奨キー（最低限）を固定

actor_id の意味・監査の読み方を明記

Gate

stage-changed を見れば “from→to” が機械的に取れる

Phase 4：DASHBOARD_FIELD_MAP（画面→内部名→DB列）作成
目的（あなたの要望ど真ん中）

「クライアントに紐づくデータが どのダッシュボードのどこにあり、何という名前か」を明確化し、共有後すぐ統合できる状態にする。

実行タスク

画面棚卸し（Route/ファイル/コンポーネント）

画面ごとに「UIラベル→内部名→SSOT参照」をマッピング

更新者・イベント・注意（任命前0件は正常など）まで書く

Gate

社内エンジニアが「この画面のこの値はDBの何列？」を即答できる

Phase 5：CLIENT_CONTEXT_BUNDLE（AIが引くべき“文脈の束”）作成
目的

AIが必要とする “クライアント文脈” は単一テーブルでなく束。
これを仕様として固定し、統合を最短化する。

実行タスク

Bundle v1 の構造定義（JSON）

取得SQL例＋Supabase取得例（疑似コード）

権限（誰が読めるか）と運用注意（service_role注意など）を明記

Gate

AI担当が「このBundleを取ればワークフローを作れる」と判断できる

Phase 6：RPC atomic化（推奨）→ アプリE2E（UI/UX不変）完了

“絶対に事故らない”に寄せるには、更新＋イベント追記を1発にするのが最適。
先にRPCを作ると、アプリ実装がシンプルになり、ログ不整合の事故率が激減します。

実行タスク（推奨）

rpc.transition_client_stage(client_id, next_stage)

UPDATE clients + INSERT client_events(stage-changed) を同一Txで

rpc.assign_direction_rep(client_id, direction_uid)

任命 + direction-owner-changed を同一Txで

アプリは RPC を呼ぶ（Mode AB準拠）

Gate

UI操作E2Eで「任命→可視→更新→events」が再現できる

Phase 7：本番オンボーディング（invitesでdefault卒業）
目的

本番で “勝手にsalesになるdefault” を廃止し、安全に role/org を確定してから利用開始する。

Gate

default無しでユーザー作成・招待が成立し、role/org未確定は利用不可

Phase 8：自動検証・運用・UI/UX改善（Mode B）
目的

壊れない運用（検証自動化）＋承認済みUI改善＋監査運用を整える。