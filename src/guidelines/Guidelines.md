# PALSS SYSTEM — Figma Make System Guidelines

このガイドラインは、PALSS SYSTEMを **SSOT/SEI仕様** と **Clean Architecture（依存は内側へ）** に準拠しながら、段階的に改善していくためのルールです。  
迷ったらこのファイルを優先。

---

## 📚 正本ドキュメント（Reference / SSOT）

**このGuidelines.mdが最優先**ですが、詳細仕様・監査基準・アーキテクチャルールは **`/docs/` 配下の正本ドキュメント**を参照してください。

**📖 正本ドキュメントの索引**: [/docs/README.md](/docs/README.md) — 迷った時の参照順・更新フロー等はこちら

| ドキュメント | 役割 | 参照タイミング |
|------------|------|--------------|
| **[/docs/SSOT_REGISTRY.md](/docs/SSOT_REGISTRY.md)** | SSOT契約値・Storage Keys・actorId/notes契約の正本 | SSOT値追加・保存キー確認・監査パラメータ確認時 |
| **[/docs/ARCHITECTURE_GUARDRAILS.md](/docs/ARCHITECTURE_GUARDRAILS.md)** | Clean Architecture層・依存方向・配置ルールの正本 | 新規モジュール作成・依存違反チェック時 |
| **[/docs/CODING_STANDARDS.md](/docs/CODING_STANDARDS.md)** | 直書き禁止・normalize・require・Storage keys規約 | コードレビュー・コーディング時 |
| **[/docs/AUDIT_PLAYBOOK.md](/docs/AUDIT_PLAYBOOK.md)** | 監査コマンド・合否基準の正本 | Phase完了時の検証・リリース前監査時 |
| **[/docs/MODE_AB_PLAYBOOK.md](/docs/MODE_AB_PLAYBOOK.md)** | Mode AB運用プロトコル（Step A→B提案→停止） | Mode AB実行時の手順確認 |

**優先順位**: Guidelines.md（実行ルール） > docs/（詳細仕様・監査基準）  
**変更管理**: SSOT値追加・Storage key追加等は **docs/ を先に更新**してからコード実装

---

## 0. 作業モード（必須）

PALSSは作業を3モードで運用する。  
**プロンプト冒頭で必ずモードを宣言**すること。

- **Mode A（SSOT整備）**：UI/UXロック。内部整備（定数参照・Usecase統制・migrate等）のみ行う。
- **Mode B（UI/UX改善）**：UI/UX変更OK。ただしSSOT契約値とClean Architectureの依存ルールは絶対に壊さない。
- **Mode AB（A→B段階実行）**：Aを先に完了し、その後Bの改善案を提示して一度停止。**ユーザーの明示許可が出た場合のみBを実行**する。

---

## 1. 絶対ルール（Non-Negotiables / MUST）

### 1.1 SSOT契約値（保存値）は kebab-case 固定
- 永続化される契約値（ClientStage / ClientEventType / AIOutputType / EvaluationDecision / EvaluationReasonTag / templateRef）は **kebab固定**
- **保存値のリネームは禁止**
- **詳細**: [/docs/SSOT_REGISTRY.md](/docs/SSOT_REGISTRY.md) 参照

### 1.2 直書き禁止：コードは定数参照のみ
- kebab文字列をコード内で比較/代入/保存しない  
- すべて **UPPER_SNAKEの定数参照**で扱う  
  例：`CLIENT_STAGE.ACTIVE`
- **詳細**: [/docs/CODING_STANDARDS.md](/docs/CODING_STANDARDS.md) 参照

### 1.3 書き込み口はUsecaseのみ（Usecase統制）
- stage/owner/event追記などの**書き込み操作はUsecaseが唯一の入口**
- Repository直叩きで書き込み禁止（読み取りは可）
- 「stage更新 + stage-changed追記」は同一操作として必ず行う
- **詳細**: [/docs/ARCHITECTURE_GUARDRAILS.md](/docs/ARCHITECTURE_GUARDRAILS.md) 参照

### 1.4 ClientEventは append-only
- ClientEventは追記のみ（append-only）
- 取消/訂正は削除/上書きではなく追加イベントで残す

### 1.5 禁止事項（SSOT崩壊）
- `clientId || 'client-1'` 等のフォールバック
- 日本語ラベルによる条件分岐
- migrateで未知値を黙って別値に丸める（静かに間違えるのは禁止）

---

## 2. アーキテクチャルール（Clean Architecture / 境界の強制）

### 2.1 層の責務（PALSSの現構造に対応）
- **Domain（純粋）**：`types/`, `constants/`  
  - React / window / localStorage / Supabase / fetch を知らない  
  - ルール・型・SSOT定数（kebab固定）を持つ
- **Application（Usecase）**：`usecases/`  
  - 書き込みの統制、Gate、整合性（stage+eventなど）  
  - 具象実装（LocalStorage/Supabase等）を知らない（interfaceに依存）
- **Ports（interface）**：`repositories/interfaces.ts`（または同等のinterface群）  
  - Usecaseが依存する契約（Repositoryインターフェース）
- **Infrastructure（詳細）**：`repositories/*Repository.ts`、`utils/`内の永続化/外部I/O  
  - localStorage / Supabase / 外部API を扱うのはここだけ
- **Presentation（UI）**：`components/` と `App.tsx`  
  - 画面はUI層で完結。書き込みはUsecase経由に統一
- **詳細**: [/docs/ARCHITECTURE_GUARDRAILS.md](/docs/ARCHITECTURE_GUARDRAILS.md) 参照

### 2.2 依存方向（importルール）
- ✅ OK：UI → Usecase → (Ports) → Domain
- ✅ OK：Infrastructure → Ports → Domain
- ❌ NG：DomainがUI/Usecase/Infrastructureをimport
- ❌ NG：UsecaseがReact/window/localStorage/supabaseをimport
- ❌ NG：UIがInfrastructure（localStorage/supabase等）を直importして書き込む
- **詳細**: [/docs/ARCHITECTURE_GUARDRAILS.md](/docs/ARCHITECTURE_GUARDRAILS.md) 参照

---

## 6. 変更後の必須チェック（完了条件）
- TypeScriptチェックが通る（`tsc --noEmit` 相当）
- ビルドが通る（プロジェクト既定）
- Mode A：UI/UXが変わっていない
- Mode B：SSOT契約値/Usecase統制/依存方向が壊れていない
- 禁止パターンが増えていない（検索）
  - `|| 'client-1'`
  - kebab文字列直書き
  - UIからの直接書き込み
- **詳細**: [/docs/AUDIT_PLAYBOOK.md](/docs/AUDIT_PLAYBOOK.md) 参照