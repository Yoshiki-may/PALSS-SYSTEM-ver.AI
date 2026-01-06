<!--
PALSS SYSTEM — Guidelines (Execution Runbook)
Location: src/guidelines/Guidelines.md
Rule: 迷ったらこのファイルが最優先。仕様の正本は src/docs。
-->

# PALSS SYSTEM — Execution Guidelines（最優先 / Runbook）

PALSS SYSTEM を **SSOT/SEI** と **Clean Architecture（依存は内側へ）** に準拠しながら、段階的に改善していくための **実行ルール**。  
**迷ったらこのファイルを優先**し、仕様・契約・監査の正本は **`src/docs/`** を参照する。

---

## 0) 30秒で開始（必須：Mode宣言テンプレ）

作業の最初に、必ずこれを貼る（レビューも監査も速くなる）。

```text
MODE: A | B | AB
SCOPE: （今回触る範囲を1行）
NON-GOALS: （今回はやらないことを1行）
DONE: （合格条件を1行）
Mode A（SSOT整備）：UI/UXロック。内部整備（定数参照・Usecase統制・依存違反修正・migrate等）のみ。

Mode B（UI/UX改善）：UI/UX変更OK。ただし SSOT契約値 / Usecase統制 / 依存方向 を絶対に壊さない。

Mode AB（A→B段階実行）：Aを先に完了 → Bの改善案提示で停止 → 明示許可が出た範囲のみB実行。

1) 正本（docs）への入口（迷ったらここ）
docs索引（入口）：../docs/README.md

docsは常に更新される。Guidelinesは “実行ルール” と “最短参照導線” に集中し、詳細はdocsへ逃がす。

2) Quick Jump（頻出：ここから直で飛ぶ）
SSOT（最重要）
SSOT Registry（契約値・Storage Keys など）

canonical: ../docs/ssot/SSOT_REGISTRY.md

legacy shim（存在する場合）: ../docs/SSOT_REGISTRY.md

DBデータ辞書（★最重要）

../docs/ssot/data/CLIENT_DATA_DICTIONARY.md

画面→内部名→DB列（★最重要）

../docs/ssot/ui-map/DASHBOARD_FIELD_MAP.md

イベント規約（event type / payload）

../docs/ssot/events/SSOT_EVENT_CATALOG.md

可視/権限の正本

../docs/ssot/ownership/OWNERSHIP_MODEL.md

禁止事項・監査観点（ランタイムルール）

../docs/ssot/runtime/SSOT_RUNTIME_RULES.md

実装・検証（Supabase / Integration）
Supabase DB契約（Phase A）

../docs/implementation/supabase/PHASE_A_DB_CONTRACT.md

RLS 本番寄せ（Phase B）

../docs/implementation/supabase/PHASE_B_RLS_PROD.md

検証手順・確定値（A→B）

../docs/implementation/supabase/VERIFICATION_A_TO_B.md

AIが引くべきデータ束（SQL/例/注意）

../docs/implementation/integration/CLIENT_CONTEXT_BUNDLE.md

AI運用ノート（権限/取得方式/注意）

../docs/implementation/integration/AI_INTEGRATION_NOTES.md

UI（KPI/カード設計の棚がある場合）
../docs/ui/ 配下（Cards / Metrics / Alerts など）を参照（索引は docs/README を優先）

3) Non-Negotiables（絶対ルール / MUST）
3.1 SSOT契約値（保存値）は kebab-case 固定
永続化される契約値（ClientStage / ClientEventType / templateRef 等）は kebab固定

保存値のリネーム禁止

正本：SSOT Registry（上のQuick Jump）

3.2 直書き禁止：kebab文字列をコードに書かない
比較/代入/保存で "kebab-string" を直書きしない

必ず UPPER_SNAKE の定数参照のみで扱う

例：CLIENT_STAGE.ACTIVE

ルールの根拠：SSOT Registry / runtime rules

3.3 書き込み口は Usecase のみ（Usecase統制）
stage/owner/event追記などの 書き込み操作はUsecaseが唯一の入口

Repository直叩きで書き込み禁止（読み取りは可）

「stage更新 + stage-changed追記」は 同一操作として必ずセット

3.4 ClientEvent は append-only
追記のみ（append-only）

取消/訂正は削除/上書きではなく 追加イベントで履歴を残す

3.5 即NG（SSOT崩壊パターン）
clientId || 'client-1' 等のフォールバック

日本語ラベルによる条件分岐（表示文言でロジックを作らない）

migrateで未知値を黙って別値に丸める（静かに間違えるのは禁止）

4) Clean Architecture（境界の強制）
4.1 依存方向（importルール）
✅ OK：UI → Usecase → (Ports) → Domain

✅ OK：Infrastructure → Ports → Domain

❌ NG：Domain が UI/Usecase/Infrastructure を import

❌ NG：Usecase が React/window/localStorage/supabase を import

❌ NG：UI が Infrastructure（localStorage/supabase等）を直importして書き込む

4.2 迷ったときの配置ガイド（即決用）
表示だけ：UI

読み取り：UI →（必要なら）Usecase → Repository(read)

書き込み：UI → Usecase（必須） → Repository(write) → event append-only

永続化の詳細：Infrastructure

契約値・型・定数：Domain

5) Done（完了条件 / 必須チェック）
共通（全Mode）
TypeScriptチェックが通る（tsc --noEmit 相当）

ビルドが通る（プロジェクト既定）

禁止パターンが増えていない（検索）

|| 'client-1'

kebab直書き

UIからの直接書き込み

Mode A（UI/UX固定）
UI/UXが変わっていない（見た目・文言・導線）

Mode B（UI/UX変更OK）
SSOT契約値 / Usecase統制 / 依存方向 が壊れていない

6) Guidelines更新ルール（今回の反省点の対策）
Guidelinesが古くなるのが一番事故るので、これだけは固定する。

docsの構造や正本が変わったら 同PRで このファイルの「Quick Jump」も更新する

詳細説明は書き足さない（それはdocsへ）。Guidelinesは Runbook + 入口 に徹する

迷いを増やす重複を作らない（同じことを2箇所に長文で書かない）