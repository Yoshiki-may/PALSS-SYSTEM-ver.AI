COPY THIS（Codex Prompt）:

MODE: A
SCOPE: P0.3 DI/ContainerのSupabase対応（依存違反とLS混線の根治）+ Application層からmode/new repoを排除
NON-GOALS: UI変更、機能追加、デザイン刷新
DONE: containerがdataModeに応じてRepoを注入し、Application/Usecase/Queryがsupabase/getDataMode/localStorageを直接importせずに動作する

# RAG参照（優先）
# - C:\Users\iamre\PALSS-SYSTEM\src\guidelines\Guidelines.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\ssot\SSOT_REGISTRY.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\implementation\**（DI/Repo構成の正本があれば参照）
#
# MUST:
# - Clean Architecture依存方向
# - UsecaseはReact/window/localStorage/supabase/getDataModeをimportしない
# - Repo選択（Supabase/LocalFallback）はContainer(Composition Root)でのみ行う

# TASK 1) container.ts の棚卸しと “唯一のComposition Root” を確立
# - 監査で指摘された container.ts を見つけ、LS固定DIやmode分岐の散在を解消する
# - createAppContainer() のような関数にまとめ、
#   { clientsRepo, clientEventsRepo, currentUserProvider, ... } を提供する

# TASK 2) getClientEvents / Query系の “repo new + getDataMode” を撤去
# - 現状 getClientEvents.ts が getDataMode を読んで repo を new している場合、
#   それをやめて container から repo を注入して使う形にする
# - 既存呼び出し側は最小差分で維持（互換ラッパーOK）

# TASK 3) LocalStorage直参照のApplication層侵食を減らす
# - getCurrentUserContext / loadDashboardQueryInput など、Application層がutils/LS直参照している箇所を棚卸し
# - Supabaseモードではそれらが正本に影響しないように遮断
# - 可能なら “Adapter/Infra” へ寄せる（破壊的変更は避け、段階移行）

# OUTPUT（必須）
# - 修正レポート（依存違反がどう減ったか、containerが正本になったか）
# - git diff
# - チェック手順（tsc/build + supabaseモードでclient/eventsが動く）
