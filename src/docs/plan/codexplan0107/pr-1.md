MODE: A
SCOPE: P0.1 混線ゼロ化（currentUser/LocalStorage遮断・DataMode正本一本化・SSOTイベント名整合チェック）
NON-GOALS: UI/UX変更、カード追加、導線変更、デザイン刷新
DONE: SupabaseモードでlocalStorage由来のcurrentUserが一切混入せず、DataModeの正本が1つになり、SSOTイベント名(direction-owner-changed等)がDocs/TS/DB整合の確認手順まで揃う

# 参照優先（RAG）
# 最優先 Runbook:
# - C:\Users\iamre\PALSS-SYSTEM\src\guidelines\Guidelines.md
# 仕様正本:
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\ssot\SSOT_REGISTRY.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\ssot\events\SSOT_EVENT_CATALOG.md
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\architecture\rolessot\dashrolessot.md
# 実装契約:
# - C:\Users\iamre\PALSS-SYSTEM\src\docs\implementation\**

# 必須ルール（Guidelines準拠）
# - kebab文字列直書き禁止（比較/代入/保存は必ず定数参照）
# - Supabaseモードでは Mock/LocalStorage 正本を読まない/書かない（派生キャッシュは例外的に可だが正本化禁止）
# - Usecase統制（書き込みはUsecaseのみ）
# - Clean Architecture依存方向を守る

# TASK 1) SSOTイベント名の一致確認（direction-owner-changed）
# - docs/ssot/SSOT_REGISTRY.md と SSOT_EVENT_CATALOG.md を読み、
#   ClientEventTypeの正本に direction-owner-changed / assignment-changed などがあることを確認。
# - src/core/ssot/SSOT_REGISTRY.ts / constants.ts を点検し、
#   direction-owner-changed を “定数として” エクスポートする（直書きゼロ化）。
# - コードベースをgrepして、'direction-owner-changed' / 'assignment-changed' / 'direction-changed' の直書きを検出し、
#   SSOT準拠の定数参照に置換する（例：CLIENT_EVENT_TYPE.DIRECTION_OWNER_CHANGED）。
# - もし legacy で direction-changed が残っている場合は、
#   “互換表示”は許可するが保存/比較はSSOT正本へ寄せる（unknown保存禁止）。

# TASK 2) getCurrentUserContext の Supabaseモード遮断（LS先読み禁止）
# - 現状 getCurrentUserContext が localStorage を先に読んでいる場合は、
#   Supabaseモードなら最上段で即 return null にする（LS由来ユーザー混入の芽を摘む）。
# - Supabaseモードの currentUser は getCurrentUserSSOT（session + members）を正本として使う。
# - LocalFallback時だけ getCurrentUserContext / mockDatabase を使う。

# TASK 3) DataMode の唯一正本を確定
# - dataMode が二重管理されている（appState.ts / supabase.ts 等）箇所を棚卸しし、
#   “唯一の正本” を src/utils/supabase.ts の getDataMode() に統一する。
# - isSupabaseAvailable() などの別判定が残る場合は互換ラッパーに落とし、
#   内部では最終的に getDataMode() に必ず合流させる。

# TASK 4) 修正レポートに「DB整合チェック（SQL）」を追加（Codexは実行しない、手順だけ出す）
# - direction-owner-changed が Supabase DB の enum(public.client_event_type) に存在するかチェックSQLを提示
# - もし無い場合の migration SQL を提示（ALTER TYPE ... ADD VALUE）
# - direction変更ログのトリガーが挿入する type が direction-owner-changed になっているか確認観点を提示

# OUTPUT（必須）
# - 修正レポート（MODEテンプレ、目的、変更点、影響範囲、検証手順）
# - git diff
# - DB整合チェックSQL（enum値一覧、必要ならADD VALUE）