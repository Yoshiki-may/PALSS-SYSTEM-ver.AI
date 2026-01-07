COPY THIS（Codex Prompt）:

MODE: A
SCOPE: PR-4 Gate-2確定（direction_change_requests：DB契約＆トリガー前提にRepo/Usecase/Mapperを完全整合し、TODOを消す）
NON-GOALS: UI/UX変更、DB変更、RLS変更、カード/導線/文言の刷新
DONE: sales申請→support承認/却下→clients反映→client_events追跡 が“アプリ経路”で完走し、SupabaseClientsRepoの契約TODOが消える

# =========================
# 参照（RAGの正本）
# =========================
# 実行ルール（最優先）:
# - C:\Users\iamre\PALSS-SYSTEM\src\guidelines\Guidelines.md
# SSOT（憲法）:
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\ssot\SSOT_REGISTRY.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\ssot\events\SSOT_EVENT_CATALOG.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\architecture\rolessot\dashrolessot.md
# 実装契約（追記対象）:
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\implementation\supabase\**

# MUST（Guidelines）
# - kebab契約値直書き禁止（event type等は必ず定数参照）
# - SupabaseモードでMock/LocalStorageを正本として読まない/書かない
# - 書き込みはUsecaseのみ
# - Clean Architecture依存方向を守る

# =========================
# 現状の確定情報（ユーザー提供：これが契約）
# =========================
# direction_change_requests columns:
# id uuid NOT NULL
# client_id uuid NOT NULL
# org_id uuid NOT NULL
# requested_by uuid NOT NULL
# from_direction_rep_id uuid NULL
# to_direction_rep_id uuid NOT NULL
# status text NOT NULL
# approved_by uuid NULL
# created_at timestamptz NOT NULL
# decided_at timestamptz NULL
#
# triggers:
# - dcr_fill_defaults BEFORE INSERT (org_id/requested_by/from_direction_rep_id を補完)
# - dcr_stamp_decision BEFORE UPDATE OF status (approved_by/decided_at を補完)
# - dcr_apply_on_approve AFTER UPDATE OF status (clients反映 + events連携)

# =========================
# PR-4タスク
# =========================

## 1) docs/implementation に direction_change_requests の契約を固定（TODO根絶）
- 新規 or 追記:
  src/docs/implementation/supabase/DIRECTION_CHANGE_REQUESTS_CONTRACT.md（例）
  内容:
  - columns（上記確定）
  - triggers（上記確定）
  - status値（pending/approved/rejected）
  - 「アプリはstatusのみ更新、approved_by/decided_atはDBが正本」方針

## 2) SupabaseClientsRepo.ts を “トリガー前提の最小insert/update” に修正
- createDirectionChangeRequest:
  - insert は最小で { client_id, to_direction_rep_id, status:'pending' }
  - requested_by/org_id/from_direction_rep_id/created_at は入れない（DBで補完）
- listPendingDirectionChangeRequests:
  - select '*'禁止。契約列を明示 select（id, client_id, org_id, requested_by, from_direction_rep_id, to_direction_rep_id, status, approved_by, created_at, decided_at）
  - .eq('status','pending') で絞る
- approveDirectionChangeRequest:
  - update は { status:'approved' } のみ
  - approved_by/decided_at はDBトリガー（auth.uid）で補完
- rejectDirectionChangeRequest:
  - update は { status:'rejected' } のみ
  - approved_by/decided_at はDBトリガーで補完
- SupabaseClientsRepo内の「契約未記載TODO」を削除（docsに契約を固定したため）

## 3) Mapper/Typeを契約に合わせる（ただしUIを壊さない最小差分）
- mapDirectionRequestRow の mapping を契約列に合わせる
- Domainのフィールド名が decidedBy 等の既存名の場合は、
  approved_by を decidedBy に読み替えるなど “内部名の互換” は許可
  ただし docs/implementation には列名を正として書く

## 4) LocalFallbackClientsRepo.ts の互換整備（必要なら）
- Supabaseモードで呼ばれないことは assertNotSupabaseMode で保証
- pending/approved/rejected のstatusを同様に扱えるようにする
- “approved_by相当” の内部保持があるなら、命名は既存互換を優先して良い

## 5) E2E手順＆DB確認SQLを修正レポートへ追加（Gate-2の証明）
- sales: 申請作成 → direction_change_requestsに pending ができる
- support: approve/reject → decided_at/approved_by が入り、approveなら clients.direction_rep_id が変わる
- client_events: type=direction-owner-changed が追記される（トリガー前提）

SQL（手順として提示）:
- pending確認
- approved/rejected確認
- clients.direction_rep_id確認
- client_events(type=direction-owner-changed)確認

# OUTPUT（必須）
# - 修正レポート（MODEテンプレ/目的/変更点/影響範囲/検証手順/残TODO）
# - git diff
# - Gate-2のチェック観点を明文化（完走の証明）
