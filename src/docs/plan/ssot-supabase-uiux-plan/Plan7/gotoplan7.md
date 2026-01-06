PALSS SYSTEM — SSOTゲート本番寄せ／Direction E2E→アプリ統合→AI統合仕様書 完全実行プラン v2.0
1. この計画の前提（いま確定している“正”）

この計画は「現状の確定状態」を前提にしています。ここがブレると後工程が崩れるため、最初に固定します。

1.1 DB側で確定したこと（PASS）

**Direction E2E（DB側）**は PASS

Sales が clients.direction_rep_id を更新（任命）できる

Direction は 任命済みクライアントのみ可視（RLS合格）

Direction が clients.stage を更新できる（ai-url-issued 反映確認済）

client_events に type='stage-changed' を INSERTできる

client_events は append-only（UPDATE/DELETEが P0001 で拒否されるのを実測）

members 42P17 infinite recursionは解消

members_select_support_all を、policy内でmembers参照しない public.is_support() 経由に変更

Step10（support）と Step11（direction）を 実測でPASS

1.2 仕様策定上の重要な“罠”をルール化したこと

set_config() を CTE に入れるだけだと 最適化で消えて JWT注入が不発になる
→ 検証SQLは **DOブロック（perform set_config）**を標準にする

“同一SQL内での参照”は読み違えが起き得る
→ UPDATE ... RETURNING か 別SQLで確定する（今回の学び）

2. この計画のゴール（最終状態）

この実行プランを完走したとき、社内エンジニアに **「すぐ統合できる仕様書パック」**として渡せる状態にします。

2.1 最終成果物（Handoff Pack）— 必ずこの構成で揃える

仕様書の置き場・名前を固定して「探す時間」をゼロにします。

src/docs/
  README.md                                # 索引（入口）
  ssot/
    SSOT_REGISTRY.md                       # 正本（単一）
    data/
      CLIENT_DATA_DICTIONARY.md            # ★最重要：DBのデータ辞書
      DASHBOARD_FIELD_MAP.md               # ★最重要：画面→内部名→DB列の地図
      SSOT_EVENT_CATALOG.md                # event type / payload規約（統一）
    ownership/
      OWNERSHIP_MODEL.md                   # 可視/権限の正本
    runtime/
      SSOT_RUNTIME_RULES.md                # 監査・禁止事項
  ssot-gate/
    DIRECTION_E2E.md                       # 今回更新済（検証ログ整形まで）
    TROUBLESHOOTING.md                     # 可能なら（既存 or 追加）
  implementation/
    supabase/
      PHASE_A_DB_CONTRACT.md               # 既存
      PHASE_B_RLS_PROD.md                  # 今回更新済（検証ログ整形まで）
      VERIFICATION_A_TO_B.md               # 検証手順と確定値
    integration/
      CLIENT_CONTEXT_BUNDLE.md             # AIが引くべきデータ束（SQL/例/注意）
      AI_INTEGRATION_NOTES.md              # 権限/取得方式/運用上の注意
  app/
    APP_E2E_PLAYBOOK.md                    # UI操作E2E手順（Sales/Direction/Support）
    MODE_AB_IMPLEMENTATION_GUIDE.md        # SSOT切替・依存方向・禁止事項

2.2 仕様書としての完成条件（社内共有のチェックリスト）

このチェックリストを満たしたら「共有して統合開始できる状態」です。

 src/docs/README.md に 読む順序がある（初見でも迷わない）

 CLIENT_DATA_DICTIONARY.md に clients / client_events / members / orgs が整理されている

 DASHBOARD_FIELD_MAP.md に ダッシュボード（画面）ごとの項目→DB列が書かれている

 SSOT_EVENT_CATALOG.md に client_events.type（enum）の 全値と payload の推奨キーがある

 APP_E2E_PLAYBOOK.md に「UIでE2Eを踏む手順」があり、期待結果が明記されている

 CLIENT_CONTEXT_BUNDLE.md に AIが最低限取得すべき“束”（クエリ例＋JSON例＋安定キー）がある

 重要な判断（default廃止/招待設計/RPC化など）が 決定事項として明記されている（口頭依存ゼロ）

3. “絶対にエラーが出ない”に近づけるための実行原則

エラーゼロを「保証」はできませんが、起きにくい・起きても即検知・即復旧に寄せます。

3.1 変更管理の鉄則

変更は必ず1つずつ（1PR=1目的、DBとUIを混ぜない）

SQLは必ずファイル化（SQL Editor で叩いたものも最終的に repo に残す）

“検証用の更新”は BEGIN→ROLLBACK を原則（本番データを汚さない）

Gate（後述）を通らない変更は マージしない

3.2 Gate（検証）設計：各フェーズに必ず出口を作る

DB Gate：RLS/更新/append-only の検証SQLが PASS

Docs Gate：索引と辞書が整い、第三者が迷わず辿れる

App Gate：Playbook通りに UI E2E が再現できる

AI Gate：AI担当が「どの列をどこから引くか」迷わない

4. 最適化したフェーズ構成（なぜこの順番が最適か）

あなたの状況では、**AI統合のボトルネックは「データの所在と名前」**です。
したがって最初に データ辞書＋画面地図＋イベント規約を固めるのが最短で全員を前に進めます。

一方で、アプリ側E2Eは「SSOTが実運用で破綻しない」証明なので、辞書が固まった直後に入れます。
その後に招待（invites）やRPCなど「プロダクト運用の完成」へ繋げます。

Phase 0：プロジェクト固定（現状スナップショット／基準点を作る）
目的

いまの DB / RLS / function / enum / docs の状態を **“基準点（Baseline）”**として固定し、以後の議論・検証の土台を作る。

入力

既に PASS 済みの検証結果（今回）

Supabase Dashboard（SQL Editor）アクセス

リポジトリ（docs を置ける）

作業手順
0.1 Baselineの取得（DBメタ情報をテキスト化して残す）

pg_policies：members / clients / client_events の一覧を保存

関数定義：set_updated_at(), block_client_events_mutation(), is_support()

enum一覧：client_stage, client_event_type, member_role

保存先：src/docs/implementation/supabase/VERIFICATION_BASELINE.md（新規）でも良いし、各docs末尾でも良い
最重要は「後から同じ状態に戻せる」こと。

0.2 検証SQLテンプレの標準化

JWT注入は DOブロックで統一

期待結果（PASS条件）をSQL直下にコメントで明記

Gate（完了条件）

Baseline情報が docs に残っている

誰が見ても「今のDBはこういう状態」と説明できる

Phase 1：ドキュメント索引（入口）を完成させる
目的

社内共有で迷子を生まない。「読む順番」を固定して、以後の仕様書が増えても崩れない入口を作る。

作業手順
1.1 src/docs/README.md を作成

最低限、この構造で書く：

まず読む（5分）

SSOTの定義（Supabaseが正）

ロール（Sales/Direction/Support）の意味

DB契約（Phase A）→ RLS（Phase B）→ Direction E2E → App E2E → AI統合

“よくあるトラブル”へのリンク

1.2 既存docsの体裁修正（最重要）

PHASE_B_RLS_PROD.md / DIRECTION_E2E.md

検証SQL（コードブロック）

検証ログ（コードブロック外）

を必ず分離
※今のCodex出力はログがSQLブロック内に混ざりやすいのでここを矯正する

Gate

READMEから目的のドキュメントに迷わず辿れる

仕様の参照先が1箇所にまとまる（散らばらない）

Phase 2：CLIENT_DATA_DICTIONARY（DBのデータ辞書）を作る
目的

AIチーム・社内エンジニアが、DBのどのテーブルのどの列が何を意味するかを迷わず理解できる状態にする。
ここが弱いと統合が必ず遅れる。

作業手順（丁寧に）
2.1 対象テーブルを確定（最小でもこれ）

public.clients

public.client_events

public.members

public.orgs

2.2 各テーブルについて「列の一覧」を機械的に取得し貼る

information_schema.columns を使い、列/型/NULL/default を抜き出す

docsに貼る（手作業でもOKだが、コピペミスが起きないようSQL結果を貼る）

2.3 意味の定義（これが仕様書の価値）

各列に以下を付ける：

ビジネス意味（例：stage = 営業フローの状態）

更新者（Sales/Direction/Supportの誰が変えるか）

更新タイミング（いつ変わるか）

関連イベント（変えたら client_events に何が残るべきか）

AI利用観点（必須/推奨/任意）

2.4 enum を必ず辞書に含める（統合の地雷除去）

public.client_stage の全値と意味

public.client_event_type の全値と意味

public.member_role の全値と意味

2.5 「AIが必要とする最小セット」を定義（必須/推奨/任意）

例（仮）：

必須：clients.id/name/stage/org_id/owner ids

推奨：client_events（stage-changed履歴）

任意：拡張属性（URLやメモ等、存在するなら）

Gate

社内エンジニアが「clientsのstageって何？どこで変わる？」に即答できる

AI担当が「どの列をまず引けばよいか」迷わない

Phase 3：SSOT_EVENT_CATALOG（イベント規約）を作る
目的

AIチームが最も嫌うのは「ログがあるが解釈ができない」こと。
そこで client_events を “解釈できる” 形に定義します。

作業手順
3.1 client_events.type を正として固定

type は enum（正）

event_type（text）は存在するが 仕様上は非推奨（レガシー扱い） と明記

「今後の実装は type を使う」

「event_type は削除候補だが今は触らない」等、方針を決めて書く

3.2 typeごとのpayload推奨キーを定義（ここが重要）

例：

stage-changed：

payload.from_stage（string）

payload.to_stage（string）

direction-owner-changed：

payload.from_direction_rep_id

payload.to_direction_rep_id

client-created：

payload.initial_stage 等

※完全なJSON schema化は後工程でもOKだが、最低限キー規約はここで固定する

3.3 actor_id の意味（監査の核）を明記

actor_id = auth.uid()（操作主体）

Supportやシステム実行の場合の扱い（今後の方針）

Gate

AI側がイベントを見て「何が起きたか」を機械的に判定できる

app実装者が「何をinsertすればよいか」迷わない

Phase 4：DASHBOARD_FIELD_MAP（画面→内部名→DB列の地図）を作る
目的

あなたの要望のど真ん中：

クライアントに紐づくデータがどのダッシュボードのどこにあるのか
それが何という名前なのか
共有後にすぐ統合できる状態

を作ります。

ここは“事故りやすい”のでプロセスを固定します
4.0 用語を固定

ダッシュボード：社内で呼んでいる画面群（Sales Dashboard / Direction Dashboard等）

画面：URL/Route単位（例：/sales/clients, /direction/clients/:id）

UIラベル：画面に見えている文字（例：ステージ、担当者）

内部名：変数/props/フォーム名（例：stage, directionRepId, client.name）

SSOT参照：public.clients.stage のような正本参照

4.1 画面棚卸し（Inventory）を作る

最低限この表を先に作る：

ロール	画面名	Route	ファイルパス	主コンポーネント

※ここを埋めるのが最初の勝ち筋（迷子が消える）

4.2 各画面ごとに「フィールド表」を作る（これが本体）

テンプレ（必ずこれを使う）：

UI領域	UIラベル	内部名	種別（表示/入力）	SSOTソース	型/enum	更新者	イベント	備考

更新者＝Sales/Direction/Support

イベント＝client_events.type（stage-changed等）

備考に「未任命時0件は正常」など運用注意を書く

4.3 実装に紐付く“取得箇所”も1行で明記（統合が速くなる）

どの usecase/repo がその画面にデータを渡しているか
例：usecase.getClientsForSales() → repo.clients.listByOrg() 等
（まだ無いなら “TODO” でよいが、後で必ず埋める）

Gate

社内エンジニアが「この値はDBの何？」に即答できる

AIチームが「画面の項目名」と「DB列名」を対応付けできる

Phase 5：CLIENT_CONTEXT_BUNDLE（AI向け “クライアント文脈の束”）を定義
目的

AIワークフローは「単一テーブル」ではなく 文脈の束が必要です。
例：クライアント基本情報＋最新ステージ＋履歴＋担当者＋主要イベント。

これを仕様として固定します。

作業手順
5.1 “Bundleの最小版” をまず決める（MVP）

Client Context Bundle v1（推奨）

client（clientsの1行）

owners（sales/directionのmember情報：最低でもid、表示名、role）

stage（current + stage-changed履歴）

recent_events（最新N件）

metadata（org_id、最終更新時刻）

5.2 取得クエリ（SQL例＋Supabase例）を並記

SQL（開発者・検証用）

Supabase SDKでの取得（アプリ/AI実装用）

5.3 “安定キー”を決める（統合の事故防止）

client.id（UUID）を主キー

eventsは created_at と id をセットで扱う

stageは clients.stage を正とし、履歴は補助

5.4 権限とアクセス方式を明記（重要）

AIが読む権限はどうするか（推奨：専用“AI reader”ユーザー or support扱い）

service_roleの扱いは慎重（強すぎるため運用注意を必ず書く）

Gate

AI担当が「このBundleを引けばAIが動く」と理解できる

実装担当が “何をどこから” を迷わず実装できる

Phase 6：アプリ側 E2E（UI操作で同じE2Eを踏める）を完成させる
目的

DBだけ正しくても、アプリがそれに追随しないと運用できません。
UI/UXを変えずに、アプリがSSOTに対して正しい操作を行う状態を作ります。

重要な分岐（最適化ポイント）

ここは「エラーを起こしにくくする」観点で2案あります。

案A（最短）：2発（clients update → events insert）

変更量が小さい

ただし中間失敗で “更新だけ成功” “ログだけ成功” が起き得る

案B（推奨）：RPC 1発（atomic）

変更量は増えるが、事故率が激減する（ログと実状態がズレない）

“絶対にエラーが出ないプロセス”に寄せるなら、ここでRPCを前倒しが最適

この計画書では **案B（RPC前倒し）**を推奨ルートとして採用します。
理由：E2E・監査・AI統合で一番痛いのが「状態とログの不整合」だから。

Phase 7：RPC（atomic化）を導入し、アプリはRPCを叩く
目的

「更新とログ追記」をDB側で1トランザクションに閉じ、事故率を構造的に下げる。

作業手順（丁寧）
7.1 RPC設計（関数一覧を固定）

最低限：

rpc.assign_direction_rep(client_id uuid, direction_uid uuid)

Salesのみ：自orgのclientに限定

実行：clients.direction_rep_id 更新 + event direction-owner-changed insert

rpc.transition_client_stage(client_id uuid, next_stage public.client_stage)

Directionのみ：任命済みに限定

実行：clients.stage 更新 + event stage-changed insert（from/toをpayload化）

7.2 セキュリティ要件（RLS整合）

関数内で auth.uid() を用いて、既存RLSと整合すること

security definer を使うなら、その理由とリスクを明記

基本は “RLS尊重（security invoker）” 推奨

7.3 失敗時の扱い（UIが壊れない）

next_stage が不正なら即エラー

任命されていない client なら RLSで落ちる or 明示的に拒否

7.4 docs反映

SSOT_EVENT_CATALOG.md に RPCが生成するイベントを明記

APP_E2E_PLAYBOOK.md に “RPCを叩く前提” を明記

Gate

SQLでRPCを叩いて、clientsとeventsが同時に更新される

中間不整合が起きない

Phase 8：アプリ実装（Mode AB準拠）
目的

UI/UXを変えずに、内部の実装をSSOT準拠にする。

作業手順（漏れなく）
8.1 変更対象の棚卸し

clients を読む箇所（一覧・詳細）

任命操作（direction_rep_id更新）を行う箇所

stage変更を行う箇所

eventsを書く箇所（またはRPC呼び出しに置換）

8.2 実装の鉄則（事故防止）

UIから直接Supabaseを叩かない（usecase経由）

stage値は直書き禁止（enum/定数参照）

例外で落とさない（undefinedガード、空配列正常）

8.3 App E2E Playbook を作り、手順通りに検証

Salesで任命→Directionで可視→stage更新→events確認

任命前0件は正常（誤バグ扱いしない）

Gate

Playbookを第三者が踏んでも再現する

DBで clients / client_events の結果が一致する

Phase 9：本番オンボーディング（invites）設計・実装（default卒業）
目的

暫定の default 依存をやめ、本番で安全にユーザー作成できる状態にする。

作業手順（設計→実装→移行）
9.1 invitesテーブル設計

email / org_id / role / token / expires_at / used_at / invited_by / created_at

監査（invite_events）を追加するか検討（必要なら）

9.2 登録フロー

invite → signup/login → token検証 → members確定 → 利用開始

role/orgが無いユーザーは利用不可（SSOT Gateの完成）

9.3 default撤去（段階移行）

devだけ残すのか、完全撤去するのかを決定し docs化

Gate

default無しで運用できる

role/org未確定ユーザーがアプリを使えない（安全）

Phase 10：自動検証・CI・運用（壊れない仕組み）
目的

“人が毎回SQL叩かないと安心できない”状態を卒業し、再現性を担保する。

作業手順

検証SQLを “再実行可能セット” にする（pass条件つき）

supabase migration の適用順序固定

監査ログpayload規約の固定（将来AIが壊れない）

Gate

変更が入っても検証スクリプトで破綻を検知できる

Phase 11：UI/UX改善（Mode B）
目的

SSOT準拠を保ったまま、業務フローに沿ってUIを改善する。

手順

改善提案書を作る（仕様として承認を取る）

承認範囲だけ実装

Field Map を更新（UIが変わるなら必ず更新）

5. 「最適化しているか？」最終チェック（この計画が最適である理由）

あなたの要件に対して、この順番が最適な理由は以下です。

**AI統合のボトルネック（データの所在と名前）**を先に潰す
→ Phase2〜5が最優先

**アプリE2Eは“動く証明”**なので、その次に必ず通す
→ Phase6〜8

“エラーを起こしにくい”最適解は RPC atomic化の前倒し
→ Phase7を先に入れる（推奨ルート）

本番運用で一番危ないのは ユーザー作成（role/org未確定）
→ Phase9で解消

最後に自動化・運用・UI改善で「長く回る形」にする
→ Phase10〜11

6. ここから動き出すための「開始順（推奨）」

あなたがこの計画を元に動くなら、最初はこれが最短で価値が出ます：

Phase1（docs索引）

Phase2（データ辞書）

Phase3（イベント規約）

Phase4（ダッシュボード地図）

Phase5（AI bundle）
→ ここで 社内エンジニアへの共有が可能（AI統合が走り始める）

その後に
6) Phase7（RPC）→ Phase8（アプリE2E）
7) Phase9（invites）
8) Phase10（自動化）
9) Phase11（UI/UX）
