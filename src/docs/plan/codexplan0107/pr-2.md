COPY THIS（Codex Prompt）:

MODE: AB
SCOPE: P0.2 direction_change_requests の実DB契約/RPC整合 + request→approve/reject→反映→events をアプリ経路で完走
NON-GOALS: 本番UI刷新、カード大改修、権限/仕様変更（SSOTの範囲外の勝手追加）
DONE: salesが申請作成でき、supportが承認/却下でき、承認でclientsが更新され、client_events(type=direction-owner-changed等)が追跡できる（Ops/Dev Panel経由でOK）

# RAG参照（優先順）
# - C:\Users\iamre\PALSS-SYSTEM\src\guidelines\Guidelines.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\ssot\SSOT_REGISTRY.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\ssot\events\SSOT_EVENT_CATALOG.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\architecture\rolessot\dashrolessot.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\implementation\supabase\**（direction_change_requests / RLS / triggers契約）
#
# MUST:
# - kebab直書き禁止（イベントtype等は必ず定数参照）
# - 書き込みはUsecaseのみ
# - SupabaseモードでMock/LS正本を参照しない
# - Ops/Dev Panelは support限定 + (DEV or ?debug=1) のみ

# A) まず “実DB契約” を確定（コードがschema仮定しない）
# - docs/implementation/supabase から direction_change_requests の列・型・必須を抽出
# - ClientsRepo / SupabaseClientsRepo の DirectionChangeRequest 型とselect/insert/update列を
#   “契約どおり” に合わせる（仮カラムをやめる）
# - もし契約がDocsに無い/曖昧なら、勝手に増やさず TODO としてレポートに記載

# B) Repo API を追加（アプリ経路で完走するため）
# - ClientsRepo に以下を追加（必要最小）:
#   - createDirectionChangeRequest(clientId, toDirectionRepId): Promise<DirectionChangeRequest>
#   - listPendingDirectionChangeRequests(): Promise<DirectionChangeRequest[]>
#   - approveDirectionChangeRequest(requestId): Promise<void>
#   - rejectDirectionChangeRequest(requestId): Promise<void>
# - SupabaseClientsRepo で実装:
#   - insert: direction_change_requests（requested_by等はSSOT/DB契約に従う。RLSに通る値を入れる）
#   - update: status=approved/rejected（supportのみ。RLSが守る）
#   - 反映はDBトリガーが行う前提（アプリがclientsを二重更新しない）

# C) Usecase を確定（UIはUsecaseだけ叩く）
# - RequestDirectionChangeUsecase（sales）
# - ApproveDirectionChangeUsecase（support）
# - RejectDirectionChangeUsecase（support）
# - AssignDirectionDirectUsecase（count=0のときだけ。count>=1ならRequestへ誘導）
# - UsecaseはRepo経由で実行し、UIからsupabase直叩き禁止

# D) Ops/Dev Panel を “契約準拠” に更新（最小UI変更=Mode B範囲）
# - support限定 + DEV or ?debug=1 ガード（currentUserSSOTで判定）
# - pending一覧を表示（listPending...）
# - approve/reject ボタンを実装（Usecase呼び出し）
# - count>=1のsales変更は “申請作成” を案内（Direct Assignを出さない）
# - 表示上のイベント名は必ず SSOT定数参照（direction-owner-changed 等）

# OUTPUT（必須）
# - 修正レポート（Mode AB。A→Bの順で実施したことを明記）
# - git diff
# - E2E手順（sales申請→support承認→clients反映→client_events確認）
# - DB前提（必要なRLS/triggerがDocsにあるか確認した結果）
