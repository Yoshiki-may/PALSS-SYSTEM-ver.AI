# PALSS SYSTEM — Documentation Index（正本ドキュメント索引）

**Version**: 1.0  
**Updated**: 2025-12-27  
**Owner**: Architecture/CTO  
**Purpose**: 正本ドキュメントの入口・更新フロー・参照順の一本化

---

## 📚 正本ドキュメント一覧（Single Source of Truth）

このディレクトリ（`/docs/`）には、PALSS SYSTEMの**正本（SSOT）ドキュメント**が格納されています。  
**正本（canonical）は `docs/ssot/` と `docs/implementation/` のみ**です。その他の棚は参照用（RAG対象外）です。  
**重要**: ルート直下のドキュメントは極力置かない方針です。必ず `/docs/` と `/guidelines/` を参照してください。

| ドキュメント | 役割 | 参照タイミング | 更新頻度 |
|------------|------|--------------|---------|
| **[/guidelines/Guidelines.md](/guidelines/Guidelines.md)** | 実行ルール（最優先） | **常に最初に確認** | 高（毎Phase） |
| **[SSOT_REGISTRY.md](ssot/SSOT_REGISTRY.md)** | SSOT契約値・Storage Keys・actorId/notes契約の正本 | SSOT値追加・保存キー確認・監査パラメータ確認時 | 高（SSOT追加時） |
| **[ARCHITECTURE_GUARDRAILS.md](architecture/ARCHITECTURE_GUARDRAILS.md)** | Clean Architecture層・依存方向・配置ルールの正本 | 新規モジュール作成・依存違反チェック時 | 中（アーキテクチャ変更時） |
| **[CODING_STANDARDS.md](architecture/CODING_STANDARDS.md)** | 直書き禁止・normalize・require・Storage keys規約 | コードレビュー・コーディング時 | 中（規約追加時） |
| **[AUDIT_PLAYBOOK.md](audit/AUDIT_PLAYBOOK.md)** | 監査コマンド・合否基準の正本 | Phase完了時の検証・リリース前監査時 | 低（監査項目追加時） |
| **[MODE_AB_PLAYBOOK.md](plan/MODE_AB_PLAYBOOK.md)** | Mode AB運用プロトコル（Step A→B提案→停止） | Mode AB実行時の手順確認 | 低（運用プロトコル変更時） |

---

## 🧱 SSOTゲート仕様書パック（Phase0→5優先）
**目的**: SSOT（Supabase public）を正本として、DB/画面/イベント/AI取得束を「すぐ統合」できる状態にする。

### 読む順番（最短）
1. `src/docs/implementation/supabase/VERIFICATION_BASELINE.md`（Baseline固定）
2. `src/docs/implementation/supabase/PHASE_A_DB_CONTRACT.md`（DB契約）
3. `src/docs/implementation/supabase/PHASE_B_RLS_PROD.md`（RLS本番寄せ）
4. `src/docs/plan/ssot-gate/DIRECTION_E2E.md`（DB側E2E）
5. `src/docs/ssot/data/CLIENT_DATA_DICTIONARY.md`（データ辞書）
6. `src/docs/ssot/events/SSOT_EVENT_CATALOG.md`（イベント規約）
7. `src/docs/ssot/ui-map/DASHBOARD_FIELD_MAP.md`（画面→内部名→DB列）
8. `src/docs/implementation/integration/CLIENT_CONTEXT_BUNDLE.md`（AI取得束）
9. `src/docs/implementation/integration/AI_INTEGRATION_NOTES.md`（AI運用ノート）

### Gate（完了条件）
- Baselineが残っており、差分説明ができる
- 画面マップとデータ辞書だけで統合が開始できる
- client_events が append-only で解釈可能（payload規約がある）

### docs運用ルール（必須）
- **SQL（コードブロック）と検証ログは分離**する
- 検証は原則 **BEGIN→ROLLBACK**
- set_config は **DOブロック**で実行する

### 📊 補完ドキュメント（履歴・レポート系）

| ドキュメント | 役割 | 用途 |
|------------|------|------|
| **[ARCHITECTURE_MIGRATION_SUMMARY.md](reports/ARCHITECTURE_MIGRATION_SUMMARY.md)** | Clean Architecture移行サマリー | 移行完了の証跡 |
| **[CLEAN_ARCHITECTURE_FINAL_REPORT.md](reports/CLEAN_ARCHITECTURE_FINAL_REPORT.md)** | Clean Architecture完全移行レポート | 移行完了の詳細 |
| **[CLEAN_ARCHITECTURE_MIGRATION_GUIDE.md](architecture/CLEAN_ARCHITECTURE_MIGRATION_GUIDE.md)** | Clean Architecture移行ガイド | 移行手順の参照 |
| **[SSOT_SEI_GAP_ANALYSIS.md](reports/SSOT_SEI_GAP_ANALYSIS.md)** | SSOT/SEI仕様ギャップ分析 | 移行前の分析結果 |
| **[SSOT_SEI_IMPLEMENTATION_REPORT.md](reports/SSOT_SEI_IMPLEMENTATION_REPORT.md)** | SSOT/SEI仕様実装レポート | 実装完了の証跡 |
| **[KEBAB_ELIMINATION_PROGRESS.md](reports/KEBAB_ELIMINATION_PROGRESS.md)** | kebab直書き撲滅進捗レポート | 撲滅作戦の進捗 |
| **[reports/REPORTS_SUMMARY_2025-12.md](reports/REPORTS_SUMMARY_2025-12.md)** | 2025-12レポート索引（集約） | 過去レポートの参照入口 |

---

## 🔄 更新フロー（どのドキュメントをいつ更新するか）

### 【A】SSOT値追加時（ClientStage, EventType, 新規enum等）

```mermaid
graph LR
    A[SSOT値追加の必要性発生] --> B[SSOT_REGISTRY.md を更新]
    B --> C[src/core/modules/.../domain/constants/ に定数追加]
    C --> D[Usecase実装]
    D --> E[audit/AUDIT_PLAYBOOK.md で監査]
```

**更新対象**:
1. `ssot/SSOT_REGISTRY.md` — 新規SSOT値を追加（kebab値・定数名・Type・マッピング）
2. `src/core/modules/.../domain/constants/status.ts` 等 — 定数定義を追加
3. （必要に応じて）`architecture/CODING_STANDARDS.md` — 新規規約を追加

### 【B】新規モジュール作成時（新規Domain/Usecase等）

```mermaid
graph LR
    A[新規モジュール作成] --> B[architecture/ARCHITECTURE_GUARDRAILS.md を確認]
    B --> C[配置ルール・依存方向を遵守]
    C --> D[実装]
    D --> E[依存違反チェック]
```

**更新対象**:
1. `architecture/ARCHITECTURE_GUARDRAILS.md` — （必要に応じて）新規層・配置ルールを追記
2. 実装（src/core/modules/配下）

### 【C】Phase完了時（P1, P2, P3等）

```mermaid
graph LR
    A[Phase実装完了] --> B[audit/AUDIT_PLAYBOOK.md の監査実行]
    B --> C[Pass/Fail判定]
    C --> D[docs/AUDIT_RESULTS_YYYY-MM-DD.md 保存]
    D --> E[次Phaseへ]
```

**更新対象**:
1. `docs/AUDIT_RESULTS_YYYY-MM-DD.md` — 監査結果を保存（証跡）
2. （必要に応じて）`ssot/SSOT_REGISTRY.md`, `architecture/CODING_STANDARDS.md` を更新

### 【D】運用プロトコル変更時（Mode AB等）

**更新対象**:
1. `plan/MODE_AB_PLAYBOOK.md` — 運用手順の変更を反映
2. `/guidelines/Guidelines.md` — （必要に応じて）実行ルールを更新

---

## 🧭 迷った時の参照順（優先順位）

### 【最優先】実行ルール

```
1. /guidelines/Guidelines.md を読む
   ↓
2. 該当するdocs/正本ドキュメントを参照（下記参照）
   ↓
3. 不明点は停止して確認
```

### 【ケース別参照先】

| 迷っている内容 | 参照先（優先順） |
|-------------|----------------|
| **SSOT値の追加・確認** | 1. `ssot/SSOT_REGISTRY.md` → 2. `src/core/modules/.../domain/constants/` |
| **保存値のリネーム可否** | 1. `Guidelines.md` (禁止) → 2. `ssot/SSOT_REGISTRY.md` (移行手順) |
| **直書き禁止の確認** | 1. `architecture/CODING_STANDARDS.md` → 2. `ssot/SSOT_REGISTRY.md` |
| **Usecase統制の確認** | 1. `Guidelines.md` (1.3 書き込み口) → 2. `architecture/ARCHITECTURE_GUARDRAILS.md` |
| **新規モジュール配置** | 1. `architecture/ARCHITECTURE_GUARDRAILS.md` → 2. `Guidelines.md` (2.1 層の責務) |
| **依存方向の確認** | 1. `architecture/ARCHITECTURE_GUARDRAILS.md` → 2. `Guidelines.md` (2.2 依存方向) |
| **Storage key追加** | 1. `ssot/SSOT_REGISTRY.md` → 2. `architecture/CODING_STANDARDS.md` |
| **監査コマンド実行** | 1. `audit/AUDIT_PLAYBOOK.md` → 2. `Guidelines.md` (6. 完了条件) |
| **Mode AB実行** | 1. `plan/MODE_AB_PLAYBOOK.md` → 2. `Guidelines.md` (0. 作業モード) |

### 【禁止事項確認】

**絶対に禁止**（Guidelines.md 1.5 禁止事項）:
- ❌ SSOT値のリネーム
- ❌ `clientId || 'client-1'` 等のフォールバック
- ❌ 日本語ラベルによる条件分岐
- ❌ migrateで未知値を黙って別値に丸める
- ❌ UI層からのRepository直叩き書き込み
- ❌ Domain層でのReact/window/localStorage import

---

## 📁 アーカイブ済みドキュメント

### `/docs/archive/2025-12/`

| ファイル | 理由 | 復元方法 |
|---------|------|---------|
| `ERD.md`, `RLS_POLICY.md`, `SECURITY_BASELINE.md` | Phase 1-9完了、実装完了 | 参照のみ（復元不要） |
| `schema_final.sql`, `rls_final.sql`, `seed_minimal.sql` | 実装済み（/supabase/に反映） | 参照のみ |
| `Attributions.md`, `Guidelines.md`, `README.md` | 旧版（更新済み） | 参照のみ |
| `reports/` | 2025-12の過去レポートを集約 | 参照のみ（索引は /docs/reports/REPORTS_SUMMARY_2025-12.md） |

### `/archive/2025-12-27_ssot-refactor/`

| ファイル | 理由 | 復元方法 |
|---------|------|---------|
| `SSOT_REGISTRY.md` (v1.0) | 古いバージョン（正本はv1.1） | `cp archive/.../docs/ssot/SSOT_REGISTRY.md ./` |
| `API_CONTRACT.md`, `BACKEND_SPECIFICATION.md`, `PALSS_SYSTEM_SPECIFICATION.md` | 実装完了済み | Git履歴参照 |
| `CLEANUP_*`, `PHASE_A_*`, `P0-3-SUMMARY.md` 等 | 実装完了済み | Git履歴参照 |
| `cleanup_archive.sh`, `cleanup_plan.json` | 実行済みスクリプト | Git履歴参照 |
| `utils/testDataGenerator.ts` | 参照0（不要） | `cp archive/.../code/utils/testDataGenerator.ts ./utils/` |

---

## 🔍 ドキュメント検索（Quick Find）

### キーワード別索引

| キーワード | 参照先 |
|----------|--------|
| **kebab-case** | ssot/SSOT_REGISTRY.md, architecture/CODING_STANDARDS.md |
| **UPPER_SNAKE** | ssot/SSOT_REGISTRY.md, architecture/CODING_STANDARDS.md |
| **ClientStage** | SSOT_REGISTRY.md, src/core/modules/clients/domain/constants/status.ts |
| **ClientEvent** | SSOT_REGISTRY.md, src/core/modules/clients/domain/entities/clientEvent.ts |
| **Storage Keys** | SSOT_REGISTRY.md, src/core/infrastructure/persistence/localStorage/storage.ts |
| **Usecase統制** | Guidelines.md (1.3), architecture/ARCHITECTURE_GUARDRAILS.md |
| **依存方向** | architecture/ARCHITECTURE_GUARDRAILS.md, Guidelines.md (2.2) |
| **normalize** | architecture/CODING_STANDARDS.md, ssot/SSOT_REGISTRY.md |
| **append-only** | Guidelines.md (1.4), SSOT_REGISTRY.md |
| **actorId/notes** | SSOT_REGISTRY.md |

---

## 🎯 運用ベストプラクティス

### 【DO】やるべきこと

1. **迷ったらGuidelines.md を読む**（最優先）
2. **SSOT値追加時は SSOT_REGISTRY.md を先に更新**してからコード実装
3. **Phase完了時は必ず監査を実行**（audit/AUDIT_PLAYBOOK.md）し、結果を保存
4. **新規モジュール作成時は architecture/ARCHITECTURE_GUARDRAILS.md を確認**
5. **Mode AB実行時は plan/MODE_AB_PLAYBOOK.md を参照**

### 【DON'T】やってはいけないこと

1. **ルート直下のドキュメントを参照しない**（陳腐化済み、`/docs/` が正本）
2. **SSOT値をリネームしない**（移行のみ、Guidelines.md 1.1）
3. **ドキュメントを複数箇所に重複して書かない**（正本は1箇所のみ）
4. **監査をスキップしない**（Phase完了時は必須）
5. **依存方向を逆にしない**（Domain → Usecase → UI の順、architecture/ARCHITECTURE_GUARDRAILS.md）

---

## 📊 ドキュメント更新履歴

| 日付 | 更新内容 | 更新者 |
|------|---------|-------|
| 2025-12-27 | 初版作成（正本索引の一本化） | Architecture/CTO |

---

## 🔗 関連リンク

- **Guidelines.md**: [/guidelines/Guidelines.md](/guidelines/Guidelines.md)
- **SSOT源泉**: `/src/core/modules/clients/domain/constants/status.ts`
- **Storage Keys**: `/src/core/infrastructure/persistence/localStorage/storage.ts`
- **DI Container**: `/src/core/main/di/container.ts`

---

**END OF docs/README.md**
