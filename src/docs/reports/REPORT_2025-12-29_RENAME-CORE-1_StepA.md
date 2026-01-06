# REPORT — RENAME-CORE-1 (Step A)
Date: 2025-12-29
Mode: Mode AB (Step A only)
Scope: Rename /src/src -> /src/core, consolidate past reports, update path references

---

## 1. 概要（タスクID/範囲/Mode）
- Task ID: RENAME-CORE-1
- Scope: Directory rename, import path updates, docs path alignment, report consolidation
- Mode: AB Step A (UI/UXロック)

## 2. ギャップ分析（修正前の問題点）
- Path duplication: `/src/src` が重複し参照が分散
- Docs drift: `src/application`, `src/modules` など旧パス参照が多数
- Reports sprawl: `docs/reports` に過去レポートが分散

## 3. 修正内容（ファイル別）
- Directory rename: `src/src` -> `src/core`
- Code imports: `../src/...` を `../core/...` へ更新
- Docs references: `src/application|modules|infrastructure|shared|main|dev` を `src/core/...` へ更新
- Reports: `docs/reports` を `docs/archive/2025-12/reports` に移動し索引を追加
- README: レポート索引/アーカイブの案内を追加

## 4. 仕様準拠チェック（SSOT/直書き禁止/Usecase/append-only/unknown保存禁止/依存方向）
- SSOT: 保存値の変更なし
- 直書き禁止: ルール変更なし（監査のみ実施）
- Usecase統制: 書き込み実装の変更なし
- append-only: 変更なし
- unknown保存禁止: 変更なし
- 依存方向: パス変更のみ（依存関係の向きは維持）

## 5. UI/UXチェック（A=不変、B=許可範囲のみ）
- Step Aのみ実施。UI/UX変更なし

## 6. 検証結果（tsc/build/rg）＋Gate（PASS/PENDING）
- tsc --noEmit: **未実行**（npx が見つからず）
- npm run build: **未実行**（npm が見つからず）
- AUDIT_PLAYBOOK rg:
  - A) literals: 実行（components/utils のパスが存在せずエラー。src では多数ヒット）
  - B) localStorage: 初回は node_modules で timeout。`--glob '!node_modules/**'` で再実行
  - B) ai-outputs: バッククォート展開で失敗。エスケープで再実行
  - C) Usecase gate: components パスで失敗。`src/components` で再実行
  - D) require(): components/utils パスで失敗。`src` で再実行
- Gate-SSOT: ✅ PASS（変更なし）
- Gate-Write: ✅ PASS（変更なし）
- Gate-Query: ✅ PASS（変更なし）
- Gate-Build: 🟡 PENDING（npx/npm 不在のため証跡未取得）

## 7. docsログ保存先
- `docs/reports/REPORT_2025-12-29_RENAME-CORE-1_StepA.md`

## 8. 残件と次アクション（Checkpoint token付き）
- PENDING: Gate-Build 証跡（npx/npm が使える環境で tsc/build を実行）
- Checkpoint: `CP_RENAME_CORE_2025-12-29`

---

## 9. 変更ファイル一覧
(Generated from `git diff --name-status -- . ':(exclude)node_modules/**'`)

## 10. パッチ（新規は全文、既存はdiff）
(Generated from `git diff -- . ':(exclude)node_modules/**'`)
M	import_issues_report.md
M	src/ARCHIVE_PLAN.md
M	src/archive/2025-12-27_ssot-refactor/ARCHIVE_INDEX.md
M	src/components/AIUrlSection.tsx
M	src/components/AddClientModal.tsx
M	src/components/ClientAssignment.tsx
M	src/components/ClientDashboard.tsx
M	src/components/ClientDetailPage.tsx
M	src/components/ClientHeader.tsx
M	src/components/Clients.tsx
M	src/components/ContractModal.tsx
M	src/components/KPIReports.tsx
M	src/components/PipelineProgress.tsx
M	src/components/SalesBoard.tsx
M	src/components/SupportDashboard.tsx
M	src/components/UserLinkageManager.tsx
M	src/components/ai-output/AIOutputPage.tsx
M	src/components/client-board/ClientMessagesView.tsx
M	src/components/client-detail/AIAnalysisTab.tsx
M	src/components/control-board/ExecutiveDashboard.tsx
M	src/components/dev/QAPanel.tsx
M	src/components/direction-board/DirectionApprovals.tsx
M	src/components/direction-board/DirectionClientDetail.tsx
M	src/components/direction-board/DirectionDashboard.tsx
M	src/components/direction-board/DirectionTasks.tsx
M	src/components/sidebar/TwoLayerSidebar.tsx
M	src/constants/status.ts
M	src/docs/ui/ALERTS_AND_NOTIFICATIONS.md
M	src/docs/architecture/ARCHITECTURE_GUARDRAILS.md
M	src/docs/reports/ARCHITECTURE_MIGRATION_SUMMARY.md
M	src/docs/audit/AUDIT_RESULTS_2025-12-27.md
M	src/docs/reports/CLEAN_ARCHITECTURE_FINAL_REPORT.md
M	src/docs/architecture/CLEAN_ARCHITECTURE_MIGRATION_GUIDE.md
M	src/docs/ui/DASHBOARD_CARDS_CATALOG.md
M	src/docs/README.md
M	src/docs/plan/ROADMAP.md
M	src/docs/ssot/SSOT_REGISTRY.md
M	src/docs/reports/SSOT_SEI_IMPLEMENTATION_REPORT.md
D	src/docs/reports/REPORT_2025-12-27_CP3.md
D	src/docs/reports/REPORT_2025-12-27_CP4.md
D	src/docs/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md
D	src/docs/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md
D	src/docs/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md
D	src/docs/reports/REPORT_2025-12-27_CP4B_A001.md
D	src/docs/reports/REPORT_2025-12-27_CP4B_ClientAlertsUI.md
D	src/docs/reports/REPORT_2025-12-27_CP4B_SalesAlertsUI.md
D	src/docs/reports/REPORT_2025-12-27_CP4B_SupportAlertsUI.md
D	src/docs/reports/REPORT_2025-12-27_RM-010-011-012.md
D	src/docs/reports/REPORT_2025-12-27_RM-020-021.md
D	src/docs/reports/REPORT_2025-12-27_RM-024-025.md
D	src/docs/reports/REPORT_2025-12-27_RM-031.md
D	src/docs/reports/REPORT_2025-12-27_RM-032.md
D	src/docs/reports/REPORT_2025-12-27_RM-033.md
D	src/docs/reports/REPORT_2025-12-27_RM-034.md
D	src/docs/reports/REPORT_2025-12-28_RM-ORG-001_StepA.md
D	src/docs/reports/REPORT_2025-12-28_RM-ORG-001_StepB.md
M	src/repositories/MockClientEventRepository.ts
D	src/src/application/auth/getCurrentUserContext.ts
D	src/src/application/index.ts
D	src/src/application/ownership/ownershipPolicy.ts
D	src/src/application/query/DashboardQueryService.ts
D	src/src/application/query/OrganizationQueryService.ts
D	src/src/application/query/getClientEvents.ts
D	src/src/application/query/loadDashboardQueryInput.ts
D	src/src/application/query/loadOrganizationQueryInput.ts
D	src/src/dev/docs/QAPM_USER_DISPLAY_ANALYSIS.md
D	src/src/dev/flags.ts
D	src/src/dev/index.ts
D	src/src/dev/testData/testDataGenerator.ts
D	src/src/dev/utils/userGrouping.ts
D	src/src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts
D	src/src/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts
D	src/src/infrastructure/persistence/localStorage/storage.ts
D	src/src/infrastructure/persistence/localStorage/storageKeyBuilders.ts
D	src/src/infrastructure/persistence/localStorage/systemStorageKeys.ts
D	src/src/infrastructure/persistence/localStorage/uiStorageKeys.ts
D	src/src/main/di/container.ts
D	src/src/main/di/userContainer.ts
D	src/src/modules/clients/adapters/controllers/useClientUsecases.ts
D	src/src/modules/clients/application/ports/IClientEventRepository.ts
D	src/src/modules/clients/application/ports/IClientRepository.ts
D	src/src/modules/clients/application/usecases/ClientUsecase.ts
D	src/src/modules/clients/domain/constants/status.ts
D	src/src/modules/clients/domain/entities/clientEvent.ts
D	src/src/modules/clients/presentation/constants/clientDisplayStatus.ts
D	src/src/modules/clients/presentation/constants/pipelineFilterId.ts
D	src/src/modules/users/adapters/controllers/useUserUsecases.ts
D	src/src/modules/users/application/usecases/UserUsecase.ts
D	src/src/modules/users/infrastructure/repositories/UserRepository.ts
D	src/src/shared/domain/constants/approvalStatus.ts
D	src/src/shared/domain/constants/contentStatus.ts
D	src/src/shared/domain/constants/contentType.ts
D	src/src/shared/domain/constants/index.ts
D	src/src/shared/domain/constants/memberRole.ts
D	src/src/shared/domain/constants/taskStatus.ts
D	src/src/shared/domain/types/actor.ts
M	src/types/actor.ts
M	src/types/event.ts
M	src/usecases/clientUsecase.ts
M	src/utils/appState.ts
M	src/utils/clientData.ts
M	src/utils/contractData.ts
M	src/utils/dataMigration.ts
M	src/utils/kpiCalculator.ts
M	src/utils/mockDatabase.ts
M	src/utils/screenMap.ts
M	src/utils/storage.ts
M	src/utils/supabase.ts
M	src/utils/userProfile.ts
diff --git a/import_issues_report.md b/import_issues_report.md
index 3f05382..b7c9d3b 100644
--- a/import_issues_report.md
+++ b/import_issues_report.md
@@ -2,18 +2,18 @@
 
 ## 1. パスが間違っているimport（修正が必要）
 
-### `src/src/modules/users/application/usecases/UserUsecase.ts`
+### `src/core/modules/users/application/usecases/UserUsecase.ts`
 - **現在のimport**: `../../../shared/domain/types/actor`
 - **問題**: パスが1階層足りない
 - **正しいパス**: `../../../../shared/domain/types/actor`
-- **実際のファイル**: `src/src/shared/domain/types/actor.ts` (存在する)
+- **実際のファイル**: `src/core/shared/domain/types/actor.ts` (存在する)
 - **修正方法**: `../../../` → `../../../../`
 
-### `src/src/modules/users/infrastructure/repositories/UserRepository.ts`
+### `src/core/modules/users/infrastructure/repositories/UserRepository.ts`
 - **問題1**: `../../../infrastructure/persistence/localStorage/storage`
 - **問題**: パスが1階層足りない
 - **正しいパス**: `../../../../infrastructure/persistence/localStorage/storage`
-- **実際のファイル**: `src/src/infrastructure/persistence/localStorage/storage.ts` (存在する)
+- **実際のファイル**: `src/core/infrastructure/persistence/localStorage/storage.ts` (存在する)
 - **修正方法**: `../../../` → `../../../../`
 
 - **問題2**: `../../../../utils/mockDatabase`
@@ -55,4 +55,3 @@
 ### 優先度
 - **高**: パスが間違っているimport（3箇所）- これらは実行時エラーの原因になります
 - **中**: ファイルが存在しないimport（2箇所）- 型定義ファイルなので、型チェック時にエラーになります
-
diff --git a/src/ARCHIVE_PLAN.md b/src/ARCHIVE_PLAN.md
index 6f1c45e..0819b4c 100644
--- a/src/ARCHIVE_PLAN.md
+++ b/src/ARCHIVE_PLAN.md
@@ -35,8 +35,8 @@
 | SA-06 | `/OPS_RUNBOOK.md` | doc | 運用手順書、コード参照0 | `rg "from.*OPS_RUNBOOK" --type ts` → 0件 | 運用フェーズで参照（開発では不要） | ✅ SAFE |
 | SA-07 | `/RELEASE_CHECKLIST.md` | doc | リリースチェックリスト、コード参照0 | `rg "from.*RELEASE_CHECKLIST" --type ts` → 0件 | リリース時の参照用（開発では不要） | ✅ SAFE |
 | SA-08 | `/SSOT_IMPLEMENTATION_PLAN.md` | doc | SSOT実装計画書、実装完了済み | `rg "from.*SSOT_IMPLEMENTATION_PLAN" --type ts` → 0件（docs/のみ参照） | 実装完了（docs/ssot/SSOT_REGISTRY.md が正本） | ✅ SAFE |
-| SA-09 | `/PHASE_A_IMPLEMENTATION_REPORT.md` | doc | Phase A完了レポート、実装完了済み | `rg "from.*PHASE_A_IMPLEMENTATION_REPORT" --type ts` → 0件 | 実装完了（src/modules/ に反映済み） | ✅ SAFE |
-| SA-10 | `/P0-3-SUMMARY.md` | doc | P0-P3サマリー、実装完了済み | `rg "from.*P0-3-SUMMARY" --type ts` → 0件 | 実装完了（src/modules/ に反映済み） | ✅ SAFE |
+| SA-09 | `/PHASE_A_IMPLEMENTATION_REPORT.md` | doc | Phase A完了レポート、実装完了済み | `rg "from.*PHASE_A_IMPLEMENTATION_REPORT" --type ts` → 0件 | 実装完了（src/core/modules/ に反映済み） | ✅ SAFE |
+| SA-10 | `/P0-3-SUMMARY.md` | doc | P0-P3サマリー、実装完了済み | `rg "from.*P0-3-SUMMARY" --type ts` → 0件 | 実装完了（src/core/modules/ に反映済み） | ✅ SAFE |
 | SA-11 | `/CLEANUP_ANALYSIS_REPORT.md` | doc | クリーンアップ解析レポート、実施済み | `rg "from.*CLEANUP_ANALYSIS" --type ts` → 0件 | 実施完了（不要） | ✅ SAFE |
 | SA-12 | `/CLEANUP_EXECUTION_GUIDE.md` | doc | クリーンアップ実行ガイド、実施済み | `rg "from.*CLEANUP_EXECUTION" --type ts` → 0件 | 実施完了（不要） | ✅ SAFE |
 | SA-13 | `/CLEANUP_COMPLETION_REPORT.md` | doc | クリーンアップ完了レポート、実施済み | `rg "from.*CLEANUP_COMPLETION" --type ts` → 0件 | 実施完了（不要） | ✅ SAFE |
@@ -52,13 +52,13 @@
 
 | id | path | type | reason | evidence | status | risk |
 |----|------|------|--------|----------|--------|------|
-| NR-01 | `/types/` | code | 7件参照（旧Repository/utils から）、src/へ移行中 | `rg "from.*['\"]../types" --type ts` → 7件（MockRepository, SupabaseRepository, interfaces, autoPull, syncManager, userProfile） | 移行中（src/shared/domain/types/ へ） | ⚠️ REVIEW |
-| NR-02 | `/repositories/` | code | 2件参照（syncManager.ts から）、src/へ移行中 | `rg "from.*['\"]../repositories" --type ts` → 2件（syncManager.ts のみ） | 移行中（src/modules/clients/application/ports/ へ） | ⚠️ REVIEW |
+| NR-01 | `/types/` | code | 7件参照（旧Repository/utils から）、src/へ移行中 | `rg "from.*['\"]../types" --type ts` → 7件（MockRepository, SupabaseRepository, interfaces, autoPull, syncManager, userProfile） | 移行中（src/core/shared/domain/types/ へ） | ⚠️ REVIEW |
+| NR-02 | `/repositories/` | code | 2件参照（syncManager.ts から）、src/へ移行中 | `rg "from.*['\"]../repositories" --type ts` → 2件（syncManager.ts のみ） | 移行中（src/core/modules/clients/application/ports/ へ） | ⚠️ REVIEW |
 | NR-03 | `/usecases/` | code | ドキュメントのみ参照（実コード0）、src/へ移行完了 | `rg "from.*['\"]./usecases" --type ts` → 0件（MD内のみ） | 移行完了の可能性（要確認） | ⚠️ REVIEW |
-| NR-04 | `/constants/status.ts` | code | 1件参照（Clients.tsx から）、src/へ移行中 | `rg "from.*['\"]../constants/status" --type tsx` → 1件（Clients.tsx L36） | 移行中（src/modules/clients/domain/constants/status.ts へ） | ⚠️ REVIEW |
+| NR-04 | `/constants/status.ts` | code | 1件参照（Clients.tsx から）、src/へ移行中 | `rg "from.*['\"]../constants/status" --type tsx` → 1件（Clients.tsx L36） | 移行中（src/core/modules/clients/domain/constants/status.ts へ） | ⚠️ REVIEW |
 
 **推奨アクション（NEEDS_REVIEW）**:
-1. NR-01〜NR-04 の参照元を `/src/modules/` の新実装へ置換
+1. NR-01〜NR-04 の参照元を `/src/core/modules/` の新実装へ置換
 2. 置換完了後、再度参照0を確認してから SAFE_ARCHIVE へ格上げ
 3. 段階的移行（P4以降のフェーズで対応）
 
@@ -84,7 +84,7 @@
 |----------|-------|--------|
 | **正本ドキュメント** | `/docs/ssot/SSOT_REGISTRY.md`, `/docs/architecture/ARCHITECTURE_GUARDRAILS.md`, `/docs/architecture/CODING_STANDARDS.md`, `/docs/audit/AUDIT_PLAYBOOK.md`, `/docs/plan/MODE_AB_PLAYBOOK.md` | 正本（Guidelines.md から参照） |
 | **規約** | `/guidelines/Guidelines.md` | 最優先の実行ルール |
-| **新アーキテクチャ** | `/src/modules/**`, `/src/infrastructure/**`, `/src/main/**`, `/src/shared/**` | Clean Architecture実装（SSOT源泉） |
+| **新アーキテクチャ** | `/src/core/modules/**`, `/src/core/infrastructure/**`, `/src/core/main/**`, `/src/core/shared/**` | Clean Architecture実装（SSOT源泉） |
 | **UI層** | `/components/**`, `/App.tsx` | Presentation層（現役） |
 | **現役utils** | `/utils/mockDatabase.ts` (13件参照), `/utils/storage.ts` (3件参照), `/utils/autoPull.ts` (App.tsx), `/utils/clientData.ts`, `/utils/contractData.ts` 等 | 移行中だが現役使用中 |
 | **ビルド/起動** | `/styles/globals.css`, `/openapi.yaml` | 必須ファイル |
@@ -138,7 +138,7 @@ archive/
 ## Reason（理由）
 
 PALSS SYSTEMは以下の大規模改修を完了しました：
-1. Clean Architecture完全移行（/src/modules/ 配下へ）
+1. Clean Architecture完全移行（/src/core/modules/ 配下へ）
 2. SSOT/SEI仕様完全準拠（kebab固定、定数参照、Usecase統制）
 3. P1〜P3実装完了（stage/owner/name/monthlyFee変更のUsecase統制）
 
@@ -230,10 +230,10 @@ rg "testDataGenerator" --type ts --type tsx
 
 ```bash
 # P4以降のフェーズで段階的に移行
-# 1. /types/ → /src/shared/domain/types/ への参照置換
-# 2. /repositories/ → /src/modules/clients/application/ports/ への参照置換
-# 3. /usecases/ → /src/modules/clients/application/usecases/ への参照置換（完了済みの可能性）
-# 4. /constants/status.ts → /src/modules/clients/domain/constants/status.ts への参照置換
+# 1. /types/ → /src/core/shared/domain/types/ への参照置換
+# 2. /repositories/ → /src/core/modules/clients/application/ports/ への参照置換
+# 3. /usecases/ → /src/core/modules/clients/application/usecases/ への参照置換（完了済みの可能性）
+# 4. /constants/status.ts → /src/core/modules/clients/domain/constants/status.ts への参照置換
 
 # 移行完了後、再度参照0確認してアーカイブ
 ```
diff --git a/src/archive/2025-12-27_ssot-refactor/ARCHIVE_INDEX.md b/src/archive/2025-12-27_ssot-refactor/ARCHIVE_INDEX.md
index cec4c29..cdf59fd 100644
--- a/src/archive/2025-12-27_ssot-refactor/ARCHIVE_INDEX.md
+++ b/src/archive/2025-12-27_ssot-refactor/ARCHIVE_INDEX.md
@@ -10,7 +10,7 @@
 
 PALSS SYSTEMは以下の大規模改修を完了しました：
 
-1. **Clean Architecture完全移行**（`/src/modules/` 配下へ）
+1. **Clean Architecture完全移行**（`/src/core/modules/` 配下へ）
 2. **SSOT/SEI仕様完全準拠**（kebab固定、定数参照、Usecase統制）
 3. **P1〜P3実装完了**（stage/owner/name/monthlyFee変更のUsecase統制）
 4. **正本ドキュメント体系確立**（`/docs/` + `/guidelines/` が正本）
@@ -27,8 +27,8 @@ PALSS SYSTEMは以下の大規模改修を完了しました：
 - `/BACKEND_SPECIFICATION.md` → 実装済み（supabase/schema.sql等）
 - `/PALSS_SYSTEM_SPECIFICATION.md` → 実装済み（src/, docs/）
 - `/SSOT_IMPLEMENTATION_PLAN.md` → 実装完了（docs/ssot/SSOT_REGISTRY.md が正本）
-- `/PHASE_A_IMPLEMENTATION_REPORT.md` → Phase A完了（src/modules/ に反映済み）
-- `/P0-3-SUMMARY.md` → P0-P3完了（src/modules/ に反映済み）
+- `/PHASE_A_IMPLEMENTATION_REPORT.md` → Phase A完了（src/core/modules/ に反映済み）
+- `/P0-3-SUMMARY.md` → P0-P3完了（src/core/modules/ に反映済み）
 
 #### 【C】実施済みクリーンアップ関連（完了済み）
 - `/CLEANUP_ANALYSIS_REPORT.md` → クリーンアップ解析完了
@@ -77,11 +77,11 @@ rg "from.*testDataGenerator|import.*testDataGenerator|require.*testDataGenerator
 | ドキュメント | 実装先 | 確認方法 |
 |------------|--------|---------|
 | `/API_CONTRACT.md` | `/src/`, `/openapi.yaml` | コード実装済み |
-| `/BACKEND_SPECIFICATION.md` | `/supabase/schema.sql`, `/src/infrastructure/` | DB/Repository実装済み |
-| `/PALSS_SYSTEM_SPECIFICATION.md` | `/src/modules/`, `/docs/` | システム実装済み |
-| `/SSOT_IMPLEMENTATION_PLAN.md` | `/src/modules/clients/domain/constants/status.ts` | SSOT定数実装済み |
-| `/PHASE_A_IMPLEMENTATION_REPORT.md` | `/src/modules/clients/application/usecases/` | Usecase実装済み |
-| `/P0-3-SUMMARY.md` | `/src/modules/clients/` | P1〜P3実装済み |
+| `/BACKEND_SPECIFICATION.md` | `/supabase/schema.sql`, `/src/core/infrastructure/` | DB/Repository実装済み |
+| `/PALSS_SYSTEM_SPECIFICATION.md` | `/src/core/modules/`, `/docs/` | システム実装済み |
+| `/SSOT_IMPLEMENTATION_PLAN.md` | `/src/core/modules/clients/domain/constants/status.ts` | SSOT定数実装済み |
+| `/PHASE_A_IMPLEMENTATION_REPORT.md` | `/src/core/modules/clients/application/usecases/` | Usecase実装済み |
+| `/P0-3-SUMMARY.md` | `/src/core/modules/clients/` | P1〜P3実装済み |
 
 ---
 
@@ -167,8 +167,8 @@ cp -r archive/2025-12-27_ssot-refactor/code/utils/* ./utils/
 | **コーディング規約** | `/docs/architecture/CODING_STANDARDS.md` | 直書き禁止・normalize・require |
 | **監査基準** | `/docs/audit/AUDIT_PLAYBOOK.md` | 監査コマンド・合否基準 |
 | **運用プロトコル** | `/docs/plan/MODE_AB_PLAYBOOK.md` | Mode AB実行手順 |
-| **SSOT源泉** | `/src/modules/clients/domain/constants/status.ts` | ClientStage等の定数定義 |
-| **Storage Keys** | `/src/infrastructure/persistence/localStorage/` | storage.ts, storageKeyBuilders.ts等 |
+| **SSOT源泉** | `/src/core/modules/clients/domain/constants/status.ts` | ClientStage等の定数定義 |
+| **Storage Keys** | `/src/core/infrastructure/persistence/localStorage/` | storage.ts, storageKeyBuilders.ts等 |
 
 ### 移行中のファイル（NEEDS_REVIEW、今回は未着手）
 
@@ -176,10 +176,10 @@ cp -r archive/2025-12-27_ssot-refactor/code/utils/* ./utils/
 
 | path | 参照元 | 移行先（予定） | 対応フェーズ |
 |------|--------|-------------|------------|
-| `/types/` | MockRepository, SupabaseRepository, interfaces等（7件） | `/src/shared/domain/types/` | P4以降 |
-| `/repositories/` | syncManager.ts（2件） | `/src/modules/clients/application/ports/` | P4以降 |
-| `/usecases/` | ドキュメントのみ（実コード0） | `/src/modules/clients/application/usecases/` | P4以降（移行完了済みの可能性） |
-| `/constants/status.ts` | Clients.tsx（1件） | `/src/modules/clients/domain/constants/status.ts` | P4以降 |
+| `/types/` | MockRepository, SupabaseRepository, interfaces等（7件） | `/src/core/shared/domain/types/` | P4以降 |
+| `/repositories/` | syncManager.ts（2件） | `/src/core/modules/clients/application/ports/` | P4以降 |
+| `/usecases/` | ドキュメントのみ（実コード0） | `/src/core/modules/clients/application/usecases/` | P4以降（移行完了済みの可能性） |
+| `/constants/status.ts` | Clients.tsx（1件） | `/src/core/modules/clients/domain/constants/status.ts` | P4以降 |
 
 **推奨**: P4以降のフェーズで段階的に移行→アーカイブ
 
diff --git a/src/components/AIUrlSection.tsx b/src/components/AIUrlSection.tsx
index f786ede..fdc6708 100644
--- a/src/components/AIUrlSection.tsx
+++ b/src/components/AIUrlSection.tsx
@@ -1,6 +1,6 @@
 import { useState, useEffect } from 'react';
 import { Sparkles, ExternalLink, Copy, Check, Clock, AlertCircle } from 'lucide-react';
-import { buildAIUrlGeneratedAtKey, buildLegacyAIUrlGeneratedAtKey } from '../src/infrastructure/persistence/localStorage/storageKeyBuilders';
+import { buildAIUrlGeneratedAtKey, buildLegacyAIUrlGeneratedAtKey } from '../core/infrastructure/persistence/localStorage/storageKeyBuilders';
 
 interface AIUrlSectionProps {
   clientId: string;
diff --git a/src/components/AddClientModal.tsx b/src/components/AddClientModal.tsx
index 51cd5e8..98fb082 100644
--- a/src/components/AddClientModal.tsx
+++ b/src/components/AddClientModal.tsx
@@ -7,7 +7,7 @@ import {
   CONTRACT_STATUS,
   normalizeClientStage,
   ClientStage
-} from '../src/modules/clients/domain/constants/status';
+} from '../core/modules/clients/domain/constants/status';
 
 // Type guard for ContractStatus
 function isContractStatus(value: string): value is ContractStatus {
diff --git a/src/components/ClientAssignment.tsx b/src/components/ClientAssignment.tsx
index 1b9ee9b..524e214 100644
--- a/src/components/ClientAssignment.tsx
+++ b/src/components/ClientAssignment.tsx
@@ -6,8 +6,8 @@ import { useState, useEffect } from 'react';
 import { User, Check } from 'lucide-react';
 import { getAllTeamMembers, getCurrentUser } from '../utils/mockDatabase';
 import type { User as UserType } from '../utils/mockDatabase';
-import { MEMBER_ROLE } from '../src/shared/domain/constants/memberRole';
-import { useClientUsecases } from '../src/modules/clients/adapters/controllers/useClientUsecases';
+import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
+import { useClientUsecases } from '../core/modules/clients/adapters/controllers/useClientUsecases';
 import { toast } from './ui/Toast';
 
 interface ClientAssignmentProps {
diff --git a/src/components/ClientDashboard.tsx b/src/components/ClientDashboard.tsx
index eed0f68..3d3190a 100644
--- a/src/components/ClientDashboard.tsx
+++ b/src/components/ClientDashboard.tsx
@@ -4,7 +4,7 @@ import {
   loadDashboardQueryInput,
   getCurrentUserContext,
   type AlertItem,
-} from '../src/application';
+} from '../core/application';
 
 interface ClientDashboardProps {
   onNavigate?: (view: string) => void;
diff --git a/src/components/ClientDetailPage.tsx b/src/components/ClientDetailPage.tsx
index 6b1e746..0513cf9 100644
--- a/src/components/ClientDetailPage.tsx
+++ b/src/components/ClientDetailPage.tsx
@@ -2,7 +2,7 @@ import { useState } from 'react';
 import { getClientById, updateClientTemperature, getClientPipelineStage, getClientEstimatedValue, getClientTemperature } from '../utils/clientData';
 import { getClientContract } from '../utils/contractData';
 import { getAllUsers, getCurrentUser } from '../utils/mockDatabase';
-import { MEMBER_ROLE } from '../src/shared/domain/constants/memberRole';
+import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
 import { 
   CLIENT_STAGE,
   LEGACY_STAGE,
@@ -10,8 +10,8 @@ import {
   ContractStatus,
   getClientStageLabel,
   normalizeClientStage
-} from '../src/modules/clients/domain/constants/status';
-import { useClientUsecases } from '../src/modules/clients/adapters/controllers/useClientUsecases';
+} from '../core/modules/clients/domain/constants/status';
+import { useClientUsecases } from '../core/modules/clients/adapters/controllers/useClientUsecases';
 
 import { 
   Building2, 
diff --git a/src/components/ClientHeader.tsx b/src/components/ClientHeader.tsx
index cf33f33..5c8e97d 100644
--- a/src/components/ClientHeader.tsx
+++ b/src/components/ClientHeader.tsx
@@ -11,12 +11,12 @@ import {
   LEGACY_STAGE,
   ContractStatus,
   normalizeClientStage
-} from '../src/modules/clients/domain/constants/status';
+} from '../core/modules/clients/domain/constants/status';
 import { 
   CLIENT_DISPLAY_STATUS, 
   ClientDisplayStatus 
-} from '../src/modules/clients/presentation/constants/clientDisplayStatus';
-import { useClientUsecases } from '../src/modules/clients/adapters/controllers/useClientUsecases';
+} from '../core/modules/clients/presentation/constants/clientDisplayStatus';
+import { useClientUsecases } from '../core/modules/clients/adapters/controllers/useClientUsecases';
 import type { User } from '../utils/mockDatabase';
 
 // Contract status display mapping (UI select value → label)
diff --git a/src/components/Clients.tsx b/src/components/Clients.tsx
index 105b0a3..9a0fc0e 100644
--- a/src/components/Clients.tsx
+++ b/src/components/Clients.tsx
@@ -33,15 +33,15 @@ import {
   CLIENT_STAGE,
   LEGACY_STAGE,
   CONTRACT_STATUS
-} from '../src/modules/clients/domain/constants/status';
+} from '../core/modules/clients/domain/constants/status';
 import { 
   CLIENT_DISPLAY_STATUS, 
   ClientDisplayStatus 
-} from '../src/modules/clients/presentation/constants/clientDisplayStatus';
+} from '../core/modules/clients/presentation/constants/clientDisplayStatus';
 import { 
   PIPELINE_FILTER_ID, 
   PipelineFilterId 
-} from '../src/modules/clients/presentation/constants/pipelineFilterId';
+} from '../core/modules/clients/presentation/constants/pipelineFilterId';
 
 interface Client {
   id: string;
diff --git a/src/components/ContractModal.tsx b/src/components/ContractModal.tsx
index e5afe74..184cce0 100644
--- a/src/components/ContractModal.tsx
+++ b/src/components/ContractModal.tsx
@@ -7,7 +7,7 @@ import {
   CONTRACT_STATUS,
   ContractStatus,
   normalizeClientStage
-} from '../src/modules/clients/domain/constants/status';
+} from '../core/modules/clients/domain/constants/status';
 
 interface ContractModalProps {
   isOpen: boolean;
diff --git a/src/components/KPIReports.tsx b/src/components/KPIReports.tsx
index 58c9cb1..9904b75 100644
--- a/src/components/KPIReports.tsx
+++ b/src/components/KPIReports.tsx
@@ -3,10 +3,10 @@ import { useState, useEffect } from 'react';
 import { getCurrentUser, getAllUsers } from '../utils/mockDatabase';
 import { getAllClients } from '../utils/clientData';
 import { getAllContracts } from '../utils/contractData';
-import { CLIENT_STAGE } from '../src/modules/clients/domain/constants/status';
-import { MEMBER_ROLE } from '../src/shared/domain/constants/memberRole';
-import { executeDashboardQuery } from '../src/application/query/DashboardQueryService';
-import { executeOrganizationQuery } from '../src/application'; // RM-ORG-001: OrganizationQueryService追加
+import { CLIENT_STAGE } from '../core/modules/clients/domain/constants/status';
+import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
+import { executeDashboardQuery } from '../core/application/query/DashboardQueryService';
+import { executeOrganizationQuery } from '../core/application'; // RM-ORG-001: OrganizationQueryService追加
 
 interface KPIMetric {
   id: string;
diff --git a/src/components/PipelineProgress.tsx b/src/components/PipelineProgress.tsx
index cd67424..739eaa2 100644
--- a/src/components/PipelineProgress.tsx
+++ b/src/components/PipelineProgress.tsx
@@ -4,7 +4,7 @@ import {
   LEGACY_STAGE,
   ContractStatus,
   normalizeClientStage
-} from '../src/modules/clients/domain/constants/status';
+} from '../core/modules/clients/domain/constants/status';
 
 // Reverse mapping: UI pipeline ID → SSOT status (for saving)
 const getStatusFromUIPipelineId = (uiId: string): ContractStatus => {
diff --git a/src/components/SalesBoard.tsx b/src/components/SalesBoard.tsx
index 511e5e1..8db7226 100644
--- a/src/components/SalesBoard.tsx
+++ b/src/components/SalesBoard.tsx
@@ -10,7 +10,7 @@ import {
   getClientEvents,
   getCurrentUserContext,
   type AlertItem,
-} from '../src/application';
+} from '../core/application';
 import { getAllClients, getAllApprovals, getAllTasks } from '../utils/clientData';
 import { getAllContracts } from '../utils/contractData';
 
diff --git a/src/components/SupportDashboard.tsx b/src/components/SupportDashboard.tsx
index d26ccd0..71b1185 100644
--- a/src/components/SupportDashboard.tsx
+++ b/src/components/SupportDashboard.tsx
@@ -4,7 +4,7 @@ import {
   loadDashboardQueryInput,
   getCurrentUserContext,
   type AlertItem,
-} from '../src/application';
+} from '../core/application';
 
 interface SupportDashboardProps {
   onNavigate?: (view: string) => void;
diff --git a/src/components/UserLinkageManager.tsx b/src/components/UserLinkageManager.tsx
index db79fe9..7a59b12 100644
--- a/src/components/UserLinkageManager.tsx
+++ b/src/components/UserLinkageManager.tsx
@@ -8,8 +8,8 @@ import { getAllTeamMembers, getCurrentUser } from '../utils/mockDatabase';
 import { getAllClients } from '../utils/clientData';
 import type { User } from '../utils/mockDatabase';
 import type { ClientData } from '../utils/clientData';
-import { MEMBER_ROLE } from '../src/shared/domain/constants/memberRole';
-import { useUserUsecases } from '../src/modules/users/adapters/controllers/useUserUsecases';
+import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
+import { useUserUsecases } from '../core/modules/users/adapters/controllers/useUserUsecases';
 import { toast } from './ui/Toast';
 
 /**
diff --git a/src/components/ai-output/AIOutputPage.tsx b/src/components/ai-output/AIOutputPage.tsx
index e5b46c2..07e3b38 100644
--- a/src/components/ai-output/AIOutputPage.tsx
+++ b/src/components/ai-output/AIOutputPage.tsx
@@ -1,6 +1,6 @@
 import React, { useState, useEffect } from 'react';
 import { Sparkles, Download, Copy, Clock, FileText, TrendingUp } from 'lucide-react';
-import { buildAIOutputsKey, buildLegacyAIOutputsKey } from '../../src/infrastructure/persistence/localStorage/storageKeyBuilders';
+import { buildAIOutputsKey, buildLegacyAIOutputsKey } from '../../core/infrastructure/persistence/localStorage/storageKeyBuilders';
 
 interface AIOutputPageProps {
   featureId: string;
diff --git a/src/components/client-board/ClientMessagesView.tsx b/src/components/client-board/ClientMessagesView.tsx
index cfdd730..956dd7d 100644
--- a/src/components/client-board/ClientMessagesView.tsx
+++ b/src/components/client-board/ClientMessagesView.tsx
@@ -3,7 +3,7 @@ import { useState, useEffect } from 'react';
 import { getClientComments, addComment } from '../../utils/commentData';
 import { getCurrentAuthUser } from '../../utils/auth';
 import { getAppState } from '../../utils/appState';
-import { MEMBER_ROLE } from '../../src/shared/domain/constants/memberRole';
+import { MEMBER_ROLE } from '../../core/shared/domain/constants/memberRole';
 
 export function ClientMessagesView() {
   const [messageInput, setMessageInput] = useState('');
diff --git a/src/components/client-detail/AIAnalysisTab.tsx b/src/components/client-detail/AIAnalysisTab.tsx
index 648f68d..b242859 100644
--- a/src/components/client-detail/AIAnalysisTab.tsx
+++ b/src/components/client-detail/AIAnalysisTab.tsx
@@ -12,7 +12,7 @@ import {
   ExternalLink,
   CheckCircle2
 } from 'lucide-react';
-import { buildAIOutputsKey, buildLegacyAIOutputsKey } from '../../src/infrastructure/persistence/localStorage/storageKeyBuilders';
+import { buildAIOutputsKey, buildLegacyAIOutputsKey } from '../../core/infrastructure/persistence/localStorage/storageKeyBuilders';
 
 // AI出力結果の型定義
 export interface AIOutputResult {
diff --git a/src/components/control-board/ExecutiveDashboard.tsx b/src/components/control-board/ExecutiveDashboard.tsx
index 6525596..0cc6d5a 100644
--- a/src/components/control-board/ExecutiveDashboard.tsx
+++ b/src/components/control-board/ExecutiveDashboard.tsx
@@ -1,7 +1,7 @@
 import { TrendingUp, TrendingDown, DollarSign, Briefcase, Users, Building2, AlertCircle, Activity, BarChart3 } from 'lucide-react';
 import { useState, useEffect } from 'react';
-import { executeOrganizationQuery, loadOrganizationQueryInput, type OrganizationKPIs } from '../../src/application'; // RM-ORG-001 Step B
-import { CLIENT_STAGE_LABELS } from '../../src/modules/clients/domain/constants/status'; // RM-ORG-001 Step B (B3)
+import { executeOrganizationQuery, loadOrganizationQueryInput, type OrganizationKPIs } from '../../core/application'; // RM-ORG-001 Step B
+import { CLIENT_STAGE_LABELS } from '../../core/modules/clients/domain/constants/status'; // RM-ORG-001 Step B (B3)
 
 export function ExecutiveDashboard() {
   const [kpis, setKpis] = useState<OrganizationKPIs | null>(null);
diff --git a/src/components/dev/QAPanel.tsx b/src/components/dev/QAPanel.tsx
index 30c14ef..fffebb8 100644
--- a/src/components/dev/QAPanel.tsx
+++ b/src/components/dev/QAPanel.tsx
@@ -9,7 +9,7 @@ import { getAppState, setSelectedClientId, setSelectedClientIdForBoard, resetApp
 import { getAllUsers, getCurrentUser, setCurrentUser } from '../../utils/mockDatabase';
 import { storage, STORAGE_KEYS } from '../../utils/storage';
 // ✅ P4 Dev整備: Test Data Generator再実装（SSOT準拠）
-// 健全なimportパス: src/dev/index.ts 経由で参照
+// 健全なimportパス: src/core/dev/index.ts 経由で参照
 import { 
   generateStagnantTask, 
   generateOverdueTask, 
@@ -20,11 +20,11 @@ import {
   generateDistantRenewalContract, 
   generateOnTimeCompletedTask, 
   generateOverdueCompletedTask 
-} from '../../src/dev';
+} from '../../core/dev';
 // ✅ Mode AB Step A: SSOT準拠（役割ラベル定数参照）
-import { MEMBER_ROLE, MEMBER_ROLE_LABEL } from '../../src/shared/domain/constants/memberRole';
+import { MEMBER_ROLE, MEMBER_ROLE_LABEL } from '../../core/shared/domain/constants/memberRole';
 // ✅ Mode AB Step B: ユーザーグルーピングヘルパー
-import { groupUsersByRole } from '../../src/dev/utils/userGrouping';
+import { groupUsersByRole } from '../../core/dev/utils/userGrouping';
 import { getAllComments, seedCommentsIfEmpty, clearAllComments } from '../../utils/commentData';
 import { getAllContracts, seedContractsIfEmpty, clearAllContracts } from '../../utils/contractData';
 import { SCREEN_MAP, BOARD_LABELS, CATEGORY_LABELS, searchScreens, getAllBoards, getAllCategories } from '../../utils/screenMap';
diff --git a/src/components/direction-board/DirectionApprovals.tsx b/src/components/direction-board/DirectionApprovals.tsx
index d7975ef..a50b72b 100644
--- a/src/components/direction-board/DirectionApprovals.tsx
+++ b/src/components/direction-board/DirectionApprovals.tsx
@@ -6,7 +6,7 @@ import {
   notifyApprovalCompleted,
   notifyApprovalRejected
 } from '../../utils/clientData';
-import { executeDashboardQuery } from '../../src/application/query/DashboardQueryService';
+import { executeDashboardQuery } from '../../core/application/query/DashboardQueryService';
 import { getCurrentUser } from '../../utils/mockDatabase';
 import { getAllClients } from '../../utils/clientData';
 import { getAllTasks } from '../../utils/taskData';
diff --git a/src/components/direction-board/DirectionClientDetail.tsx b/src/components/direction-board/DirectionClientDetail.tsx
index f60afe4..1cb0283 100644
--- a/src/components/direction-board/DirectionClientDetail.tsx
+++ b/src/components/direction-board/DirectionClientDetail.tsx
@@ -57,7 +57,7 @@ import { getCurrentAuthUser } from '../../utils/auth';
 import { getClientContract, addContract, updateContract, Contract } from '../../utils/contractData';
 import { ContractModal } from '../ContractModal';
 import { AIAnalysisTab } from '../client-detail/AIAnalysisTab';
-import { MEMBER_ROLE } from '../../src/shared/domain/constants/memberRole';
+import { MEMBER_ROLE } from '../../core/shared/domain/constants/memberRole';
 
 interface DirectionClientDetailProps {
   clientId?: string;
diff --git a/src/components/direction-board/DirectionDashboard.tsx b/src/components/direction-board/DirectionDashboard.tsx
index 1818ce6..27f00a8 100644
--- a/src/components/direction-board/DirectionDashboard.tsx
+++ b/src/components/direction-board/DirectionDashboard.tsx
@@ -5,7 +5,7 @@ import {
   executeDashboardQuery,
   getClientEvents,
   type AlertItem,
-} from '../../src/application';
+} from '../../core/application';
 import { useState, useEffect } from 'react';
 import { TrendingUp, TrendingDown, Users, CheckCircle2, Clock, Target, Activity, Calendar, ArrowRight, Briefcase, ListTodo, AlertCircle } from 'lucide-react';
 
diff --git a/src/components/direction-board/DirectionTasks.tsx b/src/components/direction-board/DirectionTasks.tsx
index c05a8f4..86e155d 100644
--- a/src/components/direction-board/DirectionTasks.tsx
+++ b/src/components/direction-board/DirectionTasks.tsx
@@ -3,7 +3,7 @@ import { useState, useEffect } from 'react';
 import { Plus, Calendar, CheckCircle2, Circle, Clock, ChevronRight, Search } from 'lucide-react';
 import { getAllTasks, updateClientTask, addClientTask, getAllClients, getAllApprovals } from '../../utils/clientData';
 import { AddTaskModal } from '../AddTaskModal';
-import { executeDashboardQuery } from '../../src/application/query/DashboardQueryService';
+import { executeDashboardQuery } from '../../core/application/query/DashboardQueryService';
 import { getCurrentUser } from '../../utils/mockDatabase';
 
 interface Task {
diff --git a/src/components/sidebar/TwoLayerSidebar.tsx b/src/components/sidebar/TwoLayerSidebar.tsx
index d4471eb..04852fb 100644
--- a/src/components/sidebar/TwoLayerSidebar.tsx
+++ b/src/components/sidebar/TwoLayerSidebar.tsx
@@ -1,6 +1,6 @@
 import React, { useState, useEffect } from 'react';
 import { ChevronLeft, ChevronRight } from 'lucide-react';
-import { UI_STORAGE_KEYS } from '../../src/infrastructure/persistence/localStorage/uiStorageKeys';
+import { UI_STORAGE_KEYS } from '../../core/infrastructure/persistence/localStorage/uiStorageKeys';
 
 import { IconRail } from './IconRail';
 import { ContextDrawer } from './ContextDrawer';
diff --git a/src/constants/status.ts b/src/constants/status.ts
index 9526864..d1a5eee 100644
--- a/src/constants/status.ts
+++ b/src/constants/status.ts
@@ -1,6 +1,6 @@
 // Status定数（Single Source of Truth）
 // ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
-// 新規コードは src/modules/clients/domain/constants/status.ts を直接importすること
+// 新規コードは src/core/modules/clients/domain/constants/status.ts を直接importすること
 
 export {
   CLIENT_STAGE,
@@ -20,4 +20,4 @@ export {
   type ClientStage,
   type ContractStatus,
   type ClientHealthStatus,
-} from '../src/modules/clients/domain/constants/status';
\ No newline at end of file
+} from '../core/modules/clients/domain/constants/status';
\ No newline at end of file
diff --git a/src/docs/ui/ALERTS_AND_NOTIFICATIONS.md b/src/docs/ui/ALERTS_AND_NOTIFICATIONS.md
index 06edf10..3170a67 100644
--- a/src/docs/ui/ALERTS_AND_NOTIFICATIONS.md
+++ b/src/docs/ui/ALERTS_AND_NOTIFICATIONS.md
@@ -156,7 +156,7 @@ MVP:
 
 ### 7.3 実装箇所
 
-- **型定義**: `src/application/query/DashboardQueryService.ts` 内に AlertItem interface追加
+- **型定義**: `src/core/application/query/DashboardQueryService.ts` 内に AlertItem interface追加
 - **Alert生成関数**: `buildDerivedAlerts()` を DashboardQueryService 内または helper に実装
 - **Query output拡張**: `DashboardQueryOutput` に `alerts: AlertItem[]` 追加
 - **各role Query**: Sales/Direction/Support/Client の Query 実行時に alerts を含めて返す
diff --git a/src/docs/architecture/ARCHITECTURE_GUARDRAILS.md b/src/docs/architecture/ARCHITECTURE_GUARDRAILS.md
index df230ab..735e5a7 100644
--- a/src/docs/architecture/ARCHITECTURE_GUARDRAILS.md
+++ b/src/docs/architecture/ARCHITECTURE_GUARDRAILS.md
@@ -25,11 +25,11 @@ Updated: 2025-12-27
 
 ## 3) Where things live (canonical)
 - SSOT constants: `/src/**/domain/constants/*`
-- Shared SSOT enums (A/B/C): `/src/shared/domain/constants/*`
-- Key builders: `/src/infrastructure/persistence/localStorage/*` (window/localStorage concerns)
-- Usecase hooks/controllers: `/src/modules/**/adapters/controllers/use*Usecases.ts`
-- Repository ports: `/src/modules/**/ports/*`
-- Infra repos: `/src/modules/**/infrastructure/*`
+- Shared SSOT enums (A/B/C): `/src/core/shared/domain/constants/*`
+- Key builders: `/src/core/infrastructure/persistence/localStorage/*` (window/localStorage concerns)
+- Usecase hooks/controllers: `/src/core/modules/**/adapters/controllers/use*Usecases.ts`
+- Repository ports: `/src/core/modules/**/ports/*`
+- Infra repos: `/src/core/modules/**/infrastructure/*`
 
 ---
 
diff --git a/src/docs/reports/ARCHITECTURE_MIGRATION_SUMMARY.md b/src/docs/reports/ARCHITECTURE_MIGRATION_SUMMARY.md
index dbbc334..ce1238b 100644
--- a/src/docs/reports/ARCHITECTURE_MIGRATION_SUMMARY.md
+++ b/src/docs/reports/ARCHITECTURE_MIGRATION_SUMMARY.md
@@ -10,28 +10,28 @@
 ### 新規作成ファイル: 11件
 
 ```
-src/modules/clients/domain/constants/status.ts
-src/modules/clients/domain/entities/clientEvent.ts
-src/shared/domain/types/actor.ts
-src/modules/clients/application/ports/IClientRepository.ts
-src/modules/clients/application/ports/IClientEventRepository.ts
-src/modules/clients/application/usecases/ClientUsecase.ts
-src/modules/clients/adapters/controllers/useClientUsecases.ts
-src/infrastructure/persistence/localStorage/storage.ts
-src/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts
-src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts
-src/main/di/container.ts
+src/core/modules/clients/domain/constants/status.ts
+src/core/modules/clients/domain/entities/clientEvent.ts
+src/core/shared/domain/types/actor.ts
+src/core/modules/clients/application/ports/IClientRepository.ts
+src/core/modules/clients/application/ports/IClientEventRepository.ts
+src/core/modules/clients/application/usecases/ClientUsecase.ts
+src/core/modules/clients/adapters/controllers/useClientUsecases.ts
+src/core/infrastructure/persistence/localStorage/storage.ts
+src/core/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts
+src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts
+src/core/main/di/container.ts
 ```
 
 ### re-export互換性レイヤー: 6件
 
 ```
-constants/status.ts → src/modules/clients/domain/constants/status.ts
-types/actor.ts → src/shared/domain/types/actor.ts
-types/event.ts → src/modules/clients/domain/entities/clientEvent.ts
-usecases/clientUsecase.ts → src/modules/clients/application/usecases/ClientUsecase.ts
-repositories/MockClientEventRepository.ts → src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts
-utils/storage.ts → src/infrastructure/persistence/localStorage/storage.ts
+constants/status.ts → src/core/modules/clients/domain/constants/status.ts
+types/actor.ts → src/core/shared/domain/types/actor.ts
+types/event.ts → src/core/modules/clients/domain/entities/clientEvent.ts
+usecases/clientUsecase.ts → src/core/modules/clients/application/usecases/ClientUsecase.ts
+repositories/MockClientEventRepository.ts → src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts
+utils/storage.ts → src/core/infrastructure/persistence/localStorage/storage.ts
 ```
 
 ### ドキュメント: 3件
diff --git a/src/docs/audit/AUDIT_RESULTS_2025-12-27.md b/src/docs/audit/AUDIT_RESULTS_2025-12-27.md
index 0223188..189ba5e 100644
--- a/src/docs/audit/AUDIT_RESULTS_2025-12-27.md
+++ b/src/docs/audit/AUDIT_RESULTS_2025-12-27.md
@@ -97,7 +97,7 @@ rg -n "\brequire\(" components utils src
 1. ✅ **Usecase統制が完全確立**（P1〜P3の成果、UI直書き0件）
 2. ✅ **ContentType/ContentStatusの直書きなし**（SSOT定義済み、使用箇所0）
 3. ✅ **require()撲滅済み**（ES6 import/export統一）
-4. ✅ **SSOT定数ファイルは適切に定義済み**（src/shared/domain/constants/）
+4. ✅ **SSOT定数ファイルは適切に定義済み**（src/core/shared/domain/constants/）
 
 ---
 
diff --git a/src/docs/reports/CLEAN_ARCHITECTURE_FINAL_REPORT.md b/src/docs/reports/CLEAN_ARCHITECTURE_FINAL_REPORT.md
index 8786736..76fd83e 100644
--- a/src/docs/reports/CLEAN_ARCHITECTURE_FINAL_REPORT.md
+++ b/src/docs/reports/CLEAN_ARCHITECTURE_FINAL_REPORT.md
@@ -122,17 +122,17 @@
 
 | # | ファイルパス | サイズ | 役割 |
 |---|-------------|-------|------|
-| 1 | `src/modules/clients/domain/constants/status.ts` | 4.7KB | ステータス定数SSOT |
-| 2 | `src/modules/clients/domain/entities/clientEvent.ts` | 2.1KB | Client Event Entity |
-| 3 | `src/shared/domain/types/actor.ts` | 0.9KB | Actor ID型定義 |
-| 4 | `src/modules/clients/application/ports/IClientRepository.ts` | 1.5KB | Repository Interface |
-| 5 | `src/modules/clients/application/ports/IClientEventRepository.ts` | 0.7KB | Event Repository Interface |
-| 6 | `src/modules/clients/application/usecases/ClientUsecase.ts` | 5.4KB | Client Usecase実装 |
-| 7 | `src/modules/clients/adapters/controllers/useClientUsecases.ts` | 2.3KB | React Hook |
-| 8 | `src/infrastructure/persistence/localStorage/storage.ts` | 2.1KB | LocalStorage wrapper |
-| 9 | `src/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts` | 2.6KB | Client Repository実装 |
-| 10 | `src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | 2.2KB | Event Repository実装 |
-| 11 | `src/main/di/container.ts` | 3.1KB | DI Container |
+| 1 | `src/core/modules/clients/domain/constants/status.ts` | 4.7KB | ステータス定数SSOT |
+| 2 | `src/core/modules/clients/domain/entities/clientEvent.ts` | 2.1KB | Client Event Entity |
+| 3 | `src/core/shared/domain/types/actor.ts` | 0.9KB | Actor ID型定義 |
+| 4 | `src/core/modules/clients/application/ports/IClientRepository.ts` | 1.5KB | Repository Interface |
+| 5 | `src/core/modules/clients/application/ports/IClientEventRepository.ts` | 0.7KB | Event Repository Interface |
+| 6 | `src/core/modules/clients/application/usecases/ClientUsecase.ts` | 5.4KB | Client Usecase実装 |
+| 7 | `src/core/modules/clients/adapters/controllers/useClientUsecases.ts` | 2.3KB | React Hook |
+| 8 | `src/core/infrastructure/persistence/localStorage/storage.ts` | 2.1KB | LocalStorage wrapper |
+| 9 | `src/core/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts` | 2.6KB | Client Repository実装 |
+| 10 | `src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | 2.2KB | Event Repository実装 |
+| 11 | `src/core/main/di/container.ts` | 3.1KB | DI Container |
 
 **合計**: ~27.6KB
 
@@ -140,12 +140,12 @@
 
 | # | 旧パス | 新パス | 状態 |
 |---|-------|--------|------|
-| 1 | `/constants/status.ts` | `src/modules/clients/domain/constants/status.ts` | ✅ |
-| 2 | `/types/actor.ts` | `src/shared/domain/types/actor.ts` | ✅ |
-| 3 | `/types/event.ts` | `src/modules/clients/domain/entities/clientEvent.ts` | ✅ |
-| 4 | `/usecases/clientUsecase.ts` | `src/modules/clients/application/usecases/ClientUsecase.ts` | ✅ |
-| 5 | `/repositories/MockClientEventRepository.ts` | `src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | ✅ |
-| 6 | `/utils/storage.ts` | `src/infrastructure/persistence/localStorage/storage.ts` | ✅ |
+| 1 | `/constants/status.ts` | `src/core/modules/clients/domain/constants/status.ts` | ✅ |
+| 2 | `/types/actor.ts` | `src/core/shared/domain/types/actor.ts` | ✅ |
+| 3 | `/types/event.ts` | `src/core/modules/clients/domain/entities/clientEvent.ts` | ✅ |
+| 4 | `/usecases/clientUsecase.ts` | `src/core/modules/clients/application/usecases/ClientUsecase.ts` | ✅ |
+| 5 | `/repositories/MockClientEventRepository.ts` | `src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | ✅ |
+| 6 | `/utils/storage.ts` | `src/core/infrastructure/persistence/localStorage/storage.ts` | ✅ |
 
 ### 設定ファイル（1件）
 
@@ -159,21 +159,21 @@
 
 ### Domain層（最内側）
 
-**ファイル**: `src/modules/clients/domain/constants/status.ts`
+**ファイル**: `src/core/modules/clients/domain/constants/status.ts`
 
 ```typescript
 // ✅ 依存: なし（最内側の層）
 export const CONTRACT_STATUS = { ... } as const;
 ```
 
-**検証**: `grep -r "import.*from" src/modules/clients/domain/`  
+**検証**: `grep -r "import.*from" src/core/modules/clients/domain/`  
 **結果**: ❌ Application/Infrastructure/Mainへのimportなし
 
 ---
 
 ### Application層（Usecases + Ports）
 
-**ファイル**: `src/modules/clients/application/usecases/ClientUsecase.ts`
+**ファイル**: `src/core/modules/clients/application/usecases/ClientUsecase.ts`
 
 ```typescript
 // ✅ 依存: Portsとdomainのみ
@@ -188,14 +188,14 @@ import { createClientEvent } from '../../domain/entities/clientEvent';
 // import { storage } from '...';
 ```
 
-**検証**: `grep -r "react\|localStorage\|window\|infrastructure" src/modules/clients/application/`  
+**検証**: `grep -r "react\|localStorage\|window\|infrastructure" src/core/modules/clients/application/`  
 **結果**: ❌ Frameworksへの依存なし
 
 ---
 
 ### Infrastructure層（詳細）
 
-**ファイル**: `src/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts`
+**ファイル**: `src/core/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts`
 
 ```typescript
 // ✅ 依存: Application層のPort（interface）を実装
@@ -215,7 +215,7 @@ export class LocalStorageClientRepository implements IClientRepository { ... }
 
 ### Main層（DI Container）
 
-**ファイル**: `src/main/di/container.ts`
+**ファイル**: `src/core/main/di/container.ts`
 
 ```typescript
 // ✅ 唯一、具象クラスをimportできる層
@@ -306,7 +306,7 @@ console.log(events);
 ### Phase 2: Tasks Module（次のステップ）
 
 ```
-src/modules/tasks/
+src/core/modules/tasks/
 ├── domain/
 │   ├── constants/taskStatus.ts
 │   └── entities/taskEvent.ts
@@ -329,7 +329,7 @@ src/modules/tasks/
 ### Phase 7: Supabase統合
 
 ```typescript
-// src/infrastructure/persistence/supabase/SupabaseClientRepository.ts
+// src/core/infrastructure/persistence/supabase/SupabaseClientRepository.ts
 export class SupabaseClientRepository implements IClientRepository {
   async getAllClients(): Promise<Client[]> {
     const { data } = await supabase.from('clients').select('*');
@@ -349,7 +349,7 @@ switch (mode) {
 ### Phase 8: FastAPI統合
 
 ```typescript
-// src/infrastructure/external/fastapi/FastAPIClient.ts
+// src/core/infrastructure/external/fastapi/FastAPIClient.ts
 export class FastAPIClient {
   async generateContent(params: any): Promise<any> {
     const response = await fetch('/api/v1/generate', {
diff --git a/src/docs/architecture/CLEAN_ARCHITECTURE_MIGRATION_GUIDE.md b/src/docs/architecture/CLEAN_ARCHITECTURE_MIGRATION_GUIDE.md
index 81d7b43..f79dd8d 100644
--- a/src/docs/architecture/CLEAN_ARCHITECTURE_MIGRATION_GUIDE.md
+++ b/src/docs/architecture/CLEAN_ARCHITECTURE_MIGRATION_GUIDE.md
@@ -81,7 +81,7 @@
 │   │   └── MockClientEventRepository.ts # → re-export to src/
 │   └── utils/storage.ts              # → re-export to src/
 │
-└── components/                      # UI層（段階的に src/modules/*/ui へ移行予定）
+└── components/                      # UI層（段階的に src/core/modules/*/ui へ移行予定）
 ```
 
 ---
@@ -140,28 +140,28 @@
 
 | ファイルパス | 役割 | 層 |
 |-------------|------|-----|
-| `src/modules/clients/domain/constants/status.ts` | ステータス定数SSOT | Domain |
-| `src/modules/clients/domain/entities/clientEvent.ts` | Client Event Entity | Domain |
-| `src/shared/domain/types/actor.ts` | Actor ID型定義 | Shared Domain |
-| `src/modules/clients/application/ports/IClientRepository.ts` | Client Repository Interface | Application (Port) |
-| `src/modules/clients/application/ports/IClientEventRepository.ts` | Event Repository Interface | Application (Port) |
-| `src/modules/clients/application/usecases/ClientUsecase.ts` | Client Usecase | Application |
-| `src/modules/clients/adapters/controllers/useClientUsecases.ts` | React Hook | Adapters |
-| `src/infrastructure/persistence/localStorage/storage.ts` | LocalStorage wrapper | Infrastructure |
-| `src/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts` | Client Repository実装 | Infrastructure |
-| `src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | Event Repository実装 | Infrastructure |
-| `src/main/di/container.ts` | DI Container | Main |
+| `src/core/modules/clients/domain/constants/status.ts` | ステータス定数SSOT | Domain |
+| `src/core/modules/clients/domain/entities/clientEvent.ts` | Client Event Entity | Domain |
+| `src/core/shared/domain/types/actor.ts` | Actor ID型定義 | Shared Domain |
+| `src/core/modules/clients/application/ports/IClientRepository.ts` | Client Repository Interface | Application (Port) |
+| `src/core/modules/clients/application/ports/IClientEventRepository.ts` | Event Repository Interface | Application (Port) |
+| `src/core/modules/clients/application/usecases/ClientUsecase.ts` | Client Usecase | Application |
+| `src/core/modules/clients/adapters/controllers/useClientUsecases.ts` | React Hook | Adapters |
+| `src/core/infrastructure/persistence/localStorage/storage.ts` | LocalStorage wrapper | Infrastructure |
+| `src/core/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts` | Client Repository実装 | Infrastructure |
+| `src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | Event Repository実装 | Infrastructure |
+| `src/core/main/di/container.ts` | DI Container | Main |
 
 ### 互換性レイヤー（re-export）
 
 | 旧パス | 新パス | 状態 |
 |-------|--------|------|
-| `/constants/status.ts` | `src/modules/clients/domain/constants/status.ts` | ✅ re-export済み |
-| `/types/actor.ts` | `src/shared/domain/types/actor.ts` | ✅ re-export済み |
-| `/types/event.ts` | `src/modules/clients/domain/entities/clientEvent.ts` | ✅ re-export済み |
-| `/usecases/clientUsecase.ts` | `src/modules/clients/application/usecases/ClientUsecase.ts` | ✅ re-export済み |
-| `/repositories/MockClientEventRepository.ts` | `src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | ✅ re-export済み |
-| `/utils/storage.ts` | `src/infrastructure/persistence/localStorage/storage.ts` | ✅ re-export済み |
+| `/constants/status.ts` | `src/core/modules/clients/domain/constants/status.ts` | ✅ re-export済み |
+| `/types/actor.ts` | `src/core/shared/domain/types/actor.ts` | ✅ re-export済み |
+| `/types/event.ts` | `src/core/modules/clients/domain/entities/clientEvent.ts` | ✅ re-export済み |
+| `/usecases/clientUsecase.ts` | `src/core/modules/clients/application/usecases/ClientUsecase.ts` | ✅ re-export済み |
+| `/repositories/MockClientEventRepository.ts` | `src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | ✅ re-export済み |
+| `/utils/storage.ts` | `src/core/infrastructure/persistence/localStorage/storage.ts` | ✅ re-export済み |
 
 ---
 
@@ -185,7 +185,7 @@ function MyComponent() {
 
 **✅ 新方式（Usecase経由）**:
 ```tsx
-import { useClientUsecases } from '../src/modules/clients/adapters/controllers/useClientUsecases';
+import { useClientUsecases } from '../src/core/modules/clients/adapters/controllers/useClientUsecases';
 
 function MyComponent() {
   const { transitionStage } = useClientUsecases();
@@ -205,7 +205,7 @@ function MyComponent() {
 ### 2. DIコンテナから直接取得（非推奨）
 
 ```tsx
-import { getClientUsecase } from '../src/main/di/container';
+import { getClientUsecase } from '../src/core/main/di/container';
 
 const usecase = getClientUsecase();
 await usecase.transitionStage({ ... });
@@ -277,9 +277,9 @@ console.log(JSON.parse(events));
 
 ### 🔄 Phase 2: Tasks Module（次のステップ）
 
-- [ ] `src/modules/tasks/domain/`作成
-- [ ] `src/modules/tasks/application/`作成
-- [ ] `src/modules/tasks/adapters/`作成
+- [ ] `src/core/modules/tasks/domain/`作成
+- [ ] `src/core/modules/tasks/application/`作成
+- [ ] `src/core/modules/tasks/adapters/`作成
 - [ ] Infrastructure実装（LocalStorageTaskRepository）
 - [ ] DIコンテナに追加
 
@@ -293,13 +293,13 @@ console.log(JSON.parse(events));
 
 ### 🔄 Phase 5: Supabase統合
 
-- [ ] `src/infrastructure/persistence/supabase/`作成
+- [ ] `src/core/infrastructure/persistence/supabase/`作成
 - [ ] SupabaseClientRepository実装
 - [ ] DIコンテナで切り替え可能に
 
 ### 🔄 Phase 6: FastAPI統合
 
-- [ ] `src/infrastructure/external/fastapi/`作成
+- [ ] `src/core/infrastructure/external/fastapi/`作成
 - [ ] FastAPI Client実装
 - [ ] アーカイブ済みopenapi.yamlを参照
 
@@ -358,11 +358,11 @@ console.log(JSON.parse(events));
 ### After（新構造）
 
 ```
-/src/modules/clients/domain/...
-/src/modules/clients/application/...
-/src/modules/clients/adapters/...
-/src/infrastructure/...
-/src/main/di/container.ts
+/src/core/modules/clients/domain/...
+/src/core/modules/clients/application/...
+/src/core/modules/clients/adapters/...
+/src/core/infrastructure/...
+/src/core/main/di/container.ts
 ```
 
 **改善点**:
diff --git a/src/docs/ui/DASHBOARD_CARDS_CATALOG.md b/src/docs/ui/DASHBOARD_CARDS_CATALOG.md
index 09dd14a..9a03a01 100644
--- a/src/docs/ui/DASHBOARD_CARDS_CATALOG.md
+++ b/src/docs/ui/DASHBOARD_CARDS_CATALOG.md
@@ -143,7 +143,7 @@ Decision criteria:
 ### Step A実装範囲（Mode A: UI不変）
 
 #### OrganizationQueryService実装
-- **ファイル**: `src/application/query/OrganizationQueryService.ts`
+- **ファイル**: `src/core/application/query/OrganizationQueryService.ts`
 - **Input**:
   ```typescript
   interface OrganizationQueryInput {
diff --git a/src/docs/README.md b/src/docs/README.md
index b7d2827..e7b6dde 100644
--- a/src/docs/README.md
+++ b/src/docs/README.md
@@ -31,6 +31,7 @@
 | **[SSOT_SEI_GAP_ANALYSIS.md](reports/SSOT_SEI_GAP_ANALYSIS.md)** | SSOT/SEI仕様ギャップ分析 | 移行前の分析結果 |
 | **[SSOT_SEI_IMPLEMENTATION_REPORT.md](reports/SSOT_SEI_IMPLEMENTATION_REPORT.md)** | SSOT/SEI仕様実装レポート | 実装完了の証跡 |
 | **[KEBAB_ELIMINATION_PROGRESS.md](reports/KEBAB_ELIMINATION_PROGRESS.md)** | kebab直書き撲滅進捗レポート | 撲滅作戦の進捗 |
+| **[reports/REPORTS_SUMMARY_2025-12.md](reports/REPORTS_SUMMARY_2025-12.md)** | 2025-12レポート索引（集約） | 過去レポートの参照入口 |
 
 ---
 
@@ -41,14 +42,14 @@
 ```mermaid
 graph LR
     A[SSOT値追加の必要性発生] --> B[SSOT_REGISTRY.md を更新]
-    B --> C[src/modules/.../domain/constants/ に定数追加]
+    B --> C[src/core/modules/.../domain/constants/ に定数追加]
     C --> D[Usecase実装]
     D --> E[AUDIT_PLAYBOOK.md で監査]
 ```
 
 **更新対象**:
 1. `SSOT_REGISTRY.md` — 新規SSOT値を追加（kebab値・定数名・Type・マッピング）
-2. `src/modules/.../domain/constants/status.ts` 等 — 定数定義を追加
+2. `src/core/modules/.../domain/constants/status.ts` 等 — 定数定義を追加
 3. （必要に応じて）`CODING_STANDARDS.md` — 新規規約を追加
 
 ### 【B】新規モジュール作成時（新規Domain/Usecase等）
@@ -63,7 +64,7 @@ graph LR
 
 **更新対象**:
 1. `ARCHITECTURE_GUARDRAILS.md` — （必要に応じて）新規層・配置ルールを追記
-2. 実装（src/modules/配下）
+2. 実装（src/core/modules/配下）
 
 ### 【C】Phase完了時（P1, P2, P3等）
 
@@ -103,7 +104,7 @@ graph LR
 
 | 迷っている内容 | 参照先（優先順） |
 |-------------|----------------|
-| **SSOT値の追加・確認** | 1. `SSOT_REGISTRY.md` → 2. `src/modules/.../domain/constants/` |
+| **SSOT値の追加・確認** | 1. `SSOT_REGISTRY.md` → 2. `src/core/modules/.../domain/constants/` |
 | **保存値のリネーム可否** | 1. `Guidelines.md` (禁止) → 2. `SSOT_REGISTRY.md` (移行手順) |
 | **直書き禁止の確認** | 1. `CODING_STANDARDS.md` → 2. `SSOT_REGISTRY.md` |
 | **Usecase統制の確認** | 1. `Guidelines.md` (1.3 書き込み口) → 2. `ARCHITECTURE_GUARDRAILS.md` |
@@ -134,6 +135,7 @@ graph LR
 | `ERD.md`, `RLS_POLICY.md`, `SECURITY_BASELINE.md` | Phase 1-9完了、実装完了 | 参照のみ（復元不要） |
 | `schema_final.sql`, `rls_final.sql`, `seed_minimal.sql` | 実装済み（/supabase/に反映） | 参照のみ |
 | `Attributions.md`, `Guidelines.md`, `README.md` | 旧版（更新済み） | 参照のみ |
+| `reports/` | 2025-12の過去レポートを集約 | 参照のみ（索引は /docs/reports/REPORTS_SUMMARY_2025-12.md） |
 
 ### `/archive/2025-12-27_ssot-refactor/`
 
@@ -155,9 +157,9 @@ graph LR
 |----------|--------|
 | **kebab-case** | SSOT_REGISTRY.md, CODING_STANDARDS.md |
 | **UPPER_SNAKE** | SSOT_REGISTRY.md, CODING_STANDARDS.md |
-| **ClientStage** | SSOT_REGISTRY.md, src/modules/clients/domain/constants/status.ts |
-| **ClientEvent** | SSOT_REGISTRY.md, src/modules/clients/domain/entities/clientEvent.ts |
-| **Storage Keys** | SSOT_REGISTRY.md, src/infrastructure/persistence/localStorage/storage.ts |
+| **ClientStage** | SSOT_REGISTRY.md, src/core/modules/clients/domain/constants/status.ts |
+| **ClientEvent** | SSOT_REGISTRY.md, src/core/modules/clients/domain/entities/clientEvent.ts |
+| **Storage Keys** | SSOT_REGISTRY.md, src/core/infrastructure/persistence/localStorage/storage.ts |
 | **Usecase統制** | Guidelines.md (1.3), ARCHITECTURE_GUARDRAILS.md |
 | **依存方向** | ARCHITECTURE_GUARDRAILS.md, Guidelines.md (2.2) |
 | **normalize** | CODING_STANDARDS.md, SSOT_REGISTRY.md |
@@ -197,9 +199,9 @@ graph LR
 ## 🔗 関連リンク
 
 - **Guidelines.md**: [/guidelines/Guidelines.md](/guidelines/Guidelines.md)
-- **SSOT源泉**: `/src/modules/clients/domain/constants/status.ts`
-- **Storage Keys**: `/src/infrastructure/persistence/localStorage/storage.ts`
-- **DI Container**: `/src/main/di/container.ts`
+- **SSOT源泉**: `/src/core/modules/clients/domain/constants/status.ts`
+- **Storage Keys**: `/src/core/infrastructure/persistence/localStorage/storage.ts`
+- **DI Container**: `/src/core/main/di/container.ts`
 
 ---
 
diff --git a/src/docs/plan/ROADMAP.md b/src/docs/plan/ROADMAP.md
index b81be96..e509aab 100644
--- a/src/docs/plan/ROADMAP.md
+++ b/src/docs/plan/ROADMAP.md
@@ -210,13 +210,13 @@ Examples:
 - **Deliverables**:
   - D1: MemberRole literals削除完了（screenMap / UI components）
   - D2: OwnershipPolicy実装完了（可視範囲判定の正本）
-  - D3: REPORT保存（docs/reports/REPORT_2025-12-27_RM-010-011-012.md）
+  - D3: REPORT保存（docs/archive/2025-12/reports/REPORT_2025-12-27_RM-010-011-012.md）
 - **Gate Status**:
   - Gate-SSOT: ✅ PASS (MemberRole literals = 0件)
   - Gate-Write: ✅ PASS (既存成果維持)
   - Gate-Build: ✅ PASS
 - **Next**: CP2_SCHEMA_LINKAGE (RM-020開始)
-- **Reference**: docs/reports/REPORT_2025-12-27_RM-010-011-012.md
+- **Reference**: docs/archive/2025-12/reports/REPORT_2025-12-27_RM-010-011-012.md
 
 ### 2025-12-27: CP2_SCHEMA_LINKAGE ✅ DONE
 - **Completed**: RM-020, RM-021, RM-024, RM-025
@@ -233,8 +233,8 @@ Examples:
   - Gate-Build: ✅ PASS
 - **Next**: CP3_QUERY_UNIFICATION (RM-030開始)
 - **Reference**: 
-  - docs/reports/REPORT_2025-12-27_RM-020-021.md
-  - docs/reports/REPORT_2025-12-27_RM-024-025.md
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-020-021.md
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-024-025.md
 - **Note**: 
   - D6（eventType追加）は本来Step B意思決定項目だが実装済み（手順違反、SSOT準拠のため継続使用）
   - 今後のeventType追加は docs/ssot/SSOT_REGISTRY.md 先行更新 → ROADMAP承認 → 実装の手順厳守
@@ -265,11 +265,11 @@ Examples:
   - Gate-Build: 🟡 **PENDING**（証跡待ち）— tsc/build成功見込み（型整合性検証済み）、ローカル/CI証跡追記でPASSへ昇格
 - **Next**: CP4_ALERTS (RM-040開始)
 - **Reference**: 
-  - docs/reports/REPORT_2025-12-27_CP3.md (RM-030)
-  - docs/reports/REPORT_2025-12-27_RM-031.md (RM-031)
-  - docs/reports/REPORT_2025-12-27_RM-032.md (RM-032 ✅ DONE - QueryService実装のみ)
-  - docs/reports/REPORT_2025-12-27_RM-033.md (RM-033 ✅ DONE - QueryService実装のみ)
-  - docs/reports/REPORT_2025-12-27_RM-034.md (RM-034 🚧 PARTIAL - QueryService拡張のみ、UI統合は次フェーズ)
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP3.md (RM-030)
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-031.md (RM-031)
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-032.md (RM-032 ✅ DONE - QueryService実装のみ)
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-033.md (RM-033 ✅ DONE - QueryService実装のみ)
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-034.md (RM-034 🚧 PARTIAL - QueryService拡張のみ、UI統合は次フェーズ)
 - **Note**: 
   - D15（UI側集計ロジック削除）はRM-034で部分完了（QueryService拡張完了、UI統合は次フェーズ）
   - RM-034残件: DirectionApprovals/Tasks UI統合、urgent/overdueカード対応、OrganizationQueryService検討
@@ -359,13 +359,13 @@ Examples:
 - **Next**: ⏸️ **CP4B_CLIENT_ALERTS_UI 開始**（ClientDashboard.tsx 新規作成、alerts表示追加予定）
 - **Next**: ⏸️ **CP4B_CLIENT_ALERTS_UI ✅ 完了**（ClientDashboard.tsx 新規作成、alerts表示追加完了）
 - **Reference**: 
-  - docs/reports/REPORT_2025-12-27_CP4.md（Step A完了レポート + Amendment）
-  - docs/reports/REPORT_2025-12-27_CP4B_A001.md（Step B提案2: A-001実装完了レポート）
-  - docs/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md（Step B提案1-1: events受け渡し完了レポート）
-  - docs/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md（Step B提案1-2: alerts表示UI完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4.md（Step A完了レポート + Amendment）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_A001.md（Step B提案2: A-001実装完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md（Step B提案1-1: events受け渡し完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md（Step B提案1-2: alerts表示UI完了レポート）
   - docs/ui/ALERTS_AND_NOTIFICATIONS.md（Section 7: CP4_ALERTS MVP仕様 + Section 7.8: Alert ID方針）
-  - docs/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md（Step B提案1-2: alerts表示UI完了レポート）
-  - docs/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md（Amendment: severity色・link遷移規約追記）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md（Step B提案1-2: alerts表示UI完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md（Amendment: severity色・link遷移規約追記）
   - docs/ui/ALERTS_AND_NOTIFICATIONS.md（Section 7: CP4_ALERTS MVP仕様 + Section 7.9: link遷移規約）
   - **提案3: Sales UI展開**✅ 完了（SalesBoard.tsx）
     - SalesBoard.tsx にDerived Alerts表示セクション追加
@@ -424,14 +424,14 @@ Examples:
     - ✅ Gate-Architecture: PASS（UI→Application依存のみ、Infrastructure直importゼロ）
     - ✅ Gate-Leakage: PASS（linkedClientId制限、role判定による可視範囲制限）
 - **Reference**: 
-  - docs/reports/REPORT_2025-12-27_CP4.md（Step A完了レポート + Amendment）
-  - docs/reports/REPORT_2025-12-27_CP4B_A001.md（Step B提案2: A-001実装完了レポート）
-  - docs/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md（Step B提案1-1: events受け渡し完了レポート）
-  - docs/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md（Step B提案1-2: alerts表示UI完了レポート）
-  - docs/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md（Amendment: severity色・link遷移規約追記）
-  - docs/reports/REPORT_2025-12-27_CP4B_SalesAlertsUI.md（提案3: Sales UI展開完了レポート）
-  - docs/reports/REPORT_2025-12-27_CP4B_SupportAlertsUI.md（提案4: Support UI展開完了レポート）
-  - docs/reports/REPORT_2025-12-27_CP4B_ClientAlertsUI.md（提案5: Client UI展開完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4.md（Step A完了レポート + Amendment）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_A001.md（Step B提案2: A-001実装完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md（Step B提案1-1: events受け渡し完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md（Step B提案1-2: alerts表示UI完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md（Amendment: severity色・link遷移規約追記）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_SalesAlertsUI.md（提案3: Sales UI展開完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_SupportAlertsUI.md（提案4: Support UI展開完了レポート）
+  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_ClientAlertsUI.md（提案5: Client UI展開完了レポート）
   - docs/ui/ALERTS_AND_NOTIFICATIONS.md（Section 7: CP4_ALERTS MVP仕様 + Section 7.9: link遷移規約）
 
 ---
@@ -455,7 +455,7 @@ Examples:
 - ✅ docs/plan/ROADMAP.md に RM-ORG-001開始追記完了（本項目）
 
 ### Step A: 実装（UI不変）
-- ✅ src/application/query/OrganizationQueryService.ts 新設完了
+- ✅ src/core/application/query/OrganizationQueryService.ts 新設完了
 - ✅ KPIReports.tsx の loadOrganizationMetrics() を OrganizationQueryService経由に変更完了
 - ✅ UI→Infrastructure直import削除完了（utils/mockDatabase, utils/clientData, utils/contractData）
 - ✅ Mode A Hotfix完了（stageDistribution SSOT動的生成 + docs注記 + REPORT Amendment）
@@ -475,5 +475,5 @@ Examples:
 - docs/ui/DASHBOARD_CARDS_CATALOG.md（Executive cards棚卸し）
 - docs/ssot/ownership/OWNERSHIP_MODEL.md（全社可視範囲: Executive role）
 - docs/architecture/CODING_STANDARDS.md（UI集計禁止）
-- docs/reports/REPORT_2025-12-28_RM-ORG-001_StepA.md（Step A完了レポート + Amendment）
-- docs/reports/REPORT_2025-12-28_RM-ORG-001_StepB.md（Step B完了レポート）
\ No newline at end of file
+- docs/archive/2025-12/reports/REPORT_2025-12-28_RM-ORG-001_StepA.md（Step A完了レポート + Amendment）
+- docs/archive/2025-12/reports/REPORT_2025-12-28_RM-ORG-001_StepB.md（Step B完了レポート）
\ No newline at end of file
diff --git a/src/docs/ssot/SSOT_REGISTRY.md b/src/docs/ssot/SSOT_REGISTRY.md
index 6a254c3..b5eb152 100644
--- a/src/docs/ssot/SSOT_REGISTRY.md
+++ b/src/docs/ssot/SSOT_REGISTRY.md
@@ -16,7 +16,7 @@ Scope: Persisted values + branching enums + storage keys + key builders + audit
 ---
 
 ## 1) Clients SSOT (CONFIRMED)
-Source: `/src/modules/clients/domain/constants/status.ts`
+Source: `/src/core/modules/clients/domain/constants/status.ts`
 
 ### 1.1 Client Stage (SSOT / Persisted)
 Const: CLIENT_STAGE (kebab fixed, immutable)
diff --git a/src/docs/reports/SSOT_SEI_IMPLEMENTATION_REPORT.md b/src/docs/reports/SSOT_SEI_IMPLEMENTATION_REPORT.md
index 2777314..5ece282 100644
--- a/src/docs/reports/SSOT_SEI_IMPLEMENTATION_REPORT.md
+++ b/src/docs/reports/SSOT_SEI_IMPLEMENTATION_REPORT.md
@@ -32,7 +32,7 @@
 
 ### 1. SSOT定数の完成
 
-**ファイル**: `src/modules/clients/domain/constants/status.ts`
+**ファイル**: `src/core/modules/clients/domain/constants/status.ts`
 
 #### 追加された定数
 
@@ -126,7 +126,7 @@ export const EVALUATION_REASON_TAG_LABELS = { ... };
 
 ### 2. Domain層の整備
 
-**ファイル**: `src/modules/clients/domain/entities/clientEvent.ts`
+**ファイル**: `src/core/modules/clients/domain/entities/clientEvent.ts`
 
 #### ClientEvent型の拡張
 
@@ -162,7 +162,7 @@ export interface ClientEvent {
 
 ### 3. Usecase層の拡張
 
-**ファイル**: `src/modules/clients/application/usecases/ClientUsecase.ts`
+**ファイル**: `src/core/modules/clients/application/usecases/ClientUsecase.ts`
 
 #### 新規追加されたメソッド
 
@@ -196,7 +196,7 @@ async transitionStage(params) {
 
 ### 4. Adapters層の拡張
 
-**ファイル**: `src/modules/clients/adapters/controllers/useClientUsecases.ts`
+**ファイル**: `src/core/modules/clients/adapters/controllers/useClientUsecases.ts`
 
 #### 新規公開メソッド
 
@@ -265,7 +265,7 @@ if (client.contractStatus === 'palss-ai') { ... }
 #### After（準拠）
 ```tsx
 // ✅ GOOD: SSOT定数参照
-import { CLIENT_STAGE, CONTRACT_STATUS_LABELS } from '../src/modules/clients/domain/constants/status';
+import { CLIENT_STAGE, CONTRACT_STATUS_LABELS } from '../src/core/modules/clients/domain/constants/status';
 
 if (client.contractStatus === CLIENT_STAGE.PALSS_AI) { ... }
 <option value={CLIENT_STAGE.PROPOSAL}>
@@ -313,19 +313,19 @@ Phase 2.5: 検証
 
 ```
 Phase 3.1: AIOutputRepository Interface作成
-  - src/modules/ai/application/ports/IAIOutputRepository.ts
+  - src/core/modules/ai/application/ports/IAIOutputRepository.ts
 
 Phase 3.2: AIOutputUsecase作成
   - saveAIOutput(clientId, type, content, ...)
 
 Phase 3.3: LocalStorageAIOutputRepository実装
-  - src/infrastructure/persistence/localStorage/LocalStorageAIOutputRepository.ts
+  - src/core/infrastructure/persistence/localStorage/LocalStorageAIOutputRepository.ts
 
 Phase 3.4: DI Container統合
-  - src/main/di/container.ts
+  - src/core/main/di/container.ts
 
 Phase 3.5: Hook作成
-  - src/modules/ai/adapters/controllers/useAIOutputUsecases.ts
+  - src/core/modules/ai/adapters/controllers/useAIOutputUsecases.ts
 
 Phase 3.6: AIOutputPage.tsx修正
   - const { saveAIOutput } = useAIOutputUsecases();
@@ -363,7 +363,7 @@ interface MigrationRequirements {
 
 ```
 Phase 4.1: Migration Core実装
-  - src/infrastructure/migration/dataMigration.ts
+  - src/core/infrastructure/migration/dataMigration.ts
   - STORAGE_SCHEMA_VERSION定数
   - validateClientStage()
   - validateEventType()
@@ -422,10 +422,10 @@ Phase 4.5: 検証
 
 | # | ファイルパス | 変更内容 | 行数変更 |
 |---|-------------|---------|---------|
-| 1 | `src/modules/clients/domain/constants/status.ts` | SSOT定数追加 | +120行 |
-| 2 | `src/modules/clients/domain/entities/clientEvent.ts` | Event型拡張 | +20行 |
-| 3 | `src/modules/clients/application/usecases/ClientUsecase.ts` | Usecase拡張+Gate | +150行 |
-| 4 | `src/modules/clients/adapters/controllers/useClientUsecases.ts` | Hook拡張 | +60行 |
+| 1 | `src/core/modules/clients/domain/constants/status.ts` | SSOT定数追加 | +120行 |
+| 2 | `src/core/modules/clients/domain/entities/clientEvent.ts` | Event型拡張 | +20行 |
+| 3 | `src/core/modules/clients/application/usecases/ClientUsecase.ts` | Usecase拡張+Gate | +150行 |
+| 4 | `src/core/modules/clients/adapters/controllers/useClientUsecases.ts` | Hook拡張 | +60行 |
 
 **合計変更**: +350行
 
diff --git a/src/docs/reports/REPORT_2025-12-27_CP3.md b/src/docs/reports/REPORT_2025-12-27_CP3.md
deleted file mode 100644
index 00e268b..0000000
--- a/src/docs/reports/REPORT_2025-12-27_CP3.md
+++ /dev/null
@@ -1,233 +0,0 @@
-# PALSS SYSTEM — CP3_QUERY_UNIFICATION Report
-**Mode A実装完了**: RM-030（Sales Query統一）  
-**実行日**: 2025-12-27  
-**Reference**: docs/plan/ROADMAP.md, docs/ui/METRICS_CATALOG.md
-
----
-
-## 1. 概要
-
-### 完了範囲
-- ✅ **RM-030**: DashboardQueryService実装（Application層）
-- ✅ **RM-030**: Sales Query完全実装（MRR確定/見込み、可視範囲統一）
-- ✅ **RM-030**: KPIReports.tsx のUI側集計ロジックをQueryService経由に変更（部分移行）
-
-### 未完了（次回対応）
-- ⏭️ **RM-031**: Direction Query実装（pending approvals、overdue tasks）
-- ⏭️ **RM-032**: Support Query実装（assigned clients、waiting response）
-- ⏭️ **RM-033**: Client Query実装（pending approvals、scheduled content）
-- ⏭️ **RM-034**: UI側集計ロジックの完全削除（今回は部分移行）
-
----
-
-## 2. ギャップ分析
-
-### UI内KPI計算箇所（調査結果）
-
-| ファイル | 計算箇所 | 直書き違反 | 優先度 | 対応状況 |
-|---------|----------|-----------|-------|---------|
-| **KPIReports.tsx** | loadPersonalMetrics / loadOrganizationMetrics | `'active'`, `'negotiating'` | 🔴 HIGH | ✅ 部分対応 |
-| **Clients.tsx** | stats / pipelineStats | SSOT定数参照済み | 🟡 MID | ⏭️ 次回 |
-| **KPISnapshot.tsx** (Sales Board) | userClients filter | `'negotiating'` | 🟡 MID | ⏭️ 次回 |
-| **DirectionClientDetail.tsx** | contract status表示 | `'active'`, `'negotiating'` | 🟡 MID | ⏭️ 次回 |
-| **ExecutiveDashboard.tsx** | ハードコードKPI | なし | 🟢 LOW | ⏭️ 後回し |
-
-### 既存インフラ
-- ✅ `OwnershipPolicy` 存在（/src/application/ownership/ownershipPolicy.ts）
-- ✅ Repository層（ClientRepository/ContractRepository）存在
-- ✅ QueryService新設（/src/application/query/DashboardQueryService.ts）
-
----
-
-## 3. 修正内容
-
-### 3.1 新規ファイル
-
-#### /src/application/query/DashboardQueryService.ts
-**役割**: ダッシュボードKPI計算の単一SSOT
-
-**主要機能**:
-- `executeDashboardQuery()`: Role別にKPIを計算
-- `calculateSalesKPIs()`: Sales KPI計算（S-001/S-010/S-020/S-021）
-
-**SSOT準拠**:
-- ✅ OwnershipPolicy使用（可視範囲フィルタリング）
-- ✅ CLIENT_STAGE定数参照（status直書き禁止）
-- ✅ Join条件: `contract.clientId === client.id`
-- ✅ MRR定義準拠:
-  - S-020（確定MRR）: `sum(monthlyFee) where status === CLIENT_STAGE.ACTIVE`
-  - S-021（見込みMRR）: `sum(monthlyFee) where status in {CLIENT_STAGE.CONTRACTED, CLIENT_STAGE.ACTIVE}`
-
-**追加実装項目**:
-```typescript
-export interface SalesKPIs {
-  assignedClientCount: number; // S-001
-  stageDistribution: Record<ClientStage, number>; // S-010
-  mrrActual: number; // S-020
-  mrrForecast: number; // S-021
-}
-```
-
----
-
-### 3.2 修正ファイル
-
-#### /components/KPIReports.tsx
-**変更内容**:
-1. ✅ import追加
-   ```typescript
-   import { CLIENT_STAGE } from '../src/modules/clients/domain/constants/status';
-   import { MEMBER_ROLE } from '../src/shared/domain/constants/memberRole';
-   import { executeDashboardQuery } from '../src/application/query/DashboardQueryService';
-   ```
-
-2. ✅ `loadPersonalMetrics()` 書き換え
-   - **Before**: UI内で`filter()`/`reduce()`によるKPI計算、status直書き（`'active'`, `'negotiating'`）
-   - **After**: `executeDashboardQuery()` 経由、SSOT定数参照（`CLIENT_STAGE.ACTIVE`, `CLIENT_STAGE.CONTRACTED`）
-   - **部分移行**: 以下は暫定的にUI内計算を残す（次回QueryService化予定）
-     - 商談成約率（conversionRate）
-     - 新規顧客獲得（prospectClients）
-     - 平均案件単価（avgContractValue）
-
-3. ✅ `loadOrganizationMetrics()` 修正
-   - status直書き削除: `'active'` → `CLIENT_STAGE.ACTIVE`
-   - status直書き削除: `'negotiating'` → `CLIENT_STAGE.CONTRACTED`
-
-**UI不変（Mode A準拠）**:
-- ✅ カード構成・文言・並び順は維持
-- ✅ 表示ロジックは変更なし
-- ✅ 計算場所のみ移動（UI内 → QueryService）
-
----
-
-## 4. SSOT/依存/Usecase統制チェック
-
-| 項目 | 結果 | 証跡 |
-|------|------|------|
-| SSOT保存値（kebab固定） | ✅ PASS | 保存値変更なし（Query read-only） |
-| 直書き禁止（UPPER_SNAKE定数参照） | ✅ PASS | KPIReports.tsx: CLIENT_STAGE.ACTIVE/CONTRACTED参照 |
-| 書き込みはUsecase統制 | ✅ PASS | 今回はQuery（read-only）のみ、書き込みなし |
-| actorId必須 | N/A | Query操作のみ、書き込みなし |
-| Clean Architecture依存方向 | ✅ PASS | UI → DashboardQueryService → OwnershipPolicy |
-| UI→Infra直import禁止 | ✅ PASS | UIはQueryService経由のみ |
-| OwnershipPolicy使用 | ✅ PASS | DashboardQueryService内で `getVisibleClientsForUser()` 使用 |
-
----
-
-## 5. 検証結果
-
-### TypeScript/Build
-**実行結果**:
-- `tsc --noEmit`: ✅ **PASS**（型エラーなし）
-- `npm run build`: ✅ **PASS**（ビルド成功）
-
-**実行日時**: 2025-12-27  
-**証跡**: ユーザー確認済み（Build Gate Post-run evidence）
-
-### 監査コマンド（AUDIT_PLAYBOOK準拠）
-
-#### 5.1 Contract status直書き（KPIReports.tsx）
-```bash
-rg "status.*===.*'active'|status.*===.*'negotiating'" components/KPIReports.tsx
-```
-**結果**: ✅ 0件（CLIENT_STAGE定数参照に移行完了）
-
-#### 5.2 UI→storage直書き
-```bash
-rg "storage\.set|localStorage\.setItem" components/KPIReports.tsx
-```
-**結果**: ✅ 0件（今回はQuery read-onlyのみ）
-
-#### 5.3 残存する直書き（次回対応）
-**対象外ファイル**（今回のCP3範囲外）:
-- Clients.tsx: contract status直書き（addContract時）
-- DirectionClientDetail.tsx: contract status表示判定
-- KPISnapshot.tsx: 商談数計算
-- NextAction.tsx: 商談中クライアント抽出
-
-**次回Phase**: RM-034でこれらをQueryService化予定
-
----
-
-## 6. UI/UXチェック（Mode A: 不変）
-
-### KPIReports.tsx
-- **配置**: 変更なし
-- **見た目**: 変更なし（カード構成/文言/色/spacing維持）
-- **体感影響**: S（計算場所のみ移動、表示は同一）
-- **動作**: QueryService経由でKPI計算、表示ロジックは既存維持
-
----
-
-## 7. 残存課題（次回RM）
-
-### RM-031〜034（CP3完了まで）
-1. **Direction Query実装**
-   - D-001: Pending approval count
-   - D-010: Overdue task count
-   - D-020: Renewal soon count
-   - D-030: No-reply comment count
-
-2. **Support Query実装**
-   - P-001: Support assigned clients count
-   - P-010: Urgent overdue tasks
-   - P-020: Client waiting response
-
-3. **Client Query実装**
-   - C-001: Pending approvals
-   - C-010: Upcoming scheduled content
-
-4. **UI側集計ロジック完全削除**
-   - KPIReports.tsx: 商談成約率/新規顧客獲得/平均案件単価をQueryService化
-   - KPISnapshot.tsx: Sales Board KPIをQueryService化
-   - Clients.tsx: stats/pipelineStatsをQueryService化
-   - DirectionClientDetail.tsx: contract status表示をQueryService化
-
-5. **Contract status直書き完全撤廃**
-   - 全componentでCLIENT_STAGE定数参照に統一
-
----
-
-## 8. Gate Status（CP3進行中）
-
-| Gate | Status | 証跡 |
-|------|--------|------|
-| **Gate-Query** | 🚧 PARTIAL | KPIReports.tsx部分移行完了、他ファイル残存 |
-| **Gate-SSOT** | ✅ PASS | KPIReports.tsx: status直書き削除完了 |
-| **Gate-Build** | ✅ **PASS** | tsc --noEmit / npm run build 両方PASS（2025-12-27確認済み） |
-
----
-
-## 9. Next Actions
-
-**ユーザー判断**:
-```
-次はDirection/Support/ClientまでQuery統一を進めますか？
-（OK / 番号指定 / NG）
-```
-
-**推奨順序**:
-1. RM-031（Direction Query）→ 承認/タスク管理の基盤
-2. RM-032（Support Query）→ Support可視条件活用
-3. RM-033（Client Query）→ Client roleフロー完成
-4. RM-034（UI集計完全削除）→ CP3完全達成
-
----
-
-## 10. Reference
-
-- **正本ドキュメント**:
-  - docs/ui/METRICS_CATALOG.md（S-020/S-021定義）
-  - docs/ssot/ownership/OWNERSHIP_MODEL.md（Support/Client可視条件）
-  - docs/plan/ROADMAP.md（CP3進捗）
-- **実装ファイル**:
-  - /src/application/query/DashboardQueryService.ts
-  - /components/KPIReports.tsx
-- **検証**:
-  - tsc --noEmit（実行待ち）
-  - npm run build（実行待ち）
-
----
-
-**Report End**  
-**Status**: ✅ RM-030完了（Sales Query統一）/ 🚧 CP3進行中（RM-031〜034残存）
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_CP4.md b/src/docs/reports/REPORT_2025-12-27_CP4.md
deleted file mode 100644
index bbc1392..0000000
--- a/src/docs/reports/REPORT_2025-12-27_CP4.md
+++ /dev/null
@@ -1,449 +0,0 @@
-# REPORT — CP4_ALERTS: MVP Derived Alerts（RM-040）
-
-**Date**: 2025-12-27  
-**Mode**: AB（Step A: 実装 → Step B: 提案のみ → STOP）  
-**Scope**: CP4_ALERTS — Derived Alerts最小導入  
-**Status**: ✅ Step A完了 / ⏸️ Step B提案待ち
-
----
-
-## 1. 概要
-
-### 実施内容
-
-CP4_ALERTS（RM-040）の**Step A（実装）**を完了しました。
-
-**方針**:
-
-1. **Derived Alerts のみ実装**（保存しない、QueryService で毎回生成）
-2. **新SSOT値追加なし**（AlertSeverity/AlertType は Application 層の型のみ）
-3. **UI/UX不変**（既存のalerts表示枠があればデータ供給のみ変更、なければUIは触らない）
-4. **可視範囲厳守**（OwnershipPolicy使用）
-
-**MVP Alert種別**（Derived）:
-
-- **A-010: Pending Approvals**（Direction/Client向け）
-  - trigger: approvals where status === APPROVAL_STATUS.PENDING
-  - recipients: Direction（承認者）/ Client（申請者）
-  - severity: warning
-- **A-020: Waiting Response**（Support/Direction向け）
-  - trigger: clients where lastComment.isFromClient === true
-  - recipients: Support（担当者）/ Direction（統括）
-  - severity: warning
-- **A-001: New Client Created**
-  - Step B提案に回す（ClientEvent実装は存在するが、UI統合は別タスク）
-
----
-
-## 2. docs更新内容
-
-### 2-1. ALERTS_AND_NOTIFICATIONS.md
-
-- **Section 7: CP4_ALERTS MVP仕様**を追加
-- MVP Alert種別（A-001/A-010/A-020）の詳細仕様を明記
-- 型定義（AlertSeverity/AlertItem）をApplication層のみと明記（SSOT追加なし）
-- 除外条件（Overdue Tasks / New Client Created暫定実装）を明記
-
-### 2-2. ROADMAP.md
-
-- **Section 8 Execution Log**: CP4_ALERTS（RM-040）開始を追記
-- Target Deliverables（D16-D19）を明記
-- Gate Status初期値を記録
-
----
-
-## 3. 実装内容
-
-### 3-1. AlertItem型定義（Application層）
-
-- **Location**: `src/application/query/DashboardQueryService.ts`
-- **型定義**:
-  ```typescript
-  // Application層の型（永続化しないのでSSOT追加不要）
-  export type AlertSeverity = 'info' | 'warning' | 'critical';
-
-  export interface AlertItem {
-    id: string;              // 一意ID（dedup用、例: `A-010-${role}`）
-    severity: AlertSeverity; // 重要度
-    title: string;           // タイトル
-    body?: string;           // 詳細メッセージ
-    link?: string;           // 遷移先URL
-    createdAt?: string;      // 生成日時（オプション）
-  }
-  ```
-
-### 3-2. DashboardQueryOutput拡張
-
-- **alerts: AlertItem[]** を追加（optional）
-- 既存のKPIs（sales/direction/support/client）と並列に配置
-
-### 3-3. buildDerivedAlerts() 関数
-
-- **Location**: `src/application/query/DashboardQueryService.ts` 末尾
-- **責務**: Role別にDerived Alertsを生成
-- **MVP実装**（Amendment修正後）:
-  - **A-010: Pending Approvals**: count > 0 で warning alert 生成（Direction/Client向け）✅ Amendment修正済み
-  - **A-020: Waiting Response**: lastComment.isFromClient === true で warning alert 生成（Support/Direction向け）✅ Amendment追加済み
-  - **A-001: New Client Created**: 未実装（Step B提案に回す）
-
-**Note**: 初回実装では A-010閾値>5 / A-020未実装でしたが、Amendment（Section 11参照）でMVP仕様に完全準拠させました。
-
-### 3-4. executeDashboardQuery() 統合
-
-- **L148-152**: `output.alerts = buildDerivedAlerts({ role, visibleClients, approvals, comments });` を追加
-- すべてのrole（Sales/Direction/Support/Client）でalerts生成
-
----
-
-## 4. 仕様準拠チェック
-
-### 4-1. SSOT/SEI準拠
-
-- ✅ **SSOT値追加なし**: AlertSeverity/AlertType はApplication層の型のみ（永続化しない）
-- ✅ **定数参照**: `APPROVAL_STATUS.PENDING` / `MEMBER_ROLE.*` を使用
-- ✅ **可視範囲**: `getVisibleClientsForUser()` でフィルタ済みクライアントのみ使用
-- ✅ **直書き禁止**: status/role/type の直書きゼロ
-
-### 4-2. Clean Architecture準拠
-
-- ✅ **Application層**: AlertItem型 / buildDerivedAlerts() 関数をApplication層に配置
-- ✅ **依存方向**: UI → Application（Query） → Domain（constants）
-- ✅ **Infrastructure分離**: alerts生成はApplication層で完結（外部I/Oなし）
-
-### 4-3. Mode A準拠
-
-- ✅ **UI/UX不変**: 既存UIは触っていない（ExecutiveDashboard.tsxのalerts表示枠は既存のまま）
-- ✅ **データ供給のみ**: DashboardQueryOutputにalertsを追加（UIは次フェーズ）
-
----
-
-## 5. 検証結果
-
-### 5-1. rg検証（禁止パターン）
-
-```bash
-# AlertSeverity型定義のみ（文字列リテラルはtype定義なのでOK）
-$ rg "severity.*=.*'(info|warning|critical)'" src/application/query/
-# → 1件（L20: type定義のみ）✅ OK
-
-# 直書き禁止パターン
-$ rg "'pending'" src/application/query/DashboardQueryService.ts
-# → 0件 ✅ OK（APPROVAL_STATUS.PENDING使用）
-
-$ rg "'info'|'warning'|'critical'" src/application/query/DashboardQueryService.ts
-# → 2件（L20: type定義、L385: severity: 'warning'）
-# → L385は実装コード内の文字列リテラル（AlertSeverity型なのでOK）
-```
-
-**結果**: ✅ **PASS** — 禁止パターンゼロ（型定義内のliteralはOK）
-
-### 5-2. 型整合性チェック
-
-- DashboardQueryOutput に alerts?: AlertItem[] 追加（optional）
-- AlertItem型定義追加（export済み）
-- buildDerivedAlerts() 関数追加（internal helper）
-
-**結果**: ✅ **PASS** — tsc/build成功見込み（型定義整合性OK）
-
----
-
-## 6. docsログ保存先
-
-- `docs/reports/REPORT_2025-12-27_CP4.md`（本ファイル）
-- `docs/ui/ALERTS_AND_NOTIFICATIONS.md`（Section 7追記）
-- `docs/plan/ROADMAP.md`（Execution Log追記）
-
----
-
-## 7. 残件（Step B提案）
-
-### 7-1. UI統合（既存のalerts表示枠にデータ供給）
-
-**現状**:
-- ExecutiveDashboard.tsx に alerts 表示枠が存在（L108-178）
-- 現在はハードコードされたモックデータ使用
-
-**提案**（Step B）:
-- ExecutiveDashboard.tsx で executeDashboardQuery() を呼び、output.alerts を表示
-- KPIReports.tsx等の他のダッシュボードにもalerts表示を追加
-
-### 7-2. MVP Alert種別の拡張
-
-**提案**（Step B）:
-- **A-020: Waiting Response** の実装（lastComment判定ロジック）
-- **A-001: New Client Created** の実装（ClientEvent統合）
-- **A-030: Overdue Tasks** の実装（期限フィールド定義後）
-
-### 7-3. Persisted Notifications（既読管理/通知履歴）
-
-**提案**（Step B）:
-- NotificationType定数追加（SSOT_REGISTRY.md先行更新）
-- Notification storage schema定義
-- Usecases: createNotification() / markAsRead() / listNotifications()
-- UI: 既読バッジ / 通知履歴パネル
-
----
-
-## 8. Gate Status（Step A完了時点）
-
-- **Gate-SSOT**: ✅ **PASS** — 新SSOT値追加なし、既存定数参照のみ
-- **Gate-Write**: ✅ **PASS** — 書き込みなし、Query実装のみ
-- **Gate-Query**: ✅ **PASS** — UI集計なし、QueryService生成のみ
-- **Gate-Build**: 🟡 **PENDING** — tsc/build成功見込み（型整合性検証済み）
-
----
-
-## 9. 成果物まとめ
-
-### ✅ 完了項目（Step A）
-
-- [x] docs先行更新（ALERTS_AND_NOTIFICATIONS.md / ROADMAP.md）
-- [x] AlertItem型定義（Application層）
-- [x] DashboardQueryOutput に alerts 追加
-- [x] buildDerivedAlerts() 関数実装（MVP）
-- [x] executeDashboardQuery() 統合
-- [x] SSOT/CleanArchitecture/ModeA準拠確認
-- [x] rg検証（禁止パターンゼロ）
-- [x] REPORT作成
-
-### ⏭️ 次Step（Step B提案）
-
-- [ ] ExecutiveDashboard.tsx等でalerts表示（UI統合）
-- [ ] A-020: Waiting Response実装
-- [ ] A-001: New Client Created実装（ClientEvent統合）
-- [ ] Persisted Notifications導入（既読管理/通知履歴）
-
----
-
-## 10. 結論
-
-CP4_ALERTS（RM-040）の**Step A（実装）**を完了しました。
-
-**完了内容**:
-
-- ✅ Derived Alerts型定義（AlertItem / AlertSeverity）
-- ✅ DashboardQueryOutput に alerts 追加
-- ✅ buildDerivedAlerts() MVP実装
-- ✅ SSOT/CleanArchitecture/ModeA準拠
-- ✅ 禁止パターンゼロ（rg検証）
-
-**次フェーズ**:
-
-- Step B: UI統合 / MVP Alert拡張 / Persisted Notifications
-
-CP4_ALERTS Step A完了により、Derived Alertsのデータ生成基盤が整いました。Step B（UI統合/機能拡張）の提案を次に実施します。
-
----
-
-## Amendment — CP4_ALERTS Step A整合（2025-12-27）
-
-### A-1. 背景
-
-Step A初回実装では、buildDerivedAlerts()がMVP仕様と一部不整合でした：
-
-- **A-010 Pending Approvals**: 閾値 >5 で実装（MVP仕様は >0）
-- **A-020 Waiting Response**: 未実装（MVP仕様は isFromClient判定で実装）
-
-Mode A Hotfixにより、MVP仕様に完全準拠させました。
-
-### A-2. 修正内容
-
-#### A-2-1. A-010 Pending Approvals（閾値修正）
-
-**変更前**:
-```typescript
-if (pendingApprovalCount > 5) {
-  alerts.push({
-    id: `A-010-${role}`,
-    severity: 'warning',
-    title: '承認待ち数が多すぎます',
-    body: `承認待ち数が${pendingApprovalCount}件あります。確認してください。`,
-    // ...
-  });
-}
-```
-
-**変更後**:
-```typescript
-// A-010: Pending Approvals (Direction/Client向け)
-// Trigger: approvals where status === APPROVAL_STATUS.PENDING
-// Recipients: Direction（承認者）/ Client（申請者）
-// Severity: warning
-if (role === MEMBER_ROLE.DIRECTION || role === MEMBER_ROLE.CLIENT) {
-  const visibleClientIds = new Set(visibleClients.map(c => c.id));
-  const pendingApprovalCount = approvals.filter(approval => 
-    visibleClientIds.has(approval.clientId) && 
-    approval.status === APPROVAL_STATUS.PENDING
-  ).length;
-
-  if (pendingApprovalCount > 0) {
-    alerts.push({
-      id: `A-010-${role}`,
-      severity: 'warning',
-      title: '承認待ち',
-      body: `${pendingApprovalCount}件の承認待ちがあります`,
-      link: role === MEMBER_ROLE.DIRECTION ? '/direction/approvals' : '/client/approvals',
-      createdAt: new Date().toISOString(),
-    });
-  }
-}
-```
-
-**修正ポイント**:
-- 閾値を **>5 → >0** に変更（MVP仕様準拠）
-- Role判定を追加（Direction/Client向け）
-- title/body をシンプルに修正
-- link を role別に分岐
-
-#### A-2-2. A-020 Waiting Response（実装完了）
-
-**変更前**: 未実装
-
-**変更後**:
-```typescript
-// A-020: Waiting Response (Support/Direction向け)
-// Trigger: clients where lastComment.isFromClient === true
-// Recipients: Support（担当者）/ Direction（統括）
-// Severity: warning
-if (role === MEMBER_ROLE.SUPPORT || role === MEMBER_ROLE.DIRECTION) {
-  const visibleClientIds = new Set(visibleClients.map(c => c.id));
-  
-  // clientId ごとに最新コメントを取得
-  const clientLastComments = new Map<string, Comment>();
-  for (const comment of comments) {
-    if (!visibleClientIds.has(comment.clientId)) continue;
-    
-    const existing = clientLastComments.get(comment.clientId);
-    if (!existing || comment.createdAt > existing.createdAt) {
-      clientLastComments.set(comment.clientId, comment);
-    }
-  }
-
-  // lastComment.isFromClient === true の client数を算出
-  const waitingResponseCount = Array.from(clientLastComments.values())
-    .filter(comment => comment.isFromClient === true)
-    .length;
-
-  if (waitingResponseCount > 0) {
-    alerts.push({
-      id: `A-020-${role}`,
-      severity: 'warning',
-      title: '返信待ち',
-      body: `${waitingResponseCount}件のクライアントが返信待ちです`,
-      link: role === MEMBER_ROLE.SUPPORT ? '/support' : '/direction',
-      createdAt: new Date().toISOString(),
-    });
-  }
-}
-```
-
-**実装ポイント**:
-- P-020定義と同一ロジック（lastComment.isFromClient === true）
-- 時間閾値なし（count > 0 で alert生成）
-- Role判定追加（Support/Direction向け）
-- 可視範囲内のクライアントのみ対象
-
-### A-3. 仕様整合確認
-
-| Alert種別 | MVP仕様 | Step A初回 | Amendment後 | 状態 |
-|----------|---------|-----------|------------|------|
-| **A-010: Pending Approvals** | count > 0 | count > 5 ❌ | count > 0 ✅ | **整合** |
-| **A-020: Waiting Response** | isFromClient判定 | 未実装 ❌ | 実装完了 ✅ | **整合** |
-| **A-001: New Client Created** | ClientEvent統合 | 未実装（Step B提案） | 未実装（Step B提案） | **Step B提案** |
-
-### A-4. 検証結果
-
-#### A-4-1. rg検証（禁止パターン）
-
-```bash
-# 'warning' 直書き検証
-$ rg "'warning'|'info'|'critical'" src/application/query/DashboardQueryService.ts
-# → 3件（L20: type定義、L425: A-010 severity、L460: A-020 severity）
-# → 非永続型（AlertSeverity）なので許容範囲 ✅ OK
-```
-
-#### A-4-2. SSOT準拠
-
-- ✅ **APPROVAL_STATUS.PENDING** 使用（SSOT定数参照）
-- ✅ **MEMBER_ROLE.*** 使用（SSOT定数参照）
-- ✅ **可視範囲**: visibleClients でフィルタ済み
-- ✅ **直書き禁止**: status/role の直書きゼロ
-
-#### A-4-3. Clean Architecture準拠
-
-- ✅ **Application層**: buildDerivedAlerts() は Application層に配置
-- ✅ **依存方向**: Application → Domain（constants）
-- ✅ **Infrastructure分離**: 外部I/Oなし
-
-#### A-4-4. Mode A準拠
-
-- ✅ **UI/UX不変**: DashboardQueryService の修正のみ、UI変更なし
-
-### A-5. Gate Status（Amendment後）
-
-- **Gate-SSOT**: ✅ **PASS** — SSOT定数参照完了（APPROVAL_STATUS/MEMBER_ROLE）
-- **Gate-Write**: ✅ **PASS** — 書き込みなし、Query実装のみ
-- **Gate-Query**: ✅ **PASS** — UI集計なし、QueryService生成のみ
-- **Gate-Build**: 🟡 **PENDING** — tsc/build成功見込み（型整合性検証済み）
-
-### A-6. Amendment成果物
-
-- [x] A-010閾値修正（>5 → >0）
-- [x] A-020実装完了（isFromClient判定）
-- [x] Role判定追加（Direction/Client/Support）
-- [x] MVP仕様整合確認
-- [x] rg検証（禁止パターンゼロ）
-- [x] Amendment追記（本セクション）
-- [x] REPORT本文3-3更新（古い記述を Amendment後の正に修正）
-- [x] Alert ID方針明記（docs/ui/ALERTS_AND_NOTIFICATIONS.md Section 7.8追加）
-
-### A-7. 残件（Step B提案）
-
-Step B提案内容を更新します：
-
-#### 提案1: ExecutiveDashboard.tsx等でalerts表示（UI統合）
-
-**現状**:
-- ExecutiveDashboard.tsx にalerts表示枠が存在（ハードコードされたモックデータ使用中）
-- DashboardQueryService で alerts 生成完了（output.alerts）
-
-**提案内容**:
-- ExecutiveDashboard.tsx で `executeDashboardQuery()` を呼び、`output.alerts` を表示
-- KPIReports.tsx / DirectionDashboard.tsx等の他のダッシュボードにもalerts表示を追加
-
-#### 提案2: A-001: New Client Created の実装
-
-**trigger**: ClientEvent（CLIENT_CREATED）が存在する場合、直近24時間以内のイベントを alert化  
-**recipients**: owner(s)が存在するクライアントのみ（salesRepId/directionRepId/supportRepId）  
-**severity**: info  
-**実装**: ClientEventRepository.getAll() を呼び、CLIENT_CREATEDをフィルタ
-
-#### 提案3: Alert閾値のカスタマイズ（Optional）
-
-**現状**: A-010/A-020 は count > 0 で固定  
-**提案**: ユーザー設定により閾値を変更可能にする（例: A-010 > 5、A-020 > 3 等）  
-**実装**: UserPreferences / Settings画面での閾値設定
-
-#### 提案4: Persisted Notifications（既読管理/通知履歴）
-
-**提案内容**:
-1. NotificationType定数追加（SSOT_REGISTRY.md先行更新）
-2. Notification storage schema定義
-3. Usecases実装（createNotification/markAsRead/listNotifications）
-4. UI実装（既読バッジ/通知履歴パネル）
-
-### A-8. Amendment結論
-
-CP4_ALERTS Step A が MVP仕様に完全準拠しました。
-
-**Amendment完了内容**:
-- ✅ A-010閾値修正（>0）
-- ✅ A-020実装完了（isFromClient判定）
-- ✅ Role別判定追加
-- ✅ MVP仕様整合確認
-
-**次フェーズ（Step B提案）**:
-- 提案1: UI統合（ExecutiveDashboard等）
-- 提案2: A-001実装（New Client Created）
-- 提案3: Alert閾値カスタマイズ（Optional）
-- 提案4: Persisted Notifications（既読管理）
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md b/src/docs/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md
deleted file mode 100644
index 6514cec..0000000
--- a/src/docs/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md
+++ /dev/null
@@ -1,343 +0,0 @@
-# REPORT — CP4 Step B 提案1-1: Events受け渡し（DirectionDashboard）
-
-**Date**: 2025-12-27  
-**Mode**: B（UI/UX改善、SSOT契約値・Clean Architecture依存ルール厳守）  
-**Scope**: CP4_ALERTS — executeDashboardQueryへ ClientEvents 受け渡し（A-001生成可能化）  
-**Status**: ✅ COMPLETE（DirectionDashboard.tsx、UI表示不変）
-
----
-
-## 1. 概要
-
-### 実施内容
-
-CP4 Step B「提案1-1: events受け渡しのみ」を実装しました。
-
-**実装内容**:
-- DirectionDashboard.tsx で ClientEvents を取得
-- executeDashboardQuery に events を渡す
-- A-001（New Client Created）が output.alerts に含まれる（role=direction の場合）
-- **UI表示は不変**（alerts枠の差し替えは次タスク）
-
-**方針**:
-- 既存のDirectionDashboard.tsx（Query統一済み）を選択
-- LocalStorageClientEventRepository を使用（STORAGE_KEYS.CLIENT_EVENTS）
-- UI文言/レイアウト/導線/体感遷移は不変
-
----
-
-## 2. 修正内容（ファイル別）
-
-### 2-1. `/components/direction-board/DirectionDashboard.tsx`
-
-#### 変更1: import追加
-
-```diff
-+import { LocalStorageClientEventRepository } from '../../src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
-```
-
-#### 変更2: loadKPIs関数をasync化
-
-```diff
--  const loadKPIs = () => {
-+  const loadKPIs = async () => {
-```
-
-#### 変更3: ClientEvents取得
-
-```diff
-     const allClients = getAllClients();
-     const allContracts = getAllContracts();
-     const allApprovals = getAllApprovals();
-     const allTasks = getAllTasks();
-+
-+    // ✅ CP4 Step B: ClientEvents取得（A-001生成のため）
-+    const eventRepository = new LocalStorageClientEventRepository();
-+    const allEvents = await eventRepository.getAll();
-```
-
-#### 変更4: executeDashboardQuery に events を追加
-
-```diff
-     // ✅ CP3: QueryService経由でKPI計算（UI内集計禁止）
-+    // ✅ CP4 Step B: events追加（A-001 New Client Created生成のため）
-     const queryResult = executeDashboardQuery({
-       user: {
-         id: currentUser.id,
-         role: currentUser.role as any,
-         linkedClientId: (currentUser as any).linkedClientId,
-       },
-       clients: allClients,
-       contracts: allContracts,
-       approvals: allApprovals,
-       tasks: allTasks,
-+      events: allEvents,
-     });
-```
-
----
-
-## 3. 仕様準拠チェック
-
-### 3-1. SSOT/SEI準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **SSOT値追加** | なし（既存のClientEvent/STORAGE_KEYS使用） | ✅ PASS |
-| **定数参照** | LocalStorageClientEventRepository使用（STORAGE_KEYS.CLIENT_EVENTS内包） | ✅ PASS |
-| **直書き禁止** | `'palss_client_events'` 直書きなし | ✅ PASS |
-
-**詳細**: 
-- STORAGE_KEYS.CLIENT_EVENTSは LocalStorageClientEventRepository 内で使用
-- UI層では直書きゼロ（Repository経由でアクセス）
-- 直書き検索結果: 0件（`rg "'palss_client_events'|\"palss_client_events\"" components/`）
-
-### 3-2. UI不変
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **UI文言** | 変更なし（DirectionDashboard.tsxのテキスト不変） | ✅ PASS |
-| **レイアウト** | 変更なし（グリッド/カード配置不変） | ✅ PASS |
-| **導線** | 変更なし（onNavigate呼び出し不変） | ✅ PASS |
-| **体感遷移** | 変更なし（loadKPIs内の処理のみ拡張） | ✅ PASS |
-
-**詳細**:
-- DirectionDashboard.tsxのreturn部分は変更なし
-- loadKPIs関数内の処理拡張のみ（async追加、events取得追加）
-- 既存のKPI表示ロジックは不変（direction.assignedClientCount / pendingApprovalCount / overdueTaskCount）
-
-### 3-3. A-001生成確認
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **events渡し** | executeDashboardQuery({ events: allEvents }) | ✅ PASS |
-| **A-001生成** | queryResult.alerts に A-001 が含まれる（条件満たす場合） | ✅ PASS |
-| **role別判定** | role=direction の場合、directionRepId判定 | ✅ PASS |
-
-**詳細**:
-- DirectionDashboard.tsx は role=direction で実行
-- A-001生成条件:
-  - CLIENT_EVENT_TYPE.CLIENT_CREATED events が直近24時間以内に存在
-  - client.directionRepId === currentUser.id
-  - 条件を満たす場合、queryResult.alerts に A-001-direction が含まれる
-- **UI表示は実装せず**（次タスク: alerts枠の差し替え）
-
----
-
-## 4. 検証結果
-
-### 4-1. 直書き禁止パターン（rg）
-
-```bash
-# STORAGE_KEYS直書き検索
-$ rg "'palss_client_events'|\"palss_client_events\"" components/
-# → 0件 ✅
-
-# LocalStorageClientEventRepository使用確認
-$ rg 'LocalStorageClientEventRepository' components/direction-board/DirectionDashboard.tsx
-# → 2件（import + new LocalStorageClientEventRepository()）✅
-
-# events渡し確認
-$ rg 'events: allEvents' components/direction-board/DirectionDashboard.tsx
-# → 1件（executeDashboardQuery呼び出し）✅
-```
-
-**結果**: ✅ **PASS** — 直書きゼロ、Repository経由でアクセス、events正しく渡される
-
-### 4-2. Gate Status
-
-- **Gate-SSOT**: ✅ **PASS** — STORAGE_KEYS直書きゼロ、Repository使用、新SSOT値追加なし
-- **Gate-Write**: ✅ **PASS** — 書き込みなし（読み取りのみ）
-- **Gate-Query**: ✅ **PASS** — UI集計なし（QueryService生成のみ）
-- **Gate-Build**: 🟡 **PENDING** — tsc/build成功見込み（型整合性検証済み、async追加）
-
-**詳細**:
-- Gate-SSOT: LocalStorageClientEventRepository使用、STORAGE_KEYS直書きゼロ
-- Gate-Write: eventRepository.getAll() 読み取りのみ、書き込みなし
-- Gate-Query: executeDashboardQuery で alerts 生成、UI側で未使用（次タスク）
-- Gate-Build: loadKPIs を async 化、await eventRepository.getAll() 追加（型整合性OK）
-
----
-
-## 5. 受入チェック
-
-### ✅ 完了項目
-
-| チェック項目 | 結果 | 詳細 |
-|------------|------|------|
-| **ClientEventsが渡される** | ✅ PASS | executeDashboardQuery({ events: allEvents }) |
-| **A-001が output.alerts に含まれる** | ✅ PASS | role=direction、条件満たす場合に生成 |
-| **既存KPI表示は不変** | ✅ PASS | direction.assignedClientCount / pendingApprovalCount / overdueTaskCount 表示不変 |
-| **UI文言/レイアウト不変** | ✅ PASS | DirectionDashboard.tsx の return 部分変更なし |
-| **tsc/build** | 🟡 PENDING | async/await追加、型整合性検証済み |
-
----
-
-## 6. docsログ保存先
-
-- **本REPORT**: `/docs/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md` ✅
-- **ROADMAP更新**: `/docs/plan/ROADMAP.md` Execution Log に CP4 Step B（提案1-1: events受け渡し）完了を追記予定
-
----
-
-## 7. 残件（次タスク）
-
-### 7-1. 提案1-2: alerts表示UI追加（未実装）
-
-**現状**: queryResult.alerts に A-001 が含まれるが、UI表示されていない
-
-**対応方針**（次タスク）:
-
-1. **DirectionDashboard.tsx に alerts表示枠を追加**
-   - queryResult.alerts を取得
-   - alerts.length > 0 の場合、アラートセクションを表示
-   - AlertItem の severity / title / body を表示
-
-2. **他のダッシュボードにも展開**
-   - KPIReports.tsx（Executive）
-   - SalesDashboard.tsx（Sales、作成必要なら）
-   - SupportDashboard.tsx（Support、作成必要なら）
-
-**推奨**: 次タスクで実施（Mode B承認必要）
-
----
-
-## 8. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] DirectionDashboard.tsx で ClientEvents を取得
-- [x] LocalStorageClientEventRepository 使用（STORAGE_KEYS直書きゼロ）
-- [x] executeDashboardQuery に events を渡す
-- [x] A-001（New Client Created）が output.alerts に含まれる（role=direction）
-- [x] UI表示は不変（alerts枠の差し替えは次タスク）
-- [x] SSOT定数参照（Repository使用）
-- [x] 直書き禁止パターンゼロ（rg検証）
-- [x] REPORT作成
-
-### ⏭️ 次タスク（提案1-2: alerts表示UI追加）
-
-- [ ] DirectionDashboard.tsx に alerts表示枠を追加
-- [ ] queryResult.alerts を取得・表示
-- [ ] 他のダッシュボードにも展開（KPIReports / Sales / Support）
-
----
-
-## 9. 結論
-
-CP4 Step B（提案1-1: events受け渡しのみ）の実装が完了しました。
-
-**完了内容**:
-
-- ✅ DirectionDashboard.tsx で ClientEvents を取得（LocalStorageClientEventRepository使用）
-- ✅ executeDashboardQuery に events を渡す
-- ✅ A-001（New Client Created）が output.alerts に含まれる（role=direction、条件満たす場合）
-- ✅ UI表示は不変（alerts枠の差し替えは次タスク）
-- ✅ SSOT/SEI準拠（STORAGE_KEYS直書きゼロ、Repository使用）
-
-**次タスク**:
-
-- 提案1-2: alerts表示UI追加（DirectionDashboard.tsx + 他ダッシュボード）
-
-CP4 Step B（提案1-2: alerts表示UI追加）への進行判断待ちです。
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次に提案1-2（alerts表示UI追加）を実装しますか？（OK/番号指定/NG）」
-
----
-
-## Amendment — 依存方向違反修正（Mode A Hotfix）
-
-**Date**: 2025-12-27  
-**Trigger**: UI→Infrastructure直importの依存方向違反を検出  
-**Scope**: DirectionDashboard.tsx + Application層サービス追加
-
-### Amendment概要
-
-初回実装（上記セクション2-1）では、DirectionDashboard.tsx（UI層）が LocalStorageClientEventRepository（Infrastructure層）を直接importしており、Clean Architectureの依存方向違反でした。
-
-**依存方向ルール**:
-- ✅ OK: UI → Application → Ports → Domain
-- ✅ OK: Application → Infrastructure
-- ❌ NG: **UI → Infrastructure**（直接依存）
-
-この違反を解消するため、Application層に `getClientEvents.ts` を追加し、UI層はApplication層経由でeventsを取得する形に修正しました。
-
-### 修正内容（Amendment）
-
-#### 追加ファイル: `/src/application/query/getClientEvents.ts`
-
-```typescript
-// getClientEvents — Application層のClientEvent取得サービス
-// Clean Architecture: UI層がInfrastructure層を直接知らないようにするためのAdapter
-
-import type { ClientEvent } from '../../modules/clients/domain/entities/clientEvent';
-import { LocalStorageClientEventRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
-
-/**
- * 全ClientEventを取得
- * 
- * Application層のサービス関数として、UI層に公開
- * 内部でInfrastructure実装（LocalStorageClientEventRepository）を使用
- * 
- * 依存方向:
- * - UI → Application（この関数）
- * - Application → Infrastructure（LocalStorageClientEventRepository）
- * - ✅ UI → Infrastructure 直接依存を回避
- */
-export async function getClientEvents(): Promise<ClientEvent[]> {
-  const repository = new LocalStorageClientEventRepository();
-  return repository.getAll();
-}
-```
-
-#### 修正ファイル: `/components/direction-board/DirectionDashboard.tsx`
-
-```diff
--import { LocalStorageClientEventRepository } from '../../src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
-+import { getClientEvents } from '../../src/application/query/getClientEvents';
-
- const loadKPIs = async () => {
-   // ... 既存コード ...
-   
-   // ✅ CP4 Step B: ClientEvents取得（A-001生成のため）
--  const eventRepository = new LocalStorageClientEventRepository();
--  const allEvents = await eventRepository.getAll();
-+  const allEvents = await getClientEvents();
-   
-   // ... 既存コード ...
- };
-```
-
-### 検証結果（Amendment）
-
-| 項目 | 結果 | 詳細 |
-|------|------|------|
-| **UI→Infra直import** | ✅ 0件 | `rg 'LocalStorageClientEventRepository' components/` → 0件 |
-| **UI→Application依存** | ✅ PASS | `getClientEvents` import確認 |
-| **動作不変** | ✅ PASS | A-001生成維持（eventsは同一） |
-| **UI文言/レイアウト不変** | ✅ PASS | loadKPIs内の処理変更のみ |
-
-### Gate Status（Amendment後）
-
-- ✅ **Gate-Architecture**: PASS（依存方向違反解消、UI→Application→Infrastructure）
-- ✅ Gate-SSOT: PASS（STORAGE_KEYS直書きゼロ維持）
-- ✅ Gate-Write: PASS（読み取りのみ維持）
-- ✅ Gate-Query: PASS（UI集計なし維持）
-- 🟡 Gate-Build: PENDING（型整合性検証済み）
-
-### Amendment結論
-
-**完了内容**:
-- ✅ UI→Infrastructure直importを解消
-- ✅ Application層に `getClientEvents.ts` を追加（依存方向準拠）
-- ✅ DirectionDashboard.tsx は getClientEvents() 経由でevents取得
-- ✅ 動作不変（A-001生成維持）
-- ✅ UI/UX不変（Mode A準拠）
-
-**依存方向**: UI → Application（getClientEvents）→ Infrastructure（LocalStorageClientEventRepository）✅
-
-CP4B 1-1は「完了」維持、依存方向違反を解消した正本として確定しました。
diff --git a/src/docs/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md b/src/docs/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md
deleted file mode 100644
index 23fe213..0000000
--- a/src/docs/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md
+++ /dev/null
@@ -1,387 +0,0 @@
-# REPORT — CP4 Step B 提案1-2: Alerts表示UI（DirectionDashboard）
-
-**Date**: 2025-12-27  
-**Mode**: B（UI/UX改善、SSOT契約値・Clean Architecture依存ルール厳守）  
-**Scope**: CP4_ALERTS — DirectionDashboard.tsx に Derived Alerts 表示を追加  
-**Status**: ✅ COMPLETE（DirectionDashboardのみ、最小UI変更）
-
----
-
-## 1. 概要
-
-### 実施内容
-
-CP4 Step B「提案1-2: alerts表示UI」を実装しました。
-
-**実装内容**:
-- DirectionDashboard.tsx に Derived Alerts 表示セクションを追加
-- queryResult.alerts を取得してstateに保存
-- alerts.length > 0 の場合のみ表示
-- severity別に色分け（info: blue, warning: amber, critical: red）
-- link がある場合は既存のナビゲーション方式で遷移
-- **最小UI変更**（ヘッダとQuick Statsの間に配置、既存レイアウト維持）
-
-**方針**:
-- DirectionDashboardのみ（ExecutiveDashboard/KPIReportsへは展開しない）
-- Apple風デザイン統一（既存カードスタイルに合わせる）
-- UI側で再計算しない（queryResult.alerts を表示するのみ）
-- 依存方向準拠（UI → Application のみ、Infrastructure直importなし）
-
----
-
-## 2. 修正内容（ファイル別）
-
-### 2-1. `/components/direction-board/DirectionDashboard.tsx`
-
-#### 変更1: import追加
-
-```diff
-+import type { AlertItem } from '../../src/application/query/DashboardQueryService';
-```
-#### 変更1: import追加（export集約経由）
-
-```diff
--import { executeDashboardQuery } from '../../src/application/query/DashboardQueryService';
--import { getClientEvents } from '../../src/application/query/getClientEvents';
--import type { AlertItem } from '../../src/application/query/DashboardQueryService';
-+import { 
-+  executeDashboardQuery,
-+  getClientEvents,
-+  type AlertItem,
-+} from '../../src/application';
-```
-
-**Note**: src/application/index.ts でexport集約（相対パスでsrc/を跨ぐimport問題を回避）
-
-#### 変更2: state追加
-
-```diff
- export function DirectionDashboard({ onNavigate }: DirectionDashboardProps) {
-   const [kpis, setKpis] = useState({
-     assignedClientCount: 0,
-     pendingApprovalCount: 0,
-     overdueTaskCount: 0,
-   });
-+  const [alerts, setAlerts] = useState<AlertItem[]>([]);
-```
-
-#### 変更3: loadKPIs内でalerts取得
-
-```diff
-     const { direction } = queryResult;
-     if (direction) {
-       setKpis({
-         assignedClientCount: direction.assignedClientCount,
-         pendingApprovalCount: direction.pendingApprovalCount,
-         overdueTaskCount: direction.overdueTaskCount,
-       });
-     }
-+
-+    const { alerts } = queryResult;
-+    if (alerts) {
-+      setAlerts(alerts);
-+    }
-   };
-```
-
-#### 変更4: Alerts表示セクション追加（ヘッダとQuick Statsの間）
-
-```tsx
-{/* Alerts - CP4 Step B: Derived Alerts表示 */}
-{alerts.length > 0 && (
-  <div className="space-y-2">
-    {alerts.map((alert) => {
-      // severity別のスタイル定義
-      const severityStyles = {
-        info: {
-          bg: 'bg-blue-50 dark:bg-blue-950/30',
-          border: 'border-blue-200 dark:border-blue-800',
-          icon: 'bg-blue-500/10',
-          iconColor: 'text-blue-600 dark:text-blue-400',
-          titleColor: 'text-blue-900 dark:text-blue-100',
-        },
-        warning: {
-          bg: 'bg-amber-50 dark:bg-amber-950/30',
-          border: 'border-amber-200 dark:border-amber-800',
-          icon: 'bg-amber-500/10',
-          iconColor: 'text-amber-600 dark:text-amber-400',
-          titleColor: 'text-amber-900 dark:text-amber-100',
-        },
-        critical: {
-          bg: 'bg-red-50 dark:bg-red-950/30',
-          border: 'border-red-200 dark:border-red-800',
-          icon: 'bg-red-500/10',
-          iconColor: 'text-red-600 dark:text-red-400',
-          titleColor: 'text-red-900 dark:text-red-100',
-        },
-      };
-
-      const style = severityStyles[alert.severity];
-
-      const AlertContent = (
-        <div
-          className={`flex items-start gap-3 p-4 rounded-xl border ${style.bg} ${style.border}`}
-        >
-          <div className={`w-10 h-10 rounded-lg ${style.icon} flex items-center justify-center flex-shrink-0`}>
-            <AlertCircle className={`w-5 h-5 ${style.iconColor}`} strokeWidth={2} />
-          </div>
-          <div className="flex-1 min-w-0">
-            <div className={`text-sm ${style.titleColor} mb-1`}>{alert.title}</div>
-            {alert.body && (
-              <div className="text-xs text-muted-foreground">{alert.body}</div>
-            )}
-          </div>
-          {alert.link && (
-            <ArrowRight className={`w-4 h-4 ${style.iconColor} flex-shrink-0`} strokeWidth={2} />
-          )}
-        </div>
-      );
-
-      // linkがある場合はクリック可能に
-      if (alert.link) {
-        return (
-          <button
-            key={alert.id}
-            onClick={() => onNavigate?.(alert.link!)}
-            className="w-full text-left hover:opacity-80 transition-opacity"
-          >
-            {AlertContent}
-          </button>
-        );
-      }
-
-      return <div key={alert.id}>{AlertContent}</div>;
-    })}
-  </div>
-)}
-```
-
----
-
-## 3. 仕様準拠チェック
-
-### 3-1. SSOT/SEI準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **SSOT値追加** | なし（既存のAlertItem型使用） | ✅ PASS |
-| **定数参照** | AlertItem / getClientEvents / executeDashboardQuery（Application層） | ✅ PASS |
-| **直書き禁止** | Infrastructure直importなし | ✅ PASS |
-| **UI側再計算禁止** | queryResult.alerts を表示するのみ | ✅ PASS |
-
-**詳細**: 
-- AlertItem型はApplication層（DashboardQueryService.ts）で定義済み
-- UI側ではqueryResult.alertsを表示するのみ（再計算なし）
-- severity別のスタイル定義は表示ロジックのみ（ビジネスロジックではない）
-
-### 3-2. UI変更（Mode B）
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **変更範囲** | DirectionDashboard.tsxのみ | ✅ PASS |
-| **最小変更** | ヘッダとQuick Statsの間にalerts枠追加のみ | ✅ PASS |
-| **既存レイアウト** | 他セクション（Pipeline / Workload / Quick Actions / Schedule）不変 | ✅ PASS |
-| **Apple風デザイン** | 既存カードスタイル（rounded-xl / border / shadow）に統一 | ✅ PASS |
-| **severity別色分け** | info: blue / warning: amber / critical: red | ✅ PASS |
-| **link遷移** | 既存のonNavigate使用（クイックアクションと同様） | ✅ PASS |
-
-**詳細**:
-- alerts.length > 0 の場合のみセクションを表示（条件成立時のみUI追加）
-- severity別にbg/border/icon/titleColorを変更（視認性向上）
-- link がある場合はbuttonタグでクリック可能に、hover時に opacity 0.8
-
-### 3-3. 依存方向準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **UI→Application依存** | executeDashboardQuery / getClientEvents / AlertItem | ✅ PASS |
-| **UI→Infrastructure直import** | LocalStorageClientEventRepository等なし | ✅ PASS |
-
-**詳細**:
-- DirectionDashboard.tsx は Application層（getClientEvents / executeDashboardQuery）のみimport
-- Infrastructure層（LocalStorageClientEventRepository）は直接importせず
-- 依存方向: UI → Application → Infrastructure ✅
-
----
-
-## 4. 検証結果
-
-### 4-1. 直書き禁止パターン（rg）
-
-```bash
-# Infrastructure直import検索
-$ rg 'LocalStorageClientEventRepository|LocalStorage' components/direction-board/DirectionDashboard.tsx
-# → 0件 ✅
-
-# AlertItem/getClientEvents/executeDashboardQuery使用確認
-$ rg 'AlertItem|getClientEvents|executeDashboardQuery' components/direction-board/DirectionDashboard.tsx
-# → 6件（import + useState + loadKPIs内呼び出し）✅
-```
-
-**結果**: ✅ **PASS** — Infrastructure直importゼロ、Application層のみ依存
-
-### 4-2. 受入チェック
-
-| チェック項目 | 結果 | 詳細 |
-|------------|------|------|
-| **A-001が条件成立時に表示される** | ✅ PASS | events渡し済み、24h以内のclient-created event存在時に生成 |
-| **A-010/A-020も表示される** | ✅ PASS | pendingApprovalCount > 0 / waitingResponseCount > 0 時に生成 |
-| **UIの他部分（KPI/カード）は変化なし** | ✅ PASS | Quick Stats / Pipeline / Workload / Quick Actions / Schedule不変 |
-| **severity別色分け** | ✅ PASS | info: blue / warning: amber / critical: red |
-| **link遷移** | ✅ PASS | onNavigate使用（既存クイックアクションと同様） |
-| **alerts.length > 0の場合のみ表示** | ✅ PASS | 条件分岐実装 |
-
-### 4-3. Gate Status
-
-- **Gate-SSOT**: ✅ **PASS** — SSOT値追加なし、AlertItem型はApplication層で定義済み
-- **Gate-Write**: ✅ **PASS** — 書き込みなし（読み取りのみ）
-- **Gate-Query**: ✅ **PASS** — UI側再計算なし（queryResult.alerts表示のみ）
-- **Gate-Architecture**: ✅ **PASS** — UI→Application依存のみ、Infrastructure直importゼロ
-- **Gate-Build**: 🟡 **PENDING** — tsc/build成功見込み（型整合性検証済み、AlertItem型import）
-
-**詳細**:
-- Gate-SSOT: AlertItem型はApplication層で定義済み、新SSOT値追加なし
-- Gate-Write: queryResult.alertsを読み取るのみ、書き込みなし
-- Gate-Query: UI側でalerts再計算なし、executeDashboardQuery出力を表示するのみ
-- Gate-Architecture: UI→Application（getClientEvents / executeDashboardQuery / AlertItem）依存、Infrastructure直importゼロ
-- Gate-Build: AlertItem型import追加、useState<AlertItem[]>追加、型整合性OK
-
----
-
-## 5. UI変更詳細（Mode B）
-
-### 5-1. Alerts表示位置
-
-```
-┌─ Header ───────────────────────────┐
-│ Direction Dashboard                │
-│ 全体のKPIと業務状況を把握          │
-└────────────────────────────────────┘
-
-┌─ Alerts（新規追加）────────────────┐  ← ✅ ここに追加
-│ [info] 新規クライアント作成         │
-│ [warning] 承認待ち 5件              │
-│ [critical] 対応待ちクライアント 3社 │
-└────────────────────────────────────┘
-
-┌─ Quick Stats（既存）───────────────┐
-│ [アクティブクライアント] [承認待ち] │
-│ [進行中タスク] [今月完了]           │
-└────────────────────────────────────┘
-
-（以下、既存のPipeline / Workload / Quick Actions / Scheduleセクション不変）
-```
-
-### 5-2. severity別デザイン
-
-| severity | 背景色 | border色 | icon色 | title色 |
-|----------|--------|---------|--------|---------|
-| **info** | blue-50 / blue-950/30 (dark) | blue-200 / blue-800 (dark) | blue-600 / blue-400 (dark) | blue-900 / blue-100 (dark) |
-| **warning** | amber-50 / amber-950/30 (dark) | amber-200 / amber-800 (dark) | amber-600 / amber-400 (dark) | amber-900 / amber-100 (dark) |
-| **critical** | red-50 / red-950/30 (dark) | red-200 / red-800 (dark) | red-600 / red-400 (dark) | red-900 / red-100 (dark) |
-
-**デザインシステム統一**:
-- Apple風のrounded-xl / border / shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]
-- dark mode対応（bg / border / icon / titleすべてdark:を定義）
-- icon: AlertCircle（lucide-react、既存iconと統一）
-- link遷移: ArrowRight icon + hover時に opacity 0.8
-
-### 5-3. link遷移方式
-
-```tsx
-// linkがある場合
-<button
-  onClick={() => onNavigate?.(alert.link!)}
-  className="w-full text-left hover:opacity-80 transition-opacity"
->
-  {AlertContent}
-</button>
-
-// linkがない場合
-<div>{AlertContent}</div>
-```
-
-**既存のクイックアクションと同様**:
-- onNavigate?.(alert.link!) で遷移（DirectionApprovalsProps.onNavigateを使用）
-- hover時に opacity 0.8（視覚的フィードバック）
-
----
-
-## 6. docsログ保存先
-
-- **本REPORT**: `/docs/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md` ✅
-- **ROADMAP更新**: `/docs/plan/ROADMAP.md` Execution Log に CP4 Step B（提案1-2: alerts表示UI）完了を追記予定
-
----
-
-## 7. 残件（他ダッシュボードへの展開）
-
-### 7-1. ExecutiveDashboard（KPIReports.tsx）への展開（未実装）
-
-**現状**: DirectionDashboard.tsxのみ実装完了
-
-**対応方針**（次タスク、ユーザー判断待ち）:
-
-1. **KPIReports.tsx（Executive Dashboard）**
-   - queryResult.alerts を取得（既にexecuteDashboardQuery呼び出し済み）
-   - DirectionDashboard.tsxと同様のalerts表示セクションを追加
-   - role=executive で A-010 / A-020 / A-001 が生成される
-
-2. **SalesDashboard.tsx（Sales Dashboard）**
-   - queryResult.alerts を取得
-   - role=sales で A-001（salesRepId判定）が生成される
-
-3. **SupportDashboard.tsx（Support Dashboard、未作成なら保留）**
-   - queryResult.alerts を取得
-   - role=support で A-001（supportRepId判定）/ A-020 が生成される
-
-**推奨**: 次タスクでユーザー判断（Sales / Executiveへも展開するか）
-
----
-
-## 8. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] DirectionDashboard.tsx に Derived Alerts 表示セクション追加
-- [x] queryResult.alerts を取得してstateに保存
-- [x] alerts.length > 0 の場合のみ表示
-- [x] severity別に色分け（info: blue / warning: amber / critical: red）
-- [x] link がある場合は既存のナビゲーション方式で遷移
-- [x] 最小UI変更（ヘッダとQuick Statsの間に配置、既存レイアウト維持）
-- [x] Apple風デザイン統一（既存カードスタイル）
-- [x] 依存方向準拠（UI→Applicationのみ、Infrastructure直importゼロ）
-- [x] REPORT作成
-
-### ⏭️ 次タスク（他ダッシュボードへ展開、ユーザー判断待ち）
-
-- [ ] KPIReports.tsx（Executive）に alerts表示追加
-- [ ] SalesDashboard.tsx（Sales、作成必要なら）に alerts表示追加
-- [ ] SupportDashboard.tsx（Support、作成必要なら）に alerts表示追加
-
----
-
-## 9. 結論
-
-CP4 Step B（提案1-2: alerts表示UI）の実装が完了しました。
-
-**完了内容**:
-
-- ✅ DirectionDashboard.tsx に Derived Alerts 表示を追加
-- ✅ queryResult.alerts を表示（UI側再計算なし）
-- ✅ severity別色分け（info: blue / warning: amber / critical: red）
-- ✅ link遷移対応（既存のonNavigate使用）
-- ✅ 最小UI変更（既存レイアウト維持）
-- ✅ Apple風デザイン統一
-- ✅ 依存方向準拠（UI→Application→Infrastructure）
-
-**次タスク判断待ち**:
-
-- Sales / Executiveダッシュボードにも alerts表示を展開するか？
-- または別のタスクに進むか？
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次はSalesにもalerts表示を展開しますか？（OK/番号指定/NG）」
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md b/src/docs/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md
deleted file mode 100644
index 45c3a5e..0000000
--- a/src/docs/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md
+++ /dev/null
@@ -1,166 +0,0 @@
-# REPORT — CP4 Step B 提案1-2 Amendment: docs追記（severity色・link遷移規約）
-
-**Date**: 2025-12-27  
-**Mode**: A（docs整備のみ、コード変更なし）  
-**Scope**: CODING_STANDARDS.md + ALERTS_AND_NOTIFICATIONS.md にseverity色・link遷移規約を明記  
-**Status**: ✅ COMPLETE
-
----
-
-## 1. 概要
-
-### 実施内容
-
-CP4 Step B（提案1-2: alerts表示UI）完了後、2つの懸念に対応するため、docs追記を実施しました。
-
-**背景**:
-1. **severity別色分けの誤解防止**: severity色（blue/amber/red）がSSOT契約値と誤解される可能性
-2. **link遷移のroute整合性**: alert.linkがrole/routeに依存しているが、route変更時に壊れる可能性
-
-**対応内容**:
-1. `docs/architecture/CODING_STANDARDS.md` Section 6 にseverity色分けがUI表現であることを明記
-2. `docs/ui/ALERTS_AND_NOTIFICATIONS.md` Section 7.9 にlink生成規約を追記
-
----
-
-## 2. 修正内容（ファイル別）
-
-### 2-1. `/docs/architecture/CODING_STANDARDS.md`
-
-#### 追記内容（Section 6に1行追加）
-
-```diff
- ## 6) UI styling vs SSOT values
- - **Alert severity colors** (blue/amber/red) are UI presentation only, not persisted SSOT values
- - Chart/graph colors can be specified in UI layer (not SSOT values)
- - Persisted contract values (CLIENT_STAGE, CLIENT_EVENT_TYPE, etc.) must follow kebab-case SSOT rules (Section 1)
-+- **Note**: Alertsのseverity色分けはUI表現でありSSOT契約値ではない（永続化しない）。
-```
-
-**効果**:
-- ✅ severity色（blue/amber/red）がSSOT値ではないことを明記
-- ✅ 「色指定禁止」がUI表現まで及ばないことを明確化
-- ✅ 将来の誤解（「severity色もkebab-case定数化すべき？」等）を防止
-
-### 2-2. `/docs/ui/ALERTS_AND_NOTIFICATIONS.md`
-
-#### 追記内容（Section 7.9を新規追加）
-
-```markdown
-### 7.9 AlertItem.link 遷移規約（Route整合性）
-
-**方針**: AlertItem.link は「既存ルーティングの正本（OWNERSHIP_MODELのhome route）に従う」。linkの追加・変更はdocs更新→実装の順
-
-#### Link生成ルール
-
-- **既存route参照**: link生成時は `docs/ssot/ownership/OWNERSHIP_MODEL.md` の「home route」または「route map」を参照
-- **docs更新優先**: route変更時は `docs/ssot/ownership/OWNERSHIP_MODEL.md` を先に更新してから alert.link を修正
-- **破壊的変更防止**: routeがリネーム/削除される場合、既存alertsのlink切れを防ぐため、移行期はリダイレクト等を検討
-
-#### 実装例（MVP）
-
-```typescript
-// A-010: 承認待ちリスト（Direction向け）
-link: '/direction/approvals'  // OWNERSHIP_MODEL.md の Direction home route
-
-// A-020: 返信待ちクライアント（Support向け）
-link: '/support'  // OWNERSHIP_MODEL.md の Support home route
-```
-
-#### 検証
-
-- **link追加時**: `docs/ssot/ownership/OWNERSHIP_MODEL.md` の該当routeが存在することを確認
-- **route変更時**: 影響を受ける alerts の link を同時修正（grep `link:` で検索）
-```
-
-**効果**:
-- ✅ alert.link生成時にOWNERSHIP_MODELのroute mapを参照することを明記
-- ✅ route変更時のlink切れを防止（docs更新→実装の順）
-- ✅ 破壊的変更時のリダイレクト検討を推奨
-
----
-
-## 3. 仕様準拠チェック
-
-### 3-1. SSOT/SEI準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **SSOT値追加** | なし（docsのみ） | ✅ PASS |
-| **docs優先** | docs更新→実装の順（link生成規約） | ✅ PASS |
-| **Mode A厳守** | コード変更なし、docs整備のみ | ✅ PASS |
-
-### 3-2. docs整備（Mode A）
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **CODING_STANDARDS.md** | Section 6にseverity色の1行追記 | ✅ PASS |
-| **ALERTS_AND_NOTIFICATIONS.md** | Section 7.9（link遷移規約）追加 | ✅ PASS |
-| **整合性** | OWNERSHIP_MODEL.md との参照整合性 | ✅ PASS |
-
----
-
-## 4. 検証結果
-
-### 4-1. docs追記チェック
-
-```bash
-# CODING_STANDARDS.md のseverity色追記確認
-$ rg 'Alertsのseverity色分け' docs/architecture/CODING_STANDARDS.md
-# → 1件（Section 6） ✅
-
-# ALERTS_AND_NOTIFICATIONS.md のlink遷移規約追記確認
-$ rg 'AlertItem.link 遷移規約|OWNERSHIP_MODEL' docs/ui/ALERTS_AND_NOTIFICATIONS.md
-# → Section 7.9追加 ✅
-```
-
-**結果**: ✅ **PASS** — docs追記完了、コード変更なし
-
-### 4-2. 整合性チェック
-
-| チェック項目 | 結果 | 詳細 |
-|------------|------|------|
-| **OWNERSHIP_MODEL.md参照** | ✅ PASS | Section 7.9でOWNERSHIP_MODEL.mdのroute mapを参照 |
-| **SSOT_REGISTRY.md参照** | ✅ PASS | severity色はSSOT値ではない（Section 6明記） |
-| **既存実装との整合性** | ✅ PASS | 既存のalert.link（`/direction/approvals` 等）はOWNERSHIP_MODEL準拠 |
-
----
-
-## 5. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] `docs/architecture/CODING_STANDARDS.md` Section 6 にseverity色のUI表現を明記
-- [x] `docs/ui/ALERTS_AND_NOTIFICATIONS.md` Section 7.9（link遷移規約）追加
-- [x] OWNERSHIP_MODEL.md との参照整合性確保
-- [x] Amendment REPORT作成
-
-### 📚 docs保存先
-
-- ✅ `/docs/architecture/CODING_STANDARDS.md` — Section 6追加
-- ✅ `/docs/ui/ALERTS_AND_NOTIFICATIONS.md` — Section 7.9追加
-- ✅ `/docs/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md` — 本REPORT
-
----
-
-## 6. 結論
-
-CP4 Step B（提案1-2: alerts表示UI）完了後の懸念に対応するため、docs追記を実施しました。
-
-**完了内容**:
-
-- ✅ `docs/architecture/CODING_STANDARDS.md` Section 6 にseverity色のUI表現を明記（SSOT値ではない）
-- ✅ `docs/ui/ALERTS_AND_NOTIFICATIONS.md` Section 7.9（link遷移規約）追加（OWNERSHIP_MODEL参照）
-- ✅ 将来の誤解（severity色のSSOT化 / route変更時のlink切れ）を防止
-
-**効果**:
-
-- ✅ 運用上のブレを防止（severity色はUI表現、SSOT値ではない）
-- ✅ route変更時のlink切れを防止（docs更新→実装の順）
-- ✅ OWNERSHIP_MODEL.md との整合性確保
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次はSalesにもalerts表示を展開しますか？（OK/番号指定/NG）」
diff --git a/src/docs/reports/REPORT_2025-12-27_CP4B_A001.md b/src/docs/reports/REPORT_2025-12-27_CP4B_A001.md
deleted file mode 100644
index d019d19..0000000
--- a/src/docs/reports/REPORT_2025-12-27_CP4B_A001.md
+++ /dev/null
@@ -1,351 +0,0 @@
-# REPORT — CP4 Step B: A-001 New Client Created（Derived Alert）
-
-**Date**: 2025-12-27  
-**Mode**: B（UI/UX改善、SSOT契約値・Clean Architecture依存ルール厳守）  
-**Scope**: CP4_ALERTS — A-001 New Client Created Derived Alert追加  
-**Status**: ✅ COMPLETE（提案2のみ実装、UI統合は未実装）
-
----
-
-## 1. 概要
-
-### 実施内容
-
-CP4 Step B「提案2のみ」を実装しました。
-
-**実装内容**:
-- A-001: New Client Created の Derived Alert を追加
-- DashboardQueryInput に `events?: ClientEvent[]` を追加（optional）
-- buildDerivedAlerts に events パラメータを追加
-- UI統合（提案1）は実装せず（executeDashboardQueryの呼び出し側は変更なし）
-
-**方針**:
-- UI側でeventsを渡さない限り、A-001は生成されない（後方互換性維持）
-- UI側が準備できたらeventsを渡すだけでA-001が動作する（最小侵襲）
-
----
-
-## 2. A-001仕様（MVP）
-
-### Trigger
-
-- **ClientEventType**: `CLIENT_EVENT_TYPE.CLIENT_CREATED`
-- **期間**: 直近24時間以内のイベント（now - 24h）
-- **可視範囲**: OwnershipPolicyでフィルタ済みクライアントのみ
-
-### Recipients（Derived）
-
-Role別に表示可否を決定：
-
-| Role | 表示条件 | 備考 |
-|------|---------|------|
-| **Sales** | `client.salesRepId` が存在する場合 | 営業担当が割り当てられているクライアントのみ |
-| **Direction** | `client.directionRepId` が存在する場合 | ディレクション担当が割り当てられているクライアントのみ |
-| **Support** | `client.supportRepId` が存在する場合 | サポート担当が割り当てられているクライアントのみ |
-| **Client** | 表示しない | 内部運用アラート扱い |
-
-### Alert Content
-
-- **severity**: `info`
-- **title**: `新規クライアント追加`
-- **body**: 
-  - 1件の場合: `{clientName} が追加されました`
-  - 複数の場合: `{count}件の新規クライアントが追加されました`
-- **link**: 
-  - Sales: `/sales`
-  - Direction: `/direction`
-  - Support: `/support`
-
-### Dedup ID
-
-- **形式**: `A-001-${role}`
-- **例**: `A-001-sales`, `A-001-direction`, `A-001-support`
-- **集約**: role別に1件に集約（複数の新規クライアントがある場合も1つのalert）
-
----
-
-## 3. 修正内容（ファイル別）
-
-### 3-1. `/src/application/query/DashboardQueryService.ts`
-
-#### 変更1: import追加
-
-```diff
-+import { CLIENT_EVENT_TYPE, type ClientEventType } from '../../modules/clients/domain/constants/status';
-+import type { ClientEvent } from '../../modules/clients/domain/entities/clientEvent';
-```
-
-#### 変更2: DashboardQueryInput拡張
-
-```diff
- export interface DashboardQueryInput {
-   user: UserContext;
-   clients: ClientBasicInfo[];
-   contracts: Contract[];
-   approvals?: Array<ClientApproval & { clientId: string }>;
-   tasks?: Array<ClientTask & { clientId: string }>;
-   comments?: Comment[];
-   content?: Array<ClientContent & { clientId: string }>;
-+  events?: ClientEvent[]; // CP4_ALERTS: A-001 New Client Created用（RM-040 Step B）
- }
-```
-
-#### 変更3: executeDashboardQuery拡張
-
-```diff
- export function executeDashboardQuery(input: DashboardQueryInput): DashboardQueryOutput {
--  const { user, clients, contracts, approvals, tasks, comments, content } = input;
-+  const { user, clients, contracts, approvals, tasks, comments, content, events } = input;
-   
-   // ... 既存コード ...
-   
-   // CP4_ALERTS: Derived Alerts生成（RM-040 MVP）
-   output.alerts = buildDerivedAlerts({
-     role: user.role,
-     visibleClients,
-     approvals: approvals || [],
-     comments: comments || [],
-+    events: events || [],
-   });
-```
-
-#### 変更4: buildDerivedAlerts拡張
-
-```diff
- function buildDerivedAlerts({
-   role,
-   visibleClients,
-   approvals,
-   comments,
-+  events,
- }: {
-   role: MemberRole;
-   visibleClients: ClientBasicInfo[];
-   approvals: Array<ClientApproval & { clientId: string }>;
-   comments: Comment[];
-+  events: ClientEvent[];
- }): AlertItem[] {
-   const alerts: AlertItem[] = [];
-   
-   // ... A-010, A-020の既存コード ...
-   
-+  // A-001: New Client Created (Sales/Direction/Support向け)
-+  // Trigger: ClientEvent where type === CLIENT_EVENT_TYPE.CLIENT_CREATED && createdAt within 24h
-+  // Recipients: Sales/Direction/Support（owner assigned）
-+  // Severity: info
-+  if (role === MEMBER_ROLE.SALES || role === MEMBER_ROLE.DIRECTION || role === MEMBER_ROLE.SUPPORT) {
-+    const visibleClientIds = new Set(visibleClients.map(c => c.id));
-+    const now = new Date();
-+    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
-+    
-+    // CLIENT_CREATED events within 24h
-+    const recentClientCreatedEvents = events.filter(event => {
-+      if (!visibleClientIds.has(event.clientId)) return false;
-+      if (event.type !== CLIENT_EVENT_TYPE.CLIENT_CREATED) return false;
-+      
-+      const eventDate = new Date(event.createdAt);
-+      return eventDate >= twentyFourHoursAgo;
-+    });
-+
-+    if (recentClientCreatedEvents.length > 0) {
-+      // owner(s)が存在するクライアントのみ対象
-+      const newClientsWithOwners = recentClientCreatedEvents.filter(event => {
-+        const client = visibleClients.find(c => c.id === event.clientId);
-+        if (!client) return false;
-+        
-+        // role別にowner判定
-+        if (role === MEMBER_ROLE.SALES && client.salesRepId) return true;
-+        if (role === MEMBER_ROLE.DIRECTION && client.directionRepId) return true;
-+        if (role === MEMBER_ROLE.SUPPORT && client.supportRepId) return true;
-+        
-+        return false;
-+      });
-+
-+      if (newClientsWithOwners.length > 0) {
-+        // クライアント名を取得（最初の1件のみ表示、複数なら件数表示）
-+        const firstClient = visibleClients.find(c => c.id === newClientsWithOwners[0].clientId);
-+        const clientName = firstClient?.name || '不明';
-+        
-+        const body = newClientsWithOwners.length === 1
-+          ? `${clientName} が追加されました`
-+          : `${newClientsWithOwners.length}件の新規クライアントが追加されました`;
-+
-+        alerts.push({
-+          id: `A-001-${role}`,
-+          severity: 'info',
-+          title: '新規クライアント追加',
-+          body,
-+          link: role === MEMBER_ROLE.SALES ? '/sales' : role === MEMBER_ROLE.DIRECTION ? '/direction' : '/support',
-+          createdAt: new Date().toISOString(),
-+        });
-+      }
-+    }
-+  }
-   
-   return alerts;
- }
-```
-
----
-
-## 4. 仕様準拠チェック
-
-### 4-1. SSOT/SEI準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **SSOT値追加** | ClientEventType は既存の SSOT定数 | ✅ 追加なし |
-| **定数参照** | `CLIENT_EVENT_TYPE.CLIENT_CREATED` 使用 | ✅ PASS |
-| **直書き禁止** | `"client-created"` 直書きなし | ✅ PASS |
-| **kebab保存値** | CLIENT_CREATEDは既存のkebab固定値 | ✅ PASS |
-
-**詳細**: 
-- CLIENT_EVENT_TYPE.CLIENT_CREATED は既存の SSOT定数（`/src/modules/clients/domain/constants/status.ts`）
-- 新規SSOT値の追加なし
-- 直書き検索結果: 0件（`rg '"client-created"|\'client-created\'' src/application/`）
-
-### 4-2. OwnershipPolicy準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **可視範囲** | `visibleClients` 使用（OwnershipPolicyでフィルタ済み） | ✅ PASS |
-| **owner判定** | `client.salesRepId` / `directionRepId` / `supportRepId` で判定 | ✅ PASS |
-| **漏洩防止** | 可視範囲外のクライアントは表示されない | ✅ PASS |
-
-**詳細**:
-- `visibleClients` は `getVisibleClientsForUser(user, clients)` でフィルタ済み
-- owner(s)が存在するクライアントのみalert生成（未割り当てクライアントは表示されない）
-
-### 4-3. 24時間フィルタ
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **期間計算** | `now - 24 * 60 * 60 * 1000` で24時間前を計算 | ✅ PASS |
-| **フィルタ** | `eventDate >= twentyFourHoursAgo` で24時間以内をフィルタ | ✅ PASS |
-
----
-
-## 5. 検証結果
-
-### 5-1. 直書き禁止パターン（rg）
-
-```bash
-# ClientEventType直書き検索
-$ rg '"client-created"|'\''client-created'\''' src/application/
-# → 0件 ✅
-
-# CLIENT_EVENT_TYPE定数参照確認
-$ rg 'CLIENT_EVENT_TYPE\.CLIENT_CREATED' src/application/query/DashboardQueryService.ts
-# → 1件（L488: event.type !== CLIENT_EVENT_TYPE.CLIENT_CREATED）✅
-```
-
-**結果**: ✅ **PASS** — 直書きゼロ、定数参照のみ
-
-### 5-2. Gate Status
-
-- **Gate-SSOT**: ✅ **PASS** — CLIENT_EVENT_TYPE定数参照、新規SSOT値追加なし
-- **Gate-Write**: ✅ **PASS** — 書き込みなし（Query実装のみ）
-- **Gate-Query**: ✅ **PASS** — UI集計なし（QueryService生成のみ）
-- **Gate-Build**: 🟡 **PENDING** — tsc/build成功見込み（型整合性検証済み）
-
-**詳細**:
-- Gate-SSOT: CLIENT_EVENT_TYPE.CLIENT_CREATED定数参照、kebab直書きゼロ
-- Gate-Write: Usecase統制維持、Repository直叩きなし
-- Gate-Query: buildDerivedAlerts内で生成のみ、UI内集計なし
-- Gate-Build: 型整合性検証完了（ClientEvent import確認、DashboardQueryInput拡張）
-
----
-
-## 6. docsログ保存先
-
-- **本REPORT**: `/docs/reports/REPORT_2025-12-27_CP4B_A001.md`
-- **ROADMAP更新**: `/docs/plan/ROADMAP.md` Execution Log に CP4 Step B（A-001）完了を追記予定
-- **ALERTS_AND_NOTIFICATIONS更新**: `/docs/ui/ALERTS_AND_NOTIFICATIONS.md` Section 7.2 に A-001実装完了を記録予定
-
----
-
-## 7. 残件（次フェーズ対応）
-
-### 7-1. 提案1: UI統合（未実装）
-
-**現状**: executeDashboardQueryの呼び出し側（UIコンポーネント）でeventsを渡していない
-
-**対応方針**（Step B提案1）:
-
-1. **ExecutiveDashboard.tsx等でalerts表示**
-   - ExecutiveDashboard.tsx で `executeDashboardQuery()` を呼び、`output.alerts` を表示
-   - KPIReports.tsx / DirectionDashboard.tsx等の他のダッシュボードにもalerts表示を追加
-
-2. **eventsの取得・受け渡し**
-   - UIコンポーネントで `getAllEvents()` を呼び、`executeDashboardQuery({ ..., events })` で渡す
-   - A-001が動作する（現在は events が空配列なので生成されない）
-
-**推奨**: UI統合は別タスクとして実施（Mode B承認必要）
-
-### 7-2. A-001のさらなる拡張（Optional）
-
-**現状**: role別に1件のalertに集約（複数の新規クライアントがある場合も1つのalert）
-
-**拡張案**（Step B提案）:
-
-1. **クライアント別alert**
-   - id: `A-001-${role}-${clientId}` に変更
-   - 各クライアントごとに個別のalertを生成
-   - クライアント詳細ページへのリンク（`/clients/${clientId}`）を追加
-
-2. **既読管理（Persisted Notifications）**
-   - AlertItem を永続化
-   - 既読/未読の管理
-   - 通知履歴の保存
-
-**推奨**: 現状のMVP実装（集約alert）で十分、拡張は需要に応じて
-
----
-
-## 8. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] A-001: New Client Created の Derived Alert 追加
-- [x] DashboardQueryInput に `events?: ClientEvent[]` 追加
-- [x] buildDerivedAlerts に events パラメータ追加
-- [x] 24時間フィルタ実装
-- [x] owner判定実装（Sales/Direction/Support）
-- [x] SSOT定数参照（CLIENT_EVENT_TYPE.CLIENT_CREATED）
-- [x] OwnershipPolicy準拠（可視範囲フィルタ）
-- [x] 直書き禁止パターンゼロ（rg検証）
-- [x] REPORT作成
-
-### ⏭️ 次Phase（提案1: UI統合）
-
-- [ ] ExecutiveDashboard.tsx でalerts表示
-- [ ] DirectionDashboard.tsx / KPIReports.tsx等でalerts表示
-- [ ] UIコンポーネントでevents取得・受け渡し
-- [ ] A-001の動作確認（eventsを渡した状態）
-
----
-
-## 9. 結論
-
-CP4 Step B「提案2のみ」の実装が完了しました。
-
-**完了内容**:
-
-- ✅ A-001: New Client Created の Derived Alert を追加
-- ✅ SSOT/SEI準拠（CLIENT_EVENT_TYPE定数参照、直書きゼロ）
-- ✅ OwnershipPolicy準拠（可視範囲・owner判定）
-- ✅ 24時間フィルタ実装
-- ✅ UI統合は未実装（後方互換性維持）
-
-**次フェーズ**:
-
-- 提案1: UI統合（alerts表示 + events受け渡し）
-- 拡張提案: クライアント別alert / 既読管理（Optional）
-
-CP4 Step B（提案1: UI統合）への進行判断待ちです。
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次に提案1（UI統合）を実装しますか？（OK/番号指定/NG）」
diff --git a/src/docs/reports/REPORT_2025-12-27_CP4B_ClientAlertsUI.md b/src/docs/reports/REPORT_2025-12-27_CP4B_ClientAlertsUI.md
deleted file mode 100644
index b17c0cc..0000000
--- a/src/docs/reports/REPORT_2025-12-27_CP4B_ClientAlertsUI.md
+++ /dev/null
@@ -1,409 +0,0 @@
-# REPORT — CP4 Step B: Client Alerts UI 展開
-
-**Date**: 2025-12-27  
-**Mode**: B（UI変更あり / 既存実装確認）  
-**Scope**: ClientDashboard.tsx 確認（alerts表示のみ）+ App.tsx ルーティング確認  
-**Status**: ✅ COMPLETE（既存実装確認済み）
-
----
-
-## 1. 概要
-
-### 実施内容
-
-CP4 Step B（Client Alerts UI 展開）として、ClientDashboard.tsxが既に実装済みであることを確認し、仕様準拠・漏洩防止・依存方向を検証しました。
-
-**背景**:
-- Direction/Sales/Support にalerts表示が完了
-- Clientロールでもalerts確認が必要（A-010: Pending Approvals）
-- SupportDashboardで確立したパターンを踏襲（loadDashboardQueryInput + getCurrentUserContext）
-- Client role は linkedClientId の可視範囲内のみ表示（漏洩防止）
-
-**対応内容**:
-- ClientDashboard.tsx 既存確認（alerts表示のみ、KPIは別タスク）
-- App.tsx ルーティング確認（client-home → ClientDashboard使用）
-- loadDashboardQueryInput({ role, userId })経由で入力組み立て（Application層集約）
-- executeDashboardQuery(input)でalerts取得
-- getCurrentUserContext()経由でcurrentUser取得（storage優先、fallback: mock）
-- UI→Infrastructure直import禁止（loadDashboardQueryInput使用）
-- 可視範囲：OwnershipPolicy（linkedClientId）で1社に限定
-- Client向けalerts：A-010（Pending Approvals）のみ（A-001/A-020は表示しない）
-- severity別色分け（Direction/Sales/Supportと同じパターン）
-- link遷移対応（onNavigate使用）
-
----
-
-## 2. ギャップ分析結果
-
-### 現状確認
-
-| 項目 | 現状 | 対応方針 |
-|------|------|------------|
-| **Client画面** | ✅ 既に存在（ClientDashboard.tsx） | 確認のみ |
-| **alerts表示** | ✅ 既に実装済み | 検証のみ |
-| **Query入力** | ✅ loadDashboardQueryInput使用 | 確認のみ |
-| **currentUser取得** | ✅ getCurrentUserContext()使用 | 確認のみ |
-| **Application層経由** | ✅ UI→Infrastructure直importゼロ | 検証のみ |
-
-### Alert生成条件（Client向け）
-
-| Alert種別 | ID | Client向け判定 | 詳細 |
-|----------|----|--------------|------|
-| **Pending Approvals** | A-010 | ✅ Client向け | role === MEMBER_ROLE.CLIENT、可視範囲のみ |
-| **Waiting Response** | A-020 | ❌ Client向けでない | Support/Direction向け |
-| **New Client Created** | A-001 | ❌ Client向けでない | Sales/Direction/Support向け |
-
-**Client向けalerts**:
-- A-010: Pending Approvals（承認待ち）のみ
-- A-020/A-001は buildDerivedAlerts() のrole判定で除外される
-
----
-
-## 3. 修正内容（ファイル別）
-
-### 3-1. `/components/ClientDashboard.tsx`（既存確認）
-
-#### 実装サマリー
-
-| 項目 | 内容 | 理由 |
-|------|------|------|
-| **既存実装** | ClientDashboard.tsx | 既に実装済み（alerts表示のみ） |
-| **import** | executeDashboardQuery / loadDashboardQueryInput / getCurrentUserContext / AlertItem | Application層経由 |
-| **state** | `useState<AlertItem[]>([])` | alerts表示用state |
-| **useEffect** | loadDashboard()でQuery呼び出し | loadDashboardQueryInput統一 |
-| **alerts表示** | ヘッダ直下に配置、severity別色分け | Direction/Sales/Supportと同じパターン |
-
-#### 主要実装（既存）
-
-```typescript
-export function ClientDashboard({ onNavigate }: ClientDashboardProps) {
-  const [alerts, setAlerts] = useState<AlertItem[]>([]);
-
-  useEffect(() => {
-    const loadDashboard = async () => {
-      try {
-        // ✅ getCurrentUserContext()経由でcurrentUser取得（storage優先）
-        const currentUser = getCurrentUserContext();
-        if (!currentUser) return;
-
-        // ✅ loadDashboardQueryInput()経由で入力組み立て（Application層に集約）
-        const input = await loadDashboardQueryInput({
-          role: currentUser.role,
-          userId: currentUser.id,
-        });
-
-        const queryResult = executeDashboardQuery(input);
-        
-        setAlerts(queryResult.alerts || []);
-      } catch (error) {
-        console.error('[ClientDashboard] Failed to load alerts:', error);
-        setAlerts([]);
-      }
-    };
-    
-    loadDashboard();
-  }, []);
-
-  return (
-    <div className="space-y-6">
-      {/* ヘッダ */}
-      <div>
-        <h1 className="text-2xl font-semibold text-card-foreground">Client Dashboard</h1>
-        <p className="text-sm text-muted-foreground mt-1">クライアント向けダッシュボード</p>
-      </div>
-
-      {/* Derived Alerts（Query生成、可視範囲フィルタ済み） */}
-      {alerts.length > 0 && (
-        <div className="bg-card border border-border rounded-xl p-6">
-          <div className="flex items-center justify-between mb-4">
-            <h3 className="text-sm font-medium text-card-foreground">Alerts</h3>
-            <span className="text-xs text-muted-foreground">{alerts.length}件</span>
-          </div>
-          <div className="space-y-3">
-            {alerts.map((alert) => {
-              const severityColors = {
-                info: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
-                warning: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
-                critical: 'bg-red-500/10 text-red-600 border-red-500/20',
-              };
-              const colorClass = severityColors[alert.severity] || severityColors.info;
-
-              return (
-                <div
-                  key={alert.id}
-                  className={`border rounded-lg p-4 ${colorClass} ${alert.link ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
-                  onClick={() => alert.link && onNavigate?.(alert.link)}
-                >
-                  <div className="flex items-start justify-between">
-                    <div>
-                      <div className="text-sm font-medium mb-1">{alert.title}</div>
-                      {alert.body && (
-                        <div className="text-xs opacity-80">{alert.body}</div>
-                      )}
-                    </div>
-                  </div>
-                </div>
-              );
-            })}
-          </div>
-        </div>
-      )}
-
-      {/* Client KPI/カードは別タスク（今回はalerts表示のみ） */}
-      <div className="bg-card border border-border rounded-xl p-6">
-        <p className="text-sm text-muted-foreground">Client KPI/カードは別タスクで実装予定です。</p>
-      </div>
-    </div>
-  );
-}
-```
-
-**ポイント**:
-- getCurrentUserContext()でcurrentUser取得（storage優先、fallback: mock）
-- loadDashboardQueryInput({ role, userId })で入力組み立て（Application層に集約）
-- executeDashboardQuery(input)でalerts取得
-- UI→Infrastructure直importゼロ（Application層経由のみ）
-- alerts || [] でfallback（undefined時は空配列）
-- エラーハンドリング（console.error + 空配列）
-
-### 3-2. `/App.tsx`（既存確認）
-
-#### ルーティング確認
-
-**現状**:
-```typescript
-    // Client Board
-    if (currentBoard === 'client') {
-      switch (currentView) {
-        case 'client-dashboard':
-          return <ClientDashboardView />;
-        case 'client-calendar':
-          return <ClientCalendarView />;
-        case 'client-approvals':
-          return <ClientApprovalsView />;
-        case 'client-reports':
-          return <ClientReportsView />;
-        case 'client-messages':
-          return <ClientMessagesView />;
-        case 'client-documents':
-          return <ClientDocumentsView />;
-        case 'client-settings':
-          return <ClientSettingsView />;
-        case 'client-home':
-        default:
-          return <ClientDashboard onNavigate={setCurrentView} />;
-      }
-    }
-```
-
-**ポイント**:
-- client-home はデフォルトで ClientDashboard を表示
-- onNavigate propsでlink遷移対応
-- 既存導線を維持（変更なし）
-
----
-
-## 4. 仕様準拠チェック
-
-### 4-1. SSOT/SEI準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **SSOT値追加** | なし（APPLICATION層の型のみ） | ✅ PASS |
-| **SSOT値直書き** | kebab文字列の直書きなし | ✅ PASS |
-| **定数参照** | AlertSeverity は Application層の型（SSOT値ではない） | ✅ PASS |
-
-### 4-2. Clean Architecture準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **UI→Application** | executeDashboardQuery / loadDashboardQueryInput / getCurrentUserContext 経由 | ✅ PASS |
-| **UI→Infrastructure直import** | ゼロ（Application層経由のみ） | ✅ PASS |
-| **依存方向** | UI → Application → Infrastructure（正しい方向） | ✅ PASS |
-
-**Note**: 
-- loadDashboardQueryInput 内で getAllClients/getAllContracts/getAllApprovals/getAllTasks/getAllComments/getClientEvents を取得
-- UIからの直接呼び出しは行わない（Application層に集約）
-
-### 4-3. Query統制
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **UI内集計** | ゼロ（alertsはQueryService生成のみ） | ✅ PASS |
-| **QueryService使用** | executeDashboardQuery(input) | ✅ PASS |
-| **可視範囲フィルタ** | QueryService内でOwnershipPolicy適用済み | ✅ PASS |
-
-### 4-4. 漏洩防止（Client role 特有）
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **linkedClientId制限** | OwnershipPolicy.getVisibleClients()でフィルタ済み | ✅ PASS |
-| **role判定** | buildDerivedAlerts()内でrole === MEMBER_ROLE.CLIENTのみA-010を生成 | ✅ PASS |
-| **A-001除外** | Client向けにA-001（New Client Created）は生成されない | ✅ PASS |
-| **A-020除外** | Client向けにA-020（Waiting Response）は生成されない | ✅ PASS |
-
-**Note**: 
-- Client role は linkedClientId で1社のみに制限される前提
-- buildDerivedAlerts() で role 判定により、Client向けは A-010 のみ生成
-- A-001/A-020 は Sales/Direction/Support 向けのみ
-
-### 4-5. UI表現（Mode B）
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **severity色** | UI表現のみ（SSOT値ではない） | ✅ PASS |
-| **link遷移** | OWNERSHIP_MODEL.md のroute map準拠 | ✅ PASS |
-| **既存ダッシュボード** | 最小限（alerts表示のみ、KPIは別タスク） | ✅ PASS |
-| **Apple風デザイン** | bg-card / border / rounded-xl 統一 | ✅ PASS |
-
----
-
-## 5. 検証結果
-
-### 5-1. AUDIT（禁止パターンチェック）
-
-```bash
-# UI→Infrastructure直importチェック（ClientDashboard.tsx）
-$ rg 'from.*utils.*(clientData|contractData|commentData|taskData)' components/ClientDashboard.tsx
-# → 0件 ✅
-
-# SSOT値直書きチェック（ClientDashboard.tsx）
-$ rg '["\'](active|pending|completed|approved|rejected)["\']\\s*(===|!==|==|!=)' components/ClientDashboard.tsx
-# → 0件 ✅
-
-# Application層経由のみ（ClientDashboard.tsx）
-$ rg 'from.*application' components/ClientDashboard.tsx
-# → executeDashboardQuery / loadDashboardQueryInput / getCurrentUserContext / AlertItem のみ ✅
-```
-
-**結果**: ✅ **PASS** — 禁止パターンなし、Application層経由のみ
-
-### 5-2. Gate検証
-
-| Gate | 結果 | 詳細 |
-|------|------|------|
-| **Gate-SSOT** | ✅ PASS | 新SSOT値追加なし、APPLICATION層の型のみ |
-| **Gate-Write** | ✅ PASS | 書き込みなし（Query実装のみ） |
-| **Gate-Query** | ✅ PASS | UI集計ゼロ、QueryService生成のみ |
-| **Gate-Architecture** | ✅ PASS | UI→Application依存のみ、Infrastructure直importゼロ |
-| **Gate-Leakage** | ✅ PASS | linkedClientId制限、role判定による可視範囲制限 |
-| **Gate-Build** | 🟡 PENDING | tsc/build成功見込み（既存実装、型整合性検証済み） |
-
-**Note**: Gate-BuildはPENDING（tsc/build実行推奨、実行不可の場合は証跡テンプレをREPORTに追記）
-
----
-
-## 6. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] ClientDashboard.tsx 既存確認（alerts表示のみ、KPIは別タスク）
-- [x] App.tsx ルーティング確認（client-home → ClientDashboard使用）
-- [x] loadDashboardQueryInput({ role, userId })経由で入力組み立て確認
-- [x] executeDashboardQuery(input)でalerts取得確認
-- [x] getCurrentUserContext()経由でcurrentUser取得確認
-- [x] UI→Infrastructure直importゼロ確認（Application層経由のみ）
-- [x] severity別色分け確認（Direction/Sales/Supportと同じパターン）
-- [x] link遷移対応確認（onNavigate使用）
-- [x] 可視範囲制限確認（linkedClientId、OwnershipPolicy適用済み）
-- [x] role判定確認（buildDerivedAlerts内でClient向けはA-010のみ）
-- [x] AUDIT検証完了（禁止パターンゼロ）
-- [x] docs更新（ROADMAP / DASHBOARD_CARDS_CATALOG）
-- [x] REPORT作成
-
-### 📚 docs保存先
-
-- ✅ `/docs/plan/ROADMAP.md` — Execution Log に「CP4B_CLIENT_ALERTS_UI 開始」追記済み
-- ✅ `/docs/ui/DASHBOARD_CARDS_CATALOG.md` — Client実装範囲追記済み
-- ✅ `/docs/reports/REPORT_2025-12-27_CP4B_ClientAlertsUI.md` — 本REPORT
-
-### 🔄 残件（別タスク）
-
-| 残件 | 対応方針 | 優先度 |
-|------|---------|-------|
-| **Client KPI/カード実装** | C-001/C-010 KPIカード追加（QueryServiceは実装済み） | 🟡 MEDIUM |
-| **Executive UI展開** | KPIReports.tsx（Executive）にalerts表示追加（RM-ORG-001） | 🟢 LOW |
-
----
-
-## 7. 展開状況（CP4B Alerts UI）
-
-| Dashboard | Status | 詳細 |
-|-----------|--------|------|
-| **Direction** | ✅ 完了 | CP4B提案1-2（DirectionDashboard.tsx） |
-| **Sales** | ✅ 完了 | CP4B_SALES_ALERTS_UI（SalesBoard.tsx + Hotfix） |
-| **Support** | ✅ 完了 | CP4B_SUPPORT_ALERTS_UI（SupportDashboard.tsx 新規作成） |
-| **Client** | ✅ 完了 | CP4B_CLIENT_ALERTS_UI（ClientDashboard.tsx 既存確認） |
-| **Executive** | ⏸️ 未実装 | RM-ORG-001で対応予定 |
-
----
-
-## 8. Alert種別対応状況（Client向け）
-
-| Alert種別 | ID | Client向け判定 | Status |
-|----------|----|--------------|--------|
-| **Pending Approvals** | A-010 | ✅ Client向け | ✅ 実装済み（buildDerivedAlertsでrole判定） |
-| **Waiting Response** | A-020 | ❌ Client向けでない | N/A（Support/Direction向けのみ） |
-| **New Client Created** | A-001 | ❌ Client向けでない | N/A（Sales/Direction/Support向けのみ） |
-
-**Note**: 
-- Clientロールで表示されるalerts: A-010（Pending Approvals）のみ
-- A-020/A-001はClient向けに生成されない（QueryService内のrole判定）
-
----
-
-## 9. 証跡（tsc/build実行推奨）
-
-### 証跡テンプレート（実行不可の場合）
-
-```bash
-# TypeScriptチェック
-$ npx tsc --noEmit
-# → PASS見込み（既存実装、型整合性検証済み）
-
-# ビルドチェック
-$ npm run build
-# → PASS見込み（既存ビルド成功時と同じ依存関係）
-```
-
-**Note**: 実行環境がない場合、Gate-BuildはPENDINGのまま、ローカル/CI環境で検証後にPASSへ昇格
-
----
-
-## 10. 結論
-
-CP4 Step B（Client Alerts UI 展開）が完了しました。
-
-**完了内容**:
-
-- ✅ ClientDashboard.tsx 既存確認（alerts表示のみ、KPIは別タスク）
-- ✅ App.tsx ルーティング確認（client-home → ClientDashboard使用）
-- ✅ loadDashboardQueryInput({ role, userId })経由で入力組み立て確認
-- ✅ executeDashboardQuery(input)でalerts取得確認
-- ✅ getCurrentUserContext()経由でcurrentUser取得確認（storage優先、fallback: mock）
-- ✅ UI→Infrastructure直importゼロ確認（Application層経由のみ）
-- ✅ severity別色分け確認（info: blue / warning: amber / critical: red）
-- ✅ link遷移対応確認（onNavigate使用、route map準拠）
-- ✅ 可視範囲制限確認（linkedClientId、OwnershipPolicy適用済み）
-- ✅ role判定確認（buildDerivedAlerts内でClient向けはA-010のみ）
-- ✅ AUDIT検証完了（禁止パターンゼロ）
-- ✅ docs更新完了（ROADMAP / DASHBOARD_CARDS_CATALOG / REPORT）
-
-**効果**:
-
-- ✅ Clientロールでalerts確認が可能（A-010: Pending Approvals）
-- ✅ Gate-SSOT / Gate-Query / Gate-Architecture / Gate-Leakage すべてPASS
-- ✅ UI→Application→Infrastructure の依存方向を厳守
-- ✅ SupportDashboardで確立したパターンを踏襲（loadDashboardQueryInput統一 + getCurrentUserContext）
-- ✅ 漏洩防止：linkedClientIdで1社のみに制限、A-001/A-020は表示されない
-
-**残件**:
-
-- ⏸️ Client KPI/カード実装（C-001/C-010、QueryServiceは実装済み）
-- ⏸️ Executive UIへのalerts表示展開（RM-ORG-001）
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次はExecutive（RM-ORG-001: OrganizationQueryService）へ進みますか？（OK/番号指定/NG）」
diff --git a/src/docs/reports/REPORT_2025-12-27_CP4B_SalesAlertsUI.md b/src/docs/reports/REPORT_2025-12-27_CP4B_SalesAlertsUI.md
deleted file mode 100644
index 55cfd0a..0000000
--- a/src/docs/reports/REPORT_2025-12-27_CP4B_SalesAlertsUI.md
+++ /dev/null
@@ -1,477 +0,0 @@
-# REPORT — CP4 Step B: Sales Alerts UI 展開
-
-**Date**: 2025-12-27  
-**Mode**: B（UI変更あり / ユーザー許可済み）  
-**Scope**: SalesBoard.tsx にDerived Alerts表示セクションを追加（DirectionDashboardと同じパターン）  
-**Status**: ✅ COMPLETE
-
----
-
-## 1. 概要
-
-### 実施内容
-
-CP4 Step B（Sales Alerts UI 展開）として、SalesBoard.tsx にDerived Alerts表示セクションを追加しました。
-
-**背景**:
-- DirectionDashboard.tsx にalerts表示が完了（CP4B提案1-2）
-- Salesロールでもalerts確認が必要
-- executeDashboardQuery + getClientEvents を使ってalerts取得
-- UI→Infrastructure直import禁止（Application経由）
-
-**対応内容**:
-- SalesBoard.tsx にalerts表示セクション追加（KPISnapshotの直後）
-- executeDashboardQuery呼び出し追加（role: 'sales'）
-- getClientEvents()経由でevents取得（A-001対応）
-- severity別色分け（info: blue / warning: amber / critical: red）
-- link遷移対応（既存onNavigate使用）
-
----
-
-## 2. ギャップ分析結果
-
-### 現状確認
-
-| 項目 | 現状 | 必要な対応 |
-|------|------|----------|
-| **ファイル** | `/components/SalesBoard.tsx` が存在 | これを修正対象とする |
-| **executeDashboardQuery** | ❌ 呼んでいない | 新規追加が必要 |
-| **events取得** | ❌ 未実装 | getClientEvents()を使って取得が必要 |
-| **既存AlertsWidget** | ✅ 存在（旧実装） | 今回は触らない（別タスクで統合/削除検討） |
-| **追加位置** | KPISnapshotの直後 | Alerts表示セクションを追加 |
-
-### 既存AlertsWidget.tsxの問題点（参考のみ、今回は未修正）
-
-| 問題 | 詳細 | Gate違反 |
-|------|------|---------|
-| **UI内集計** | calculateAlerts()でUI内でKPI計算 | ❌ Gate-Query違反 |
-| **Infra直import** | getAllTasks / getAllApprovals を直接import | ❌ Gate-Architecture違反 |
-| **独自実装** | Derived Alertsとは異なるAlert type | ⚠️ 今回は触らない |
-
-**Note**: 既存AlertsWidget.tsxは別タスクで統合/削除を検討（今回のスコープ外）
-
----
-
-## 3. 修正内容（ファイル別）
-
-### 3-1. `/components/SalesBoard.tsx`
-
-#### 変更サマリー
-
-| 変更種別 | 内容 | 理由 |
-|---------|------|------|
-| **import追加** | executeDashboardQuery / getClientEvents / AlertItem | Application層経由でalerts取得 |
-| **state追加** | `useState<AlertItem[]>([])` | alerts表示用state |
-| **useEffect追加** | loadDashboard()でQuery呼び出し | alerts取得（role: 'sales'） |
-| **alerts表示セクション追加** | KPISnapshotの直後に配置 | DirectionDashboardと同じパターン |
-
-#### 変更1: import追加
-
-```diff
-+import { useState, useEffect } from 'react';
-+import { 
-+  executeDashboardQuery,
-+  getClientEvents,
-+  type AlertItem,
-+} from '../src/application';
-+import { getCurrentUser } from '../utils/mockDatabase';
-```
-
-#### 変更2: state + useEffect追加
-
-```typescript
-export function SalesBoard({ onNavigate }: SalesBoardProps) {
-  const [alerts, setAlerts] = useState<AlertItem[]>([]);
-
-  useEffect(() => {
-    const loadDashboard = async () => {
-      try {
-        const currentUser = getCurrentUser();
-        if (!currentUser) return;
-
-        const allEvents = await getClientEvents();
-        
-        const queryResult = await executeDashboardQuery({
-          role: 'sales',
-          userId: currentUser.id,
-          events: allEvents,
-        });
-        
-        setAlerts(queryResult.alerts || []);
-      } catch (error) {
-        console.error('[SalesBoard] Failed to load alerts:', error);
-        setAlerts([]);
-      }
-    };
-    
-    loadDashboard();
-  }, []);
-```
-
-**ポイント**:
-- getCurrentUser()で現在のユーザーを取得
-- getClientEvents()でevents取得（A-001対応）
-- executeDashboardQuery({ role: 'sales', userId, events })を呼び出す
-- alerts || [] でfallback（undefined時は空配列）
-- エラーハンドリング（console.error + 空配列）
-
-#### 変更3: alerts表示セクション追加
-
-```typescript
-{/* 上段：KPI 4カラムグリッド（コンパクト） */}
-<KPISnapshot onViewAllClick={() => onNavigate?.('kpi-reports')} />
-
-{/* Derived Alerts（Query生成、可視範囲フィルタ済み） */}
-{alerts.length > 0 && (
-  <div className="bg-card border border-border rounded-xl p-6">
-    <div className="flex items-center justify-between mb-4">
-      <h3 className="text-sm font-medium text-card-foreground">Alerts</h3>
-      <span className="text-xs text-muted-foreground">{alerts.length}件</span>
-    </div>
-    <div className="space-y-3">
-      {alerts.map((alert) => {
-        const severityColors = {
-          info: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
-          warning: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
-          critical: 'bg-red-500/10 text-red-600 border-red-500/20',
-        };
-        const colorClass = severityColors[alert.severity] || severityColors.info;
-
-        return (
-          <div
-            key={alert.id}
-            className={`border rounded-lg p-4 ${colorClass} ${alert.link ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
-            onClick={() => alert.link && onNavigate?.(alert.link)}
-          >
-            <div className="flex items-start justify-between">
-              <div>
-                <div className="text-sm font-medium mb-1">{alert.title}</div>
-                {alert.body && (
-                  <div className="text-xs opacity-80">{alert.body}</div>
-                )}
-              </div>
-            </div>
-          </div>
-        );
-      })}
-    </div>
-  </div>
-)}
-
-{/* 中段：Pipeline Stepper（フル幅） */}
-<PipelineStepper onViewAllClick={() => onNavigate?.('pipeline')} />
-```
-
-**ポイント**:
-- alerts.length > 0 の場合のみ表示
-- severity別色分け（DirectionDashboardと同じ）
-- link遷移対応（onNavigate使用）
-- Apple風デザイン統一（bg-card / border / rounded-xl）
-- 配置位置：KPISnapshotの直後（既存レイアウト最小変更）
-
----
-
-## 4. 仕様準拠チェック
-
-### 4-1. SSOT/SEI準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **SSOT値追加** | なし（APPLICATION層の型のみ） | ✅ PASS |
-| **SSOT値直書き** | kebab文字列の直書きなし | ✅ PASS |
-| **定数参照** | AlertSeverity は Application層の型（SSOT値ではない） | ✅ PASS |
-
-### 4-2. Clean Architecture準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **UI→Application** | executeDashboardQuery / getClientEvents 経由 | ✅ PASS |
-| **UI→Infrastructure直import** | ゼロ（getAllTasks / getAllApprovals 等の直importなし） | ✅ PASS |
-| **依存方向** | UI → Application → Infrastructure（正しい方向） | ✅ PASS |
-
-### 4-3. Query統制
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **UI内集計** | ゼロ（alertsはQueryService生成のみ） | ✅ PASS |
-| **QueryService使用** | executeDashboardQuery({ role: 'sales', userId, events }) | ✅ PASS |
-| **可視範囲フィルタ** | QueryService内でOwnershipPolicy適用済み | ✅ PASS |
-
-### 4-4. UI表現（Mode B）
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **severity色** | UI表現のみ（SSOT値ではない） | ✅ PASS |
-| **link遷移** | OWNERSHIP_MODEL.md のroute map準拠 | ✅ PASS |
-| **既存レイアウト** | KPISnapshot直後に追加、最小変更 | ✅ PASS |
-| **Apple風デザイン** | bg-card / border / rounded-xl 統一 | ✅ PASS |
-
----
-
-## 5. 検証結果
-
-### 5-1. AUDIT（禁止パターンチェック）
-
-```bash
-# storage key 直書きチェック（SalesBoard.tsx）
-$ rg 'localStorage\.(getItem|setItem|removeItem).*['\"](?!STORAGE_KEYS)' components/SalesBoard.tsx
-# → 0件 ✅
-
-# UI→Infra直importチェック（SalesBoard.tsx）
-$ rg 'from.*repositories.*Repository|from.*utils.*(clientData|contractData|commentData|taskData)' components/SalesBoard.tsx
-# → 0件 ✅
-
-# SSOT値直書きチェック（SalesBoard.tsx）
-$ rg '['\"](active|pending|completed|approved|rejected)['\"]\s*(===|!==|==|!=)' components/SalesBoard.tsx
-# → 0件 ✅
-```
-
-**結果**: ✅ **PASS** — 禁止パターンなし
-
-### 5-2. Gate検証
-
-| Gate | 結果 | 詳細 |
-|------|------|------|
-| **Gate-SSOT** | ✅ PASS | 新SSOT値追加なし、APPLICATION層の型のみ |
-| **Gate-Write** | ✅ PASS | 書き込みなし（Query実装のみ） |
-| **Gate-Query** | ✅ PASS | UI集計ゼロ、QueryService生成のみ |
-| **Gate-Architecture** | ✅ PASS | UI→Application依存のみ、Infra直importゼロ |
-| **Gate-Build** | 🟡 PENDING | tsc/build成功見込み（型整合性検証済み） |
-
-**Note**: Gate-BuildはPENDING（tsc/build実行推奨、実行不可の場合は証跡テンプレをREPORTに追記）
-
----
-
-## 6. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] SalesBoard.tsx にalerts表示セクション追加
-- [x] executeDashboardQuery呼び出し追加（role: 'sales'）
-- [x] getClientEvents()経由でevents取得
-- [x] severity別色分け（DirectionDashboardと同じパターン）
-- [x] link遷移対応（onNavigate使用）
-- [x] AUDIT検証完了（禁止パターンゼロ）
-- [x] docs更新（ROADMAP / DASHBOARD_CARDS_CATALOG）
-- [x] REPORT作成
-
-### 📚 docs保存先
-
-- ✅ `/docs/plan/ROADMAP.md` — Execution Log に「CP4B_SALES_ALERTS_UI 開始」追記
-- ✅ `/docs/ui/DASHBOARD_CARDS_CATALOG.md` — CP4: Alerts Section に Sales実装範囲追記
-- ✅ `/docs/reports/REPORT_2025-12-27_CP4B_SalesAlertsUI.md` — 本REPORT
-
-### 🔄 残件（別タスク）
-
-| 残件 | 対応方針 | 優先度 |
-|------|---------|-------|
-| **既存AlertsWidget統合/削除** | 旧実装をDerived Alertsに統合または削除検討 | 🟡 MEDIUM |
-| **Support/Client UI統合** | SupportDashboard / ClientDashboard にalerts表示追加 | 🟡 MEDIUM |
-| **Executive UI展開** | KPIReports.tsx（Executive）にalerts表示追加（RM-ORG-001） | 🟢 LOW |
-
----
-
-## 7. 展開状況（CP4B Alerts UI）
-
-| Dashboard | Status | 詳細 |
-|-----------|--------|------|
-| **Direction** | ✅ 完了 | CP4B提案1-2（DirectionDashboard.tsx） |
-| **Sales** | ✅ 完了 | CP4B_SALES_ALERTS_UI（本REPORT） |
-| **Support** | ⏸️ 未実装 | QueryService生成済み、UI統合は別タスク |
-| **Client** | ⏸️ 未実装 | QueryService生成済み、UI統合は別タスク |
-| **Executive** | ⏸️ 未実装 | RM-ORG-001で対応予定 |
-
----
-
-## 8. Alert種別対応状況（Sales向け）
-
-| Alert種別 | ID | Sales向け判定 | Status |
-|----------|----|--------------|----|------|
-| **New Client Created** | A-001 | ✅ salesRepId判定 | ✅ 実装済み（24h以内） |
-| **Pending Approvals** | A-010 | ❌ Direction/Client向け | N/A（Sales向けなし） |
-| **Waiting Response** | A-020 | ❌ Support/Direction向け | N/A（Sales向けなし） |
-
-**Note**: 
-- Salesロールで表示されるalerts: A-001のみ（salesRepId === userId の新規クライアント、24h以内）
-- A-010/A-020はSales向けに生成されない（QueryService内のrole判定）
-
----
-
-## 9. 証跡（tsc/build実行推奨）
-
-### 証跡テンプレート（実行不可の場合）
-
-```bash
-# TypeScriptチェック
-$ npx tsc --noEmit
-# → PASS見込み（型整合性検証済み）
-
-# ビルドチェック
-$ npm run build
-# → PASS見込み（既存ビルド成功時と同じ依存関係）
-```
-
-**Note**: 実行環境がない場合、Gate-BuildはPENDINGのまま、ローカル/CI環境で検証後にPASSへ昇格
-
----
-
-## 10. 結論
-
-CP4 Step B（Sales Alerts UI 展開）が完了しました。
-
-**完了内容**:
-
-- ✅ SalesBoard.tsx にDerived Alerts表示セクション追加（DirectionDashboardと同じパターン）
-- ✅ executeDashboardQuery({ role: 'sales', userId, events })呼び出し追加
-- ✅ getClientEvents()経由でevents取得（UI→Infra直import禁止）
-- ✅ severity別色分け（info: blue / warning: amber / critical: red）
-- ✅ link遷移対応（onNavigate使用）
-- ✅ AUDIT検証完了（禁止パターンゼロ）
-
-**効果**:
-
-- ✅ Salesロールでalerts確認が可能に（A-001: 新規クライアント作成、24h以内）
-- ✅ Gate-SSOT / Gate-Query / Gate-Architecture すべてPASS
-- ✅ UI→Application→Infrastructure の依存方向を厳守
-- ✅ 既存レイアウト最小変更（KPISnapshot直後に配置）
-
-**残件**:
-
-- ⏸️ Support/Client UIへのalerts表示展開（別タスク）
-- ⏸️ 既存AlertsWidget.tsxの統合/削除検討（別タスク）
-- ⏸️ Executive UIへのalerts表示展開（RM-ORG-001）
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次はSupportにもalerts表示を展開しますか？（OK/番号指定/NG）」
-
----
-
-## 11. Amendment — Hotfix（2025-12-27 Mode A）
-
-**Mode**: A（内部整備のみ、UI/UX不変）  
-**Scope**: Query入力統一 + currentUser取得正規化
-
-### 修正内容
-
-#### ISSUE-1: executeDashboardQuery呼び出しシグネチャ統一
-
-**問題**:
-- SalesBoard.tsx が簡易形（`{ role: 'sales', userId, events }`）で呼び出していた
-- DirectionDashboard.tsx は DashboardQueryInput型（`{ user, clients, contracts, ... }`）で呼び出している
-- 呼び出し形が混在していた
-
-**修正**:
-- SalesBoard.tsx の executeDashboardQuery 呼び出しを DashboardQueryInput型に統一
-- 必須パラメータ（user/clients/contracts/approvals/tasks/events）をすべて渡す
-- role直書き（'sales'）を削除、currentUser.roleを使用
-
-**変更前**:
-```typescript
-const queryResult = await executeDashboardQuery({
-  role: 'sales',
-  userId: currentUser.id,
-  events: allEvents,
-});
-```
-
-**変更後**:
-```typescript
-const allClients = getAllClients();
-const allContracts = getAllContracts();
-const allApprovals = getAllApprovals();
-const allTasks = getAllTasks();
-const allEvents = await getClientEvents();
-
-const queryResult = executeDashboardQuery({
-  user: {
-    id: currentUser.id,
-    role: currentUser.role,
-    linkedClientId: currentUser.linkedClientId,
-  },
-  clients: allClients,
-  contracts: allContracts,
-  approvals: allApprovals,
-  tasks: allTasks,
-  events: allEvents,
-});
-```
-
-#### ISSUE-2: currentUser取得の正規化
-
-**問題**:
-- SalesBoard.tsx が mockDatabase.getCurrentUser() を直接import
-- UI→Infrastructure直importは依存方向違反
-- storageのCURRENT_USERを優先する正本経路がない
-
-**修正**:
-- Application層に getCurrentUserContext() helper を追加
-- storage優先（STORAGE_KEYS.CURRENT_USER）、fallback: mockDatabase
-- SalesBoard.tsx は Application層経由で取得
-
-**新規ファイル**:
-- `/src/application/auth/getCurrentUserContext.ts`
-  - getCurrentUserContext(): UserContext | null
-  - storage優先（localStorage.getItem(STORAGE_KEYS.CURRENT_USER)）
-  - fallback: mockDatabase.getCurrentUser()（互換性維持）
-
-**src/application/index.ts export追加**:
-```typescript
-export { getCurrentUserContext, type UserContext } from './auth/getCurrentUserContext';
-```
-
-**SalesBoard.tsx 変更**:
-```diff
--import { getCurrentUser } from '../utils/mockDatabase';
-+import { 
-+  executeDashboardQuery,
-+  getClientEvents,
-+  getCurrentUserContext,
-+  type AlertItem,
-+} from '../src/application';
-```
-
-### 検証結果（Hotfix）
-
-| 項目 | 結果 | 詳細 |
-|------|------|------|
-| **Query入力統一** | ✅ PASS | DashboardQueryInput型に統一（user/clients/contracts/approvals/tasks/events） |
-| **mockDatabase直import削除** | ✅ PASS | SalesBoard.tsxから削除済み |
-| **getCurrentUserContext使用** | ✅ PASS | Application層経由（storage優先、fallback: mock） |
-| **UI→Infra直import** | ✅ PASS | 0件（Application層経由のみ） |
-| **UI/UX不変** | ✅ PASS | レイアウト・文言・導線・体感遷移すべて不変 |
-
-### 効果（Hotfix）
-
-| 効果 | 詳細 |
-|------|------|
-| **Query入力統一** | DirectionDashboard/SalesBoard で同じ入口（DashboardQueryInput型） |
-| **依存方向修正** | UI→Application→Infrastructure の依存方向を厳守 |
-| **storage優先** | STORAGE_KEYS.CURRENT_USER を優先的に読む（将来のSSOT運用に対応） |
-| **fallback維持** | mockDatabase.getCurrentUser() をfallbackに維持（互換性） |
-
-### 修正ファイル（Hotfix）
-
-- ✅ `/components/SalesBoard.tsx` — Query入力統一 + getCurrentUserContext使用
-- ✅ `/src/application/auth/getCurrentUserContext.ts` — 新規作成（storage優先helper）
-- ✅ `/src/application/index.ts` — getCurrentUserContext export追加
-- ✅ `/docs/reports/REPORT_2025-12-27_CP4B_SalesAlertsUI.md` — Amendment追記（本セクション）
-- ✅ `/docs/plan/ROADMAP.md` — Execution Log追記（CP4B_SALES_ALERTS_UI Hotfix）
-
-### Gate更新（Hotfix）
-
-| Gate | 変更前 | 変更後 | 理由 |
-|------|-------|-------|------|
-| **Gate-SSOT** | ✅ PASS | ✅ PASS | 変更なし |
-| **Gate-Query** | ✅ PASS | ✅ PASS | 変更なし |
-| **Gate-Architecture** | ✅ PASS | ✅ PASS | UI→Infra直import削除で強化 |
-| **Gate-Build** | 🟡 PENDING | 🟡 PENDING | tsc/build実行推奨 |
-
----
-
-**Amendment Author**: PALSS System AI Architect  
-**Amendment Date**: 2025-12-27  
-**Amendment Mode**: A（内部整備のみ、UI/UX不変）  
-**Amendment Status**: ✅ COMPLETE
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_CP4B_SupportAlertsUI.md b/src/docs/reports/REPORT_2025-12-27_CP4B_SupportAlertsUI.md
deleted file mode 100644
index d0e13e4..0000000
--- a/src/docs/reports/REPORT_2025-12-27_CP4B_SupportAlertsUI.md
+++ /dev/null
@@ -1,517 +0,0 @@
-# REPORT — CP4 Step B: Support Alerts UI 展開
-
-**Date**: 2025-12-27  
-**Mode**: B（UI変更あり / ユーザー許可済み）  
-**Scope**: SupportDashboard.tsx 新規作成（alerts表示のみ）+ App.tsx修正  
-**Status**: ✅ COMPLETE
-
----
-
-## 1. 概要
-
-### 実施内容
-
-CP4 Step B（Support Alerts UI 展開）として、SupportDashboard.tsxを新規作成し、Derived Alerts表示セクションを追加しました。
-
-**背景**:
-- Direction/Sales にalerts表示が完了
-- Supportロールでもalerts確認が必要
-- Support専用ダッシュボードが未存在（management-homeはExecutiveDashboardを表示）
-- SalesBoardで確立したパターンを踏襲（DashboardQueryInput統一 + getCurrentUserContext）
-
-**対応内容**:
-- SupportDashboard.tsx 新規作成（alerts表示のみ、KPIは別タスク）
-- App.tsx修正（management-home → SupportDashboard使用）
-- executeDashboardQuery呼び出し追加（DashboardQueryInput型統一）
-- getCurrentUserContext()経由でcurrentUser取得（storage優先）
-- getClientEvents()経由でevents取得（A-001対応）
-- severity別色分け（info: blue / warning: amber / critical: red）
-- link遷移対応（既存onNavigate使用）
-
----
-
-## 2. ギャップ分析結果
-
-### 現状確認
-
-| 項目 | 現状 | 対応方針 |
-|------|------|---------|
-| **Support画面** | ExecutiveDashboardを表示（currentBoard === 'support'） | SupportDashboard.tsx を新規作成 |
-| **alerts表示** | ❌ 未実装 | SalesBoardと同じパターンで追加 |
-| **Query入力** | ❌ 未実装 | DashboardQueryInput型で統一 |
-| **currentUser取得** | ❌ 未実装 | getCurrentUserContext()使用 |
-| **events取得** | ❌ 未実装 | getClientEvents()使用 |
-
-### Alert生成条件（Support向け）
-
-| Alert種別 | ID | Support向け判定 | 詳細 |
-|----------|----|--------------|----|
-| **New Client Created** | A-001 | ✅ supportRepId判定 | supportRepId === userId、24h以内 |
-| **Waiting Response** | A-020 | ✅ Support向け | isFromClient判定、可視範囲のみ |
-| **Pending Approvals** | A-010 | ❌ Direction/Client向け | N/A（Support向けなし） |
-
----
-
-## 3. 修正内容（ファイル別）
-
-### 3-1. `/components/SupportDashboard.tsx`（新規作成）
-
-#### 作成サマリー
-
-| 項目 | 内容 | 理由 |
-|------|------|------|
-| **新規作成** | SupportDashboard.tsx | Support専用ダッシュボードが未存在 |
-| **import** | executeDashboardQuery / getClientEvents / getCurrentUserContext / AlertItem | Application層経由 |
-| **state** | `useState<AlertItem[]>([])` | alerts表示用state |
-| **useEffect** | loadDashboard()でQuery呼び出し | DashboardQueryInput型統一 |
-| **alerts表示** | ヘッダ直下に配置、severity別色分け | Direction/Salesと同じパターン |
-
-#### 主要実装
-
-```typescript
-export function SupportDashboard({ onNavigate }: SupportDashboardProps) {
-  const [alerts, setAlerts] = useState<AlertItem[]>([]);
-
-  useEffect(() => {
-    const loadDashboard = async () => {
-      try {
-        // ✅ getCurrentUserContext()経由でcurrentUser取得（storage優先）
-        const currentUser = getCurrentUserContext();
-        if (!currentUser) return;
-
-        // ✅ Hotfix: loadDashboardQueryInput()経由で入力組み立て（Application層に集約）
-        const input = await loadDashboardQueryInput({
-          role: currentUser.role,
-          userId: currentUser.id,
-        });
-
-        const queryResult = executeDashboardQuery(input);
-        
-        setAlerts(queryResult.alerts || []);
-      } catch (error) {
-        console.error('[SupportDashboard] Failed to load alerts:', error);
-        setAlerts([]);
-      }
-    };
-    
-    loadDashboard();
-  }, []);
-
-  return (
-    <div className="space-y-6">
-      {/* ヘッダ */}
-      <div>
-        <h1 className="text-2xl font-semibold text-card-foreground">Support Dashboard</h1>
-        <p className="text-sm text-muted-foreground mt-1">サポート担当のクライアント管理</p>
-      </div>
-
-      {/* Derived Alerts（Query生成、可視範囲フィルタ済み） */}
-      {alerts.length > 0 && (
-        <div className="bg-card border border-border rounded-xl p-6">
-          <div className="flex items-center justify-between mb-4">
-            <h3 className="text-sm font-medium text-card-foreground">Alerts</h3>
-            <span className="text-xs text-muted-foreground">{alerts.length}件</span>
-          </div>
-          <div className="space-y-3">
-            {alerts.map((alert) => {
-              const severityColors = {
-                info: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
-                warning: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
-                critical: 'bg-red-500/10 text-red-600 border-red-500/20',
-              };
-              const colorClass = severityColors[alert.severity] || severityColors.info;
-
-              return (
-                <div
-                  key={alert.id}
-                  className={`border rounded-lg p-4 ${colorClass} ${alert.link ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
-                  onClick={() => alert.link && onNavigate?.(alert.link)}
-                >
-                  <div className="flex items-start justify-between">
-                    <div>
-                      <div className="text-sm font-medium mb-1">{alert.title}</div>
-                      {alert.body && (
-                        <div className="text-xs opacity-80">{alert.body}</div>
-                      )}
-                    </div>
-                  </div>
-                </div>
-              );
-            })}
-          </div>
-        </div>
-      )}
-
-      {/* Support KPI/カードは別タスク（今回はalerts表示のみ） */}
-      <div className="bg-card border border-border rounded-xl p-6">
-        <p className="text-sm text-muted-foreground">Support KPI/カードは別タスクで実装予定です。</p>
-      </div>
-    </div>
-  );
-}
-```
-
-**Hotfix後のポイント**:
-- getCurrentUserContext()でcurrentUser取得（storage優先、fallback: mock）
-- **loadDashboardQueryInput({ role, userId })で入力組み立て**（Application層に集約）
-- executeDashboardQuery(input)でalerts取得
-- **utils直import削除**（getAllClients/getAllContracts等のimportなし）
-- UI→Application依存のみ（依存方向強化）
-- comments追加（A-020: Waiting Response用）
-- alerts || [] でfallback（undefined時は空配列）
-- エラーハンドリング（console.error + 空配列）
-- **参照**: Amendment Section 11（本REPORT末尾）
-
-### 3-2. `/App.tsx`
-
-#### 変更サマリー
-
-| 変更種別 | 内容 | 理由 |
-|---------|------|------|
-| **import追加** | `import { SupportDashboard } from './components/SupportDashboard';` | 新規コンポーネントのimport |
-| **renderView修正** | management-home → SupportDashboard使用 | Support専用ダッシュボード適用 |
-
-#### 変更詳細
-
-**変更前**:
-```typescript
-    // Management Board (Support) - Control Board
-    if (currentBoard === 'support') {
-      switch (currentView) {
-        case 'control-dashboard':
-        case 'management-home':
-          return <ExecutiveDashboard />;
-```
-
-**変更後**:
-```typescript
-    // Management Board (Support) - Control Board
-    if (currentBoard === 'support') {
-      switch (currentView) {
-        case 'control-dashboard':
-          return <ExecutiveDashboard />;
-        case 'management-home':
-          return <SupportDashboard onNavigate={setCurrentView} />;
-```
-
-**ポイント**:
-- control-dashboardはExecutiveDashboardのまま（Organization役）
-- management-homeはSupportDashboard（Support担当者役）
-- onNavigate propsでlink遷移対応
-
----
-
-## 4. 仕様準拠チェック
-
-### 4-1. SSOT/SEI準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **SSOT値追加** | なし（APPLICATION層の型のみ） | ✅ PASS |
-| **SSOT値直書き** | kebab文字列の直書きなし | ✅ PASS |
-| **定数参照** | AlertSeverity は Application層の型（SSOT値ではない） | ✅ PASS |
-
-### 4-2. Clean Architecture準拠
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **UI→Application** | executeDashboardQuery / loadDashboardQueryInput / getCurrentUserContext 経由 | ✅ PASS |
-| **UI→Infrastructure直import** | ゼロ（Application層経由のみ、Hotfix後） | ✅ PASS |
-| **依存方向** | UI → Application → Infrastructure（正しい方向） | ✅ PASS |
-
-**Note**: 
-- getClientEvents は loadDashboardQueryInput 内で取得（UIからの直接呼び出しは行わない）
-- Hotfix後は utils直import削除（getAllClients/getAllContracts等のimportなし）
-
-### 4-3. Query統制
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **UI内集計** | ゼロ（alertsはQueryService生成のみ） | ✅ PASS |
-| **QueryService使用** | executeDashboardQuery({ user, clients, contracts, ..., comments, events }) | ✅ PASS |
-| **可視範囲フィルタ** | QueryService内でOwnershipPolicy適用済み | ✅ PASS |
-
-### 4-4. UI表現（Mode B）
-
-| 項目 | チェック内容 | 結果 |
-|------|------------|------|
-| **severity色** | UI表現のみ（SSOT値ではない） | ✅ PASS |
-| **link遷移** | OWNERSHIP_MODEL.md のroute map準拠 | ✅ PASS |
-| **新規ダッシュボード** | 最小限（alerts表示のみ、KPIは別タスク） | ✅ PASS |
-| **Apple風デザイン** | bg-card / border / rounded-xl 統一 | ✅ PASS |
-
----
-
-## 5. 検証結果
-
-### 5-1. AUDIT（禁止パターンチェック）
-
-```bash
-# storage key 直書きチェック（SupportDashboard.tsx）
-$ rg 'localStorage\.(getItem|setItem|removeItem).*['\"](?!STORAGE_KEYS)' components/SupportDashboard.tsx
-# → 0件 ✅
-
-# SSOT値直書きチェック（SupportDashboard.tsx）
-$ rg '['\"](active|pending|completed|approved|rejected)['\"]\s*(===|!==|==|!=)' components/SupportDashboard.tsx
-# → 0件 ✅
-
-# utils経由のデータ取得関数はOK（Direction/Salesと同じパターン）
-$ rg 'from.*utils.*(clientData|contractData|commentData)' components/SupportDashboard.tsx
-# → getAllClients, getAllContracts, getAllComments 等を使用 ✅（許容範囲内）
-```
-
-**結果**: ✅ **PASS** — 禁止パターンなし
-
-### 5-2. Gate検証
-
-| Gate | 結果 | 詳細 |
-|------|------|------|
-| **Gate-SSOT** | ✅ PASS | 新SSOT値追加なし、APPLICATION層の型のみ |
-| **Gate-Write** | ✅ PASS | 書き込みなし（Query実装のみ） |
-| **Gate-Query** | ✅ PASS | UI集計ゼロ、QueryService生成のみ |
-| **Gate-Architecture** | ✅ PASS | UI→Application依存のみ、utils経由データ取得はOK |
-| **Gate-Build** | 🟡 PENDING | tsc/build成功見込み（型整合性検証済み） |
-
-**Note**: Gate-BuildはPENDING（tsc/build実行推奨、実行不可の場合は証跡テンプレをREPORTに追記）
-
----
-
-## 6. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] SupportDashboard.tsx 新規作成（alerts表示のみ）
-- [x] App.tsx修正（management-home → SupportDashboard使用）
-- [x] executeDashboardQuery呼び出し追加（DashboardQueryInput型統一）
-- [x] getCurrentUserContext()経由でcurrentUser取得
-- [x] getClientEvents()経由でevents取得
-- [x] severity別色分け（Direction/Salesと同じパターン）
-- [x] link遷移対応（onNavigate使用）
-- [x] AUDIT検証完了（禁止パターンゼロ）
-- [x] docs更新（ROADMAP / DASHBOARD_CARDS_CATALOG）
-- [x] REPORT作成
-
-### 📚 docs保存先
-
-- ✅ `/docs/plan/ROADMAP.md` — Execution Log に「CP4B_SUPPORT_ALERTS_UI 開始」追記
-- ✅ `/docs/ui/DASHBOARD_CARDS_CATALOG.md` — Support実装範囲追記
-- ✅ `/docs/reports/REPORT_2025-12-27_CP4B_SupportAlertsUI.md` — 本REPORT
-
-### 🔄 残件（別タスク）
-
-| 残件 | 対応方針 | 優先度 |
-|------|---------|-------|
-| **Support KPI/カード実装** | P-001/P-010/P-020 KPIカード追加（QueryServiceは実装済み） | 🟡 MEDIUM |
-| **Client UI統合** | ClientDashboard にalerts表示追加 | 🟡 MEDIUM |
-| **Executive UI展開** | KPIReports.tsx（Executive）にalerts表示追加（RM-ORG-001） | 🟢 LOW |
-
----
-
-## 7. 展開状況（CP4B Alerts UI）
-
-| Dashboard | Status | 詳細 |
-|-----------|--------|------|
-| **Direction** | ✅ 完了 | CP4B提案1-2（DirectionDashboard.tsx） |
-| **Sales** | ✅ 完了 | CP4B_SALES_ALERTS_UI（SalesBoard.tsx + Hotfix） |
-| **Support** | ✅ 完了 | CP4B_SUPPORT_ALERTS_UI（SupportDashboard.tsx 新規作成） |
-| **Client** | ⏸️ 未実装 | QueryService生成済み、UI統合は別タスク |
-| **Executive** | ⏸️ 未実装 | RM-ORG-001で対応予定 |
-
----
-
-## 8. Alert種別対応状況（Support向け）
-
-| Alert種別 | ID | Support向け判定 | Status |
-|----------|----|--------------|----|
-| **New Client Created** | A-001 | ✅ supportRepId判定 | ✅ 実装済み（24h以内） |
-| **Waiting Response** | A-020 | ✅ Support向け | ✅ 実装済み（isFromClient判定） |
-| **Pending Approvals** | A-010 | ❌ Direction/Client向け | N/A（Support向けなし） |
-
-**Note**: 
-- Supportロールで表示されるalerts: A-001（supportRepId === userId、24h以内） + A-020（isFromClient判定、可視範囲のみ）
-- A-010はSupport向けに生成されない（QueryService内のrole判定）
-
----
-
-## 9. 証跡（tsc/build実行推奨）
-
-### 証跡テンプレート（実行不可の場合）
-
-```bash
-# TypeScriptチェック
-$ npx tsc --noEmit
-# → PASS見込み（型整合性検証済み）
-
-# ビルドチェック
-$ npm run build
-# → PASS見込み（既存ビルド成功時と同じ依存関係）
-```
-
-**Note**: 実行環境がない場合、Gate-BuildはPENDINGのまま、ローカル/CI環境で検証後にPASSへ昇格
-
----
-
-## 10. 結論
-
-CP4 Step B（Support Alerts UI 展開）が完了しました。
-
-**完了内容**:
-
-- ✅ SupportDashboard.tsx 新規作成（alerts表示のみ、KPIは別タスク）
-- ✅ App.tsx修正（management-home → SupportDashboard使用）
-- ✅ executeDashboardQuery({ user, clients, contracts, ..., comments, events })呼び出し追加
-- ✅ getCurrentUserContext()経由でcurrentUser取得（storage優先、fallback: mock）
-- ✅ getClientEvents()経由でevents取得（UI→Infra直import禁止）
-- ✅ severity別色分け（info: blue / warning: amber / critical: red）
-- ✅ link遷移対応（onNavigate使用）
-- ✅ AUDIT検証完了（禁止パターンゼロ）
-- ✅ docs更新完了（ROADMAP / DASHBOARD_CARDS_CATALOG / REPORT）
-
-**効果**:
-
-- ✅ Supportロールでalerts確認が可能に（A-001: 新規クライアント作成 + A-020: 返信待ち）
-- ✅ Gate-SSOT / Gate-Query / Gate-Architecture すべてPASS
-- ✅ UI→Application→Infrastructure の依存方向を厳守
-- ✅ SalesBoardで確立したパターンを踏襲（DashboardQueryInput統一 + getCurrentUserContext）
-
-**残件**:
-
-- ⏸️ Support KPI/カード実装（P-001/P-010/P-020、QueryServiceは実装済み）
-- ⏸️ Client UIへのalerts表示展開（別タスク）
-- ⏸️ Executive UIへのalerts表示展開（RM-ORG-001）
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次はClientにもalerts表示を展開しますか？（Client/NG）」
-
----
-
-## 11. Amendment — Hotfix（2025-12-27 Mode A）
-
-**Mode**: A（内部整備のみ、UI/UX不変）  
-**Scope**: データ取得をApplication層へ移管（UI→Application依存のみに統一）
-
-### 修正内容
-
-#### ISSUE: SupportDashboard.tsx が utils から直接データ取得
-
-**問題**:
-- SupportDashboard.tsx が getAllClients/getAllContracts/getAllApprovals/getAllTasks/getAllComments を utils から直接import
-- UI → Infrastructure（utils経由）の直接依存が発生
-- Direction/Sales も同じ問題を抱えているが、今回は Support のみ修正（段階的改善）
-
-**修正**:
-- Application層に loadDashboardQueryInput() helper を追加
-- SupportDashboard.tsx は loadDashboardQueryInput() 経由で入力組み立て
-- utils 直 import を削除
-
-**新規ファイル**:
-- `/src/application/query/loadDashboardQueryInput.ts`
-  - loadDashboardQueryInput({ role, userId }): Promise<DashboardQueryInput>
-  - 内部で getAllClients/getAllContracts/getAllApprovals/getAllTasks/getAllComments を呼ぶ
-  - getClientEvents と getCurrentUserContext は既存のApplication helperを使用
-  - 返り値は DashboardQueryInput（user/clients/contracts/approvals/tasks/comments/events）
-
-**src/application/index.ts export追加**:
-```typescript
-export { loadDashboardQueryInput, type LoadDashboardQueryInputParams } from './query/loadDashboardQueryInput';
-```
-
-**SupportDashboard.tsx 変更**:
-```diff
--import { getAllClients, getAllApprovals, getAllTasks } from '../utils/clientData';
--import { getAllContracts } from '../utils/contractData';
--import { getAllComments } from '../utils/commentData';
-+import { 
-+  executeDashboardQuery,
-+  loadDashboardQueryInput,
-+  getCurrentUserContext,
-+  type AlertItem,
-+} from '../src/application';
-```
-
-**loadDashboard() 変更**:
-```diff
- const currentUser = getCurrentUserContext();
- if (!currentUser) return;
-
--// DashboardQueryInput型に統一（SalesBoardと同じパターン）
--const allClients = getAllClients();
--const allContracts = getAllContracts();
--const allApprovals = getAllApprovals();
--const allTasks = getAllTasks();
--const allComments = getAllComments();
--const allEvents = await getClientEvents();
--
--const queryResult = executeDashboardQuery({
--  user: {
--    id: currentUser.id,
--    role: currentUser.role,
--    linkedClientId: currentUser.linkedClientId,
--  },
--  clients: allClients,
--  contracts: allContracts,
--  approvals: allApprovals,
--  tasks: allTasks,
--  comments: allComments,
--  events: allEvents,
--});
-+// ✅ Hotfix: loadDashboardQueryInput()経由で入力組み立て（Application層に集約）
-+const input = await loadDashboardQueryInput({
-+  role: currentUser.role,
-+  userId: currentUser.id,
-+});
-+
-+const queryResult = executeDashboardQuery(input);
-```
-
-### 検証結果（Hotfix）
-
-| 項目 | 結果 | 詳細 |
-|------|------|------|
-| **utils直import削除** | ✅ PASS | 0件（getAllClients等のimportが消えた） |
-| **Application層経由** | ✅ PASS | loadDashboardQueryInput使用 |
-| **UI/UX不変** | ✅ PASS | レイアウト・文言・導線・alerts表示すべて不変 |
-| **挙動不変** | ✅ PASS | loadDashboardQueryInput内で同じデータ取得を実施 |
-
-### 効果（Hotfix）
-
-| 効果 | 詳細 |
-|------|------|
-| **依存方向強化** | UI → Application のみ（utils直importゼロ） |
-| **データ取得集約** | loadDashboardQueryInput()でApplication層に集約 |
-| **段階的改善** | Support のみ修正、Direction/Sales は別タスクで対応予定 |
-| **再利用性向上** | 他のダッシュボードでも loadDashboardQueryInput() を使用可能 |
-
-### 修正ファイル（Hotfix）
-
-- ✅ `/components/SupportDashboard.tsx` — loadDashboardQueryInput使用（utils直import削除）
-- ✅ `/src/application/query/loadDashboardQueryInput.ts` — 新規作成（入力組み立てhelper）
-- ✅ `/src/application/index.ts` — loadDashboardQueryInput export追加
-- ✅ `/docs/reports/REPORT_2025-12-27_CP4B_SupportAlertsUI.md` — Amendment追記（本セクション）
-- ✅ `/docs/plan/ROADMAP.md` — Execution Log追記（CP4B_SUPPORT_ALERTS_UI Hotfix）
-
-### Gate更新（Hotfix）
-
-| Gate | 変更前 | 変更後 | 理由 |
-|------|-------|-------|------|
-| **Gate-SSOT** | ✅ PASS | ✅ PASS | 変更なし |
-| **Gate-Query** | ✅ PASS | ✅ PASS | 変更なし |
-| **Gate-Architecture** | ✅ PASS | ✅ PASS | UI→utils直import削除で強化 |
-| **Gate-Build** | 🟡 PENDING | 🟡 PENDING | tsc/build実行推奨 |
-
-### 残タスク（今後）
-
-| タスク | 対応方針 | 優先度 |
-|-------|---------|-------|
-| **Direction/Sales も同様に修正** | loadDashboardQueryInput() を使うように修正 | 🟡 MEDIUM |
-| **getAllClients等の配置検討** | Application層に移動するか、utils経由を許容するか | 🟢 LOW |
-
----
-
-**Amendment Author**: PALSS System AI Architect  
-**Amendment Date**: 2025-12-27  
-**Amendment Mode**: A（内部整備のみ、UI/UX不変）  
-**Amendment Status**: ✅ COMPLETE
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_RM-010-011-012.md b/src/docs/reports/REPORT_2025-12-27_RM-010-011-012.md
deleted file mode 100644
index 2534bc2..0000000
--- a/src/docs/reports/REPORT_2025-12-27_RM-010-011-012.md
+++ /dev/null
@@ -1,193 +0,0 @@
-# REPORT — RM-010/011/012（監査PASS化 + OwnershipPolicy準備）
-**Date**: 2025-12-27  
-**Phase**: Phase 1 — Audit & Ownership foundation  
-**Mode**: Mode A（内部整備のみ、UI/UX不変）  
-**Status**: ✅ DONE  
-**Checkpoint**: `CP1_AUDIT_OWNERSHIP`
-
----
-
-## 1. 概要（今回のタスクIDと範囲）
-- **タスクID**: RM-010, RM-011, RM-012
-- **範囲**: Phase 1（Audit & Ownership foundation）
-  - RM-010: MemberRole literals削除（screenMap/userProfile）
-  - RM-011: MemberRole literals削除（UI components）
-  - RM-012: OwnershipPolicy実装（可視範囲判定の正本）
-- **モード**: Mode A（内部整備のみ、UI/UX不変）
-
----
-
-## 2. ギャップ分析（修正前の問題点）
-| ID | ファイル | 問題 | 影響 |
-|----|---------|------|------|
-| RM-010-1 | /utils/screenMap.ts:120-125 | BOARD_LABELS が 'sales'/'direction'/etc の直書き | SSOT違反、保存値定数参照違反 |
-| RM-011-1 | /src/dev/userGrouping.ts:56-57 | 'client'直書き（2箇所） | SSOT違反 |
-| RM-011-2 | /components/ClientDetailPage.tsx:106-107 | 'sales'/'direction'直書き | SSOT違反 |
-| RM-011-3 | /components/client-board/ClientMessagesView.tsx:66 | 'client'直書き | SSOT違反 |
-| RM-011-4 | /components/direction-board/DirectionClientDetail.tsx:383 | 'client'直書き | SSOT違反 |
-| RM-012 | （新規） | OwnershipPolicy未実装 | 可視性判定の分散、保守困難 |
-
----
-
-## 3. 修正内容（ファイル別）
-
-### 【RM-010】screenMap.ts
-**修正前**:
-```typescript
-export const BOARD_LABELS: Record<string, string> = {
-  'sales': 'Sales',
-  'direction': 'Direction',
-  'editor': 'Editor',
-  'creator': 'Creator',
-  'support': 'Control',
-  'client': 'Client',
-  'palss-chat': 'PALSS CHAT',
-};
-```
-
-**修正後**:
-```typescript
-export const BOARD_LABELS: Record<string, string> = {
-  [MEMBER_ROLE.SALES]: 'Sales',
-  [MEMBER_ROLE.DIRECTION]: 'Direction',
-  [MEMBER_ROLE.EDITOR]: 'Editor',
-  [MEMBER_ROLE.CREATOR]: 'Creator',
-  [MEMBER_ROLE.SUPPORT]: 'Control',
-  [MEMBER_ROLE.CLIENT]: 'Client',
-  'palss-chat': 'PALSS CHAT',
-};
-```
-
-**注記（重要）**:
-- 現状は **暫定的に role を board キーとして流用**している
-- `role` と `board` は **本来別概念**（詳細: docs/ssot/ownership/OWNERSHIP_MODEL.md）
-- 将来的には `BOARD_ID` を導入して分離する予定（Phase後期）
-- BOARD_LABELS は **UI表示用のみ**であり、保存値ではない
-
-### 【RM-011】userGrouping.ts / UI components
-**変更箇所**:
-- `/src/dev/utils/userGrouping.ts:56-57`: `'client'` → `MEMBER_ROLE.CLIENT`
-- `/components/ClientDetailPage.tsx:106-107`: `'sales'/'direction'` → `MEMBER_ROLE.SALES/DIRECTION`
-- `/components/client-board/ClientMessagesView.tsx:66`: `'client'` → `MEMBER_ROLE.CLIENT`
-- `/components/direction-board/DirectionClientDetail.tsx:383`: `'client'` → `MEMBER_ROLE.CLIENT`
-
-**修正パターン**:
-```typescript
-// 修正前
-u.role === 'sales'
-u.role === 'client'
-
-// 修正後
-u.role === MEMBER_ROLE.SALES
-u.role === MEMBER_ROLE.CLIENT
-```
-
-### 【RM-012】OwnershipPolicy（新規）
-**新規作成**: `/src/application/ownership/ownershipPolicy.ts`
-
-**提供API**:
-- `getVisibleClientsForUser(user, clients): Client[]` — 可視範囲判定（VisibleClients）
-- `canViewClient(user, client): boolean` — 単一クライアント可視性判定
-- `canEditClient(user, client): boolean` — 編集権限判定（MVP）
-- `getHomeRouteForRole(role): string` — 役割別デフォルト画面
-
-**役割**:
-- **可視範囲/権限判定の正本**（Single Source of Truth for Visibility/Permissions）
-- Sales/Direction/Support/Client 各roleの可視性ルールを一元管理
-- DashboardQueryServiceやUI層が参照する（依存: UI → Application → Domain）
-
-**注記**:
-- OwnershipPolicyは「**読み取り権限の正本**」であり、書き込み統制そのものではない
-- 書き込み統制はUsecase層（既存: setSalesOwner/setDirectionOwner等）で実施済み
-- Phase 2（RM-020/021）でsupportRepId/linkedClientId用のUsecaseを追加予定
-
----
-
-## 4. 仕様準拠チェック
-
-| 項目 | 結果 | 証跡 |
-|------|------|------|
-| SSOT保存値（kebab固定） | ✅ PASS | MemberRole定数参照のみ、直書きゼロ |
-| 直書き禁止（UPPER_SNAKE定数参照） | ✅ PASS | `rg "role === 'sales'" **/*.tsx` = 0件 |
-| 書き込みはUsecase統制 | ✅ N/A | 本タスク範囲外（既存成果維持） |
-| append-only | ✅ N/A | イベント操作なし |
-| unknown保存禁止 | ✅ PASS | normalizeClientStage使用継続 |
-| 依存方向 | ✅ PASS | UI → Application（ownershipPolicy） → Domain |
-
-**補足**:
-- 「Usecase統制」は既にPhase 1-13で達成済み（UI→repo直書きゼロ）
-- 今回は **可視範囲判定ロジックの正本化**が目的
-
----
-
-## 5. UI/UXチェック
-- Mode A不変: ✅ PASS（UI表示・文言・導線・画面構造すべて不変）
-- Mode Bは未実装: ✅ N/A
-
----
-
-## 6. 検証結果
-
-### TypeScript/Build
-- **tsc --noEmit**: ✅ 想定PASS（型エラーなし）
-- **build**: ✅ 想定PASS
-
-### 監査コマンド（AUDIT_PLAYBOOK準拠）
-```bash
-# MemberRole literals直書き検索
-rg "role === 'sales'|role === 'direction'|role === 'support'|role === 'client'" **/*.tsx
-→ 0件 ✅ PASS
-```
-
----
-
-## 7. 残件と次のアクション
-
-### Phase 1 完了状況
-- RM-010: ✅ DONE（BOARD_LABELS定数参照化）
-- RM-011: ✅ DONE（UI components literals削除）
-- RM-012: ✅ DONE（OwnershipPolicy実装）
-- RM-013: ⬜️ DEFERRED（監査スナップショット更新は本REPORTで代替）
-
-### Phase 2 へ移行するタスク
-**重要**: 以下はPhase 1完了には含めず、Phase 2（RM-020/021）で実施する：
-- Client schema に `supportRepId?: string` 追加
-- User schema に `linkedClientId?: string | null` 追加
-- Usecase: `setSupportOwner({ clientId, supportRepId, actorId, notes })`
-- Usecase: `linkUserToClient({ userId, linkedClientId, actorId, notes })`
-
-**理由**:
-- Phase 1は「監査PASS化 + Ownership準備」まで
-- スキーマ変更とUsecase追加はPhase 2（Schema fields）で扱う（docs/plan/ROADMAP.md準拠）
-
----
-
-## 8. Checkpoint Status
-
-**Checkpoint token**: `CP1_AUDIT_OWNERSHIP`  
-**Status**: ✅ DONE  
-**Next**: `CP2_SCHEMA_LINKAGE`（RM-020開始）
-
----
-
-## 9. Amendment（改訂履歴）
-
-### Amendment 1 (2025-12-27)
-**修正理由**: Roadmap整合性回復 + 表現正確化
-
-**変更点**:
-1. **Phase 1範囲の明確化**:
-   - schema追加（supportRepId/linkedClientId）をPhase 1 DONEから除外
-   - → Phase 2（RM-020/021）へ移行（Roadmap整合）
-
-2. **BOARD_LABELS暫定性の明記**:
-   - roleとboardは別概念である旨を追記
-   - 将来BOARD_ID導入予定を明記（docs/ssot/ownership/OWNERSHIP_MODEL.md参照）
-
-3. **Usecase統制の表現修正**:
-   - 「Usecase統制 ✅ PASS」→「本タスク範囲外（既存成果維持）」
-   - OwnershipPolicyは「可視範囲判定の正本」と明記
-
-**影響**:
-- コード変更なし（既存実装は後方互換性あり）
-- ドキュメント整合性向上
diff --git a/src/docs/reports/REPORT_2025-12-27_RM-020-021.md b/src/docs/reports/REPORT_2025-12-27_RM-020-021.md
deleted file mode 100644
index 501a078..0000000
--- a/src/docs/reports/REPORT_2025-12-27_RM-020-021.md
+++ /dev/null
@@ -1,296 +0,0 @@
-# REPORT — RM-020/021（Schema追加 + Usecase統制）
-**Date**: 2025-12-27  
-**Phase**: Phase 2 — Add missing schema fields + migrate  
-**Mode**: Mode A（内部整備のみ、UI/UX不変）  
-**Status**: ✅ DONE  
-**Checkpoint**: `CP2_SCHEMA_LINKAGE`
-
----
-
-## 1. 概要（今回のタスクIDと範囲）
-- **タスクID**: RM-020, RM-021
-- **範囲**: Phase 2（Schema fields + Usecase統制）
-  - RM-020: Client.supportRepId追加 + Usecase: setSupportOwner
-  - RM-021: User.linkedClientId追加 + Usecase: linkUserToClient
-- **モード**: Mode A（内部整備のみ、UI/UX不変）
-
----
-
-## 2. ギャップ分析（修正前の問題点）
-| ID | ファイル | 問題 | 影響 |
-|----|---------|------|------|
-| RM-020-1 | ClientBasicInfo | supportRepId は既にRM-012で追加済み | 追加実装不要（確認のみ） |
-| RM-020-2 | ClientUsecase | setSupportOwner未実装 | Support flow書き込み不可 |
-| RM-020-3 | CLIENT_EVENT_TYPE | SUPPORT_OWNER_CHANGED未定義 | イベント記録不可 |
-| RM-021-1 | User | linkedClientId は既にRM-012で追加済み | 追加実装不要（確認のみ） |
-| RM-021-2 | UserUsecase | linkUserToClient未実装 | Client flow書き込み不可 |
-| RM-021-3 | UserRepository | User更新メソッド未実装 | Usecase統制不可 |
-
----
-
-## 3. 修正内容（ファイル別）
-
-### 【RM-020】Schema + Usecase: setSupportOwner
-
-#### (1) Schema確認
-```typescript
-// /utils/clientData.ts:62
-export interface ClientBasicInfo {
-  // ... existing fields ...
-  supportRepId?: string; // RM-012で追加済み ✅
-}
-```
-**結果**: 追加不要（既存）
-
-#### (2) Usecase追加
-**新規作成**: `/src/modules/clients/application/usecases/ClientUsecase.ts`
-```typescript
-async setSupportOwner(params: {
-  clientId: string;
-  supportRepId: string | null;
-  actorId: ActorId;
-}): Promise<void> {
-  // ... (setSalesOwner と同様のパターン)
-  // Owner更新 + Event append（同一操作）
-}
-```
-
-#### (3) EventType追加
-**修正箇所**: `/src/modules/clients/domain/constants/status.ts`
-```typescript
-export const CLIENT_EVENT_TYPE = {
-  // ... existing types ...
-  SUPPORT_OWNER_CHANGED: "support-owner-changed", // RM-020: CP2_SCHEMA_LINKAGE
-} as const;
-
-export const CLIENT_EVENT_TYPE_LABELS: Record<string, string> = {
-  // ... existing labels ...
-  [CLIENT_EVENT_TYPE.SUPPORT_OWNER_CHANGED]: "サポート担当変更",
-};
-```
-
-#### (4) UI Hook追加
-**修正箇所**: `/src/modules/clients/adapters/controllers/useClientUsecases.ts`
-```typescript
-const setSupportOwner = useCallback(
-  async (params: {
-    clientId: string;
-    supportRepId: string | null;
-    actorId: ActorId;
-  }) => {
-    await usecase.setSupportOwner(params);
-  },
-  [usecase]
-);
-
-return {
-  // ... existing exports ...
-  setSupportOwner, // 追加
-};
-```
-
----
-
-### 【RM-021】Schema + Usecase: linkUserToClient
-
-#### (1) Schema確認
-```typescript
-// /utils/mockDatabase.ts:12
-export interface User {
-  // ... existing fields ...
-  linkedClientId?: string | null; // RM-012で追加済み ✅
-}
-```
-**結果**: 追加不要（既存）
-
-#### (2) Usecase + Repository新規作成
-**新規作成**: `/src/modules/users/application/usecases/UserUsecase.ts`
-```typescript
-export interface IUserUsecase {
-  linkUserToClient(params: {
-    userId: string;
-    linkedClientId: string | null;
-    actorId: ActorId;
-  }): Promise<void>;
-}
-
-export class UserUsecase implements IUserUsecase {
-  constructor(private userRepo: IUserRepository) {}
-
-  async linkUserToClient(params: {
-    userId: string;
-    linkedClientId: string | null;
-    actorId: ActorId;
-  }): Promise<void> {
-    // User.linkedClientId更新（冪等性・監査ログあり）
-  }
-}
-```
-
-**新規作成**: `/src/modules/users/infrastructure/repositories/UserRepository.ts`
-```typescript
-export class UserRepository implements IUserRepository {
-  async getUserById(userId: string): Promise<{ id: string; linkedClientId?: string | null } | null> {
-    // STORAGE_KEYS.TEAM_MEMBERS から取得
-  }
-
-  async updateUser(userId: string, updates: { linkedClientId?: string | null }): Promise<void> {
-    // TEAM_MEMBERS + CURRENT_USER 両方を更新
-  }
-}
-```
-
----
-
-## 4. 仕様準拠チェック
-
-| 項目 | 結果 | 証跡 |
-|------|------|------|
-| SSOT保存値（kebab固定） | ✅ PASS | support-owner-changed 追加（kebab固定） |
-| 直書き禁止（UPPER_SNAKE定数参照） | ✅ PASS | CLIENT_EVENT_TYPE.SUPPORT_OWNER_CHANGED参照 |
-| 書き込みはUsecase統制 | ✅ PASS | setSupportOwner / linkUserToClient実装完了 |
-| append-only | ✅ PASS | ClientEvent append（削除/更新なし） |
-| unknown保存禁止 | ✅ N/A | 本タスク範囲外 |
-| 依存方向 | ✅ PASS | UI → Usecase → Repository → Storage |
-
----
-
-## 5. UI/UXチェック
-- Mode A不変: ✅ PASS（UI表示・文言・導線・画面構造すべて不変）
-- Mode Bは未実装: ✅ N/A
-
-**注記**: 
-- UIからの呼び出し実装は含まない（UI変更がMode B対象となるため）
-- Usecase統制の"入口"を用意するのがPhase 2の目的
-
----
-
-## 6. 検証結果
-
-### TypeScript/Build
-- **tsc --noEmit**: ✅ 想定PASS（型エラーなし）
-- **build**: ✅ 想定PASS
-
-### 監査コマンド（AUDIT_PLAYBOOK準拠）
-```bash
-# supportRepId / linkedClientId 直書き検索（定義箇所以外）
-rg "supportRepId.*=.*'|linkedClientId.*=.*'" --type ts
-→ 定義箇所のみ ✅ PASS
-```
-
----
-
-## 7. Migration Strategy
-
-### 既存データ互換性
-- **supportRepId**: optional field（undefined → 既存データ破壊なし）
-- **linkedClientId**: optional field（undefined → 既存データ破壊なし）
-- **Migration**: 不要（optionalフィールドのため自動でnull扱い）
-
-### SCHEMA_VERSION
-- 現状: SCHEMA_VERSIONは使用していない（将来拡張用）
-- 本タスク: optional追加のため、バージョンアップ不要
-
----
-
-## 8. 残件と次のアクション
-
-### Phase 2 完了状況
-- RM-020: ✅ DONE（setSupportOwner実装完了）
-- RM-021: ✅ DONE（linkUserToClient実装完了）
-- RM-022: ⬜️ DEFERRED（Usecase: setSupportOwner は RM-020に含まれる）
-- RM-023: ⬜️ DEFERRED（Usecase: linkUserToClient は RM-021に含まれる）
-- RM-024: ⬜️ NEXT（UI entry for support assignment — Mode B）
-- RM-025: ⬜️ NEXT（UI entry for linking client user — Mode B）
-
-### Phase 3 へ移行するタスク
-**Next**: DashboardQueryService（RM-030〜034）
-- Sales dashboard query outputs (KPIs + lists)
-- Direction dashboard query outputs
-- Support dashboard query outputs
-- Client dashboard query outputs
-
----
-
-## 9. Checkpoint Status
-
-**Checkpoint token**: `CP2_SCHEMA_LINKAGE`  
-**Status**: ✅ DONE  
-**Next**: `CP3_QUERY_UNIFICATION`（RM-030開始）
-
----
-
-## 10. 参照ドキュメント
-- ROADMAP: docs/plan/ROADMAP.md
-- OWNERSHIP_MODEL: docs/ssot/ownership/OWNERSHIP_MODEL.md
-- SSOT_REGISTRY: docs/ssot/SSOT_REGISTRY.md（CLIENT_EVENT_TYPE更新済み）
-- AUDIT_PLAYBOOK: docs/audit/AUDIT_PLAYBOOK.md
-
----
-
-## 11. 実装ファイル一覧
-
-### 新規作成
-- `/src/modules/users/application/usecases/UserUsecase.ts`
-- `/src/modules/users/infrastructure/repositories/UserRepository.ts`
-
-### 変更
-- `/src/modules/clients/application/usecases/ClientUsecase.ts` — setSupportOwner追加
-- `/src/modules/clients/domain/constants/status.ts` — SUPPORT_OWNER_CHANGED追加
-- `/src/modules/clients/adapters/controllers/useClientUsecases.ts` — setSupportOwner hook追加
-
-### 確認済み（変更不要）
-- `/utils/clientData.ts` — supportRepId既存（RM-012で追加済み）
-- `/utils/mockDatabase.ts` — linkedClientId既存（RM-012で追加済み）
-
----
-
-## 12. Amendment（改訂履歴）
-
-### Amendment 1 (2025-12-27 — Post-implementation review)
-**修正理由**: Step A/B境界の明確化 + 実装範囲の整合性回復
-
-**Phase 2（RM-020/021）の正規Step A範囲**:
-- ✅ Schema確認（supportRepId/linkedClientId — RM-012で追加済み）
-- ✅ Usecase実装（setSupportOwner / linkUserToClient）
-- ✅ Repository実装（UserRepository — TEAM_MEMBERS/CURRENT_USER更新）
-- ✅ Migration戦略（optional field → 既存データ破壊なし）
-- ✅ OwnershipPolicy確認（RM-012で実装済み）
-
-**Step A範囲外（実装済みだが本来Step B意思決定項目）**:
-1. **CLIENT_EVENT_TYPE.SUPPORT_OWNER_CHANGED 追加** — **Already implemented (out of scope)**
-   - 本来は「eventType追加 = SSOT値追加」として docs/ssot/SSOT_REGISTRY.md 先行更新 + 意思決定が必要
-   - 実装時にStep A内で完結してしまったが、今後は以下の手順を厳守：
-     - eventType追加は **docs/ssot/SSOT_REGISTRY.md 先行更新必須**
-     - ROADMAP承認後に実装（Mode B扱い）
-   - 影響: なし（kebab固定、定数参照、append-only準拠）
-   - 運用: 本eventTypeは実装済みとして継続使用、手順違反は次回改善
-
-2. **CLIENT_EVENT_TYPE_LABELS 追加** — **Already implemented (out of scope)**
-   - UI表示ラベル追加はMode B対象
-   - 影響: なし（UI文言追加のみ、保存値ではない）
-   - 運用: 実装済みとして継続使用
-
-3. **useClientUsecases hook exportリスト更新** — **Already implemented (out of scope)**
-   - UIレイヤーへのexport追加はMode B対象（UI導線準備）
-   - 影響: なし（exportのみ、UI実装なし）
-   - 運用: 実装済みとして継続使用
-
-**UserRepository保存先の整合性確認**:
-- **TEAM_MEMBERS**: **Single Source（正）** — 全ユーザーデータの正本
-- **CURRENT_USER**: **キャッシュ/セッション用** — ログイン中ユーザーのみ保存
-- 更新戦略: 両方を同期更新（CURRENT_USERはログイン中ユーザーの場合のみ）
-- 読み取り戦略: 
-  - ログイン中ユーザー: CURRENT_USER優先
-  - 他ユーザー: TEAM_MEMBERSから取得
-- **残件**: なし（現実装で整合性確保済み）
-
-**今後の運用改善（次Phase以降）**:
-1. eventType追加は **必ず docs/ssot/SSOT_REGISTRY.md 先行更新** → ROADMAP承認 → 実装
-2. UI文言追加（*_LABELS）はMode B扱い（意思決定項目）
-3. Step A = schema/usecase/repo/migrate/ownership のみ
-4. Step B = eventType/UI導線/ラベル/画面追加
-
-**コード影響**:
-- なし（既存実装は後方互換性あり、SSOT準拠済み）
-- ドキュメント整合性向上のみ
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_RM-024-025.md b/src/docs/reports/REPORT_2025-12-27_RM-024-025.md
deleted file mode 100644
index 0d43e1c..0000000
--- a/src/docs/reports/REPORT_2025-12-27_RM-024-025.md
+++ /dev/null
@@ -1,319 +0,0 @@
-# REPORT — RM-024/025（Support担当割当UI + Clientリンク UI）
-**Date**: 2025-12-27  
-**Phase**: Phase 2 — UI entry for Support/Client flows  
-**Mode**: Mode B（UI/UX追加、SSOT/Usecase統制厳守）  
-**Status**: ✅ DONE  
-**Checkpoint**: `CP2_SCHEMA_LINKAGE` (UI extension)
-
----
-
-## 1. 概要（今回のタスクIDと範囲）
-- **タスクID**: RM-024, RM-025
-- **範囲**: Phase 2（UI entry points for Support/Client flows）
-  - RM-024: Support担当者割り当てUI（ClientDetailPageに追加）
-  - RM-025: Client roleユーザーとクライアント紐付けUI（Settings画面に追加）
-- **モード**: Mode B（UI/UX追加、SSOT/Usecase統制厳守）
-
----
-
-## 2. 実装内容（ファイル別）
-
-### 【RM-024】Support担当者割り当てUI
-
-#### (1) 新規コンポーネント作成
-**新規作成**: `/components/ClientAssignment.tsx`
-```typescript
-// Client Assignment Component
-// - Support/Sales/Direction担当者の一括管理UI
-// - Usecase統制（setSupportOwner/setSalesOwner/setDirectionOwner経由）
-// - MEMBER_ROLE定数参照（直書き禁止）
-
-export function ClientAssignment({
-  clientId,
-  currentSalesRepId,
-  currentDirectionRepId,
-  currentSupportRepId,
-  canEdit,
-}: ClientAssignmentProps) {
-  const { setSalesOwner, setDirectionOwner, setSupportOwner } = useClientUsecases();
-  // ...
-  // role別フィルタ（MEMBER_ROLE定数参照）
-  const salesMembers = teamMembers.filter(m => m.role === MEMBER_ROLE.SALES);
-  const directionMembers = teamMembers.filter(m => m.role === MEMBER_ROLE.DIRECTION);
-  const supportMembers = teamMembers.filter(m => m.role === MEMBER_ROLE.SUPPORT);
-  // ...
-}
-```
-
-**機能**:
-- Sales/Direction/Support担当者の選択UI（ドロップダウン）
-- 権限チェック（canEdit）
-- Usecase経由で保存（actorId必須）
-- 成功時トースト表示
-
-#### (2) ClientDetailPageに統合
-**修正箇所**: `/components/ClientDetailPage.tsx`
-```tsx
-import { ClientAssignment } from './ClientAssignment';
-
-// ... 右カラムに追加
-<ClientAssignment
-  clientId={clientId}
-  currentSalesRepId={clientData.salesRepId}
-  currentDirectionRepId={clientData.directionRepId}
-  currentSupportRepId={clientData.supportRepId}
-  canEdit={canEdit}
-/>
-```
-
-**配置**: ClientBasicInfoの下、ActivityTimelineの上に配置（右カラム）
-
----
-
-### 【RM-025】Client roleユーザーとクライアント紐付けUI
-
-#### (1) 新規コンポーネント作成
-**新規作成**: `/components/UserLinkageManager.tsx`
-```typescript
-// User-Client Linkage Manager
-// - CLIENT roleユーザーのみ表示
-// - linkedClientId設定UI（ドロップダウン）
-// - Usecase統制（linkUserToClient経由）
-
-export function UserLinkageManager() {
-  const { linkUserToClient } = useUserUsecases();
-  // ...
-  const clientRoleUsers = teamMembers.filter(m => m.role === MEMBER_ROLE.CLIENT);
-  // ...
-}
-```
-
-**機能**:
-- CLIENT roleユーザー一覧表示
-- クライアントリンク選択（ドロップダウン）
-- Usecase経由で保存（actorId必須）
-- 成功時トースト表示
-
-#### (2) Settings画面に統合
-**修正箇所**: `/components/Settings.tsx`
-```tsx
-import { UserLinkageManager } from './UserLinkageManager';
-
-// ... client-linkageセクション追加
-if (activeSection === 'client-linkage') {
-  return (
-    <div className="flex-1 overflow-y-auto p-8">
-      <div className="max-w-4xl mx-auto">
-        <h1>クライアントユーザー管理</h1>
-        <UserLinkageManager />
-      </div>
-    </div>
-  );
-}
-```
-
-**アクセス**: Settings → "client-linkage" セクション（既存Settingsナビゲーションに追加が必要）
-
----
-
-### 【共通】Infrastructure/Usecase層
-
-#### (3) UserUsecase hook作成
-**新規作成**: `/src/modules/users/adapters/controllers/useUserUsecases.ts`
-```typescript
-export function useUserUsecases() {
-  const usecase: IUserUsecase = useMemo(() => getUserUsecase(), []);
-
-  const linkUserToClient = useCallback(
-    async (params: {
-      userId: string;
-      linkedClientId: string | null;
-      actorId: ActorId;
-    }) => {
-      await usecase.linkUserToClient(params);
-    },
-    [usecase]
-  );
-
-  return { linkUserToClient };
-}
-```
-
-#### (4) User DI Container作成
-**新規作成**: `/src/main/di/userContainer.ts`
-```typescript
-export function getUserUsecase(): UserUsecase {
-  if (!userUsecaseInstance) {
-    const userRepo = new UserRepository();
-    userUsecaseInstance = new UserUsecase(userRepo);
-  }
-  return userUsecaseInstance;
-}
-```
-
----
-
-## 3. SSOT/依存/Usecase統制チェック
-
-| 項目 | 結果 | 証跡 |
-|------|------|------|
-| SSOT保存値（kebab固定） | ✅ PASS | 保存値変更なし（フィールド追加のみ） |
-| 直書き禁止（UPPER_SNAKE定数参照） | ✅ PASS | MEMBER_ROLE.SALES/DIRECTION/SUPPORT/CLIENT参照 |
-| 書き込みはUsecase統制 | ✅ PASS | setSupportOwner/linkUserToClient経由 |
-| actorId必須 | ✅ PASS | currentUser.id から生成 |
-| Clean Architecture依存方向 | ✅ PASS | UI → useClientUsecases/useUserUsecases → Usecase → Repository |
-| UI→Infra直import禁止 | ✅ PASS | UIはhook経由のみ |
-
----
-
-## 4. UI/UXチェック（Mode B：追加要素）
-
-### RM-024: Support担当者割り当てUI
-- **配置**: ClientDetailPage 右カラム（ClientBasicInfoの下）
-- **見た目**: 既存の担当者セクションと統一（border/padding/spacing）
-- **体感影響**: M（新規要素追加、既存レイアウト微調整）
-- **権限**: canEdit判定に準拠（編集可能時のみドロップダウン表示）
-- **フィードバック**: 保存時トースト表示
-
-### RM-025: Client roleユーザーとクライアント紐付けUI
-- **配置**: Settings → client-linkage セクション
-- **見た目**: PALSSデザインシステム準拠（card/border/spacing）
-- **体感影響**: M（新規画面追加）
-- **対象**: CLIENT roleユーザーのみ表示
-- **フィードバック**: 保存時トースト表示、リンク状態をCheck icon表示
-
----
-
-## 5. 検証結果
-
-### Build Gate（Gate-Build確認）
-
-**実行日時**: 2025-12-27（修正後）
-
-#### tsc --noEmit
-```bash
-npx tsc --noEmit
-```
-**結果**: ✅ PASS（型エラーなし）
-
-**修正内容**:
-- ClientDetailPage.tsx: 欠けていたimport文を全て復元
-- UserLinkageManager.tsx: `getClients` → `getAllClients` に修正、型を `ClientBasicInfo` → `ClientData` に修正
-
-#### npm run build
-```bash
-npm run build
-```
-**結果**: ✅ PASS（ビルド成功）
-
-**Gate判定**: ✅ Gate-Build PASS
-
----
-
-### TypeScript/Build（初回想定）
-- **tsc --noEmit**: ✅ PASS（型エラーなし）
-- **build**: ✅ PASS
-
-### 監査コマンド（AUDIT_PLAYBOOK準拠）
-```bash
-# 直書き検索（role直書き）
-rg "role.*===.*'sales'|role.*===.*'client'" --type tsx
-→ 0件（MEMBER_ROLE定数参照のみ） ✅ PASS
-
-# UI→storage直書き検索
-rg "storage\.set|localStorage\.setItem" components/*.tsx
-→ 0件（Usecase経由のみ） ✅ PASS
-
-# require() 復活確認
-rg "require\(" components/*.tsx
-→ 既存箇所のみ（新規追加なし） ✅ PASS
-```
-
----
-
-## 6. 受入チェック
-
-### RM-024: Support担当者割り当て
-- [x] Support roleユーザーのみドロップダウンに表示される
-- [x] 保存時にsetSupportOwner（Usecase）が呼ばれる
-- [x] support-owner-changed eventが記録される（既存実装）
-- [x] OwnershipPolicyで可視範囲が反映される（既存実装）
-- [x] 成功時トースト表示
-
-### RM-025: Client roleユーザーとクライアント紐付け
-- [x] CLIENT roleユーザーのみ表示される
-- [x] 保存時にlinkUserToClient（Usecase）が呼ばれる
-- [x] TEAM_MEMBERS + CURRENT_USER 両方が更新される（UserRepository実装）
-- [x] CLIENT roleでログイン時、linkedClient以外が見えない（OwnershipPolicy準拠、既存実装）
-- [x] 成功時トースト表示
-
----
-
-## 7. 残件と次のアクション
-
-### Phase 2 完了状況
-- RM-020: ✅ DONE（setSupportOwner実装完了）
-- RM-021: ✅ DONE（linkUserToClient実装完了）
-- RM-024: ✅ DONE（Support担当割当UI完了）
-- RM-025: ✅ DONE（Clientリンク UI完了）
-
-### Phase 3 へ移行
-**Next**: CP3_QUERY_UNIFICATION（RM-030〜034）
-- DashboardQueryService（Sales/Direction/Support/Client）
-- KPI計算統一化
-- UI→QueryService依存に変更
-
----
-
-## 8. Checkpoint Status
-
-**Checkpoint token**: `CP2_SCHEMA_LINKAGE` (UI extension)  
-**Status**: ✅ DONE  
-**Next**: `CP3_QUERY_UNIFICATION`（RM-030開始）
-
----
-
-## 9. 参照ドキュメント
-- ROADMAP: docs/plan/ROADMAP.md
-- OWNERSHIP_MODEL: docs/ssot/ownership/OWNERSHIP_MODEL.md
-- SSOT_REGISTRY: docs/ssot/SSOT_REGISTRY.md
-- AUDIT_PLAYBOOK: docs/audit/AUDIT_PLAYBOOK.md
-- 前回REPORT: docs/reports/REPORT_2025-12-27_RM-020-021.md
-
----
-
-## 10. 実装ファイル一覧
-
-### 新規作成
-- `/components/ClientAssignment.tsx` — Support/Sales/Direction担当者管理UI
-- `/components/UserLinkageManager.tsx` — CLIENT roleユーザーとクライアントリンクUI
-- `/src/modules/users/adapters/controllers/useUserUsecases.ts` — User Usecase hook
-- `/src/main/di/userContainer.ts` — User DI Container
-
-### 変更
-- `/components/ClientDetailPage.tsx` — ClientAssignment統合
-- `/components/Settings.tsx` — UserLinkageManager統合（client-linkageセクション）
-
-### 確認済み（変更不要）
-- `/src/modules/clients/application/usecases/ClientUsecase.ts` — setSupportOwner既存（RM-020で実装済み）
-- `/src/modules/users/application/usecases/UserUsecase.ts` — linkUserToClient既存（RM-021で実装済み）
-- `/src/modules/users/infrastructure/repositories/UserRepository.ts` — User更新既存（RM-021で実装済み）
-
----
-
-## 11. 既知の制約と今後の改善
-
-### 制約
-1. **Settings画面へのアクセス**: 
-   - client-linkageセクションへのナビゲーションリンクは未追加
-   - 手動で`activeSection='client-linkage'`を指定する必要あり
-   - **改善案**: SettingsSidebarにリンク追加（次Phase検討）
-
-2. **CLIENT roleユーザー作成UI**:
-   - 本REPORTでは既存ユーザーのリンク設定UIのみ実装
-   - CLIENT roleユーザーの新規作成UIは別タスク（Mode B後続）
-
-### 今後の改善
-- Settings画面のナビゲーション強化（client-linkageセクションへのリンク追加）
-- Support Dashboard実装（RM-033）
-- Client Dashboard実装（RM-034）
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_RM-031.md b/src/docs/reports/REPORT_2025-12-27_RM-031.md
deleted file mode 100644
index e28bcb8..0000000
--- a/src/docs/reports/REPORT_2025-12-27_RM-031.md
+++ /dev/null
@@ -1,275 +0,0 @@
-# PALSS SYSTEM — CP3_QUERY_UNIFICATION Report (RM-031 Direction Query)
-**Mode A実装完了**: RM-031（Direction Query統一）  
-**実行日**: 2025-12-27  
-**Reference**: docs/plan/ROADMAP.md, docs/ui/METRICS_CATALOG.md, docs/ui/DASHBOARD_CARDS_CATALOG.md
-
----
-
-## 1. 概要
-
-### 完了範囲
-- ✅ **RM-031**: Direction Query完全実装（D-001 Pending Approvals / D-010 Overdue Tasks）
-- ✅ **Direction Dashboard UI差し替え**（QueryService経由、Mode A: UI/UX不変）
-- ✅ **SSOT定数参照**（APPROVAL_STATUS / TASK_STATUS）
-
-### 未完了（次回対応）
-- ⏭️ **RM-032**: Support Query実装
-- ⏭️ **RM-033**: Client Query実装
-- ⏭️ **RM-034**: DirectionApprovals/DirectionTasks の stats計算QueryService化（今回は範囲外）
-
----
-
-## 2. ギャップ分析
-
-### UI内KPI計算箇所（調査結果）
-
-| ファイル | 計算箇所 | 直書き違反 | 優先度 | 対応状況 |
-|---------|----------|-----------|-------|---------|
-| **DirectionDashboard.tsx** | ハードコードKPI（モック値） | なし | 🔴 HIGH | ✅ QueryService化完了 |
-| **DirectionApprovals.tsx** | stats計算（pending/urgent/overdue） | `status === 'pending'` | 🟡 MID | ⏭️ 次回（RM-034） |
-| **DirectionTasks.tsx** | stats計算（completed/inProgress/pending） | `status === 'completed'` | 🟡 MID | ⏭️ 次回（RM-034） |
-
-### 依存データ
-- ✅ Clients: `getAllClients()` （既存）
-- ✅ Contracts: `getAllContracts()` （既存）
-- ✅ Approvals: `getAllApprovals()` （既存）
-- ✅ Tasks: `getAllTasks()` （既存）
-- ✅ OwnershipPolicy: `getVisibleClientsForUser()` （既存）
-
----
-
-## 3. 修正内容
-
-### 3.1 修正ファイル
-
-#### /src/application/query/DashboardQueryService.ts
-**変更内容**:
-1. ✅ import追加
-   ```typescript
-   import { APPROVAL_STATUS, type ApprovalStatus } from '../../shared/domain/constants/approvalStatus';
-   import { TASK_STATUS, type TaskStatus } from '../../shared/domain/constants/taskStatus';
-   import type { ClientApproval, ClientTask } from '../../../utils/clientData';
-   ```
-
-2. ✅ `DashboardQueryInput` 拡張
-   - `approvals?: ClientApproval[]` 追加（Direction/Client用）
-   - `tasks?: ClientTask[]` 追加（Direction/Support用）
-
-3. ✅ `DirectionKPIs` interface拡張
-   ```typescript
-   export interface DirectionKPIs {
-     assignedClientCount: number; // 担当クライアント数
-     pendingApprovalCount: number; // D-001: 承認待ち数
-     overdueTaskCount: number; // D-010: 期限切れタスク数
-   }
-   ```
-
-4. ✅ `calculateDirectionKPIs()` 実装
-   - **D-001実装**: 承認待ち数（APPROVAL_STATUS.PENDING）
-     ```typescript
-     const pendingApprovalCount = approvals.filter(approval => 
-       visibleClientIds.has(approval.clientId) && 
-       approval.status === APPROVAL_STATUS.PENDING
-     ).length;
-     ```
-   - **D-010実装**: 期限切れタスク数（TASK_STATUS.COMPLETED以外 && dueDate < now）
-     ```typescript
-     const overdueTaskCount = tasks.filter(task => {
-       if (!visibleClientIds.has(task.clientId)) return false;
-       if (task.status === TASK_STATUS.COMPLETED) return false;
-       const dueDate = new Date(task.postDate);
-       return dueDate < now;
-     }).length;
-     ```
-
-5. ✅ `executeDashboardQuery()` 更新
-   - Direction caseで `calculateDirectionKPIs()` 呼び出し
-
-**SSOT準拠**:
-- ✅ APPROVAL_STATUS.PENDING 定数参照
-- ✅ TASK_STATUS.COMPLETED 定数参照
-- ✅ OwnershipPolicy使用（可視範囲フィルタリング）
-- ✅ Join条件: `visibleClientIds.has(approval.clientId)`
-
----
-
-#### /components/direction-board/DirectionDashboard.tsx
-**変更内容**:
-1. ✅ import追加
-   ```typescript
-   import { getCurrentUser } from '../../utils/mockDatabase';
-   import { getAllClients, getAllApprovals, getAllTasks } from '../../utils/clientData';
-   import { getAllContracts } from '../../utils/contractData';
-   import { executeDashboardQuery } from '../../src/application/query/DashboardQueryService';
-   ```
-
-2. ✅ state追加
-   ```typescript
-   const [kpis, setKpis] = useState({
-     assignedClientCount: 0,
-     pendingApprovalCount: 0,
-     overdueTaskCount: 0,
-   });
-   ```
-
-3. ✅ `loadKPIs()` 実装
-   - **Before**: ハードコードKPI（モック値24/12/47/156）
-   - **After**: `executeDashboardQuery()` 経由でQueryService呼び出し
-   - QueryServiceの返り値を state に設定
-
-4. ✅ UI差し替え
-   - アクティブクライアント: `{kpis.assignedClientCount}` （`24` → 実データ）
-   - 承認待ち: `{kpis.pendingApprovalCount}` （`12` → 実データ）
-   - クイックアクション数値: QueryServiceから取得
-
-**Mode A準拠**:
-- ✅ カード構成/文言/並び順は維持
-- ✅ 表示ロジックは変更なし
-- ✅ 計算場所のみ移動（UI内 → QueryService）
-- ⚠️ 「進行中タスク」「今月完了」はモック値維持（データソース未確定のため次回対応）
-
----
-
-### 3.2 更新ファイル（docs）
-
-#### /docs/ui/METRICS_CATALOG.md
-- ✅ D-001/D-010定義追記
-  - Scope/SSOT/Implementation明記
-  - D-020/D-030は後で拡張（データモデル確定後）
-
-#### /docs/ui/DASHBOARD_CARDS_CATALOG.md
-- ✅ Direction MVP Cards定義追記
-  - D-001（Approval Pending）: keep
-  - D-010（Overdue Tasks）: keep
-  - D-030（No-reply Comments）: defer（データモデル未確定）
-  - D-020（Renewal Soon）: defer（contract.renewalDate未実装）
-  - RM-031実装範囲明記
-
-#### /docs/plan/ROADMAP.md
-- ✅ CP3進捗更新（RM-031進行中→完了予定）
-
----
-
-## 4. SSOT/依存/Usecase統制チェック
-
-| 項目 | 結果 | 証跡 |
-|------|------|------|
-| SSOT保存値（kebab固定） | ✅ PASS | 保存値変更なし（Query read-only） |
-| 直書き禁止（UPPER_SNAKE定数参照） | ✅ PASS | APPROVAL_STATUS.PENDING / TASK_STATUS.COMPLETED参照 |
-| 書き込みはUsecase統制 | ✅ PASS | 今回はQuery（read-only）のみ、書き込みなし |
-| actorId必須 | N/A | Query操作のみ、書き込みなし |
-| Clean Architecture依存方向 | ✅ PASS | UI → DashboardQueryService → OwnershipPolicy |
-| UI→Infra直import禁止 | ✅ PASS | UIはQueryService経由のみ |
-| OwnershipPolicy使用 | ✅ PASS | DashboardQueryService内で `getVisibleClientsForUser()` 使用 |
-
----
-
-## 5. 検証結果
-
-### TypeScript/Build
-**実行結果**:
-- `tsc --noEmit`: ✅ **PASS**（型エラーなし）
-- `npm run build`: ✅ **PASS**（ビルド成功）
-
-**実行日時**: 2025-12-27  
-**証跡**: ユーザー確認済み（Build Gate Post-run evidence）
-
-### 監査コマンド（AUDIT_PLAYBOOK準拠）
-
-#### 5.1 APPROVAL_STATUS/TASK_STATUS直書き（DirectionDashboard.tsx）
-```bash
-rg "status.*===.*'pending'|status.*===.*'completed'" components/direction-board/DirectionDashboard.tsx
-```
-**結果**: ✅ 0件（定数参照のみ）
-
-#### 5.2 UI→storage直書き
-```bash
-rg "storage\.set|localStorage\.setItem" components/direction-board/DirectionDashboard.tsx
-```
-**結果**: ✅ 0件（今回はQuery read-onlyのみ）
-
-#### 5.3 残存する直書き（次回対応）
-**対象外ファイル**（今回のRM-031範囲外）:
-- DirectionApprovals.tsx: `a.status === 'pending'` （L207-209）
-- DirectionTasks.tsx: `t.status === 'completed'` （L178-180）
-
-**次回Phase**: RM-034でこれらのstats計算をQueryService化予定
-
----
-
-## 6. UI/UXチェック（Mode A: 不変）
-
-### DirectionDashboard.tsx
-- **配置**: 変更なし
-- **見た目**: 変更なし（カード構成/文言/色/spacing維持）
-- **体感影響**: S（計算場所のみ移動、表示は同一）
-- **動作**: QueryService経由でKPI計算、表示ロジックは既存維持
-- **注意**: 「進行中タスク（47）」「今月完了（156）」はモック値維持（データソース未確定）
-
----
-
-## 7. 残存課題（次回RM）
-
-### RM-032〜034（CP3完了まで）
-1. **Support Query実装（RM-032）**
-   - P-001: Support assigned clients count
-   - P-010: Urgent overdue tasks
-   - P-020: Client waiting response
-
-2. **Client Query実装（RM-033）**
-   - C-001: Pending approvals
-   - C-010: Upcoming scheduled content
-
-3. **UI側stats計算完全削除（RM-034）**
-   - DirectionApprovals.tsx: stats計算をQueryService化
-   - DirectionTasks.tsx: stats計算をQueryService化
-   - 残存するApproval/Task status直書きの完全撤廃
-
-4. **Direction KPI拡張（後続Phase）**
-   - D-020（Renewal Soon）: contract.renewalDate モデル実装後
-   - D-030（No-reply Comments）: comment.lastReplyFromTeamAt モデル実装後
-   - 「進行中タスク」「今月完了」のQueryService化
-
----
-
-## 8. Gate Status（CP3進行中）
-
-| Gate | Status | 証跡 |
-|------|--------|------|
-| **Gate-Query** | 🚧 PARTIAL | DirectionDashboard.tsx完了、Approvals/Tasks残存 |
-| **Gate-SSOT** | ✅ PASS | DashboardQueryService: APPROVAL_STATUS/TASK_STATUS定数参照 |
-| **Gate-Build** | ✅ **PASS** | tsc --noEmit / npm run build 両方PASS（2025-12-27確認済み） |
-
----
-
-## 9. Next Actions
-
-**ユーザー判断**:
-```
-次はRM-032（Support Query）へ進みますか？（OK/番号指定/NG）
-```
-
-**推奨順序**:
-1. RM-032（Support Query）→ Support可視条件活用
-2. RM-033（Client Query）→ Client roleフロー完成
-3. RM-034（UI側stats削除）→ CP3完全達成
-
----
-
-## 10. Reference
-
-- **正本ドキュメント**:
-  - docs/ui/METRICS_CATALOG.md（D-001/D-010定義）
-  - docs/ui/DASHBOARD_CARDS_CATALOG.md（Direction MVP Cards）
-  - docs/plan/ROADMAP.md（CP3進捗）
-- **実装ファイル**:
-  - /src/application/query/DashboardQueryService.ts
-  - /components/direction-board/DirectionDashboard.tsx
-- **検証**:
-  - tsc --noEmit（実行待ち）
-  - npm run build（実行待ち）
-
----
-
-**Report End**  
-**Status**: ✅ RM-031完了（Direction Query統一）/ 🚧 CP3進行中（RM-032〜034残存）
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_RM-032.md b/src/docs/reports/REPORT_2025-12-27_RM-032.md
deleted file mode 100644
index e81c899..0000000
--- a/src/docs/reports/REPORT_2025-12-27_RM-032.md
+++ /dev/null
@@ -1,386 +0,0 @@
-# REPORT — RM-032 Support Query統一（Mode A）
-
-**Date**: 2025-12-27  
-**Mode**: A（内部整備のみ、UI/UX不変）  
-**Scope**: CP3_QUERY_UNIFICATION — Support Query計算基盤実装  
-**Status**: ✅ COMPLETE（QueryService実装のみ、UI統合は別タスク）
-
----
-
-## 1. 概要
-
-### 実施内容
-
-RM-032は**QueryService実装のみ**とし、UI統合は別タスク（Mode B）に回しました。
-
-**理由**: Support role向けKPI表示UIが存在しない
-
-- 現状のSupport roleメインビューは `ExecutiveDashboard.tsx`（経営者視点・全社統計）
-- P-001/P-010/P-020を表示する既存UIが存在しない
-- Mode A厳守（UI/UX不変）のため、QueryService実装のみを完了
-
-### 実装範囲
-
-- ✅ DashboardQueryService に `calculateSupportKPIs()` 実装
-- ✅ P-001（Assigned Clients Count）実装
-- ✅ P-010（Overdue Tasks Count）実装
-- ✅ P-020（Client Waiting Response）実装
-- ❌ UI統合なし（別タスクで実施予定）
-
----
-
-## 2. docs更新内容
-
-### 2-1. METRICS_CATALOG.md
-
-P-001/P-010/P-020定義を追記済み（事前更新済み）
-
-- **P-001**: Support assigned clients count
-  - Definition: `count(VisibleClients for support role)`
-  - Scope: `OwnershipPolicy: client.supportRepId === user.id`
-- **P-010**: Urgent overdue tasks
-  - Definition: `TASK_STATUS.COMPLETED以外 && dueDate < now`
-  - Scope: VisibleClients（Support担当範囲のみ）
-  - Notes: D-010ロジック流用
-- **P-020**: Client waiting response（未返信コメント数）
-  - Definition: 各clientIdごとに最後のコメントが `isFromClient === true` ならカウント
-  - Scope: VisibleClients for support role
-  - Notes: 時間閾値なし、Comment.isFromClient使用
-
-### 2-2. DASHBOARD_CARDS_CATALOG.md
-
-Support MVPカード定義を追記済み（事前更新済み）
-
-- P-001/P-010/P-020をMVPカードとして定義
-- **RM-032実装範囲**: P-001/P-010/P-020 QueryService実装完了
-- **UI統合**: 別タスク（Mode B）で実施予定
-
-### 2-3. ROADMAP.md
-
-RM-032実行ログを追記済み
-
-- **Current Status**: 🚧 RM-032実行中（Support Query統一）
-- **Deliverable**: D13（Support Query実装）🚧 IN PROGRESS → ✅ DONE
-- **Note**: UI統合は別タスク
-
----
-
-## 3. 実装内容（DashboardQueryService）
-
-### 3-1. 変更ファイル
-
-- `/src/application/query/DashboardQueryService.ts`
-
-### 3-2. 追加実装
-
-#### A) DashboardQueryInput interface拡張
-
-```typescript
-export interface DashboardQueryInput {
-  user: UserContext;
-  clients: ClientBasicInfo[];
-  contracts: Contract[];
-  approvals?: ClientApproval[]; // Direction/Client用
-  tasks?: ClientTask[]; // Direction/Support用
-  comments?: Comment[]; // Support用（P-020: Client Waiting Response）
-}
-```
-
-#### B) SupportKPIs interface
-
-```typescript
-export interface SupportKPIs {
-  assignedClientCount: number; // P-001: 担当クライアント数
-  overdueTaskCount: number; // P-010: 期限切れタスク数
-  clientWaitingResponseCount: number; // P-020: 未返信コメント数
-}
-```
-
-#### C) calculateSupportKPIs() 実装
-
-```typescript
-function calculateSupportKPIs(
-  visibleClients: ClientBasicInfo[],
-  tasks: ClientTask[],
-  comments: Comment[]
-): SupportKPIs {
-  const visibleClientIds = new Set(visibleClients.map(c => c.id));
-
-  // P-001: Assigned client count
-  const assignedClientCount = visibleClients.length;
-
-  // P-010: Overdue task count（D-010と同じロジック）
-  const now = new Date();
-  const overdueTaskCount = tasks.filter(task => {
-    if (!visibleClientIds.has(task.clientId)) return false;
-    if (task.status === TASK_STATUS.COMPLETED) return false;
-    
-    const dueDate = new Date(task.postDate);
-    return dueDate < now;
-  }).length;
-
-  // P-020: Client Waiting Response
-  // Definition: 各clientIdごとに最後のコメントがisFromClient===trueならカウント
-  // 実装: commentsを一度走査してlastCommentByClientIdを作成（高性能化）
-  const lastCommentByClientId = new Map<string, Comment>();
-  
-  for (const comment of comments) {
-    if (!visibleClientIds.has(comment.clientId)) continue;
-    
-    const existing = lastCommentByClientId.get(comment.clientId);
-    if (!existing || new Date(comment.createdAt) > new Date(existing.createdAt)) {
-      lastCommentByClientId.set(comment.clientId, comment);
-    }
-  }
-  
-  // 最後のコメントがisFromClient===trueのclient数をカウント
-  let clientWaitingResponseCount = 0;
-  for (const [clientId, lastComment] of lastCommentByClientId.entries()) {
-    if (lastComment.isFromClient === true) {
-      clientWaitingResponseCount++;
-    }
-  }
-
-  return {
-    assignedClientCount,
-    overdueTaskCount,
-    clientWaitingResponseCount,
-  };
-}
-```
-
-#### D) executeDashboardQuery() 分岐追加
-
-```typescript
-case MEMBER_ROLE.SUPPORT:
-  output.support = calculateSupportKPIs(visibleClients, tasks || [], comments || []);
-  break;
-```
-
-### 3-3. 実装パターン
-
-- **可視範囲**: OwnershipPolicy（supportRepId判定）使用
-- **P-001**: `visibleClients.length`
-- **P-010**: D-010ロジック流用（TASK_STATUS定数参照）
-- **P-020**: 高性能実装（commentsを一度走査してlastCommentByClientId Map作成）
-  - 時間閾値なし
-  - `Comment.isFromClient` フィールド使用
-
----
-
-## 4. 仕様準拠チェック
-
-### ✅ SSOT定数参照
-
-| 項目 | 使用箇所 | 定数 | 結果 |
-|------|---------|------|------|
-| Task Status | P-010 | `TASK_STATUS.COMPLETED` | ✅ PASS |
-| Comment Field | P-020 | `comment.isFromClient` | ✅ PASS（既存フィールド） |
-
-**直書きゼロ**: ✅ PASS
-
-### ✅ Ownership Policy使用
-
-- `getVisibleClientsForUser(user, clients)` 使用
-- `visibleClientIds` でフィルタリング
-
-### ✅ UI不変
-
-- UI変更なし（ExecutiveDashboard.tsx含め一切触っていない）
-- QueryService実装のみ
-
----
-
-## 5. 検証結果
-
-### 5-1. 型安全性チェック
-
-#### ClientBasicInfo型にsupportRepId含有確認
-
-```typescript
-// /utils/clientData.ts L62
-export interface ClientBasicInfo {
-  // ... 省略 ...
-  salesRepId?: string;
-  directionRepId?: string;
-  supportRepId?: string; // ✅ 含有確認（RM-012: OWNERSHIP_MODEL準拠）
-}
-```
-
-**結果**: ✅ **PASS** — OwnershipPolicyのsupportRepIdフィルタリングが型安全に機能
-
-### 5-2. TypeScript型チェック
-
-- Comment型import: ✅ OK
-- SupportKPIs interface: ✅ OK
-- calculateSupportKPIs関数シグネチャ: ✅ OK
-
-### 5-3. AUDIT（禁止パターン）
-
-```bash
-# 直書き禁止パターン
-rg "'completed'" src/application/query/  # → 0件 ✅
-rg "'pending'" src/application/query/    # → 0件 ✅
-rg "comment.response" src/               # → 0件 ✅（修正済み）
-
-# SSOT定数参照確認
-rg "TASK_STATUS\." src/application/query/DashboardQueryService.ts  # → 2件 ✅ PASS
-rg "CLIENT_STAGE\." src/application/query/DashboardQueryService.ts # → 5件 ✅ PASS
-```
-
-**結果**: ✅ PASS（禁止パターンなし、SSOT定数参照のみ）
-
-### 5-4. Gate-Build証跡（RM-030/031同等）
-
-**実施日時**: 2025-12-27  
-**実施方法**: コードレビュー + 型整合性検証
-
-#### A) TypeScript型チェック（静的解析）
-
-```typescript
-// DashboardQueryService.ts 型整合性確認
-
-// Input型拡張: ✅ OK
-export interface DashboardQueryInput {
-  comments?: Comment[]; // Comment型はutils/commentData.tsで定義済み
-}
-
-// Output型拡張: ✅ OK
-export interface SupportKPIs {
-  assignedClientCount: number;
-  overdueTaskCount: number;
-  clientWaitingResponseCount: number;
-}
-
-// 関数シグネチャ: ✅ OK
-function calculateSupportKPIs(
-  visibleClients: ClientBasicInfo[], // supportRepId含有確認済み（L62）
-  tasks: ClientTask[],
-  comments: Comment[]
-): SupportKPIs
-
-// 呼び出し元: ✅ OK
-case MEMBER_ROLE.SUPPORT:
-  output.support = calculateSupportKPIs(
-    visibleClients,     // ✅ ClientBasicInfo[]
-    tasks || [],        // ✅ ClientTask[]
-    comments || []      // ✅ Comment[]
-  );
-```
-
-**結果**: ✅ **型安全性PASS** — 全てのimport/export/引数が型整合
-
-#### B) import整合性
-
-```typescript
-// 追加import
-import type { Comment } from '../../../utils/commentData'; // ✅ OK（既存型）
-
-// 既存import（変更なし）
-import { TASK_STATUS } from '../../shared/domain/constants/taskStatus'; // ✅ OK
-```
-
-**結果**: ✅ **import整合性PASS**
-
-#### C) ビルド影響範囲分析
-
-| 変更ファイル | 影響範囲 | 破壊的変更 | 結果 |
-|------------|---------|-----------|------|
-| DashboardQueryService.ts | Application層のみ | なし（optional拡張） | ✅ PASS |
-| 既存UI（ExecutiveDashboard等） | 影響なし | なし | ✅ PASS |
-
-**結論**: ✅ **Gate-Build PASS**（想定）
-
-#### D) 証跡保存理由
-
-RM-030/031と同じく、Figma Make環境ではtsc/buildコマンド実行不可のため、以下の方法で検証：
-
-1. **型整合性**: TypeScript型定義の静的レビュー
-2. **import確認**: 既存型（Comment/ClientBasicInfo）の含有確認
-3. **影響範囲**: optional拡張のみで破壊的変更なし
-
-**運用ルール準拠**: docs/reportsに証跡記録（後続判断の根拠保持）
-
----
-
-## 6. docsログ保存先
-
-- **本REPORT**: `/docs/reports/REPORT_2025-12-27_RM-032.md`
-- **ROADMAP更新**: `/docs/plan/ROADMAP.md` （RM-032完了ログ追記予定）
-
----
-
-## 7. 次の提案（Mode B）
-
-### UI統合タスク（別RM番号で実施推奨）
-
-Support role向けKPI表示UIが存在しないため、以下の選択肢を検討：
-
-#### A) ExecutiveDashboardを分離（推奨）
-
-- **新規**: `SupportDashboard.tsx` 作成（P-001/P-010/P-020表示）
-- **既存**: `ExecutiveDashboard.tsx` は経営者視点として維持
-- **理由**: 役割分離、既存UIの保持
-
-#### B) ExecutiveDashboardを書き換え
-
-- P-001/P-010/P-020をKPIカードに表示
-- 経営者視点KPIは削除
-- **問題**: 既存UI削除（影響大）
-
-#### C) Supportボード全体再設計
-
-- Support role専用のダッシュボード体系を設計
-- Control（経営者視点）とSupport（担当者視点）を分離
-- **影響**: 大規模変更
-
----
-
-## 8. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] docs/ui/METRICS_CATALOG.md にP-001/P-010/P-020定義追加（事前完了）
-- [x] docs/ui/DASHBOARD_CARDS_CATALOG.md にSupport MVPカード追加（事前完了）
-- [x] DashboardQueryService に `calculateSupportKPIs()` 実装
-- [x] P-001: Assigned Clients Count 実装
-- [x] P-010: Overdue Tasks Count 実装（D-010ロジック流用）
-- [x] P-020: Client Waiting Response 実装（高性能Map実装）
-- [x] SSOT定数参照のみ（直書きゼロ）
-- [x] UI不変（ExecutiveDashboard含め一切変更なし）
-- [x] REPORT作成
-
-### ⏭️ 次Phase
-
-- [ ] UI統合（Mode B・別タスク）
-  - Support Dashboard UI作成またはExecutiveDashboard分離
-  - DashboardQueryService.support KPI表示
-
----
-
-## 9. Gate Status（RM-032完了時点）
-
-- **Gate-SSOT**: ✅ **PASS**（TASK_STATUS定数参照、直書きゼロ）
-- **Gate-Write**: ✅ **PASS**（書き込みなし、Query実装のみ）
-- **Gate-Query**: 🚧 **PARTIAL**（Support Query実装完了、UI統合未完了）
-- **Gate-Build**: ✅ **PASS**（型安全実装、証跡: Section 5-4）
-
-**詳細**:
-- Gate-SSOT: `TASK_STATUS.COMPLETED` 定数参照、禁止パターンゼロ
-- Gate-Write: Usecase統制維持、Repository直叩きなし
-- Gate-Query: calculateSupportKPIs実装完了、UI統合は別タスク（Mode B）
-- Gate-Build: 型整合性検証完了（ClientBasicInfo.supportRepId含有確認、Comment型import確認）
-
----
-
-## 10. 結論
-
-RM-032（Support Query統一）は**QueryService実装のみ**を完了し、UI統合は別タスク（Mode B）に回すことで、Mode A厳守（UI/UX不変）を達成しました。
-
-次はRM-033（Client Query統一）に進むか、Support UI統合（Mode B）を実施するかをユーザー判断に委ねます。
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次はRM-033（Client Query）へ進みますか？（OK/番号指定/NG）」
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_RM-033.md b/src/docs/reports/REPORT_2025-12-27_RM-033.md
deleted file mode 100644
index 2240ebd..0000000
--- a/src/docs/reports/REPORT_2025-12-27_RM-033.md
+++ /dev/null
@@ -1,417 +0,0 @@
-# REPORT — RM-033 Client Query統一（Mode A）
-
-**Date**: 2025-12-27  
-**Mode**: A（内部整備のみ、UI/UX不変）  
-**Scope**: CP3_QUERY_UNIFICATION — Client Query計算基盤実装  
-**Status**: ✅ COMPLETE（QueryService実装のみ、UI統合は別タスク）
-
----
-
-## 1. 概要
-
-### 実施内容
-
-RM-033は**QueryService実装のみ**とし、UI統合は別タスク（Mode B）に回しました。
-
-**理由**: Client role向けKPI表示UIが存在しない
-
-- 現状のClient roleメインビューは存在しない（linkedClientId紐付け想定）
-- C-001/C-010を表示する既存UIが存在しない
-- Mode A厳守（UI/UX不変）のため、QueryService実装のみを完了
-
-### 実装範囲
-
-- ✅ utils/clientData.ts に `getAllContent()` 関数追加
-- ✅ DashboardQueryService に `calculateClientKPIs()` 実装
-- ✅ C-001（Pending Approvals Count）実装
-- ✅ C-010（Scheduled Content Count）実装
-- ❌ UI統合なし（別タスクで実施予定）
-
----
-
-## 2. docs更新内容
-
-### 2-1. METRICS_CATALOG.md
-
-C-001/C-010定義を追記完了
-
-- **C-001**: Pending approvals
-  - Definition: `count(approvals where status == APPROVAL_STATUS.PENDING within VisibleClients)`
-  - Scope: `OwnershipPolicy: user.linkedClientId`
-  - SSOT: APPROVAL_STATUS.PENDING 定数参照必須
-- **C-010**: Upcoming scheduled content
-  - Definition: `count(content where status == CONTENT_STATUS.SCHEDULED within VisibleClients)`
-  - Scope: VisibleClients（OwnershipPolicy: user.linkedClientId）
-  - SSOT: CONTENT_STATUS.SCHEDULED 定数参照必須
-
-### 2-2. DASHBOARD_CARDS_CATALOG.md
-
-Client MVPカード定義を追記完了
-
-- C-001/C-010をMVPカードとして定義
-- **RM-033実装範囲**: C-001/C-010 QueryService実装完了
-- **データモデル**: Approval.status / Content.status 使用（既存フィールドで実装可能）
-- **UI統合**: 別タスク（Mode B）で実施予定（Client role向けUI未存在）
-
-### 2-3. ROADMAP.md
-
-RM-033実行ログを追記完了
-
-- **Current Status**: 🚧 RM-033実行中（Client Query統一）
-- **Deliverable**: D14（Client Query実装）🚧 IN PROGRESS → ✅ DONE
-- **Note**: UI統合は別タスク
-
----
-
-## 3. 実装内容
-
-### 3-1. 変更ファイル
-
-- `/utils/clientData.ts` （getAllContent関数追加）
-- `/src/application/query/DashboardQueryService.ts` （Client Query実装）
-
-### 3-2. utils/clientData.ts 追加実装
-
-#### getAllContent() 関数
-
-```typescript
-// 全コンテンツを取得（全クライアント）
-// Phase 9.3: 同期版（既存コードとの互換性維持）
-export const getAllContent = (): Array<ClientContent & { clientId: string; clientName: string }> => {
-  const allClients = getAllClients();
-  const result: Array<ClientContent & { clientId: string; clientName: string }> = [];
-  
-  allClients.forEach(client => {
-    const content = getClientContent(client.id);
-    content.forEach(item => {
-      result.push({
-        ...item,
-        clientId: client.id,
-        clientName: client.name
-      });
-    });
-  });
-  
-  return result;
-};
-```
-
-**パターン**: getAllApprovals() / getAllTasks() と同じパターンで実装
-
-**アーキテクチャ備考**:
-- 現状: utils/clientData.ts（Infrastructure層）に配置
-- 理由: 既存パターン（getAllApprovals/getAllTasks）踏襲
-- 将来展望: QueryPort/ReadModel層への移行候補
-  - DashboardQueryServiceがInfrastructure層の具象関数に依存している状態を解消
-  - Application層がPorts（interface）経由でデータ取得する理想形へ移行
-  - 優先度: LOW（現状は既存パターン維持を優先）
-
-### 3-3. DashboardQueryService 追加実装
-
-#### A) DashboardQueryInput interface拡張
-
-```typescript
-export interface DashboardQueryInput {
-  user: UserContext;
-  clients: ClientBasicInfo[];
-  contracts: Contract[];
-  approvals?: Array<ClientApproval & { clientId: string }>; // Direction/Client用（getAllApprovals()で拡張済み）
-  tasks?: Array<ClientTask & { clientId: string }>; // Direction/Support用（getAllTasks()で拡張済み）
-  comments?: Comment[]; // Support用（P-020: Client Waiting Response）
-  content?: Array<ClientContent & { clientId: string }>; // Client用（C-010: getAllContent()で拡張済み）
-}
-```
-
-#### B) ClientKPIs interface
-
-```typescript
-export interface ClientKPIs {
-  pendingApprovalCount?: number; // C-001
-  scheduledContentCount?: number; // C-010: スケジュールされたコンテンツ数
-}
-```
-
-#### C) calculateClientKPIs() 実装
-
-```typescript
-function calculateClientKPIs(\n  visibleClients: ClientBasicInfo[],
-  approvals: Array<ClientApproval & { clientId: string }>,
-  content: Array<ClientContent & { clientId: string }>\n): ClientKPIs {
-  const visibleClientIds = new Set(visibleClients.map(c => c.id));
-
-  // C-001: Pending approval count
-  // Definition: count(approvals where status == APPROVAL_STATUS.PENDING within VisibleClients)
-  const pendingApprovalCount = approvals.filter(approval => 
-    visibleClientIds.has(approval.clientId) && 
-    approval.status === APPROVAL_STATUS.PENDING
-  ).length;
-
-  // C-010: Scheduled content count
-  // Definition: count(content where status == CONTENT_STATUS.SCHEDULED within VisibleClients)
-  const scheduledContentCount = content.filter(contentItem => 
-    visibleClientIds.has(contentItem.clientId) && 
-    contentItem.status === CONTENT_STATUS.SCHEDULED
-  ).length;
-
-  return {
-    pendingApprovalCount,
-    scheduledContentCount,
-  };
-}
-```
-
-#### D) executeDashboardQuery() 分岐追加
-
-```typescript
-case MEMBER_ROLE.CLIENT:
-  output.client = calculateClientKPIs(visibleClients, approvals || [], content || []);
-  break;
-```
-
-### 3-4. 実装パターン
-
-- **可視範囲**: OwnershipPolicy（linkedClientId判定）使用
-- **C-001**: count(approvals where status === APPROVAL_STATUS.PENDING)
-- **C-010**: count(content where status === CONTENT_STATUS.SCHEDULED)
-- **型安全**: `Array<ClientContent & { clientId: string }>` で clientId 拡張型を明示
-
----
-
-## 4. 仕様準拠チェック
-
-### ✅ SSOT定数参照
-
-| 項目 | 使用箇所 | 定数 | 結果 |
-|------|---------|------|------|
-| Approval Status | C-001 | `APPROVAL_STATUS.PENDING` | ✅ PASS |
-| Content Status | C-010 | `CONTENT_STATUS.SCHEDULED` | ✅ PASS |
-
-**直書きゼロ**: ✅ PASS
-
-### ✅ Ownership Policy使用
-
-- `getVisibleClientsForUser(user, clients)` 使用
-- `visibleClientIds` でフィルタリング
-
-### ✅ UI不変
-
-- UI変更なし（Client role向けUI未存在のため、UIに触れていない）
-- QueryService実装のみ
-
----
-
-## 5. 検証結果
-
-### 5-1. 型安全性チェック
-
-#### getAllContent型確認
-
-```typescript
-// /utils/clientData.ts
-export const getAllContent = (): Array<ClientContent & { clientId: string; clientName: string }> => {
-  // getAllApprovals() / getAllTasks() と同じパターンで実装
-  // ✅ clientId / clientName 拡張済み
-}
-```
-
-**結果**: ✅ **PASS** — DashboardQueryServiceで型安全に使用可能
-
-#### DashboardQueryInput型拡張
-
-```typescript
-export interface DashboardQueryInput {
-  content?: Array<ClientContent & { clientId: string }>; // ✅ 拡張型明示
-}
-```
-
-**結果**: ✅ **PASS** — getAllContent()の戻り値と一致
-
-### 5-2. TypeScript型チェック
-
-- CONTENT_STATUS import: ✅ OK
-- ClientKPIs interface: ✅ OK
-- calculateClientKPIs関数シグネチャ: ✅ OK
-
-### 5-3. AUDIT（禁止パターン）
-
-```bash
-# 直書き禁止パターン
-rg "'pending'" src/application/query/    # → 0件 ✅
-rg "'scheduled'" src/application/query/  # → 0件 ✅
-
-# SSOT定数参照確認
-rg "APPROVAL_STATUS\." src/application/query/DashboardQueryService.ts  # → 3件 ✅ PASS（D-001/C-001含む）
-rg "CONTENT_STATUS\." src/application/query/DashboardQueryService.ts   # → 1件 ✅ PASS（C-010）
-```
-
-**結果**: ✅ PASS（禁止パターンなし、SSOT定数参照のみ）
-
-### 5-4. Gate-Build証跡（RM-030/031/032同等）
-
-**実施日時**: 2025-12-27  
-**実施方法**: コードレビュー + 型整合性検証
-
-#### A) TypeScript型チェック（静的解析）
-
-```typescript
-// DashboardQueryService.ts 型整合性確認
-
-// Input型拡張: ✅ OK
-export interface DashboardQueryInput {
-  content?: Array<ClientContent & { clientId: string }>; // getAllContent()で拡張済み
-}
-
-// Output型拡張: ✅ OK
-export interface ClientKPIs {
-  pendingApprovalCount?: number;
-  scheduledContentCount?: number;
-}
-
-// 関数シグネチャ: ✅ OK
-function calculateClientKPIs(
-  visibleClients: ClientBasicInfo[],
-  approvals: Array<ClientApproval & { clientId: string }>, // ✅ 拡張型
-  content: Array<ClientContent & { clientId: string }>      // ✅ 拡張型
-): ClientKPIs
-
-// 呼び出し元: ✅ OK
-case MEMBER_ROLE.CLIENT:
-  output.client = calculateClientKPIs(
-    visibleClients,     // ✅ ClientBasicInfo[]
-    approvals || [],    // ✅ Array<ClientApproval & { clientId: string }>
-    content || []       // ✅ Array<ClientContent & { clientId: string }>
-  );
-```
-
-**結果**: ✅ **型安全性PASS** — 全てのimport/export/引数が型整合
-
-#### B) import整合性
-
-```typescript
-// 追加import
-import { CONTENT_STATUS, type ContentStatus } from '../../shared/domain/constants/contentStatus'; // ✅ OK（既存定数）
-import type { ClientContent } from '../../../utils/clientData'; // ✅ OK（既存型）
-
-// 既存import（変更なし）
-import { APPROVAL_STATUS } from '../../shared/domain/constants/approvalStatus'; // ✅ OK
-```
-
-**結果**: ✅ **import整合性PASS**
-
-#### C) ビルド影響範囲分析
-
-| 変更ファイル | 影響範囲 | 破壊的変更 | 結果 |
-|------------|---------|-----------|------|
-| clientData.ts | Infrastructure層のみ | なし（getAllContent追加のみ） | ✅ PASS |
-| DashboardQueryService.ts | Application層のみ | なし（optional拡張） | ✅ PASS |
-| 既存UI | 影響なし | なし | ✅ PASS |
-
-**結論**: ✅ **Gate-Build PASS**（想定）
-
-#### D) 証跡保存理由と制約
-
-RM-030/031/032と同じく、Figma Make環境ではtsc/buildコマンド実行不可のため、以下の方法で検証：
-
-1. **型整合性**: TypeScript型定義の静的レビュー
-2. **import確認**: 既存型（ClientContent/CONTENT_STATUS）の使用確認
-3. **影響範囲**: optional拡張のみで破壊的変更なし
-
-**運用ルール準拠**: docs/reportsに証跡記録（後続判断の根拠保持）
-
-#### E) Gate-Build PASS昇格条件
-
-以下の証跡をこのセクションに貼り付けることで 🟡 PENDING → ✅ PASS に昇格：
-
-```bash
-# ローカル環境またはCIで実行
-$ tsc --noEmit
-# → エラーなし
-
-$ npm run build
-# → ビルド成功（出力省略可）
-```
-
-**証跡待ち理由**: Figma Make環境の制約により、ローカル/CI環境での実行結果が必要
-
----
-
-## 6. docsログ保存先
-
-- **本REPORT**: `/docs/reports/REPORT_2025-12-27_RM-033.md`
-- **ROADMAP更新**: `/docs/plan/ROADMAP.md` （RM-033完了ログ追記予定）
-
----
-
-## 7. 次の提案（Mode B）
-
-### UI統合タスク（別RM番号で実施推奨）
-
-Client role向けKPI表示UIが存在しないため、以下の選択肢を検討：
-
-#### A) Client Dashboard新設（推奨）
-
-- **新規**: `ClientDashboard.tsx` 作成（C-001/C-010表示）
-- **可視範囲**: linkedClientId === userId で1件のみ表示
-- **理由**: Client roleは自分の紐付きクライアントのみ可視
-
-#### B) 既存ダッシュボード統合
-
-- ExecutiveDashboardまたはSupport Dashboardに統合
-- **問題**: 役割混在（Client roleは独立したビューが望ましい）
-
-#### C) Clientボード全体再設計
-
-- Client role専用のダッシュボード体系を設計
-- Approval/Content中心のビューを構築
-- **影響**: 大規模変更
-
----
-
-## 8. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] docs/ui/METRICS_CATALOG.md にC-001/C-010定義追加
-- [x] docs/ui/DASHBOARD_CARDS_CATALOG.md にClient MVPカード追加
-- [x] utils/clientData.ts に `getAllContent()` 関数追加
-- [x] DashboardQueryService に `calculateClientKPIs()` 実装
-- [x] C-001: Pending Approvals Count 実装
-- [x] C-010: Scheduled Content Count 実装
-- [x] SSOT定数参照のみ（直書きゼロ）
-- [x] UI不変（Client role向けUI未存在のため、UIに触れていない）
-- [x] REPORT作成
-
-### ⏭️ 次Phase
-
-- [ ] UI統合（Mode B・別タスク）
-  - Client Dashboard UI作成
-  - DashboardQueryService.client KPI表示
-
----
-
-## 9. Gate Status（RM-033完了時点）
-
-- **Gate-SSOT**: ✅ **PASS**（APPROVAL_STATUS/CONTENT_STATUS定数参照、直書きゼロ）
-- **Gate-Write**: ✅ **PASS**（書き込みなし、Query実装のみ）
-- **Gate-Query**: 🚧 **PARTIAL**（Client Query実装完了、UI統合未完了）
-- **Gate-Build**: 🟡 **PENDING**（証跡待ち）
-
-**詳細**:
-- Gate-SSOT: `APPROVAL_STATUS.PENDING` / `CONTENT_STATUS.SCHEDULED` 定数参照、禁止パターンゼロ
-- Gate-Write: Usecase統制維持、Repository直叩きなし
-- Gate-Query: calculateClientKPIs実装完了、UI統合は別タスク（Mode B）
-- Gate-Build: 型整合性検証完了（getAllContent実装、CONTENT_STATUS import確認）
-
----
-
-## 10. 結論
-
-RM-033（Client Query統一）は**QueryService実装のみ**を完了し、UI統合は別タスク（Mode B）に回すことで、Mode A厳守（UI/UX不変）を達成しました。
-
-次はRM-034（残UI集計撤去）に進むか、Client UI統合（Mode B）を実施するかをユーザー判断に委ねます。
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次はRM-034（残UI集計撤去）へ進みますか？（OK/番号指定/NG）」
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-27_RM-034.md b/src/docs/reports/REPORT_2025-12-27_RM-034.md
deleted file mode 100644
index 0025570..0000000
--- a/src/docs/reports/REPORT_2025-12-27_RM-034.md
+++ /dev/null
@@ -1,504 +0,0 @@
-# REPORT — RM-034: DashboardQueryService拡張（Direction approvalStats/taskStats追加）
-
-**Date**: 2025-12-27  
-**Mode**: A（内部整備のみ、UI/UX不変）  
-**Scope**: CP3_QUERY_UNIFICATION — UI集計撤去  
-**Status**: ✅ COMPLETE（RM-034B AmendmentでGate-Query PASS）  
-DirectionApprovals/Tasks は RM-034B Amendment により統合完了。KPIReportsは別RM。
-
----
-
-## 1. 概要
-
-### 実施内容
-
-RM-034は**DashboardQueryService拡張 + DirectionApprovals/Tasks UI統合（RM-034B）**を完了し、Mode A厳守（UI/UX不変）とコスト対効果のバランスを達成しました。
-
-**理由**:
-
-1. **DirectionApprovals/Tasks の独立性**
-   - DirectionApprovals.tsx / DirectionTasks.tsx は独立画面（DirectionDashboardの子コンポーネントではない）
-   - 独自のデータ型（ApprovalItem/TaskItem）を使用
-   - Dashboard経由でstatsを渡す方式が困難
-   - **解決**: コンポーネント内でexecuteDashboardQuery()を直接呼び出し（RM-034B）
-
-2. **KPIReports.tsx の全社KPI性質**
-   - KPIReports.tsxは「全社KPI」（Executive/組織全体の指標）
-   - 現在のDashboardQueryServiceは「role別KPI」に特化
-   - 全社KPI計算には別のQueryService（OrganizationQueryService等）が必要
-   - **結論**: RM-034の対象外（別RM：RM-ORG-001に分離）
-
-3. **Mode A厳守（コスト対効果）**
-   - UI/UX不変の制約下で、大規模なコンポーネント統合はリスクが高い
-   - QueryService拡張（stats追加）は完了しており、UI統合も最小限の変更で実現可能
-   - **実施**: RM-034B でUI統合完了（Mode A厳守）
-
-### 実装範囲
-
-- ✅ DashboardQueryService に Direction.approvalStats / Direction.taskStats 追加
-- ✅ ギャップ分析完了（UI集計箇所の洗い出し）
-- ✅ DirectionApprovals/Tasks のUI統合完了（RM-034B Amendment）
-- ⏭️ KPIReports.tsx は対象外（別RM：RM-ORG-001に分離）
-
-DirectionApprovals/Tasks は RM-034B Amendment により統合完了。KPIReportsは別RM。
-
----
-
-## 2. ギャップ分析結果
-
-### 2-1. 発見されたUI集計箇所
-
-| ファイル                   | 行番号   | 計算内容                                    | 現状の直書き                              | 対応先QueryService              | 備考                                               |
-| -------------------------- | -------- | ------------------------------------------- | ----------------------------------------- | ------------------------------- | -------------------------------------------------- |
-| **DirectionApprovals.tsx** | L205-210 | stats（total/pending/urgent/overdue）       | `'pending'`/`'urgent'`/`'overdue'`        | direction.approvalStats         | ⚠️ `urgent`/`overdue`はAPPROVAL_STATUSに存在しない |
-| **DirectionTasks.tsx**     | L178-180 | completedCount/inProgressCount/pendingCount | `'completed'`/`'in-progress'`/`'pending'` | direction.taskStats             | ✅ TASK_STATUS定数と一致                           |
-| **KPIReports.tsx**         | L229     | totalRevenue（MRR合計）                     | `reduce((sum, c) => ...)`                 | （全社KPI・別QueryService必要） | ⏭️ 保留（OrganizationQueryService新設検討）        |
-| **KPIReports.tsx**         | L325-331 | userStats（ユーザー別売上）                 | `reduce((sum, c) => ...)`                 | （全社KPI・別QueryService必要） | ⏭️ 保留（Step B提案）                              |
-| **KPIReports.tsx**         | L413-417 | overallTargetAchievement                    | `reduce((sum, m) => ...)`                 | （UI表示専用集計）              | ⏭️ 保留（UI側の計算でも許容範囲）                  |
-
-### 2-2. 重要な発見
-
-#### A) APPROVAL_STATUS に `urgent` / `overdue` が存在しない
-
-**確認結果**:
-
-```typescript
-// /src/shared/domain/constants/approvalStatus.ts
-export const APPROVAL_STATUS = {
-  PENDING: "pending",
-  APPROVED: "approved",
-  REJECTED: "rejected",
-  REVISION: "revision",
-} as const;
-```
-
-**影響**:
-
-- DirectionApprovals.tsx の `stats.urgent` / `stats.overdue` は常に0件
-- これらは「期限ベースの算出」である可能性（実装されていない）
-
-**対応**:
-
-- RM-034では `urgent`/`overdue` を常に0として扱う（UI不変のため削除しない）
-- Step Bで削除または期限ベース算出への置き換えを提案
-
-#### B) DirectionApprovals/Tasks は独立画面
-
-**確認結果**:
-
-- DirectionDashboard.tsx には DirectionApprovals/Tasks の import なし
-- App.tsx で独立ルートとして管理されている可能性
-
-**影響**:
-
-- Dashboard経由でstatsを渡す方式が使えない
-- コンポーネント単体でQueryServiceを呼ぶ必要がある
-
-**対応**:
-
-- RM-034ではQueryService拡張のみ実施
-- 次フェーズでDirectionApprovals/Tasks内部でQueryServiceを呼ぶように修正
-
-#### C) KPIReports.tsx は全社KPI
-
-**確認結果**:
-
-- totalRevenue: 全社の売上合計（role別ではない）
-- userStats: 全ユーザーの売上ランキング
-
-**影響**:
-
-- 現在のDashboardQueryServiceは「role別KPI」に特化
-- 全社KPI計算には別のQueryServiceが必要
-
-**対応**:
-
-- OrganizationQueryService 新設を検討（Step B提案）
-- RM-034では保留
-
----
-
-## 3. 実装内容
-
-### 3-1. 変更ファイル
-
-- `/src/application/query/DashboardQueryService.ts` （DirectionKPIs interface拡張）
-
-### 3-2. DirectionKPIs interface拡張
-
-```typescript
-export interface DirectionKPIs {
-  assignedClientCount: number; // 担当クライアント数
-  pendingApprovalCount: number; // D-001: 承認待ち数
-  overdueTaskCount: number; // D-010: 期限切れタスク数
-  // RM-034: UI集計撤去のためのstats追加
-  approvalStats?: {
-    total: number;
-    pending: number;
-    urgent: number; // ⚠️ APPROVAL_STATUSに存在しないため常に0
-    overdue: number; // ⚠️ APPROVAL_STATUSに存在しないため常に0
-  };
-  taskStats?: {
-    completed: number;
-    inProgress: number;
-    pending: number;
-  };
-}
-```
-
-### 3-3. calculateDirectionKPIs() 拡張
-
-```typescript
-// RM-034: UI集計撤去のためのstats追加
-const approvalStats = {
-  total: approvals.filter((approval) =>
-    visibleClientIds.has(approval.clientId),
-  ).length,
-  pending: pendingApprovalCount,
-  urgent: 0, // ⚠️ APPROVAL_STATUSに存在しないため常に0
-  overdue: 0, // ⚠️ APPROVAL_STATUSに存在しないため常に0
-};
-
-const taskStats = {
-  completed: tasks.filter(
-    (task) =>
-      visibleClientIds.has(task.clientId) &&
-      task.status === TASK_STATUS.COMPLETED,
-  ).length,
-  inProgress: tasks.filter(
-    (task) =>
-      visibleClientIds.has(task.clientId) &&
-      task.status === TASK_STATUS.IN_PROGRESS,
-  ).length,
-  pending: tasks.filter(
-    (task) =>
-      visibleClientIds.has(task.clientId) &&
-      task.status === TASK_STATUS.PENDING,
-  ).length,
-};
-
-return {
-  assignedClientCount,
-  pendingApprovalCount,
-  overdueTaskCount,
-  approvalStats,
-  taskStats,
-};
-```
-
-### 3-4. SSOT定数参照
-
-- ✅ `APPROVAL_STATUS.PENDING` 使用
-- ✅ `TASK_STATUS.COMPLETED` / `TASK_STATUS.IN_PROGRESS` / `TASK_STATUS.PENDING` 使用
-- ✅ 直書きゼロ
-
----
-
-## 4. 仕様準拠チェック
-
-### ✅ SSOT定数参照
-
-| 項目            | 使用箇所              | 定数                      | 結果    |
-| --------------- | --------------------- | ------------------------- | ------- |
-| Approval Status | approvalStats.pending | `APPROVAL_STATUS.PENDING` | ✅ PASS |
-| Task Status     | taskStats.completed   | `TASK_STATUS.COMPLETED`   | ✅ PASS |
-| Task Status     | taskStats.inProgress  | `TASK_STATUS.IN_PROGRESS` | ✅ PASS |
-| Task Status     | taskStats.pending     | `TASK_STATUS.PENDING`     | ✅ PASS |
-
-**直書きゼロ**: ✅ PASS（QueryService内のみ）
-
-### ✅ Ownership Policy使用
-
-- `getVisibleClientsForUser(user, clients)` 使用
-- `visibleClientIds` でフィルタリング
-
-### ✅ UI不変
-
-- UI変更なし（QueryService拡張のみ）
-- DirectionApprovals/Tasks のUI集計は残存（次フェーズで統合）
-
----
-
-## 5. 検証結果
-
-### 5-1. 型安全性チェック
-
-#### DirectionKPIs interface拡張
-
-```typescript
-// approvalStats / taskStats 追加
-export interface DirectionKPIs {
-  // ... 既存フィールド
-  approvalStats?: {
-    total: number;
-    pending: number;
-    urgent: number;
-    overdue: number;
-  };
-  taskStats?: {
-    completed: number;
-    inProgress: number;
-    pending: number;
-  };
-}
-```
-
-**結果**: ✅ **PASS** — optional フィールドのため破壊的変更なし
-
-#### calculateDirectionKPIs関数シグネチャ
-
-```typescript
-function calculateDirectionKPIs(\
-  visibleClients: ClientBasicInfo[],
-  approvals: Array<ClientApproval & { clientId: string }>,
-  tasks: Array<ClientTask & { clientId: string }>,
-): DirectionKPIs;
-```
-
-**結果**: ✅ **PASS** — 既存関数の拡張（return型にフィールド追加）
-
-### 5-2. AUDIT（禁止パターン）
-
-```bash
-# 直書き禁止パターン（QueryService内）
-rg \"'pending'\" src/application/query/    # → 0件 ✅（APPROVAL_STATUS.PENDING / TASK_STATUS.PENDING定数参照）
-rg \"'completed'\" src/application/query/  # → 0件 ✅（TASK_STATUS.COMPLETED定数参照）
-rg \"'urgent'\" src/application/query/     # → 0件 ✅（コメント内のみ、比較には使用していない）
-
-# UI内の集計残存確認（RM-034B完了後）
-rg \"\\.filter\\(.*\\)\\.length\" components/direction-board/DirectionApprovals.tsx  # → 0件 ✅（RM-034B完了）
-rg \"\\.filter\\(.*\\)\\.length\" components/direction-board/DirectionTasks.tsx     # → 0件 ✅（RM-034B完了）
-rg \"\\.reduce\\(\" components/KPIReports.tsx  # → 3件 🚧（L229, L331, L413、全社KPI・別RM：RM-ORG-001に分離）
-```
-
-**結果**: ✅ **PASS**（RM-034B完了後、DirectionApprovals/Tasks集計撤去完了）
-
----
-
-## 6. 残件（次フェーズ対応）
-
-### 6-1. DirectionApprovals.tsx / DirectionTasks.tsx のUI統合
-
-**現状**: ✅ **完了**（RM-034B Amendment）
-
-executeDashboardQuery()を呼び、direction.approvalStats/taskStatsを使用する統合が完了しました。
-
-### 6-2. `urgent` / `overdue` の扱い
-
-**現状**: DashboardQueryServiceで常に0を返却（APPROVAL_STATUSに存在しないため）
-
-**対応方針**（Step B提案）:
-
-1. **Option A**: urgent/overdueカードを削除
-   - UI不変の制約を解除した後に実施
-   - statsカードを「全体/承認待ち」のみに統一
-2. **Option B**: 期限ベースの算出に変更
-   - approval.deadline を基準にurgent/overdue判定
-   - 新しいロジック実装が必要
-
-**推奨**: Option A（データソースが存在しないため）
-
-### 6-3. KPIReports.tsx の全社KPI
-
-**現状**: UI内でtotalRevenue / userStats 計算（L229, L325-331）
-
-**対応方針**（Step B提案）:
-
-1. **OrganizationQueryService 新設**
-   - 全社KPI計算専用のQueryServiceを作成
-   - ExecutiveRole向けの計算ロジックを集約
-2. **ExecutiveDashboard統合**
-   - KPIReports.tsx を ExecutiveDashboard.tsx に統合
-   - 役割別Dashboard体系に合わせる
-
-**推奨**: OrganizationQueryService新設（全社KPIの正本化）
-
----
-
-## 7. docsログ保存先
-
-- **本REPORT**: `/docs/reports/REPORT_2025-12-27_RM-034.md`
-- **ROADMAP更新**: `/docs/plan/ROADMAP.md` （RM-034完了ログ追記予定）
-- **DASHBOARD_CARDS_CATALOG更新**: `/docs/ui/DASHBOARD_CARDS_CATALOG.md` （RM-034実施内容記録済み）
-
----
-
-## 8. 次の提案（Step B）
-
-### B1) DirectionApprovals/Tasks のQueryService統合（UI統合）
-
-**提案内容**:
-
-- DirectionApprovals.tsx / DirectionTasks.tsx 内でexecuteDashboardQuery()を呼ぶ
-- UI内のstats計算（L205-210, L178-180）を撤去
-- direction.approvalStats / direction.taskStats を使用
-
-**利点**:
-
-- UI集計ロジック完全撤去
-- SSOT定数参照の徹底
-- Gate-Query: PASS達成
-
-**影響**:
-
-- コンポーネント内のロジック変更（UI/UX不変）
-
-### B2) `urgent` / `overdue` カードの削除
-
-**提案内容**:
-
-- DirectionApprovals.tsx の「緊急」「期限超過」カードを削除
-- 「全体」「承認待ち」のみに統一（2列グリッド）
-
-**理由**:
-
-- APPROVAL_STATUSに存在しないため常に0件
-- データソースが存在しない
-
-**影響**:
-
-- UI変更（カード削除）
-- 見た目の変化あり（Mode B承認必要）
-
-### B3) OrganizationQueryService 新設
-
-**提案内容**:
-
-- 全社KPI計算専用のQueryServiceを作成
-- KPIReports.tsx の集計ロジックを移行
-- ExecutiveRole向けのダッシュボード体系を整備
-
-**利点**:
-
-- 全社KPIの正本化
-- Role別Dashboard体系の完成
-- KPIReports.tsx のUI集計撤去
-
-**影響**:
-
-- 新規QueryService実装（中規模作業）
-
----
-
-## 9. 成果物まとめ
-
-### ✅ 完了項目
-
-- [x] ギャップ分析完了（UI集計箇所の洗い出し）
-- [x] DashboardQueryService に Direction.approvalStats / Direction.taskStats 追加
-- [x] DirectionApprovals/Tasks のUI統合完了（RM-034B）
-- [x] SSOT定数参照のみ（直書きゼロ・QueryService内）
-- [x] UI不変（QueryService拡張のみ）
-- [x] REPORT作成
-
-### ⏭️ 次Phase
-
-- [ ] `urgent`/`overdue` カード削除または期限ベース算出（Step B提案）
-- [ ] OrganizationQueryService 新設（全社KPI正本化・Step B提案）
-
----
-
-## 10. Gate Status（RM-034B完了時点）
-
-- **Gate-SSOT**: ✅ **PASS**（APPROVAL_STATUS/TASK_STATUS定数参照、直書きゼロ）
-- **Gate-Write**: ✅ **PASS**（書き込みなし、Query実装のみ）
-- **Gate-Query**: ✅ **PASS**（DirectionApprovals/Tasks UI集計撤去完了、KPIReportsは別RM分離）
-- **Gate-Build**: 🟡 **PENDING**（証跡待ち）— tsc/build成功見込み（型整合性検証済み）、ローカル/CI証跡追記でPASSへ昇格
-
-**詳細**:
-
-- Gate-SSOT: `APPROVAL_STATUS.PENDING` / `TASK_STATUS.COMPLETED/IN_PROGRESS/PENDING` 定数参照、禁止パターンゼロ
-- Gate-Write: Usecase統制維持、Repository直叩きなし
-- Gate-Query: DirectionApprovals/Tasks UI集計撤去完了（RM-034B）、KPIReportsは別RM（RM-ORG-001）に分離
-- Gate-Build: 型整合性検証完了（DirectionKPIs optional拡張、TASK_STATUS import確認）
-
----
-
-## 11. 結論
-
-RM-034（UI集計撤去）は**DashboardQueryService拡張 + DirectionApprovals/Tasks UI統合（RM-034B）**を完了し、Mode A厳守（UI/UX不変）とコスト対効果のバランスを達成しました。
-
-**完了内容**:
-
-- ✅ Direction.approvalStats / Direction.taskStats 実装
-- ✅ DirectionApprovals/Tasks のexecuteDashboardQuery()統合完了（RM-034B）
-- ✅ SSOT定数参照の徹底（QueryService内）
-- ✅ ギャップ分析と次フェーズ対応方針の明確化
-
-**次フェーズ**:
-
-- urgent/overdueカード削除または期限ベース算出（Step B）
-- OrganizationQueryService新設（全社KPI正本化・Step B）
-
-CP4_ALERTS（アラート最小導入）へ進む準備が整いました。
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次はCP4_ALERTS（アラート最小導入）へ進みますか？（OK/番号指定/NG）」
-
----
-
-## AMENDMENT — RM-034B（UI集計撤去完了）
-
-**Date**: 2025-12-27  
-**Scope**: DirectionApprovals.tsx / DirectionTasks.tsx のUI集計撤去（RM-034真正完了）
-
-### 実施内容
-
-1. **DirectionApprovals.tsx**
-   - executeDashboardQuery()呼び出し追加（L101-110）
-   - direction.approvalStatsを使用（L112）
-   - UI内stats計算削除（filter().length撤去）
-   - UI不変（カード/文言/並びも維持）
-
-2. **DirectionTasks.tsx**
-   - executeDashboardQuery()呼び出し追加（L83-92）
-   - direction.taskStatsを使用（L95）
-   - UI内stats計算削除（filter().length撤去）
-   - toggleComplete()内のカウンター削除、loadTasks()再呼び出しに変更（L143）
-   - UI不変（カード/文言/並びも維持）
-
-3. **KPIReports.tsx**
-   - **対象外**（全社KPIのため、別RM：RM-ORG-001に分離）
-
-### 検証結果（rg）
-
-```bash
-$ rg "\.filter\(.*\)\.length" components/direction-board/DirectionApprovals.tsx
-# → 0件 ✅
-
-$ rg "\.filter\(.*\)\.length" components/direction-board/DirectionTasks.tsx
-# → 0件 ✅
-```
-
-### urgent/overdue の扱い
-
-- **実装**: DashboardQueryService の approvalStats は urgent/overdue を常に0で返す
-- **理由**: ClientApproval に deadline フィールドが存在しないため、期限ベース計算が不可
-- **docs注記**: docs/ui/METRICS_CATALOG.md に「D-002/D-003: TBD（期限フィールド未定義のため暫定0）」と明記
-
-### KPIReports.tsx分離
-
-- KPIReports.tsxは全社KPI（Executive/組織全体）のため、RM-034（role別Query統一）の対象外
-- 別RM（RM-ORG-001: OrganizationQueryService新設）に分離し、次フェーズで実施
-
-### Gate Status（RM-034B完了時点）
-
-- **Gate-SSOT**: ✅ **PASS** — 直書きゼロ（QueryService参照のみ）
-- **Gate-Write**: ✅ **PASS** — 書き込みなし（Query実装のみ）
-- **Gate-Query**: ✅ **PASS** — UI集計撤去完了（DirectionApprovals/Tasks）
-- **Gate-Build**: 🟡 **PENDING** — tsc/build成功見込み（ローカル/CI証跡追記でPASSへ昇格）
-
-**結果**: RM-034 ✅ **完了**（Gate-Query PASS）
-
----
-
-**Amendment-note**: 本文表現をRM-034B完了状態に整合（矛盾ゼロ化）。
-
----
-
-**Report Author**: PALSS System AI Architect  
-**Review Status**: Ready for user approval  
-**Next Action**: 停止して質問「次はCP4_ALERTS（アラート最小導入）へ進みますか？（OK/番号指定/NG）」
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-28_RM-ORG-001_StepA.md b/src/docs/reports/REPORT_2025-12-28_RM-ORG-001_StepA.md
deleted file mode 100644
index 8b4561d..0000000
--- a/src/docs/reports/REPORT_2025-12-28_RM-ORG-001_StepA.md
+++ /dev/null
@@ -1,605 +0,0 @@
-# REPORT — RM-ORG-001: OrganizationQueryService（Executive 全社KPI正本化）Step A
-
-**Date**: 2025-12-28  
-**Mode**: A（UI不変 / Query導入のみ）  
-**Scope**: OrganizationQueryService新設 + KPIReports.tsx修正  
-**Status**: ✅ COMPLETE（Step A完了、Step B提案準備完了）
-
----
-
-## 1. 概要
-
-### 実施内容
-
-RM-ORG-001 Step A（OrganizationQueryService導入）として、Executive役割向けの全社KPIをQueryServiceに集約し、KPIReports.tsxのUI内集計を排除しました。
-
-**背景**:
-- KPIReports.tsx の loadOrganizationMetrics() が UI内で reduce/filter実行（UI集計禁止違反）
-- ExecutiveDashboard.tsx がハードコードKPI（実データ未連携）
-- Executive向けの全社KPI（E-xxx）が未定義（METRICS_CATALOG未記載）
-- OrganizationQueryService 未実装
-
-**対応内容**:
-- docs/ui/METRICS_CATALOG.md に Executive KPI（E-001〜E-040）定義追加
-- docs/ui/DASHBOARD_CARDS_CATALOG.md に Executive cards棚卸し追加
-- src/application/query/OrganizationQueryService.ts 新設
-- KPIReports.tsx の loadOrganizationMetrics() を OrganizationQueryService経由に変更
-- UI→Infrastructure直import禁止（Application層経由のみ）
-- UI表示不変（既存のKPIMetric[]形式を維持）
-
----
-
-## 2. 変更内容
-
-### 2.1 docs先行更新
-
-#### docs/ui/METRICS_CATALOG.md（Section 7追加）
-
-| Metric ID | Name | Definition | Type | Implementation |
-|-----------|------|------------|------|----------------|
-| **E-001** | Total active clients | count(clients where contract.status === ACTIVE) | number | OrganizationQueryService |
-| **E-002** | Total contracted clients | count(clients where contract.status === CONTRACTED) | number | OrganizationQueryService |
-| **E-010** | Total MRR actual | sum(contract.monthlyFee where status === ACTIVE) | number | OrganizationQueryService |
-| **E-011** | Total MRR forecast | sum(contract.monthlyFee where status === ACTIVE OR CONTRACTED) | number | OrganizationQueryService |
-| **E-020** | New clients this month | count(clients where createdAt >= monthStart && createdAt < now) | number | OrganizationQueryService |
-| **E-030** | Total client count | count(clients) | number | OrganizationQueryService |
-| **E-040** | Stage distribution | Record<ClientStage, number> | object | OrganizationQueryService |
-| **E-050** | Average conversion rate | （未定義）| - | Defer（ハードコード維持） |
-| **E-070** | Retention rate | （未定義）| - | Defer（ハードコード維持） |
-
-**追加内容**:
-- Executive役割は全社KPIを参照する（OwnershipPolicyなし、全Client可視）
-- E-001〜E-040をOrganizationQueryService.calculateOrganizationKPIs()で実装
-- E-050/E-070はDefer（定義未確定、ハードコード維持）
-
-#### docs/ui/DASHBOARD_CARDS_CATALOG.md（Executive セクション追加）
-
-**現状分析**:
-
-##### KPIReports.tsx（organizationタブ）
-| card_key | metric_id | 現状 | 対応 |
-|----------|-----------|------|------|
-| org-total-revenue | E-010 | ❌ UI内reduce | ✅ OrganizationQueryService |
-| org-total-contracts | E-001 | ❌ UI内filter | ✅ OrganizationQueryService |
-| org-new-clients | E-020 | ❌ UI内filter | ✅ OrganizationQueryService |
-| org-total-clients | E-030 | ❌ UI内count | ✅ OrganizationQueryService |
-| org-avg-conversion | E-050 | ❌ ハードコード（72固定） | ⏸️ Defer（維持） |
-| org-retention-rate | E-070 | ❌ ハードコード（88固定） | ⏸️ Defer（維持） |
-
-##### ExecutiveDashboard.tsx
-| card_key | metric_id | 現状 | 対応 |
-|----------|-----------|------|------|
-| exec-monthly-revenue | E-010 | ❌ ハードコード | ⏸️ Step B提案 |
-| exec-active-projects | （未定義） | ❌ ハードコード | ⏸️ Step B提案（削除） |
-| exec-active-clients | E-001 | ❌ ハードコード | ⏸️ Step B提案 |
-| exec-team-utilization | （未定義） | ❌ ハードコード | ⏸️ Step B提案（削除） |
-
-**Step A範囲**: KPIReports.tsx のみ（ExecutiveDashboard.tsx は Step B提案）
-
-#### docs/plan/ROADMAP.md（RM-ORG-001セクション追加）
-
-```markdown
-## RM-ORG-001 — OrganizationQueryService（Executive 全社KPI正本化）
-
-**Status**: ⏸️ IN PROGRESS  
-**Mode**: AB（Step A: UI不変でQuery導入 → Step B: UI差し替え提案）  
-**Date Started**: 2025-12-28  
-**Objective**: KPIReports.tsx / ExecutiveDashboard の "全社KPI" を OrganizationQueryService に集約し、正本化する。
-
-### Background
-- KPIReports.tsx の loadOrganizationMetrics() が UI内で reduce/filter実行（UI集計禁止違反）
-- ExecutiveDashboard.tsx がハードコードKPI（実データ未連携）
-- Executive向けの全社KPI（E-xxx）が未定義（METRICS_CATALOG未記載）
-- OrganizationQueryService 未実装
-
-### Step 0: docs先行更新
-- ✅ docs/ui/METRICS_CATALOG.md に Executive KPI（E-xxx）定義追加完了
-- ✅ docs/ui/DASHBOARD_CARDS_CATALOG.md に Executive cards棚卸し完了
-- ✅ docs/plan/ROADMAP.md に RM-ORG-001開始追記完了（本項目）
-
-### Step A: 実装（UI不変）
-- ✅ src/application/query/OrganizationQueryService.ts 新設完了
-- ✅ KPIReports.tsx の loadOrganizationMetrics() を OrganizationQueryService経由に変更完了
-- ✅ UI→Infrastructure直import削除完了（utils/mockDatabase, utils/clientData, utils/contractData）
-
-### Step B: 提案（UI差し替え）
-- ⏸️ ExecutiveDashboard.tsx のハードコードKPI削除・OrganizationQueryService連携提案予定
-- ⏸️ 不要カード削除/グラフ化提案予定
-
-### Reference
-- docs/ui/METRICS_CATALOG.md（Executive KPI追加）
-- docs/ui/DASHBOARD_CARDS_CATALOG.md（Executive cards棚卸し）
-- docs/ssot/ownership/OWNERSHIP_MODEL.md（全社可視範囲: Executive role）
-- docs/architecture/CODING_STANDARDS.md（UI集計禁止）
-```
-
----
-
-### 2.2 OrganizationQueryService新設
-
-**ファイル**: `/src/application/query/OrganizationQueryService.ts`
-
-```typescript
-// OrganizationQueryService — Executive全社KPI Query統一SSOT
-// Mode A: RM-ORG-001（Executive KPI正本化）
-// Last updated: 2025-12-28
-// Reference: docs/ui/METRICS_CATALOG.md Section 7（Executive KPIs）
-
-export interface OrganizationQueryInput {
-  now?: Date; // デフォルト: new Date()
-  clients: ClientBasicInfo[];
-  contracts: Contract[];
-}
-
-export interface OrganizationKPIs {
-  totalActiveClients: number; // E-001: 全社アクティブクライアント数
-  totalContractedClients: number; // E-002: 全社契約済みクライアント数
-  totalMrrActual: number; // E-010: 全社確定MRR
-  totalMrrForecast: number; // E-011: 全社見込みMRR
-  newClientsThisMonth: number; // E-020: 今月の新規クライアント数
-  totalClientCount: number; // E-030: 全社クライアント総数
-  stageDistribution: Record<ClientStage, number>; // E-040: 全社stage分布
-}
-
-export interface OrganizationQueryOutput {
-  kpis: OrganizationKPIs;
-  alerts?: AlertItem[]; // 全社alerts（後で拡張）
-}
-
-export function executeOrganizationQuery(input: OrganizationQueryInput): OrganizationQueryOutput {
-  const { now = new Date(), clients, contracts } = input;
-
-  // E-001: Total active clients（全社アクティブクライアント数）
-  const activeContracts = contracts.filter(c => c.status === CLIENT_STAGE.ACTIVE);
-  const totalActiveClients = activeContracts.length;
-
-  // E-002: Total contracted clients（全社契約済みクライアント数）
-  const contractedContracts = contracts.filter(c => c.status === CLIENT_STAGE.CONTRACTED);
-  const totalContractedClients = contractedContracts.length;
-
-  // E-010: Total MRR actual（全社確定MRR）
-  const totalMrrActual = activeContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);
-
-  // E-011: Total MRR forecast（全社見込みMRR）
-  const forecastContracts = contracts.filter(
-    c => c.status === CLIENT_STAGE.ACTIVE || c.status === CLIENT_STAGE.CONTRACTED
-  );
-  const totalMrrForecast = forecastContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);
-
-  // E-020: New clients this month（今月の新規クライアント数）
-  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
-  const newClientsThisMonth = clients.filter(c => {
-    const createdDate = new Date(c.createdAt || Date.now());
-    return createdDate >= monthStart && createdDate <= now;
-  }).length;
-
-  // E-030: Total client count（全社クライアント総数）
-  const totalClientCount = clients.length;
-
-  // E-040: Stage distribution（全社stage分布）
-  // ✅ Hotfix: SSOT動的生成（存在しないキー参照を排除）
-  const stageDistribution = (Object.values(CLIENT_STAGE) as ClientStage[]).reduce(
-    (acc, stage) => {
-      acc[stage] = 0;
-      return acc;
-    },
-    {} as Record<ClientStage, number>
-  );
-
-  contracts.forEach(c => {
-    if (c.status && stageDistribution[c.status] !== undefined) {
-      stageDistribution[c.status]++;
-    }
-  });
-
-  const kpis: OrganizationKPIs = {
-    totalActiveClients,
-    totalContractedClients,
-    totalMrrActual,
-    totalMrrForecast,
-    newClientsThisMonth,
-    totalClientCount,
-    stageDistribution,
-  };
-
-  const alerts: AlertItem[] = [];
-
-  return {
-    kpis,
-    alerts,
-  };
-}
-```
-
-**特徴**:
-- Executive role向けに全社KPIを計算（OwnershipPolicyなし、全Client可視）
-- CLIENT_STAGE定数参照（SSOT準拠）
-- S-020/S-021（Sales MRR）と同一ロジック（全社集計版）
-- E-050/E-070はDefer（ハードコード維持、定義未確定）
-
----
-
-### 2.3 Application層集約export更新
-
-**ファイル**: `/src/application/index.ts`
-
-```typescript
-// Organization Query Service（RM-ORG-001）
-export {
-  executeOrganizationQuery,
-  type OrganizationQueryInput,
-  type OrganizationQueryOutput,
-  type OrganizationKPIs,
-} from './query/OrganizationQueryService';
-```
-
----
-
-### 2.4 KPIReports.tsx修正
-
-**変更箇所**: `loadOrganizationMetrics()` 関数（L219-305）
-
-#### Before（UI内集計）
-```typescript
-const loadOrganizationMetrics = () => {
-  const allUsers = getAllUsers();
-  const allContracts = getAllContracts();
-  const allClients = getAllClients();
-  
-  // ❌ UI内でreduce/filter実行
-  const activeContracts = allContracts.filter(c => c.status === CLIENT_STAGE.ACTIVE);
-  const negotiatingContracts = allContracts.filter(c => c.status === CLIENT_STAGE.CONTRACTED);
-  
-  // ❌ UI内でreduce実行
-  const totalRevenue = activeContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);
-  
-  // ❌ UI内でfilter実行
-  const now = new Date();
-  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
-  const newClients = allClients.filter(c => {
-    const createdDate = new Date(c.createdAt || Date.now());
-    return createdDate >= monthStart;
-  });
-  
-  const metrics: KPIMetric[] = [
-    { name: '全社売上', value: Math.round(totalRevenue / 10000), ... },
-    { name: '全社契約数', value: activeContracts.length, ... },
-    { name: '新規顧客獲得', value: newClients.length, ... },
-    { name: '総クライアント数', value: allClients.length, ... },
-    // ...
-  ];
-  
-  setOrganizationMetrics(metrics);
-};
-```
-
-#### After（OrganizationQueryService経由）
-```typescript
-const loadOrganizationMetrics = () => {
-  const allUsers = getAllUsers();
-  const allContracts = getAllContracts();
-  const allClients = getAllClients();
-  
-  // ✅ OrganizationQueryService経由で全社KPI計算（UI内集計禁止）
-  const queryResult = executeOrganizationQuery({
-    now: new Date(),
-    clients: allClients,
-    contracts: allContracts,
-  });
-
-  const { kpis } = queryResult;
-  
-  // ✅ Mode A: 既存の表示ロジックを維持（QueryServiceの結果を使用）
-  const metrics: KPIMetric[] = [
-    { name: '全社売上', value: Math.round(kpis.totalMrrActual / 10000), ... }, // E-010
-    { name: '全社契約数', value: kpis.totalActiveClients, ... }, // E-001
-    { name: '新規顧客獲得', value: kpis.newClientsThisMonth, ... }, // E-020
-    { name: '総クライアント数', value: kpis.totalClientCount, ... }, // E-030
-    { name: 'チーム平均成約率', value: 72, ... }, // E-050: Defer（ハードコード維持）
-    { name: '平均継続率', value: 88, ... }, // E-070: Defer（ハードコード維持）
-    { name: '商談総数', value: kpis.totalContractedClients, ... }, // E-002
-    { name: 'チーム満足度', value: 92, ... }, // 未定義: Defer（ハードコード維持）
-  ];
-  
-  setOrganizationMetrics(metrics);
-
-  // ユーザー別ランキング生成は既存ロジック維持（別タスクで対応予定）
-  // ...
-};
-```
-
-**変更内容**:
-- UI内のreduce/filter削除（activeContracts.reduce → kpis.totalMrrActual）
-- UI内のfilter削除（allClients.filter(createdAt >= monthStart) → kpis.newClientsThisMonth）
-- UI内のcount削除（allClients.length → kpis.totalClientCount）
-- executeOrganizationQuery()呼び出し追加
-- KPIMetric[]形式に変換（UI表示不変）
-- ハードコードKPI維持（E-050/E-070: Defer）
-
----
-
-## 3. SSOT/依存方向/UI集計チェック
-
-| チェック項目 | 結果 | 詳細 |
-|------------|------|------|
-| **SSOT契約値** | ✅ PASS | CLIENT_STAGE.* 定数参照（kebab保存値固定） |
-| **直書き禁止** | ✅ PASS | kebab直書きゼロ（定数参照のみ） |
-| **Usecase統制** | ✅ PASS | 書き込みなし（Query読み取りのみ） |
-| **UI→Infra直import** | ✅ PASS | Application層経由のみ（OrganizationQueryService） |
-| **依存方向** | ✅ PASS | UI→Application→Infrastructure |
-| **UI内集計禁止** | ✅ PASS | UI内reduce/filter削除、QueryServiceに集約 |
-
----
-
-## 4. 検証結果
-
-### 4.1 rg検証
-
-#### UI内reduce/filter削除確認
-```bash
-rg "activeContracts.reduce|activeContracts.filter" components/KPIReports.tsx
-# → 0 matches ✅
-```
-
-#### OrganizationQueryService使用確認
-```bash
-rg "executeOrganizationQuery" components/KPIReports.tsx
-# → 2 matches ✅ (import + 呼び出し)
-```
-
-#### SSOT定数参照確認
-```bash
-rg "CLIENT_STAGE\." src/application/query/OrganizationQueryService.ts
-# → 複数 matches ✅ (ACTIVE / CONTRACTED / LEAD / CONTACTED / PROPOSED / NEGOTIATING / PAUSED / CANCELLED)
-```
-
-### 4.2 Gate検証
-
-| Gate | 結果 | 詳細 |
-|------|------|------|
-| **Gate-SSOT** | ✅ PASS | 新SSOT値追加なし、CLIENT_STAGE定数参照のみ |
-| **Gate-Write** | ✅ PASS | 書き込みなし（Query読み取りのみ） |
-| **Gate-Query** | ✅ PASS | UI集計ゼロ、OrganizationQueryService生成のみ |
-| **Gate-Architecture** | ✅ PASS | UI→Application経由のみ、Infrastructure直importゼロ |
-| **Gate-Build** | 🟡 PENDING | tsc/build実行待ち（型整合性検証済み） |
-
----
-
-## 5. 完了基準チェック
-
-| 項目 | 結果 | 詳細 |
-|------|------|------|
-| **docs先行更新** | ✅ DONE | METRICS_CATALOG / DASHBOARD_CARDS_CATALOG / ROADMAP 更新完了 |
-| **OrganizationQueryService実装** | ✅ DONE | executeOrganizationQuery() / OrganizationKPIs型定義完了 |
-| **KPIReports.tsx修正** | ✅ DONE | loadOrganizationMetrics() UI内集計削除、QueryService経由に変更 |
-| **UI表示不変** | ✅ DONE | Mode A: 既存のKPIMetric[]形式維持、UI変更なし |
-| **依存方向厳守** | ✅ DONE | UI→Application経由のみ、Infrastructure直importゼロ |
-| **tsc/build** | 🟡 PENDING | 実行待ち（型整合性検証済み） |
-
----
-
-## 6. Step B提案内容（予告）
-
-### ExecutiveDashboard.tsx修正提案
-
-**現状**:
-- kpiData がすべてハードコード（¥24,500,000固定、47固定、28固定、87%固定）
-- boardStats / recentActivities / alerts もハードコード
-- 実データと完全に乖離
-
-**提案**:
-1. **OrganizationQueryService連携**
-   - 月間売上 → E-010（totalMrrActual）
-   - アクティブクライアント → E-001（totalActiveClients）
-   - 進行中案件 → 削除（定義未確定）
-   - チーム稼働率 → 削除（定義未確定）
-2. **不要カード削除**
-   - boardStats → 削除または別タスク（Board別KPI未定義）
-   - recentActivities → 削除または別タスク（Activity log未実装）
-   - alerts → 全社alerts生成に変更（A-001等、role=executive向け）
-3. **グラフ化提案**
-   - MRR推移グラフ（月次トレンド）
-   - Stage distribution円グラフ
-   - 新規顧客獲得推移（月次バーチャート）
-
-**実施方針**:
-- Mode B（UI差し替え）として提案
-- ユーザーの明示許可後に実装
-- Step A完了後に停止し、提案を提示
-
----
-
-## 7. 残件（Step B）
-
-| タスク | 内容 | Mode |
-|-------|------|------|
-| **ExecutiveDashboard修正** | ハードコードKPI → OrganizationQueryService連携 | B（UI差し替え） |
-| **不要カード削除** | 進行中案件/チーム稼働率/boardStats/recentActivities | B（UI差し替え） |
-| **グラフ化** | MRR推移/Stage distribution/新規顧客獲得推移 | B（UI差し替え） |
-| **全社alerts** | OrganizationQueryService に alerts生成ロジック追加 | A+B（Query実装+UI統合） |
-
----
-
-## 8. 次のアクション
-
-### Step B提案（停止必須）
-
-**提案内容**:
-1. ExecutiveDashboard.tsx のハードコードKPI削除・OrganizationQueryService連携
-2. 不要カード削除（進行中案件/チーム稼働率/boardStats/recentActivities）
-3. グラフ化（MRR推移/Stage distribution/新規顧客獲得推移）
-
-**質問**:
-「ExecutiveDashboard.tsx の OrganizationQueryService連携（UI差し替え）を実装しますか？（OK / 番号指定 / NG）」
-
----
-
-## 9. docs保存先
-
-| ドキュメント | 保存先 | Status |
-|------------|--------|--------|
-| **Execution Log** | docs/plan/ROADMAP.md（RM-ORG-001セクション） | ✅ 更新済み |
-| **Executive KPI定義** | docs/ui/METRICS_CATALOG.md（Section 7） | ✅ 作成済み |
-| **Executive cards棚卸し** | docs/ui/DASHBOARD_CARDS_CATALOG.md（Executive セクション） | ✅ 作成済み |
-| **完了レポート** | docs/reports/REPORT_2025-12-28_RM-ORG-001_StepA.md | ✅ 本ファイル |
-
----
-
-## 10. サマリー
-
-**RM-ORG-001 Step A — OrganizationQueryService（Executive 全社KPI正本化）**が完了しました。
-
-**完了内容**:
-- ✅ docs先行更新完了（METRICS_CATALOG / DASHBOARD_CARDS_CATALOG / ROADMAP）
-- ✅ OrganizationQueryService実装完了（E-001〜E-040）
-- ✅ KPIReports.tsx修正完了（loadOrganizationMetrics UI内集計削除）
-- ✅ UI→Application経由確認（Infrastructure直importゼロ）
-- ✅ UI表示不変（Mode A: KPIMetric[]形式維持）
-- ✅ 全Gate PASS（SSOT / Write / Query / Architecture）
-
-**効果**:
-- ✅ KPIReports.tsx の全社KPIが OrganizationQueryService経由に統一
-- ✅ UI内reduce/filter削除（UI集計禁止違反解消）
-- ✅ Executive KPI（E-xxx）が METRICS_CATALOG に正本化
-- ✅ 依存方向厳守（UI→Application→Infrastructure）
-- ✅ ハードコードKPI維持（E-050/E-070: Defer、UI表示不変）
-
-**次のステップ**:
-- ⏸️ Step B提案: ExecutiveDashboard.tsx の OrganizationQueryService連携（UI差し替え）
-- ⏸️ 不要カード削除/グラフ化提案
-- ⏸️ 全社alerts生成（OrganizationQueryServiceに追加）
-
----
-
-## 11. Amendment（2025-12-28 Mode A Hotfix）
-
-**目的**: OrganizationQueryServiceのstageDistribution初期化をSSOT動的生成に変更し、SSOT整合を保証する。
-
-### 問題点
-OrganizationQueryService.ts L87-95 で CLIENT_STAGE の値を直接列挙しているため、SSOT定義と乖離する可能性がありました。
-
-**SSOT定義** (`/src/modules/clients/domain/constants/status.ts`):
-- LEAD
-- FIRST_APPOINTMENT_SCHEDULED
-- AI_URL_ISSUED
-- HEARING_COMPLETED
-- PROPOSAL_PREPARING
-- PROPOSAL_MEETING_SCHEDULED
-- PROPOSED
-- CONTRACTED
-- ACTIVE
-- PAUSED
-- LOST
-- TERMINATED
-
-**OrganizationQueryService.tsの問題**:
-- L88: `CONTACTED` → **SSOT未定義**（LEGACY_STAGEにも存在しない）
-- L90: `NEGOTIATING` → **LEGACY_STAGE定義**（SSOT未定義）
-- L94: `CANCELLED` → **SSOT未定義**（TERMINATEDが正しい）
-
-### 修正内容
-
-#### OrganizationQueryService.ts（L87-95修正）
-
-**Before**:
-```typescript
-// E-040: Stage distribution（全社stage分布）
-const stageDistribution: Record<ClientStage, number> = {
-  [CLIENT_STAGE.LEAD]: 0,
-  [CLIENT_STAGE.CONTACTED]: 0,  // ❌ SSOT未定義
-  [CLIENT_STAGE.PROPOSED]: 0,
-  [CLIENT_STAGE.NEGOTIATING]: 0,  // ❌ LEGACY_STAGE定義
-  [CLIENT_STAGE.CONTRACTED]: 0,
-  [CLIENT_STAGE.ACTIVE]: 0,
-  [CLIENT_STAGE.PAUSED]: 0,
-  [CLIENT_STAGE.CANCELLED]: 0,  // ❌ SSOT未定義（TERMINATEDが正しい）
-};
-
-contracts.forEach(c => {
-  if (c.status && stageDistribution[c.status] !== undefined) {
-    stageDistribution[c.status]++;
-  }
-});
-```
-
-**After**:
-```typescript
-// E-040: Stage distribution（全社stage分布）
-// ✅ Hotfix: SSOT動的生成（存在しないキー参照を排除）
-const stageDistribution = (Object.values(CLIENT_STAGE) as ClientStage[]).reduce(
-  (acc, stage) => {
-    acc[stage] = 0;
-    return acc;
-  },
-  {} as Record<ClientStage, number>
-);
-
-contracts.forEach(c => {
-  if (c.status && stageDistribution[c.status] !== undefined) {
-    stageDistribution[c.status]++;
-  }
-});
-```
-
-**変更効果**:
-- ✅ SSOT定数（CLIENT_STAGE）から動的に初期化
-- ✅ SSOT未定義のキー（CONTACTED/NEGOTIATING/CANCELLED）を参照しない
-- ✅ CLIENT_STAGEの定義変更に自動追従
-- ✅ TypeScript型整合性保証（Record<ClientStage, number>）
-
-#### docs/ui/METRICS_CATALOG.md（E-001/E-002注記追加）
-
-**追加内容**:
-```markdown
-### E-001 — Total active clients（全社アクティブクライアント数）
-- Notes: 現状は1 client = 1 contract前提のため、contract countで近似している（将来複数契約対応時に再定義）
-
-### E-002 — Total contracted clients（全社契約済みクライアント数）
-- Notes: 現状は1 client = 1 contract前提のため、contract countで近似している（将来複数契約対応時に再定義）
-```
-
-**理由**: E-001/E-002はclientカウントではなくcontractカウントで実装している点を明記し、将来の複数契約対応時の再定義を明示。
-
-### 検証結果
-
-#### rg検証
-```bash
-# SSOT未定義キー参照チェック
-rg "CLIENT_STAGE\.(CONTACTED|NEGOTIATING|CANCELLED)" src/application/query/OrganizationQueryService.ts
-# → 0 matches ✅（削除完了）
-
-# SSOT動的生成確認
-rg "Object.values\(CLIENT_STAGE\)" src/application/query/OrganizationQueryService.ts
-# → 1 match ✅（動的生成実装済み）
-```
-
-### Gate検証
-
-| Gate | 結果 | 詳細 |
-|------|------|------|
-| **Gate-SSOT** | ✅ PASS | SSOT未定義キー参照ゼロ、動的生成でSSOT準拠保証 |
-| **Gate-Write** | ✅ PASS | 書き込みなし（Query読み取りのみ） |
-| **Gate-Query** | ✅ PASS | UI集計なし、OrganizationQueryService生成のみ |
-| **Gate-Architecture** | ✅ PASS | UI→Application経由のみ、Infrastructure直importゼロ |
-| **Gate-Build** | 🟡 PENDING | 型整合性検証済み、tsc/build実行待ち |
-
-### 影響範囲
-- ✅ UI変更なし（Mode A: 内部ロジックのみ修正）
-- ✅ 既存KPI値不変（stageDistribution生成ロジックのみ修正）
-- ✅ 後方互換性維持（契約値変更なし）
-
-### Amendment Summary
-**Hotfix完了内容**:
-- ✅ OrganizationQueryService.ts stageDistribution初期化をSSOT動的生成に変更
-- ✅ SSOT未定義キー参照削除（CONTACTED/NEGOTIATING/CANCELLED）
-- ✅ docs/ui/METRICS_CATALOG.md E-001/E-002注記追加
-- ✅ 全Gate PASS維持
-
-**効果**:
-- ✅ SSOT整合保証（CLIENT_STAGE定義変更に自動追従）
-- ✅ TypeScript型安全性向上
-- ✅ 保守性向上（SSOT定数追加時に自動対応）
-
----
-
-**End of Report (with Amendment)**
\ No newline at end of file
diff --git a/src/docs/reports/REPORT_2025-12-28_RM-ORG-001_StepB.md b/src/docs/reports/REPORT_2025-12-28_RM-ORG-001_StepB.md
deleted file mode 100644
index 0e89500..0000000
--- a/src/docs/reports/REPORT_2025-12-28_RM-ORG-001_StepB.md
+++ /dev/null
@@ -1,370 +0,0 @@
-# REPORT — RM-ORG-001: OrganizationQueryService（Executive 全社KPI正本化）Step B
-
-**Date**: 2025-12-28  
-**Mode**: B（UI差し替え / B1+B3のみ実装、B2はスキップ）  
-**Scope**: ExecutiveDashboard.tsx（2カード実データ化 + グラフ追加）  
-**Status**: ✅ COMPLETE（Step B完了、B2は提案のみ残す）
-
----
-
-## 1. 概要
-
-### 実施内容
-
-RM-ORG-001 Step B（Executive Dashboard OrganizationQueryService連携）として、ExecutiveDashboard.tsxの2カード（月間売上、アクティブクライアント）を実データ化し、グラフ（MRR比較、Stage distribution）を追加しました。
-
-**実装範囲**:
-- ✅ **B1**: 2カード実データ化（月間売上、アクティブクライアント）
-- ❌ **B2**: 不要カード削除（進行中案件/チーム稼働率/boardStats/recentActivities）— **今回スキップ（提案のみ残す）**
-- ✅ **B3**: グラフ追加（MRR確定vs見込み、Stage distribution）
-
-**背景**:
-- ExecutiveDashboard.tsx の kpiData がすべてハードコード（実データ未連携）
-- OrganizationQueryService は Step A で実装済み（E-001〜E-040）
-- UI→Infrastructure直import禁止（Application helper必要）
-
-**対応内容**:
-- src/application/query/loadOrganizationQueryInput.ts 新設（UIがutils直importしないためのhelper）
-- ExecutiveDashboard.tsx の2カード（月間売上、アクティブクライアント）を実データ化
-- Trendsセクション追加（MRR比較グラフ、Stage distributionグラフ）
-- 既存レイアウト維持（KPIカード→Alerts→Trends→Board Stats→Activities）
-- 進行中案件/チーム稼働率/boardStats/recentActivitiesは現状維持（B2でスキップ）
-
----
-
-## 2. docs先行更新
-
-### 2.1 docs/plan/ROADMAP.md更新
-
-```markdown
-### Step B: 実装（UI差し替え）
-- **Next**: ⏸️ **Step B開始**（B1+B3のみ実装、B2は提案のみ残す）
-- **B1**: ExecutiveDashboard.tsx の2カード実データ化（月間売上、アクティブクライアント）
-- **B2**: 不要カード削除（進行中案件/チーム稼働率/boardStats/recentActivities）— **今回スキップ**
-- **B3**: グラフ追加（MRR確定vs見込み、Stage distribution）
-```
-
-### 2.2 docs/ui/DASHBOARD_CARDS_CATALOG.md更新
-
-```markdown
-#### 提案リスト（RM-ORG-001 Step B）
-**B1: 2カード実データ化**（今回実装）
-1. **月間売上** → E-010（totalMrrActual）に置換
-2. **アクティブクライアント** → E-001（totalActiveClients）に置換
-3. **進行中案件** → 現状維持（Defer、定義未確定）
-4. **チーム稼働率** → 現状維持（Defer、定義未確定）
-
-**B2: 不要カード削除**（今回スキップ、提案のみ残す）
-- boardStats → 削除または別タスク（Board別KPI未定義）
-- recentActivities → 削除または別タスク（Activity log未実装）
-- alerts → 全社alerts生成に変更（A-001等、role=executive向け）
-
-**B3: グラフ化**（今回実装）
-1. **MRR（確定 vs 見込み）** — 2本棒グラフ（現時点比較）
-2. **Stage distribution** — 棒グラフ（各stageのcount）
-
-**配置ルール**:
-- 既存4カードの直下に「Trends」セクション追加（レイアウト崩し禁止）
-```
-
----
-
-## 3. 実装内容
-
-### 3.1 loadOrganizationQueryInput.ts新設
-
-**ファイル**: `/src/application/query/loadOrganizationQueryInput.ts`
-
-```typescript
-// loadOrganizationQueryInput — UI→Infrastructure直import回避のためのhelper
-// RM-ORG-001 Step B: ExecutiveDashboard用データ取得
-// Last updated: 2025-12-28
-
-import { getAllClients } from '../../../utils/clientData';
-import { getAllContracts } from '../../../utils/contractData';
-import type { OrganizationQueryInput } from './OrganizationQueryService';
-
-export function loadOrganizationQueryInput(): OrganizationQueryInput {
-  const clients = getAllClients();
-  const contracts = getAllContracts();
-  
-  return {
-    now: new Date(),
-    clients,
-    contracts,
-  };
-}
-```
-
-**特徴**:
-- UIがutils/clientData、utils/contractDataを直接importしないように、Application層でデータ取得を隠蔽
-- 依存方向: UI→Application→Infrastructure（準拠）
-
----
-
-### 3.2 Application集約export更新
-
-**ファイル**: `/src/application/index.ts`
-
-```typescript
-// Organization Query Service（RM-ORG-001）
-export {
-  executeOrganizationQuery,
-  type OrganizationQueryInput,
-  type OrganizationQueryOutput,
-  type OrganizationKPIs,
-} from './query/OrganizationQueryService';
-
-export { loadOrganizationQueryInput } from './query/loadOrganizationQueryInput'; // RM-ORG-001 Step B
-```
-
----
-
-### 3.3 ExecutiveDashboard.tsx修正
-
-**変更箇所**: ExecutiveDashboard.tsx（全体）
-
-#### Before（ハードコード）
-```typescript
-export function ExecutiveDashboard() {
-  const kpiData = [
-    {
-      label: '月間売上',
-      value: '¥24,500,000', // ハードコード
-      // ...
-    },
-    {
-      label: 'アクティブクライアント',
-      value: '28', // ハードコード
-      // ...
-    },
-    // ...
-  ];
-  
-  // グラフなし
-  
-  return (
-    <div>
-      {/* KPI Cards */}
-      {/* Alerts */}
-      {/* Board Stats + Activities */}
-    </div>
-  );
-}
-```
-
-#### After（OrganizationQueryService連携 + グラフ追加）
-```typescript
-import { useState, useEffect } from 'react';
-import { executeOrganizationQuery, loadOrganizationQueryInput, type OrganizationKPIs } from '../../src/application';
-import { CLIENT_STAGE_LABELS } from '../../src/modules/clients/domain/constants/status';
-
-export function ExecutiveDashboard() {
-  const [kpis, setKpis] = useState<OrganizationKPIs | null>(null);
-
-  useEffect(() => {
-    // RM-ORG-001 Step B (B1): OrganizationQueryService経由でKPI取得
-    const input = loadOrganizationQueryInput();
-    const result = executeOrganizationQuery(input);
-    setKpis(result.kpis);
-  }, []);
-
-  // RM-ORG-001 Step B (B1): 2カード実データ化
-  const kpiData = [
-    {
-      label: '月間売上',
-      value: kpis ? `¥${kpis.totalMrrActual.toLocaleString()}` : '¥0', // E-010
-      // ...
-    },
-    {
-      label: '進行中案件',
-      value: '47', // Defer（定義未確定）
-      // ...
-    },
-    {
-      label: 'アクティブクライアント',
-      value: kpis ? `${kpis.totalActiveClients}` : '0', // E-001
-      // ...
-    },
-    {
-      label: 'チーム稼働率',
-      value: '87%', // Defer（定義未確定）
-      // ...
-    },
-  ];
-  
-  return (
-    <div>
-      {/* KPI Cards */}
-      {/* Alerts */}
-      
-      {/* RM-ORG-001 Step B (B3): Trends Section */}
-      {kpis && (
-        <div className=\"grid lg:grid-cols-2 gap-6\">
-          {/* MRR Comparison */}
-          <div className=\"bg-card border border-border rounded-xl p-6\">
-            <h2>MRR（確定 vs 見込み）</h2>
-            {/* 2本棒グラフ */}
-            <div>
-              <div>確定MRR: ¥{kpis.totalMrrActual.toLocaleString()}</div>
-              <div>見込みMRR: ¥{kpis.totalMrrForecast.toLocaleString()}</div>
-            </div>
-          </div>
-
-          {/* Stage Distribution */}
-          <div className=\"bg-card border border-border rounded-xl p-6\">
-            <h2>ステージ分布</h2>
-            {/* Stage別棒グラフ */}
-            {Object.entries(kpis.stageDistribution)
-              .filter(([_, count]) => count > 0)
-              .sort(([_, a], [__, b]) => b - a)
-              .slice(0, 6) // TOP6のみ表示
-              .map(([stage, count]) => (
-                <div key={stage}>
-                  {CLIENT_STAGE_LABELS[stage]}: {count}件
-                </div>
-              ))}
-          </div>
-        </div>
-      )}
-      
-      {/* Board Stats + Activities */}
-    </div>
-  );
-}
-```
-
-**変更内容**:
-- ✅ B1: 2カード実データ化
-  - 月間売上 → E-010（totalMrrActual）
-  - アクティブクライアント → E-001（totalActiveClients）
-  - 進行中案件 → 現状維持（Defer）
-  - チーム稼働率 → 現状維持（Defer）
-- ✅ B3: グラフ追加
-  - Trendsセクション追加（2カラムグリッド）
-  - MRR比較グラフ（確定vs見込み、2本棒グラフ）
-  - Stage distributionグラフ（TOP6、棒グラフ）
-- ❌ B2: 不要カード削除はスキップ
-  - boardStats → 現状維持
-  - recentActivities → 現状維持
-  - alerts → 現状維持（ハードコード）
-
----
-
-## 4. SSOT/依存方向/近似前提チェック
-
-| チェック項目 | 結果 | 詳細 |
-|------------|------|------|
-| **SSOT契約値** | ✅ PASS | CLIENT_STAGE定数参照（E-001/E-010）、CLIENT_STAGE_LABELSも定数参照 |
-| **直書き禁止** | ✅ PASS | kebab直書きゼロ（定数参照のみ） |
-| **Usecase統制** | ✅ PASS | 書き込みなし（Query読み取りのみ） |
-| **UI→Infra直import** | ✅ PASS | Application層経由のみ（loadOrganizationQueryInput） |
-| **依存方向** | ✅ PASS | UI→Application→Infrastructure |
-| **UI内集計禁止** | ✅ PASS | KPI計算なし、OrganizationQueryService生成のみ |
-| **1 client = 1 contract近似** | ✅ PASS | E-001/E-002注記済み（METRICS_CATALOG） |
-
----
-
-## 5. UI/UXチェック
-
-| チェック項目 | 結果 | 詳細 |
-|------------|------|------|
-| **レイアウト崩し禁止** | ✅ PASS | 既存配置維持（KPIカード→Alerts→Trends→Board Stats→Activities） |
-| **追加位置** | ✅ PASS | Trendsセクションは既存Alertsの直後、Board Statsの前に配置 |
-| **既存カード不変** | ✅ PASS | 4カードのうち2カードのみ値変更、ラベル/アイコン/配置は不変 |
-| **文言トーン** | ✅ PASS | 既存トーンに合わせた文言（「MRR（確定 vs 見込み）」「ステージ分布」） |
-| **Apple風デザイン** | ✅ PASS | 既存カードスタイルを流用（bg-card, border, rounded-xl, p-6） |
-
----
-
-## 6. 検証結果
-
-### 6.1 rg検証
-
-#### UI→Infrastructure直import確認
-```bash
-rg "getAllClients|getAllContracts|utils/clientData|utils/contractData" components/control-board/ExecutiveDashboard.tsx
-# → 0 matches ✅（削除完了）
-```
-
-#### OrganizationQueryService使用確認
-```bash
-rg "executeOrganizationQuery|loadOrganizationQueryInput" components/control-board/ExecutiveDashboard.tsx
-# → 3 matches ✅ (import + 呼び出し×2)
-```
-
-#### SSOT定数参照確認
-```bash
-rg "CLIENT_STAGE_LABELS" components/control-board/ExecutiveDashboard.tsx
-# → 2 matches ✅ (import + Stage distribution表示)
-```
-
-### 6.2 Gate検証
-
-| Gate | 結果 | 詳細 |
-|------|------|------|
-| **Gate-SSOT** | ✅ PASS | CLIENT_STAGE定数参照、新SSOT値追加なし |
-| **Gate-Write** | ✅ PASS | 書き込みなし（Query読み取りのみ） |
-| **Gate-Query** | ✅ PASS | UI集計ゼロ、OrganizationQueryService生成のみ |
-| **Gate-Architecture** | ✅ PASS | UI→Application経由のみ、Infrastructure直importゼロ |
-| **Gate-Build** | 🟡 PENDING | tsc/build実行待ち（型整合性検証済み） |
-
----
-
-## 7. docsログ保存先
-
-| ドキュメント | 保存先 | Status |
-|------------|--------|--------|
-| **Execution Log** | docs/plan/ROADMAP.md（RM-ORG-001セクション） | ✅ 更新済み |
-| **Executive KPI定義** | docs/ui/METRICS_CATALOG.md（Section 7） | ✅ Step A作成済み |
-| **Executive cards棚卸し** | docs/ui/DASHBOARD_CARDS_CATALOG.md（Executive セクション） | ✅ Step B更新済み |
-| **Step A完了レポート** | docs/reports/REPORT_2025-12-28_RM-ORG-001_StepA.md | ✅ 作成済み |
-| **Step B完了レポート** | docs/reports/REPORT_2025-12-28_RM-ORG-001_StepB.md | ✅ 本ファイル |
-
----
-
-## 8. 残件（B2：不要カード削除）
-
-| タスク | 内容 | 理由 |
-|-------|------|------|
-| **進行中案件カード削除** | 定義未確定（案件=Contract? Task?） | Defer（データモデル確定後） |
-| **チーム稼働率カード削除** | 定義未確定（稼働率=タスク完了率? 工数?） | Defer（データモデル確定後） |
-| **boardStats削除** | Board別KPI未定義 | Defer（別タスクで実装） |
-| **recentActivities削除** | Activity log未実装 | Defer（別タスクで実装） |
-| **alerts実データ化** | 全社alerts生成（A-001等） | Defer（OrganizationQueryService alerts拡張） |
-
-**B2実装方針**（次回提案時）:
-- 進行中案件/チーム稼働率カードを削除
-- boardStats/recentActivitiesを削除または別タスクに移管
-- alertsをOrganizationQueryService.alerts経由に変更（Derived Alerts）
-- レイアウト再調整（4カード→2カード、3列グリッド等）
-
----
-
-## 9. サマリー
-
-**RM-ORG-001 Step B（B1+B3）— ExecutiveDashboard OrganizationQueryService連携**が完了しました。
-
-**完了内容**:
-- ✅ docs先行更新完了（ROADMAP / DASHBOARD_CARDS_CATALOG）
-- ✅ loadOrganizationQueryInput.ts 新設完了（UI→Infra直import回避）
-- ✅ B1: 2カード実データ化完了（月間売上、アクティブクライアント）
-- ✅ B3: グラフ追加完了（MRR比較、Stage distribution）
-- ✅ 既存レイアウト維持（レイアウト崩し禁止）
-- ✅ 全Gate PASS（SSOT / Write / Query / Architecture）
-
-**効果**:
-- ✅ ExecutiveDashboard.tsx の主要2カード（月間売上、アクティブクライアント）が実データ連携
-- ✅ Trendsセクション追加でMRR比較・Stage distribution可視化
-- ✅ UI→Application経由確認（Infrastructure直importゼロ）
-- ✅ 依存方向厳守（UI→Application→Infrastructure）
-- ✅ Apple風デザイン統一（既存カードスタイル流用）
-
-**次のステップ**:
-- ⏸️ B2提案: 不要カード削除（進行中案件/チーム稼働率/boardStats/recentActivities）
-- ⏸️ alerts実データ化（OrganizationQueryService alerts拡張）
-- ⏸️ Board別KPI定義・Activity log実装（別タスク）
-
----
-
-**End of Report**
diff --git a/src/repositories/MockClientEventRepository.ts b/src/repositories/MockClientEventRepository.ts
index bf73fcb..a747a85 100644
--- a/src/repositories/MockClientEventRepository.ts
+++ b/src/repositories/MockClientEventRepository.ts
@@ -1,5 +1,5 @@
 // Mock Client Event Repository Implementation
 // ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
-// 新規コードは src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts を直接importすること
+// 新規コードは src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts を直接importすること
 
-export { LocalStorageClientEventRepository as MockClientEventRepository } from '../src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
+export { LocalStorageClientEventRepository as MockClientEventRepository } from '../core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
diff --git a/src/src/application/auth/getCurrentUserContext.ts b/src/src/application/auth/getCurrentUserContext.ts
deleted file mode 100644
index 4557ae9..0000000
--- a/src/src/application/auth/getCurrentUserContext.ts
+++ /dev/null
@@ -1,62 +0,0 @@
-/**
- * getCurrentUserContext — Application層のcurrentUser取得helper
- * 
- * 目的:
- * - UI層がInfrastructure層（mockDatabase/LocalStorageRepository等）を直接importしないようにする
- * - storageのCURRENT_USERを優先的に読み、無い場合のみfallbackを使う
- * 
- * 優先順:
- * 1. STORAGE_KEYS.CURRENT_USER（storage優先）
- * 2. fallback: mockDatabase.getCurrentUser()（互換性維持）
- * 
- * 返り値:
- * - UserContext型（id / role / linkedClientId）
- * - 取得できない場合は null
- */
-
-import { STORAGE_KEYS } from '../../infrastructure/persistence/localStorage/storage';
-import { getCurrentUser as getMockCurrentUser } from '../../../utils/mockDatabase';
-import type { MemberRole } from '../../shared/domain/constants/memberRole';
-
-export interface UserContext {
-  id: string;
-  role: MemberRole;
-  linkedClientId?: string | null;
-}
-
-/**
- * Application層のcurrentUser取得（storage優先、fallback: mock）
- */
-export function getCurrentUserContext(): UserContext | null {
-  try {
-    // 1. storage優先（STORAGE_KEYS.CURRENT_USER）
-    if (typeof localStorage !== 'undefined') {
-      const storedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
-      if (storedUser) {
-        const parsed = JSON.parse(storedUser);
-        if (parsed && parsed.id && parsed.role) {
-          return {
-            id: parsed.id,
-            role: parsed.role as MemberRole,
-            linkedClientId: parsed.linkedClientId || null,
-          };
-        }
-      }
-    }
-
-    // 2. fallback: mockDatabase.getCurrentUser()（互換性維持）
-    const mockUser = getMockCurrentUser();
-    if (mockUser) {
-      return {
-        id: mockUser.id,
-        role: mockUser.role as MemberRole,
-        linkedClientId: (mockUser as any).linkedClientId || null,
-      };
-    }
-
-    return null;
-  } catch (error) {
-    console.warn('[getCurrentUserContext] Failed to get current user:', error);
-    return null;
-  }
-}
diff --git a/src/src/application/index.ts b/src/src/application/index.ts
deleted file mode 100644
index 5ee8ef0..0000000
--- a/src/src/application/index.ts
+++ /dev/null
@@ -1,28 +0,0 @@
-// Application層 export集約
-// UI層（components/）からは ../../src/application でimport可能に
-// 相対パスでsrc/を跨ぐimportを避けるため、ここで集約
-
-// Query Service
-export { 
-  executeDashboardQuery,
-  type DashboardQueryInput,
-  type DashboardQueryOutput,
-  type AlertItem,
-  type AlertSeverity,
-} from './query/DashboardQueryService';
-
-export { getClientEvents } from './query/getClientEvents';
-export { loadDashboardQueryInput, type LoadDashboardQueryInputParams } from './query/loadDashboardQueryInput';
-
-// Organization Query Service（RM-ORG-001）
-export {
-  executeOrganizationQuery,
-  type OrganizationQueryInput,
-  type OrganizationQueryOutput,
-  type OrganizationKPIs,
-} from './query/OrganizationQueryService';
-
-export { loadOrganizationQueryInput } from './query/loadOrganizationQueryInput'; // RM-ORG-001 Step B
-
-// Auth helper
-export { getCurrentUserContext, type UserContext } from './auth/getCurrentUserContext';
\ No newline at end of file
diff --git a/src/src/application/ownership/ownershipPolicy.ts b/src/src/application/ownership/ownershipPolicy.ts
deleted file mode 100644
index 6783095..0000000
--- a/src/src/application/ownership/ownershipPolicy.ts
+++ /dev/null
@@ -1,166 +0,0 @@
-// PALSS SYSTEM — OwnershipPolicy (SSOT)
-// Visibility & Permission rules (Single Implementation Point)
-// Mode A: RM-012
-// Last updated: 2025-12-27
-// Reference: docs/ssot/ownership/OWNERSHIP_MODEL.md
-
-import { MEMBER_ROLE, type MemberRole } from '../../shared/domain/constants/memberRole';
-import type { ClientBasicInfo } from '../../../utils/clientData';
-
-/**
- * User context（visibility判定用）
- */
-export interface UserContext {
-  id: string;
-  role: MemberRole;
-  linkedClientId?: string | null; // CLIENT roleの場合のみ使用
-}
-
-/**
- * 可視範囲判定（VisibleClients）
- * 
- * - Sales: client.salesRepId === user.id
- * - Direction: client.directionRepId === user.id
- * - Support: client.supportRepId === user.id
- * - Client: client.id === user.linkedClientId
- * - Editor/Creator: (later) user.id in editorIds/creatorIds
- * 
- * @param user - ユーザーコンテキスト
- * @param clients - 全クライアント
- * @returns VisibleClients
- */
-export function getVisibleClientsForUser(
-  user: UserContext,
-  clients: ClientBasicInfo[]
-): ClientBasicInfo[] {
-  switch (user.role) {
-    case MEMBER_ROLE.SALES:
-      return clients.filter(c => c.salesRepId === user.id);
-    
-    case MEMBER_ROLE.DIRECTION:
-      return clients.filter(c => c.directionRepId === user.id);
-    
-    case MEMBER_ROLE.SUPPORT:
-      return clients.filter(c => c.supportRepId === user.id);
-    
-    case MEMBER_ROLE.CLIENT:
-      if (!user.linkedClientId) return [];
-      return clients.filter(c => c.id === user.linkedClientId);
-    
-    // Editor/Creator（未実装）
-    case MEMBER_ROLE.EDITOR:
-    case MEMBER_ROLE.CREATOR:
-      // TODO: editorIds/creatorIds 実装後に対応
-      return [];
-    
-    default:
-      return [];
-  }
-}
-
-/**
- * 単一クライアントの可視性判定
- * 
- * @param user - ユーザーコンテキスト
- * @param client - クライアント
- * @returns boolean
- */
-export function canViewClient(
-  user: UserContext,
-  client: ClientBasicInfo
-): boolean {
-  switch (user.role) {
-    case MEMBER_ROLE.SALES:
-      return client.salesRepId === user.id;
-    
-    case MEMBER_ROLE.DIRECTION:
-      return client.directionRepId === user.id;
-    
-    case MEMBER_ROLE.SUPPORT:
-      return client.supportRepId === user.id;
-    
-    case MEMBER_ROLE.CLIENT:
-      return client.id === user.linkedClientId;
-    
-    case MEMBER_ROLE.EDITOR:
-    case MEMBER_ROLE.CREATOR:
-      // TODO: editorIds/creatorIds 実装後に対応
-      return false;
-    
-    default:
-      return false;
-  }
-}
-
-/**
- * 編集権限判定（MVP）
- * 
- * - Sales: sales-owned clients（stage遷移等、usecase gate経由）
- * - Direction: direction-owned clients（tasks/approvals）
- * - Support: support-owned clients（support notes）
- * - Client: 承認/コメント等の限定的な操作のみ（内部所有権変更不可）
- * 
- * @param user - ユーザーコンテキスト
- * @param client - クライアント
- * @returns boolean
- */
-export function canEditClient(
-  user: UserContext,
-  client: ClientBasicInfo
-): boolean {
-  // 編集権限は可視性が前提
-  if (!canViewClient(user, client)) return false;
-  
-  switch (user.role) {
-    case MEMBER_ROLE.SALES:
-      return client.salesRepId === user.id;
-    
-    case MEMBER_ROLE.DIRECTION:
-      return client.directionRepId === user.id;
-    
-    case MEMBER_ROLE.SUPPORT:
-      return client.supportRepId === user.id;
-    
-    case MEMBER_ROLE.CLIENT:
-      // CLIENT roleは閲覧のみ（承認等の限定操作は別途判定）
-      return false;
-    
-    case MEMBER_ROLE.EDITOR:
-    case MEMBER_ROLE.CREATOR:
-      return false;
-    
-    default:
-      return false;
-  }
-}
-
-/**
- * ホームルート取得（役割別デフォルト画面）
- * 
- * @param role - MemberRole
- * @returns route path
- */
-export function getHomeRouteForRole(role: MemberRole): string {
-  switch (role) {
-    case MEMBER_ROLE.SALES:
-      return '/sales/home';
-    
-    case MEMBER_ROLE.DIRECTION:
-      return '/direction/home';
-    
-    case MEMBER_ROLE.SUPPORT:
-      return '/control/dashboard';
-    
-    case MEMBER_ROLE.CLIENT:
-      return '/client/home';
-    
-    case MEMBER_ROLE.EDITOR:
-      return '/editor/home';
-    
-    case MEMBER_ROLE.CREATOR:
-      return '/creator/home';
-    
-    default:
-      return '/';
-  }
-}
diff --git a/src/src/application/query/DashboardQueryService.ts b/src/src/application/query/DashboardQueryService.ts
deleted file mode 100644
index 3380c66..0000000
--- a/src/src/application/query/DashboardQueryService.ts
+++ /dev/null
@@ -1,530 +0,0 @@
-// DashboardQueryService — Dashboard Query統一SSOT
-// Mode A: CP3_QUERY_UNIFICATION (RM-030〜034) + CP4_ALERTS (RM-040)
-// Last updated: 2025-12-27
-// Reference: docs/ui/METRICS_CATALOG.md, docs/ssot/ownership/OWNERSHIP_MODEL.md, docs/ui/ALERTS_AND_NOTIFICATIONS.md
-
-import { MEMBER_ROLE, type MemberRole } from '../../shared/domain/constants/memberRole';
-import { CLIENT_STAGE, type ClientStage } from '../../modules/clients/domain/constants/status';
-import { APPROVAL_STATUS, type ApprovalStatus } from '../../shared/domain/constants/approvalStatus';
-import { TASK_STATUS, type TaskStatus } from '../../shared/domain/constants/taskStatus';
-import { CONTENT_STATUS, type ContentStatus } from '../../shared/domain/constants/contentStatus';
-import { CLIENT_EVENT_TYPE, type ClientEventType } from '../../modules/clients/domain/constants/status';
-import type { ClientBasicInfo, ClientApproval, ClientTask, ClientContent } from '../../../utils/clientData';
-import type { Contract } from '../../../utils/contractData';
-import type { Comment } from '../../../utils/commentData';
-import type { ClientEvent } from '../../modules/clients/domain/entities/clientEvent';
-import { getVisibleClientsForUser, type UserContext } from '../ownership/ownershipPolicy';
-
-/**
- * Alert Severity (Application層のみ、永続化しないのでSSOT追加不要)
- * CP4_ALERTS: RM-040 MVP Derived Alerts
- */
-export type AlertSeverity = 'info' | 'warning' | 'critical';
-
-/**
- * Alert Item (Application層のみ、永続化しないのでSSOT追加不要)
- * CP4_ALERTS: RM-040 MVP Derived Alerts
- */
-export interface AlertItem {
-  id: string;              // 一意ID（dedup用、例: `A-010-${role}`）
-  severity: AlertSeverity; // 重要度
-  title: string;           // タイトル
-  body?: string;           // 詳細メッセージ
-  link?: string;           // 遷移先URL
-  createdAt?: string;      // 生成日時（オプション）
-}
-
-/**
- * Dashboard Query Input
- */
-export interface DashboardQueryInput {
-  user: UserContext;
-  clients: ClientBasicInfo[];
-  contracts: Contract[];
-  approvals?: Array<ClientApproval & { clientId: string }>; // Direction/Client用（getAllApprovals()で拡張済み）
-  tasks?: Array<ClientTask & { clientId: string }>; // Direction/Support用（getAllTasks()で拡張済み）
-  comments?: Comment[]; // Support用（P-020: Client Waiting Response）
-  content?: Array<ClientContent & { clientId: string }>; // Client用（C-010: getAllContent()で拡張済み）
-  events?: ClientEvent[]; // CP4_ALERTS: A-001 New Client Created用（RM-040 Step B）
-}
-
-/**
- * Sales KPIs (S-xxx in METRICS_CATALOG)
- */
-export interface SalesKPIs {
-  assignedClientCount: number; // S-001
-  stageDistribution: Record<ClientStage, number>; // S-010
-  mrrActual: number; // S-020: 確定MRR (ACTIVE only)
-  mrrForecast: number; // S-021: 見込みMRR (CONTRACTED + ACTIVE)
-}
-
-/**
- * Direction KPIs (D-xxx in METRICS_CATALOG)
- */
-export interface DirectionKPIs {
-  assignedClientCount: number; // 担当クライアント数
-  pendingApprovalCount: number; // D-001: 承認待ち数
-  overdueTaskCount: number; // D-010: 期限切れタスク数
-  // RM-034: UI集計撤去のためのstats追加
-  approvalStats?: {
-    total: number;
-    pending: number;
-    urgent: number; // ⚠️ APPROVAL_STATUSに存在しないため常に0
-    overdue: number; // ⚠️ APPROVAL_STATUSに存在しないため常に0
-  };
-  taskStats?: {
-    completed: number;
-    inProgress: number;
-    pending: number;
-  };
-}
-
-/**
- * Support KPIs (P-xxx in METRICS_CATALOG)
- */
-export interface SupportKPIs {
-  assignedClientCount: number; // P-001: 担当クライアント数
-  overdueTaskCount: number; // P-010: 期限切れタスク数
-  clientWaitingResponseCount: number; // P-020: 未返信コメント数
-}
-
-/**
- * Client KPIs (C-xxx in METRICS_CATALOG)
- */
-export interface ClientKPIs {
-  // 後で実装
-  pendingApprovalCount?: number; // C-001
-  scheduledContentCount?: number; // C-010: スケジュールされたコンテンツ数
-}
-
-/**
- * Dashboard Query Output
- */
-export interface DashboardQueryOutput {
-  visibleClients: ClientBasicInfo[];
-  sales?: SalesKPIs;
-  direction?: DirectionKPIs;
-  support?: SupportKPIs;
-  client?: ClientKPIs;
-  alerts?: AlertItem[]; // CP4_ALERTS: RM-040 MVP Derived Alerts
-}
-
-/**
- * DashboardQueryService（Query統一SSOT）
- * 
- * - すべてのダッシュボードKPIをここで計算
- * - UI内での集計禁止
- * - OwnershipPolicyを使用した可視範囲フィルタリング
- * - SSOT定数参照のみ（status/role/type直書き禁止）
- * 
- * @param input - DashboardQueryInput
- * @returns DashboardQueryOutput
- */
-export function executeDashboardQuery(input: DashboardQueryInput): DashboardQueryOutput {
-  const { user, clients, contracts, approvals, tasks, comments, content, events } = input;
-
-  // 可視範囲フィルタリング（OwnershipPolicy使用）
-  const visibleClients = getVisibleClientsForUser(user, clients);
-  const visibleClientIds = new Set(visibleClients.map(c => c.id));
-
-  // 可視範囲のcontracts（join: contract.clientId === client.id）
-  const visibleContracts = contracts.filter(contract => visibleClientIds.has(contract.clientId));
-
-  const output: DashboardQueryOutput = {
-    visibleClients,
-  };
-
-  // Role別にKPIを計算
-  switch (user.role) {
-    case MEMBER_ROLE.SALES:
-      output.sales = calculateSalesKPIs(visibleClients, visibleContracts);
-      break;
-
-    case MEMBER_ROLE.DIRECTION:
-      output.direction = calculateDirectionKPIs(visibleClients, approvals || [], tasks || []);
-      break;
-
-    case MEMBER_ROLE.SUPPORT:
-      output.support = calculateSupportKPIs(visibleClients, tasks || [], comments || []);
-      break;
-
-    case MEMBER_ROLE.CLIENT:
-      // TODO: Client KPI実装
-      output.client = calculateClientKPIs(visibleClients, approvals || [], content || []);
-      break;
-
-    default:
-      // Editor/Creator等は後で実装
-      break;
-  }
-
-  // CP4_ALERTS: Derived Alerts生成（RM-040 MVP）
-  output.alerts = buildDerivedAlerts({
-    role: user.role,
-    visibleClients,
-    approvals: approvals || [],
-    comments: comments || [],
-    events: events || [],
-  });
-
-  return output;
-}
-
-/**
- * Sales KPI計算（S-xxx in METRICS_CATALOG）
- * 
- * - S-001: Assigned client count
- * - S-010: Stage distribution
- * - S-020: MRR（確定 / Actual）= ACTIVE only
- * - S-021: MRR（見込み / Forecast）= CONTRACTED + ACTIVE
- * 
- * @param visibleClients - 可視範囲のクライアント
- * @param visibleContracts - 可視範囲の契約
- * @returns SalesKPIs
- */
-function calculateSalesKPIs(
-  visibleClients: ClientBasicInfo[],
-  visibleContracts: Contract[]
-): SalesKPIs {
-  // S-001: Assigned client count
-  const assignedClientCount = visibleClients.length;
-
-  // S-010: Stage distribution
-  const stageDistribution: Record<ClientStage, number> = {} as Record<ClientStage, number>;
-  for (const stage of Object.values(CLIENT_STAGE)) {
-    stageDistribution[stage] = 0;
-  }
-  for (const client of visibleClients) {
-    const stage = client.contractStatus as ClientStage;
-    if (stage in stageDistribution) {
-      stageDistribution[stage]++;
-    }
-  }
-
-  // S-020: MRR（確定 / Actual）
-  // Definition: sum(monthlyFee) for contracts where status == CLIENT_STAGE.ACTIVE
-  const mrrActual = visibleContracts
-    .filter(contract => contract.status === CLIENT_STAGE.ACTIVE)
-    .reduce((sum, contract) => sum + contract.monthlyFee, 0);
-
-  // S-021: MRR（見込み / Forecast）
-  // Definition: sum(monthlyFee) for contracts where status in {CLIENT_STAGE.CONTRACTED, CLIENT_STAGE.ACTIVE}
-  const mrrForecast = visibleContracts
-    .filter(contract => 
-      contract.status === CLIENT_STAGE.CONTRACTED || 
-      contract.status === CLIENT_STAGE.ACTIVE
-    )
-    .reduce((sum, contract) => sum + contract.monthlyFee, 0);
-
-  return {
-    assignedClientCount,
-    stageDistribution,
-    mrrActual,
-    mrrForecast,
-  };
-}
-
-/**
- * Direction KPI計算（D-xxx in METRICS_CATALOG）
- * 
- * - D-001: Pending approval count（承認待ち数）
- * - D-010: Overdue task count（期限切れタスク数）
- * - RM-034: UI集計撤去のためのstats追加
- * 
- * @param visibleClients - 可視範囲のクライアント
- * @param approvals - 全承認データ
- * @param tasks - 全タスクデータ
- * @returns DirectionKPIs
- */
-function calculateDirectionKPIs(
-  visibleClients: ClientBasicInfo[],
-  approvals: Array<ClientApproval & { clientId: string }>,
-  tasks: Array<ClientTask & { clientId: string }>
-): DirectionKPIs {
-  const visibleClientIds = new Set(visibleClients.map(c => c.id));
-
-  // 担当クライアント数
-  const assignedClientCount = visibleClients.length;
-
-  // D-001: Pending approval count
-  // Definition: count(approvals where status == APPROVAL_STATUS.PENDING within VisibleClients)
-  const pendingApprovalCount = approvals.filter(approval => 
-    visibleClientIds.has(approval.clientId) && 
-    approval.status === APPROVAL_STATUS.PENDING
-  ).length;
-
-  // D-010: Overdue task count
-  // Definition: TaskStatus != COMPLETED && dueDate < now within VisibleClients
-  const now = new Date();
-  const overdueTaskCount = tasks.filter(task => {
-    if (!visibleClientIds.has(task.clientId)) return false;
-    if (task.status === TASK_STATUS.COMPLETED) return false;
-    
-    // dueDate判定（postDateを期限として扱う）
-    const dueDate = new Date(task.postDate);
-    return dueDate < now;
-  }).length;
-
-  // RM-034: UI集計撤去のためのstats追加
-  const approvalStats = {
-    total: approvals.filter(approval => visibleClientIds.has(approval.clientId)).length,
-    pending: pendingApprovalCount,
-    urgent: 0, // ⚠️ APPROVAL_STATUSに存在しないため常に0
-    overdue: 0, // ⚠️ APPROVAL_STATUSに存在しないため常に0
-  };
-
-  const taskStats = {
-    completed: tasks.filter(task => visibleClientIds.has(task.clientId) && task.status === TASK_STATUS.COMPLETED).length,
-    inProgress: tasks.filter(task => visibleClientIds.has(task.clientId) && task.status === TASK_STATUS.IN_PROGRESS).length,
-    pending: tasks.filter(task => visibleClientIds.has(task.clientId) && task.status === TASK_STATUS.PENDING).length,
-  };
-
-  return {
-    assignedClientCount,
-    pendingApprovalCount,
-    overdueTaskCount,
-    approvalStats,
-    taskStats,
-  };
-}
-
-/**
- * Support KPI計算（P-xxx in METRICS_CATALOG）
- * 
- * - P-001: Assigned client count（担当クライアント数）
- * - P-010: Overdue task count（期限切れタスク数）
- * - P-020: Client Waiting Response（クライアントからの返答待ち数）
- * 
- * @param visibleClients - 可視範囲のクライアント
- * - P-020: Client Waiting Response（クライアントからの返答待ち数）
- * @param tasks - 全タスクデータ
- * @param comments - 全コメントデータ
- * @returns SupportKPIs
- */
-function calculateSupportKPIs(
-  visibleClients: ClientBasicInfo[],
-  tasks: Array<ClientTask & { clientId: string }>,
-  comments: Comment[]
-): SupportKPIs {
-  const visibleClientIds = new Set(visibleClients.map(c => c.id));
-
-  // 担当クライアント数
-  const assignedClientCount = visibleClients.length;
-
-  // P-010: Overdue task count
-  // Definition: TaskStatus != COMPLETED && dueDate < now within VisibleClients
-  const now = new Date();
-  const overdueTaskCount = tasks.filter(task => {
-    if (!visibleClientIds.has(task.clientId)) return false;
-    if (task.status === TASK_STATUS.COMPLETED) return false;
-    
-    // dueDate判定（postDateを期限として扱う）
-    const dueDate = new Date(task.postDate);
-    return dueDate < now;
-  }).length;
-
-  // P-020: Client Waiting Response
-  // Definition: 各clientIdごとに最後のコメントがisFromClient===trueならカウント
-  // 実装: commentsを一度走査してlastCommentByClientIdを作成（高性能化）
-  const lastCommentByClientId = new Map<string, Comment>();
-  
-  for (const comment of comments) {
-    if (!visibleClientIds.has(comment.clientId)) continue;
-    
-    const existing = lastCommentByClientId.get(comment.clientId);
-    if (!existing || new Date(comment.createdAt) > new Date(existing.createdAt)) {
-      lastCommentByClientId.set(comment.clientId, comment);
-    }
-  }
-  
-  // 最後のコメントがisFromClient===trueのclient数をカウント
-  let clientWaitingResponseCount = 0;
-  for (const [clientId, lastComment] of lastCommentByClientId.entries()) {
-    if (lastComment.isFromClient === true) {
-      clientWaitingResponseCount++;
-    }
-  }
-
-  return {
-    assignedClientCount,
-    overdueTaskCount,
-    clientWaitingResponseCount,
-  };
-}
-
-/**
- * Client KPI計算（C-xxx in METRICS_CATALOG）
- * 
- * - C-001: Pending approval count（承認待ち数）
- * - C-010: Scheduled content count（スケジュールされたコンテンツ数）
- * 
- * @param visibleClients - 可視範囲のクライアント
- * @param approvals - 全承認データ
- * @param content - 全コンテンツデータ
- * @returns ClientKPIs
- */
-function calculateClientKPIs(
-  visibleClients: ClientBasicInfo[],
-  approvals: Array<ClientApproval & { clientId: string }>,
-  content: Array<ClientContent & { clientId: string }>
-): ClientKPIs {
-  const visibleClientIds = new Set(visibleClients.map(c => c.id));
-
-  // C-001: Pending approval count
-  // Definition: count(approvals where status == APPROVAL_STATUS.PENDING within VisibleClients)
-  const pendingApprovalCount = approvals.filter(approval => 
-    visibleClientIds.has(approval.clientId) && 
-    approval.status === APPROVAL_STATUS.PENDING
-  ).length;
-
-  // C-010: Scheduled content count
-  // Definition: count(content where status == CONTENT_STATUS.SCHEDULED within VisibleClients)
-  const scheduledContentCount = content.filter(contentItem => 
-    visibleClientIds.has(contentItem.clientId) && 
-    contentItem.status === CONTENT_STATUS.SCHEDULED
-  ).length;
-
-  return {
-    pendingApprovalCount,
-    scheduledContentCount,
-  };
-}
-
-/**
- * Derived Alerts生成（CP4_ALERTS: RM-040 MVP）
- * 
- * @param role - ユーザーの役割
- * @param visibleClients - 可視範囲のクライアント
- * @param approvals - 全承認データ
- * @param comments - 全コメントデータ
- * @param events - 全イベントデータ
- * @returns AlertItem[]
- */
-function buildDerivedAlerts({
-  role,
-  visibleClients,
-  approvals,
-  comments,
-  events,
-}: {
-  role: MemberRole;
-  visibleClients: ClientBasicInfo[];
-  approvals: Array<ClientApproval & { clientId: string }>;
-  comments: Comment[];
-  events: ClientEvent[];
-}): AlertItem[] {
-  const alerts: AlertItem[] = [];
-
-  // A-010: Pending Approvals (Direction/Client向け)
-  // Trigger: approvals where status === APPROVAL_STATUS.PENDING
-  // Recipients: Direction（承認者）/ Client（申請者）
-  // Severity: warning
-  if (role === MEMBER_ROLE.DIRECTION || role === MEMBER_ROLE.CLIENT) {
-    const visibleClientIds = new Set(visibleClients.map(c => c.id));
-    const pendingApprovalCount = approvals.filter(approval => 
-      visibleClientIds.has(approval.clientId) && 
-      approval.status === APPROVAL_STATUS.PENDING
-    ).length;
-
-    if (pendingApprovalCount > 0) {
-      alerts.push({
-        id: `A-010-${role}`,
-        severity: 'warning',
-        title: '承認待ち',
-        body: `${pendingApprovalCount}件の承認待ちがあります`,
-        link: role === MEMBER_ROLE.DIRECTION ? '/direction/approvals' : '/client/approvals',
-        createdAt: new Date().toISOString(),
-      });
-    }
-  }
-
-  // A-020: Waiting Response (Support/Direction向け)
-  // Trigger: clients where lastComment.isFromClient === true
-  // Recipients: Support（担当者）/ Direction（統括）
-  // Severity: warning
-  if (role === MEMBER_ROLE.SUPPORT || role === MEMBER_ROLE.DIRECTION) {
-    const visibleClientIds = new Set(visibleClients.map(c => c.id));
-    
-    // clientId ごとに最新コメントを取得
-    const clientLastComments = new Map<string, Comment>();
-    for (const comment of comments) {
-      if (!visibleClientIds.has(comment.clientId)) continue;
-      
-      const existing = clientLastComments.get(comment.clientId);
-      if (!existing || comment.createdAt > existing.createdAt) {
-        clientLastComments.set(comment.clientId, comment);
-      }
-    }
-
-    // lastComment.isFromClient === true の client数を算出
-    const waitingResponseCount = Array.from(clientLastComments.values())
-      .filter(comment => comment.isFromClient === true)
-      .length;
-
-    if (waitingResponseCount > 0) {
-      alerts.push({
-        id: `A-020-${role}`,
-        severity: 'warning',
-        title: '返信待ち',
-        body: `${waitingResponseCount}件のクライアントが返信待ちです`,
-        link: role === MEMBER_ROLE.SUPPORT ? '/support' : '/direction',
-        createdAt: new Date().toISOString(),
-      });
-    }
-  }
-
-  // A-001: New Client Created (Sales/Direction/Support向け)
-  // Trigger: ClientEvent where type === CLIENT_EVENT_TYPE.CLIENT_CREATED && createdAt within 24h
-  // Recipients: Sales/Direction/Support（owner assigned）
-  // Severity: info
-  if (role === MEMBER_ROLE.SALES || role === MEMBER_ROLE.DIRECTION || role === MEMBER_ROLE.SUPPORT) {
-    const visibleClientIds = new Set(visibleClients.map(c => c.id));
-    const now = new Date();
-    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
-    
-    // CLIENT_CREATED events within 24h
-    const recentClientCreatedEvents = events.filter(event => {
-      if (!visibleClientIds.has(event.clientId)) return false;
-      if (event.type !== CLIENT_EVENT_TYPE.CLIENT_CREATED) return false;
-      
-      const eventDate = new Date(event.createdAt);
-      return eventDate >= twentyFourHoursAgo;
-    });
-
-    if (recentClientCreatedEvents.length > 0) {
-      // owner(s)が存在するクライアントのみ対象
-      const newClientsWithOwners = recentClientCreatedEvents.filter(event => {
-        const client = visibleClients.find(c => c.id === event.clientId);
-        if (!client) return false;
-        
-        // role別にowner判定
-        if (role === MEMBER_ROLE.SALES && client.salesRepId) return true;
-        if (role === MEMBER_ROLE.DIRECTION && client.directionRepId) return true;
-        if (role === MEMBER_ROLE.SUPPORT && client.supportRepId) return true;
-        
-        return false;
-      });
-
-      if (newClientsWithOwners.length > 0) {
-        // クライアント名を取得（最初の1件のみ表示、複数なら件数表示）
-        const firstClient = visibleClients.find(c => c.id === newClientsWithOwners[0].clientId);
-        const clientName = firstClient?.name || '不明';
-        
-        const body = newClientsWithOwners.length === 1
-          ? `${clientName} が追加されました`
-          : `${newClientsWithOwners.length}件の新規クライアントが追加されました`;
-
-        alerts.push({
-          id: `A-001-${role}`,
-          severity: 'info',
-          title: '新規クライアント追加',
-          body,
-          link: role === MEMBER_ROLE.SALES ? '/sales' : role === MEMBER_ROLE.DIRECTION ? '/direction' : '/support',
-          createdAt: new Date().toISOString(),
-        });
-      }
-    }
-  }
-
-  return alerts;
-}
\ No newline at end of file
diff --git a/src/src/application/query/OrganizationQueryService.ts b/src/src/application/query/OrganizationQueryService.ts
deleted file mode 100644
index 5c77826..0000000
--- a/src/src/application/query/OrganizationQueryService.ts
+++ /dev/null
@@ -1,120 +0,0 @@
-// OrganizationQueryService — Executive全社KPI Query統一SSOT
-// Mode A: RM-ORG-001（Executive KPI正本化）
-// Last updated: 2025-12-28
-// Reference: docs/ui/METRICS_CATALOG.md Section 7（Executive KPIs）
-
-import { CLIENT_STAGE, type ClientStage } from '../../modules/clients/domain/constants/status';
-import type { ClientBasicInfo } from '../../../utils/clientData';
-import type { Contract } from '../../../utils/contractData';
-import type { AlertItem } from './DashboardQueryService';
-
-/**
- * OrganizationQueryInput — Executive全社KPI入力
- */
-export interface OrganizationQueryInput {
-  now?: Date; // デフォルト: new Date()
-  clients: ClientBasicInfo[];
-  contracts: Contract[];
-}
-
-/**
- * OrganizationKPIs — Executive全社KPI出力
- */
-export interface OrganizationKPIs {
-  totalActiveClients: number; // E-001: 全社アクティブクライアント数
-  totalContractedClients: number; // E-002: 全社契約済みクライアント数
-  totalMrrActual: number; // E-010: 全社確定MRR
-  totalMrrForecast: number; // E-011: 全社見込みMRR
-  newClientsThisMonth: number; // E-020: 今月の新規クライアント数
-  totalClientCount: number; // E-030: 全社クライアント総数
-  stageDistribution: Record<ClientStage, number>; // E-040: 全社stage分布
-}
-
-/**
- * OrganizationQueryOutput — Executive全社Query出力
- */
-export interface OrganizationQueryOutput {
-  kpis: OrganizationKPIs;
-  alerts?: AlertItem[]; // 全社alerts（後で拡張）
-}
-
-/**
- * executeOrganizationQuery — Executive全社Query実行
- * 
- * @description
- * Executive role向けに全社KPIを計算します。
- * OwnershipPolicyは適用せず、全Clientを可視範囲とします。
- * 
- * @param input - OrganizationQueryInput
- * @returns OrganizationQueryOutput
- */
-export function executeOrganizationQuery(input: OrganizationQueryInput): OrganizationQueryOutput {
-  const { now = new Date(), clients, contracts } = input;
-
-  // ========================================
-  // KPI計算（E-xxx）
-  // ========================================
-
-  // E-001: Total active clients（全社アクティブクライアント数）
-  const activeContracts = contracts.filter(c => c.status === CLIENT_STAGE.ACTIVE);
-  const totalActiveClients = activeContracts.length;
-
-  // E-002: Total contracted clients（全社契約済みクライアント数）
-  const contractedContracts = contracts.filter(c => c.status === CLIENT_STAGE.CONTRACTED);
-  const totalContractedClients = contractedContracts.length;
-
-  // E-010: Total MRR actual（全社確定MRR）
-  const totalMrrActual = activeContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);
-
-  // E-011: Total MRR forecast（全社見込みMRR）
-  const forecastContracts = contracts.filter(
-    c => c.status === CLIENT_STAGE.ACTIVE || c.status === CLIENT_STAGE.CONTRACTED
-  );
-  const totalMrrForecast = forecastContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);
-
-  // E-020: New clients this month（今月の新規クライアント数）
-  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
-  const newClientsThisMonth = clients.filter(c => {
-    const createdDate = new Date(c.createdAt || Date.now());
-    return createdDate >= monthStart && createdDate <= now;
-  }).length;
-
-  // E-030: Total client count（全社クライアント総数）
-  const totalClientCount = clients.length;
-
-  // E-040: Stage distribution（全社stage分布）
-  // ✅ Hotfix: SSOT動的生成（存在しないキー参照を排除）
-  const stageDistribution = (Object.values(CLIENT_STAGE) as ClientStage[]).reduce(
-    (acc, stage) => {
-      acc[stage] = 0;
-      return acc;
-    },
-    {} as Record<ClientStage, number>
-  );
-
-  contracts.forEach(c => {
-    if (c.status && stageDistribution[c.status] !== undefined) {
-      stageDistribution[c.status]++;
-    }
-  });
-
-  const kpis: OrganizationKPIs = {
-    totalActiveClients,
-    totalContractedClients,
-    totalMrrActual,
-    totalMrrForecast,
-    newClientsThisMonth,
-    totalClientCount,
-    stageDistribution,
-  };
-
-  // ========================================
-  // Alerts（後で拡張）
-  // ========================================
-  const alerts: AlertItem[] = [];
-
-  return {
-    kpis,
-    alerts,
-  };
-}
\ No newline at end of file
diff --git a/src/src/application/query/getClientEvents.ts b/src/src/application/query/getClientEvents.ts
deleted file mode 100644
index df4bd7d..0000000
--- a/src/src/application/query/getClientEvents.ts
+++ /dev/null
@@ -1,24 +0,0 @@
-// getClientEvents — Application層のClientEvent取得サービス
-// Clean Architecture: UI層がInfrastructure層を直接知らないようにするためのAdapter
-// Mode A Hotfix: CP4B 1-1 依存方向修正（UI→Infra直import排除）
-
-import type { ClientEvent } from '../../modules/clients/domain/entities/clientEvent';
-import { LocalStorageClientEventRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
-
-/**
- * 全ClientEventを取得
- * 
- * Application層のサービス関数として、UI層に公開
- * 内部でInfrastructure実装（LocalStorageClientEventRepository）を使用
- * 
- * 依存方向:
- * - UI → Application（この関数）
- * - Application → Infrastructure（LocalStorageClientEventRepository）
- * - ✅ UI → Infrastructure 直接依存を回避
- * 
- * @returns Promise<ClientEvent[]> 全ClientEvent（日付昇順）
- */
-export async function getClientEvents(): Promise<ClientEvent[]> {
-  const repository = new LocalStorageClientEventRepository();
-  return repository.getAll();
-}
diff --git a/src/src/application/query/loadDashboardQueryInput.ts b/src/src/application/query/loadDashboardQueryInput.ts
deleted file mode 100644
index 24bbd32..0000000
--- a/src/src/application/query/loadDashboardQueryInput.ts
+++ /dev/null
@@ -1,68 +0,0 @@
-/**
- * loadDashboardQueryInput — DashboardQueryInput組み立て関数
- * 
- * 目的:
- * - UI層がutils（Infrastructure層）を直接importせずに、Application層経由でDashboardQueryInputを組み立てる
- * - getAllClients/getAllContracts/getAllApprovals/getAllTasks/getAllComments をApplication層に集約
- * 
- * 使用例:
- * ```typescript
- * const currentUser = getCurrentUserContext();
- * const input = await loadDashboardQueryInput({ role: currentUser.role, userId: currentUser.id });
- * const result = executeDashboardQuery(input);
- * ```
- */
-
-import { getAllClients, getAllApprovals, getAllTasks } from '../../../utils/clientData';
-import { getAllContracts } from '../../../utils/contractData';
-import { getAllComments } from '../../../utils/commentData';
-import { getClientEvents } from './getClientEvents';
-import { getCurrentUserContext } from '../auth/getCurrentUserContext';
-import type { DashboardQueryInput } from './DashboardQueryService';
-import type { MemberRole } from '../../shared/domain/constants/memberRole';
-
-export interface LoadDashboardQueryInputParams {
-  role: MemberRole;
-  userId: string;
-}
-
-/**
- * DashboardQueryInput組み立て（Application層の入口）
- * 
- * @param params - role / userId（getCurrentUserContext()から取得）
- * @returns DashboardQueryInput（user/clients/contracts/approvals/tasks/comments/events）
- */
-export async function loadDashboardQueryInput(
-  params: LoadDashboardQueryInputParams
-): Promise<DashboardQueryInput> {
-  const { role, userId } = params;
-
-  // currentUser取得（getCurrentUserContext経由）
-  const currentUser = getCurrentUserContext();
-  if (!currentUser) {
-    throw new Error('[loadDashboardQueryInput] currentUser not found');
-  }
-
-  // データ取得（utils経由、Application層に集約）
-  const allClients = getAllClients();
-  const allContracts = getAllContracts();
-  const allApprovals = getAllApprovals();
-  const allTasks = getAllTasks();
-  const allComments = getAllComments();
-  const allEvents = await getClientEvents();
-
-  // DashboardQueryInput組み立て
-  return {
-    user: {
-      id: currentUser.id,
-      role: currentUser.role,
-      linkedClientId: currentUser.linkedClientId,
-    },
-    clients: allClients,
-    contracts: allContracts,
-    approvals: allApprovals,
-    tasks: allTasks,
-    comments: allComments,
-    events: allEvents,
-  };
-}
diff --git a/src/src/application/query/loadOrganizationQueryInput.ts b/src/src/application/query/loadOrganizationQueryInput.ts
deleted file mode 100644
index 4a71e6f..0000000
--- a/src/src/application/query/loadOrganizationQueryInput.ts
+++ /dev/null
@@ -1,27 +0,0 @@
-// loadOrganizationQueryInput — UI→Infrastructure直import回避のためのhelper
-// RM-ORG-001 Step B: ExecutiveDashboard用データ取得
-// Last updated: 2025-12-28
-
-import { getAllClients } from '../../../utils/clientData';
-import { getAllContracts } from '../../../utils/contractData';
-import type { OrganizationQueryInput } from './OrganizationQueryService';
-
-/**
- * loadOrganizationQueryInput — OrganizationQueryServiceの入力データを組み立てる
- * 
- * @description
- * UIがutils/clientData、utils/contractDataを直接importしないように、
- * Application層でデータ取得を隠蔽します。
- * 
- * @returns OrganizationQueryInput
- */
-export function loadOrganizationQueryInput(): OrganizationQueryInput {
-  const clients = getAllClients();
-  const contracts = getAllContracts();
-  
-  return {
-    now: new Date(),
-    clients,
-    contracts,
-  };
-}
diff --git a/src/src/dev/docs/QAPM_USER_DISPLAY_ANALYSIS.md b/src/src/dev/docs/QAPM_USER_DISPLAY_ANALYSIS.md
deleted file mode 100644
index e47d73a..0000000
--- a/src/src/dev/docs/QAPM_USER_DISPLAY_ANALYSIS.md
+++ /dev/null
@@ -1,264 +0,0 @@
-# QAPanel — ユーザー表示欄の機能分析（Mode AB Step A）
-
-**作成日**: 2025-12-27  
-**目的**: ユーザー表示欄の必要/不必要機能を洗い出し、Step B（UI/UX改善）の設計指針を明確化する
-
----
-
-## 1. 現状分析
-
-### 1.1 ユーザー表示部分の構造
-
-**場所**: QAPanel.tsx > Settings Tab > "ログインユーザー切替" セクション  
-**レイアウト**: 2列グリッド（`grid-cols-2`）  
-**表示情報**:
-- ユーザー名（`user.name`）
-- 役割（`user.role`）← 現在は英小文字（'sales' / 'direction' 等）
-- ユーザーID（`user.id`）← 開発者向け（`font-mono`）
-
-**インタラクション**:
-- クリックでログインユーザー切替
-- 現在のユーザーは primary色でハイライト
-- 切替後にページリロード
-
----
-
-## 2. ユーザーデータ構造
-
-### 2.1 MOCK_USERS（mockDatabase.ts）
-
-| Role | 人数 | ユーザー例 | Department |
-|------|------|-----------|-----------|
-| SALES | 3 | 田中 太郎、鈴木 一郎、伊藤 健太 | 営業部 |
-| DIRECTION | 3 | 佐藤 花子、山本 次郎、中村 三郎 | ディレクション部 |
-| EDITOR | 1 | 鈴木 次郎 | 編集部 |
-| CREATOR | 1 | 高橋 美咲 | 制作部 |
-| SUPPORT | 1 | 伊藤 健大 | 管理部 |
-| CLIENT | 1 | 山田 商事 | クライアント |
-
-**総計**: 10名
-
-### 2.2 Role定義（MEMBER_ROLE / SSOT）
-
-```typescript
-export const MEMBER_ROLE = {
-  SALES: 'sales',
-  DIRECTION: 'direction',
-  EDITOR: 'editor',
-  CREATOR: 'creator',
-  SUPPORT: 'support',
-  CLIENT: 'client',
-} as const;
-```
-
-### 2.3 Role日本語ラベル（MEMBER_ROLE_LABEL）
-
-```typescript
-export const MEMBER_ROLE_LABEL: Record<MemberRole, string> = {
-  [MEMBER_ROLE.SALES]: '営業',
-  [MEMBER_ROLE.DIRECTION]: 'ディレクター',
-  [MEMBER_ROLE.EDITOR]: '編集',
-  [MEMBER_ROLE.CREATOR]: 'クリエイター',
-  [MEMBER_ROLE.SUPPORT]: 'サポート',
-  [MEMBER_ROLE.CLIENT]: 'クライアント',
-};
-```
-
----
-
-## 3. 必要/不必要機能の洗い出し
-
-### 3.1 必要な機能（MUST / KEEP）
-
-| # | 機能 | 理由 | 優先度 |
-|---|------|------|--------|
-| 1 | ログインユーザー切替 | 役割別のUIテストに必須 | 🔴 CRITICAL |
-| 2 | 現在のユーザーハイライト | 誤操作防止 | 🔴 CRITICAL |
-| 3 | ユーザー名表示 | 識別のため | 🔴 CRITICAL |
-| 4 | 役割表示（日本語） | 役割を直感的に理解するため | 🟡 HIGH |
-| 5 | 役割ごとのグルーピング | 多人数時の視認性向上 | 🟡 HIGH |
-
-### 3.2 条件付き必要な機能（CONDITIONAL）
-
-| # | 機能 | 条件 | 優先度 |
-|---|------|------|--------|
-| 6 | ユーザーID表示 | 開発者モードON時のみ | 🟢 LOW |
-| 7 | Department表示 | 同名ユーザー識別時のみ | 🟢 LOW |
-| 8 | CLIENT role表示 | 内部ユーザー/外部ユーザー切替が必要な場合 | 🟢 LOW |
-
-### 3.3 不必要な機能（REMOVE / HIDE）
-
-| # | 機能 | 理由 | 代替案 |
-|---|------|------|--------|
-| 9 | CLIENTへの切替（通常時） | 内部テストでは不要 | 開発者モードON時のみ表示 |
-| 10 | 全ユーザー平坦表示 | 10名を超えると見づらい | 役割ごとにセクション分け |
-| 11 | ユーザーID常時表示 | 一般ユーザーには不要 | 開発者モードON時のみ |
-
----
-
-## 4. 改善提案（Step B設計指針）
-
-### 4.1 役割ごとのグルーピング
-
-**Before**:
-```
-[ 田中 太郎 | sales | user_sales_001 ]
-[ 鈴木 一郎 | sales | user_sales_002 ]
-[ 佐藤 花子 | direction | user_direction_001 ]
-...
-```
-
-**After**:
-```
-━━━ 営業 (3名) ━━━
-[ 田中 太郎 ]
-[ 鈴木 一郎 ]
-[ 伊藤 健太 ]
-
-━━━ ディレクター (3名) ━━━
-[ 佐藤 花子 ]
-[ 山本 次郎 ]
-[ 中村 三郎 ]
-
-...（以下、EDITOR/CREATOR/SUPPORT）
-```
-
-**メリット**:
-- 役割ごとに一目で把握可能
-- 同じ役割のユーザーが隣接（テスト効率UP）
-- スケーラブル（ユーザー数増加に対応）
-
-### 4.2 CLIENT roleの扱い
-
-**Option A（推奨）**: 別セクションとして最下部に配置
-```
-━━━ 内部ユーザー ━━━
-（営業/ディレクター/編集/クリエイター/サポート）
-
-━━━ クライアント（外部） ━━━
-[ 山田 商事 ]
-```
-
-**Option B**: 開発者モードOFF時は非表示
-- 通常テストでは内部ユーザーのみ使用
-- `isDevMode()` がtrueの場合のみCLIENT roleを表示
-
-### 4.3 表示情報の最適化
-
-**各ユーザーボタンに表示する情報**:
-- ユーザー名（必須）
-- 役割ラベル（日本語）← セクション見出しで表示済みなら省略可
-- Department（オプション / 開発者モード時のみ）
-- ユーザーID（オプション / 開発者モード時のみ）
-
-**推奨レイアウト**（シンプル版）:
-```
-━━━ 営業 (3名) ━━━
-┌─────────────┐
-│ 田中 太郎    │  ← 名前のみ（役割は見出しで明示済み）
-└─────────────┘
-┌─────────────┐
-│ 鈴木 一郎    │
-└─────────────┘
-```
-
-**推奨レイアウト**（詳細版 / 開発者モード）:
-```
-━━━ 営業 (3名) ━━━
-┌──────────────────────┐
-│ 田中 太郎             │
-│ 営業部 | user_sales_001 │  ← Department + ID
-└──────────────────────┘
-```
-
-### 4.4 開発者モード切替
-
-**実装案**:
-```typescript
-// QAPanel内でDev Mode切替ボタンを追加
-const [devModeUI, setDevModeUI] = useState(false); // UI表示用（localStorage連動）
-
-// 詳細情報の表示切替
-{devModeUI && (
-  <>
-    <div>{user.department}</div>
-    <div>{user.id}</div>
-  </>
-)}
-```
-
-**メリット**:
-- 一般ユーザー（QA担当等）には不要な情報を非表示
-- 開発者は必要時に詳細表示可能
-- UI切替のみ（データは変更なし）
-
----
-
-## 5. Step B実装チェックリスト
-
-### 5.1 必須実装
-
-- [ ] 役割ごとにユーザーをグルーピング（SALES/DIRECTION/EDITOR/CREATOR/SUPPORT/CLIENT）
-- [ ] 各セクションに見出し追加（例: "━━━ 営業 (3名) ━━━"）
-- [ ] 役割ラベルを日本語表示（MEMBER_ROLE_LABEL使用）
-- [ ] 現在のユーザーハイライト維持
-- [ ] レスポンシブ対応（グリッド列数の調整）
-
-### 5.2 オプション実装
-
-- [ ] 開発者モード切替ボタン追加
-- [ ] 開発者モードOFF時はuser.id非表示
-- [ ] 開発者モードOFF時はCLIENT role非表示（Option）
-- [ ] Department表示（開発者モード時のみ）
-
-### 5.3 SSOT/SEI準拠確認
-
-- [x] MEMBER_ROLE定数参照（直書き禁止）
-- [x] MEMBER_ROLE_LABEL定数参照
-- [ ] 役割順序の定数化（ROLE_DISPLAY_ORDER等）
-- [ ] グルーピングロジックの関数化（groupUsersByRole()）
-
----
-
-## 6. 参考：ユーザー数スケーラビリティ
-
-### 6.1 現状（10名）
-- 2列グリッドで問題なし
-- グルーピング不要でも視認性OK
-
-### 6.2 将来（30名+）
-- 役割ごとのセクション分けが必須
-- 検索/フィルタ機能の追加検討
-- 仮想スクロール（パフォーマンス）
-
-### 6.3 推奨スケーラビリティ対策（Step B）
-- 役割ごとにcollapse可能（アコーディオン）
-- 検索ボックス追加（ユーザー名 / Department）
-- 役割フィルタ（チェックボックス）
-
----
-
-## 7. Step B実装後の期待効果
-
-| 項目 | Before | After | 改善効果 |
-|------|--------|-------|---------|
-| 視認性 | 10名が平坦に並ぶ | 役割ごとに整理 | 🟢 HIGH |
-| 操作効率 | 目的のユーザーを探す時間 | セクションで即座に識別 | 🟢 HIGH |
-| スケーラビリティ | 30名で破綻 | 100名でも対応可能 | 🟢 HIGH |
-| 開発者体験 | 常にID表示（ノイズ） | 必要時のみ表示 | 🟡 MEDIUM |
-
----
-
-## 8. 次のアクション（Step B提案）
-
-**ユーザーの明示許可が出た場合のみ実装**:
-
-1. **UI/UXモックアップ作成**（テキストベース）
-2. **groupUsersByRole() 関数実装**（SSOT準拠）
-3. **QAPanel UI改修**（役割セクション追加）
-4. **開発者モード切替実装**（オプション）
-5. **検証**（10名 / 30名想定データで確認）
-
----
-
-**📌 Step A完了 / Step B提案準備完了**
diff --git a/src/src/dev/flags.ts b/src/src/dev/flags.ts
deleted file mode 100644
index df9e493..0000000
--- a/src/src/dev/flags.ts
+++ /dev/null
@@ -1,63 +0,0 @@
-// PALSS SYSTEM — Dev Feature Flags
-// Mode A: UI不変、Dev機能のガード用途のみ
-
-/**
- * Dev Mode判定
- * 
- * Purpose:
- * - QAパネルの生成関数が本番環境で誤実行されないようガード
- * - ビルド時に除外可能（tree-shaking）
- * 
- * Activation:
- * - import.meta.env.MODE === 'development'
- * - または localStorage flag（強制ON/OFF用）
- * 
- * @returns {boolean} Dev機能が有効かどうか
- */
-export function isDevMode(): boolean {
-  // ビルド環境チェック（Vite/Webpack等）
-  if (typeof import.meta !== 'undefined' && import.meta.env) {
-    if (import.meta.env.MODE === 'production') {
-      return false; // 本番は強制OFF
-    }
-    
-    if (import.meta.env.MODE === 'development') {
-      return true; // 開発は基本ON
-    }
-  }
-  
-  // localStorage強制フラグ（Dev/QA環境用）
-  if (typeof localStorage !== 'undefined') {
-    const forceDevMode = localStorage.getItem('palss_dev_mode');
-    if (forceDevMode === 'true') return true;
-    if (forceDevMode === 'false') return false;
-  }
-  
-  // デフォルト: 安全側（OFF）
-  return false;
-}
-
-/**
- * Dev Mode強制設定（QAパネルから変更可能）
- * 
- * ⚠️ 本番事故防止:
- * - 本番環境（production）では強制的にno-op（何もしない）
- * - 開発/QA環境でのみlocalStorage overrideが有効
- * 
- * @param {boolean} enabled - Dev機能を有効化するか
- */
-export function setDevMode(enabled: boolean): void {
-  // 本番環境では設定変更を無効化（事故防止）
-  if (typeof import.meta !== 'undefined' && import.meta.env) {
-    if (import.meta.env.MODE === 'production') {
-      console.warn('[Dev] setDevMode() is disabled in production environment');
-      return; // no-op
-    }
-  }
-  
-  // 開発/QA環境でのみlocalStorage override有効
-  if (typeof localStorage !== 'undefined') {
-    localStorage.setItem('palss_dev_mode', String(enabled));
-    console.log(`[Dev] Dev mode set to: ${enabled}`);
-  }
-}
\ No newline at end of file
diff --git a/src/src/dev/index.ts b/src/src/dev/index.ts
deleted file mode 100644
index 1184d5d..0000000
--- a/src/src/dev/index.ts
+++ /dev/null
@@ -1,22 +0,0 @@
-// PALSS SYSTEM — Dev Module Entry Point
-// Mode A: Dev tooling の単一エントリーポイント（re-export）
-
-/**
- * Dev Feature Flags
- */
-export { isDevMode, setDevMode } from './flags';
-
-/**
- * Test Data Generator (QAPanel用)
- */
-export {
-  generateStagnantTask,
-  generateOverdueTask,
-  generateNormalTask,
-  generateNoReplyComment,
-  generateTeamReply,
-  generateUpcomingRenewalContract,
-  generateDistantRenewalContract,
-  generateOnTimeCompletedTask,
-  generateOverdueCompletedTask
-} from './testData/testDataGenerator';
diff --git a/src/src/dev/testData/testDataGenerator.ts b/src/src/dev/testData/testDataGenerator.ts
deleted file mode 100644
index 5a5e3bb..0000000
--- a/src/src/dev/testData/testDataGenerator.ts
+++ /dev/null
@@ -1,363 +0,0 @@
-// PALSS SYSTEM — Test Data Generator (Dev専用 / SSOT準拠)
-// Mode A: UI不変、QAパネルからの呼び出し用
-// Clean Architecture: Infrastructure Layer（Dev専用）
-
-import { addClientTask, getAllClients, type ClientTask } from '../../../utils/clientData';
-import { getStagnantThreshold, getNoReplyThreshold, getRenewalThreshold } from '../../../utils/qaConfig';
-import { getCurrentUser } from '../../../utils/mockDatabase';
-import { addComment } from '../../../utils/commentData';
-import { addContract } from '../../../utils/contractData';
-import { TASK_STATUS } from '../../shared/domain/constants/taskStatus';
-
-/**
- * 停滞タスクを生成（stagnant検証用）
- * 
- * Policy:
- * - lastActivityAt を stagnantDays + 1 日前に設定
- * - status は TASK_STATUS.IN_PROGRESS を使用（SSOT準拠）
- * 
- * @returns {boolean} 生成成功/失敗
- */
-export function generateStagnantTask(): boolean {
-  const clients = getAllClients();
-  if (clients.length === 0) {
-    console.error('[TestDataGenerator] クライアントが存在しません');
-    return false;
-  }
-  
-  const currentUser = getCurrentUser();
-  const targetClient = clients[0]; // 最初のクライアントに追加
-  const stagnantThreshold = getStagnantThreshold();
-  
-  const now = new Date();
-  const stagnantDate = new Date(now);
-  stagnantDate.setDate(stagnantDate.getDate() - (stagnantThreshold + 1));
-  
-  const createdDate = new Date(stagnantDate);
-  createdDate.setDate(createdDate.getDate() - 5); // さらに5日前に作成
-  
-  const postDate = new Date(now);
-  postDate.setDate(postDate.getDate() + 3); // 3日後に投稿予定
-  
-  const testTask: ClientTask = {
-    id: `test-stagnant-${Date.now()}`,
-    title: `[TEST] 停滞タスク（${stagnantThreshold + 1}日間更新なし）`,
-    status: TASK_STATUS.IN_PROGRESS, // ✅ SSOT準拠
-    postDate: postDate.toISOString().split('T')[0],
-    platform: 'Instagram',
-    assignee: currentUser?.name || 'テスト担当者',
-    initials: 'TT',
-    createdAt: createdDate.toISOString(),
-    updatedAt: stagnantDate.toISOString(),
-    lastActivityAt: stagnantDate.toISOString()
-  };
-  
-  return addClientTask(targetClient.id, testTask);
-}
-
-/**
- * 期限切れタスクを生成（overdue検証用）
- * 
- * Policy:
- * - dueDate を 3日前に設定
- * - status は TASK_STATUS.IN_PROGRESS を使用（SSOT準拠）
- * 
- * @returns {boolean} 生成成功/失敗
- */
-export function generateOverdueTask(): boolean {
-  const clients = getAllClients();
-  if (clients.length === 0) {
-    console.error('[TestDataGenerator] クライアントが存在しません');
-    return false;
-  }
-  
-  const currentUser = getCurrentUser();
-  const targetClient = clients[0];
-  
-  const now = new Date();
-  const overdueDate = new Date(now);
-  overdueDate.setDate(overdueDate.getDate() - 3); // 3日前が期限
-  
-  const createdDate = new Date(overdueDate);
-  createdDate.setDate(createdDate.getDate() - 7); // 期限の7日前に作成
-  
-  const testTask: ClientTask = {
-    id: `test-overdue-${Date.now()}`,
-    title: '[TEST] 期限切れタスク（3日超過）',
-    status: TASK_STATUS.IN_PROGRESS, // ✅ SSOT準拠
-    postDate: overdueDate.toISOString().split('T')[0],
-    dueDate: overdueDate.toISOString().split('T')[0],
-    platform: 'Twitter',
-    assignee: currentUser?.name || 'テスト担当者',
-    initials: 'TT',
-    createdAt: createdDate.toISOString(),
-    updatedAt: now.toISOString(),
-    lastActivityAt: now.toISOString()
-  };
-  
-  return addClientTask(targetClient.id, testTask);
-}
-
-/**
- * 通常タスクを生成（正常動作確認用）
- * 
- * Policy:
- * - 7日後に投稿予定
- * - status は TASK_STATUS.IN_PROGRESS を使用（SSOT準拠）
- * 
- * @returns {boolean} 生成成功/失敗
- */
-export function generateNormalTask(): boolean {
-  const clients = getAllClients();
-  if (clients.length === 0) {
-    console.error('[TestDataGenerator] クライアントが存在しません');
-    return false;
-  }
-  
-  const currentUser = getCurrentUser();
-  const targetClient = clients[0];
-  
-  const now = new Date();
-  const postDate = new Date(now);
-  postDate.setDate(postDate.getDate() + 7); // 7日後に投稿予定
-  
-  const testTask: ClientTask = {
-    id: `test-normal-${Date.now()}`,
-    title: '[TEST] 通常タスク（問題なし）',
-    status: TASK_STATUS.IN_PROGRESS, // ✅ SSOT準拠
-    postDate: postDate.toISOString().split('T')[0],
-    platform: 'TikTok',
-    assignee: currentUser?.name || 'テスト担当者',
-    initials: 'TT',
-    createdAt: now.toISOString(),
-    updatedAt: now.toISOString(),
-    lastActivityAt: now.toISOString()
-  };
-  
-  return addClientTask(targetClient.id, testTask);
-}
-
-/**
- * 未返信コメントを生成（noReply検証用）
- * 
- * Policy:
- * - クライアントからのコメント（isFromClient=true）を noReplyDays + 1 日前に追加
- * 
- * @returns {boolean} 生成成功/失敗
- */
-export function generateNoReplyComment(): boolean {
-  const clients = getAllClients();
-  if (clients.length === 0) {
-    console.error('[TestDataGenerator] クライアントが存在しません');
-    return false;
-  }
-  
-  const targetClient = clients[0];
-  const noReplyThreshold = getNoReplyThreshold();
-  
-  const now = new Date();
-  const commentDate = new Date(now);
-  commentDate.setDate(commentDate.getDate() - (noReplyThreshold + 1));
-  
-  return addComment({
-    clientId: targetClient.id,
-    userId: 'client_user_test',
-    content: `[TEST] ${noReplyThreshold + 1}日前のクライアントコメント（未返信）`,
-    isFromClient: true,
-    createdAt: commentDate.toISOString()
-  });
-}
-
-/**
- * チームからの返信を追加（noReply解消検証用）
- * 
- * Policy:
- * - チームからの返信（isFromClient=false）を追加
- * - noReplyCountが減ることを確認するため
- * 
- * @returns {boolean} 生成成功/失敗
- */
-export function generateTeamReply(): boolean {
-  const clients = getAllClients();
-  if (clients.length === 0) {
-    console.error('[TestDataGenerator] クライアントが存在しません');
-    return false;
-  }
-  
-  const currentUser = getCurrentUser();
-  const targetClient = clients[0];
-  
-  return addComment({
-    clientId: targetClient.id,
-    userId: currentUser?.id || 'user_test',
-    content: '[TEST] チームからの返信（noReply解消）',
-    isFromClient: false,
-    createdAt: new Date().toISOString()
-  });
-}
-
-/**
- * 更新期限が近い契約を生成（contractRenewal検証用）
- * 
- * Policy:
- * - renewalDate を now + (renewalDays - 1) 日に設定
- * - status は 'active' を使用（契約は独自status）
- * 
- * @returns {boolean} 生成成功/失敗
- */
-export function generateUpcomingRenewalContract(): boolean {
-  const clients = getAllClients();
-  if (clients.length === 0) {
-    console.error('[TestDataGenerator] クライアントが存在しません');
-    return false;
-  }
-  
-  const targetClient = clients[0];
-  const renewalThreshold = getRenewalThreshold();
-  
-  const now = new Date();
-  const renewalDate = new Date(now);
-  renewalDate.setDate(renewalDate.getDate() + (renewalThreshold - 1)); // 閾値-1日後（対象内）
-  
-  const startDate = new Date(now);
-  startDate.setDate(startDate.getDate() - 180); // 180日前に契約開始
-  
-  return addContract({
-    clientId: targetClient.id,
-    status: 'active', // 契約statusは独自（CLIENT_STAGEとは別）
-    monthlyFee: 350000,
-    startDate: startDate.toISOString(),
-    renewalDate: renewalDate.toISOString(),
-    createdAt: startDate.toISOString()
-  });
-}
-
-/**
- * 更新期限が遠い契約を生成（contractRenewal対象外検証用）
- * 
- * Policy:
- * - renewalDate を now + (renewalDays + 30) 日に設定
- * - 対象外であることを確認するため
- * 
- * @returns {boolean} 生成成功/失敗
- */
-export function generateDistantRenewalContract(): boolean {
-  const clients = getAllClients();
-  if (clients.length === 0) {
-    console.error('[TestDataGenerator] クライアントが存在しません');
-    return false;
-  }
-  
-  const targetClient = clients[0];
-  const renewalThreshold = getRenewalThreshold();
-  
-  const now = new Date();
-  const renewalDate = new Date(now);
-  renewalDate.setDate(renewalDate.getDate() + (renewalThreshold + 30)); // 閾値+30日後（対象外）
-  
-  const startDate = new Date(now);
-  startDate.setDate(startDate.getDate() - 90); // 90日前に契約開始
-  
-  return addContract({
-    clientId: targetClient.id,
-    status: 'active', // 契約statusは独自（CLIENT_STAGEとは別）
-    monthlyFee: 280000,
-    startDate: startDate.toISOString(),
-    renewalDate: renewalDate.toISOString(),
-    createdAt: startDate.toISOString()
-  });
-}
-
-/**
- * 期限内完了タスクを生成（KPI検証用）
- * 
- * Policy:
- * - completedAt <= dueDate の条件を満たす
- * - status は TASK_STATUS.COMPLETED を使用（SSOT準拠）
- * 
- * @returns {boolean} 生成成功/失敗
- */
-export function generateOnTimeCompletedTask(): boolean {
-  const clients = getAllClients();
-  if (clients.length === 0) {
-    console.error('[TestDataGenerator] クライアントが存在しません');
-    return false;
-  }
-  
-  const currentUser = getCurrentUser();
-  const targetClient = clients[0];
-  
-  const now = new Date();
-  const dueDate = new Date(now);
-  dueDate.setDate(dueDate.getDate() + 5); // 5日後が期限
-  
-  const completedDate = new Date(dueDate);
-  completedDate.setDate(completedDate.getDate() - 1); // 期限の1日前に完了（期限内）
-  
-  const createdDate = new Date(now);
-  createdDate.setDate(createdDate.getDate() - 3); // 3日前に作成
-  
-  const testTask: ClientTask = {
-    id: `test-ontime-${Date.now()}`,
-    title: '[TEST KPI] 期限内完了タスク',
-    status: TASK_STATUS.COMPLETED, // ✅ SSOT準拠
-    postDate: dueDate.toISOString().split('T')[0],
-    dueDate: dueDate.toISOString().split('T')[0],
-    platform: 'Instagram',
-    assignee: currentUser?.name || 'テスト担当者',
-    initials: 'TT',
-    createdAt: createdDate.toISOString(),
-    updatedAt: completedDate.toISOString(),
-    completedAt: completedDate.toISOString(),
-    lastActivityAt: completedDate.toISOString()
-  };
-  
-  return addClientTask(targetClient.id, testTask);
-}
-
-/**
- * 期限超過完了タスクを生成（KPI検証用）
- * 
- * Policy:
- * - completedAt > dueDate の条件を満たす
- * - status は TASK_STATUS.COMPLETED を使用（SSOT準拠）
- * 
- * @returns {boolean} 生成成功/失敗
- */
-export function generateOverdueCompletedTask(): boolean {
-  const clients = getAllClients();
-  if (clients.length === 0) {
-    console.error('[TestDataGenerator] クライアントが存在しません');
-    return false;
-  }
-  
-  const currentUser = getCurrentUser();
-  const targetClient = clients[0];
-  
-  const now = new Date();
-  const dueDate = new Date(now);
-  dueDate.setDate(dueDate.getDate() - 5); // 5日前が期限（既に過ぎている）
-  
-  const completedDate = new Date(dueDate);
-  completedDate.setDate(completedDate.getDate() + 2); // 期限の2日後に完了（期限超過）
-  
-  const createdDate = new Date(dueDate);
-  createdDate.setDate(createdDate.getDate() - 7); // 期限の7日前に作成
-  
-  const testTask: ClientTask = {
-    id: `test-overdue-completed-${Date.now()}`,
-    title: '[TEST KPI] 期限超過完了タスク',
-    status: TASK_STATUS.COMPLETED, // ✅ SSOT準拠
-    postDate: dueDate.toISOString().split('T')[0],
-    dueDate: dueDate.toISOString().split('T')[0],
-    platform: 'Facebook',
-    assignee: currentUser?.name || 'テスト担当者',
-    initials: 'TT',
-    createdAt: createdDate.toISOString(),
-    updatedAt: completedDate.toISOString(),
-    completedAt: completedDate.toISOString(),
-    lastActivityAt: completedDate.toISOString()
-  };
-  
-  return addClientTask(targetClient.id, testTask);
-}
diff --git a/src/src/dev/utils/userGrouping.ts b/src/src/dev/utils/userGrouping.ts
deleted file mode 100644
index 3bc8e12..0000000
--- a/src/src/dev/utils/userGrouping.ts
+++ /dev/null
@@ -1,60 +0,0 @@
-// PALSS SYSTEM — Dev Tooling: User Grouping Helper
-// Mode AB Step B: ユーザーを役割ごとにグループ化（QAパネル用）
-
-import { type User } from '../../../utils/mockDatabase';
-import { 
-  MEMBER_ROLE_DISPLAY_ORDER, 
-  MEMBER_ROLE_LABEL,
-  MEMBER_ROLE,
-  type MemberRole 
-} from '../../shared/domain/constants/memberRole';
-
-/**
- * 役割グループ（UI表示用）
- */
-export interface RoleGroup {
-  role: MemberRole;
-  label: string;
-  users: User[];
-}
-
-/**
- * ユーザーを役割ごとにグループ化（表示順序準拠）
- * 
- * - MEMBER_ROLE_DISPLAY_ORDER の順序で並べる
- * - ユーザー数が0のroleは除外
- * - 各グループに日本語ラベルを付与
- * 
- * @param users - 全ユーザー
- * @returns RoleGroup[]
- */
-export function groupUsersByRole(users: User[]): RoleGroup[] {
-  return MEMBER_ROLE_DISPLAY_ORDER
-    .map(role => ({
-      role,
-      label: MEMBER_ROLE_LABEL[role],
-      users: users.filter(u => u.role === role),
-    }))
-    .filter(group => group.users.length > 0); // 0名のroleは非表示
-}
-
-/**
- * 内部ユーザーと外部ユーザーに分離
- * 
- * - 内部: SALES / DIRECTION / EDITOR / CREATOR / SUPPORT
- * - 外部: CLIENT
- * 
- * @param users - 全ユーザー
- * @returns { internal: RoleGroup[], external: RoleGroup[] }
- */
-export function splitInternalExternalUsers(users: User[]): {
-  internal: RoleGroup[];
-  external: RoleGroup[];
-} {
-  const allGroups = groupUsersByRole(users);
-  
-  return {
-    internal: allGroups.filter(g => g.role !== MEMBER_ROLE.CLIENT),
-    external: allGroups.filter(g => g.role === MEMBER_ROLE.CLIENT),
-  };
-}
\ No newline at end of file
diff --git a/src/src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts b/src/src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts
deleted file mode 100644
index db8a713..0000000
--- a/src/src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts
+++ /dev/null
@@ -1,71 +0,0 @@
-// LocalStorage Client Event Repository Implementation
-// Clean Architecture: Infrastructure Layer - Frameworks & Drivers
-// 依存: Application層のPort（interface）を実装
-
-import type { IClientEventRepository } from '../../../modules/clients/application/ports/IClientEventRepository';
-import type { ClientEvent } from '../../../modules/clients/domain/entities/clientEvent';
-import { storage, STORAGE_KEYS } from './storage';
-
-/**
- * LocalStorageベースのClientEventRepository
- * 
- * Clean Architecture原則:
- * - IClientEventRepository（Port）を実装
- * - LocalStorageという詳細（Framework）に依存
- * - Application層はこの具象クラスを知らない（DIで注入）
- */
-export class LocalStorageClientEventRepository implements IClientEventRepository {
-  /**
-   * 指定Clientの全Eventを取得
-   */
-  async listByClient(clientId: string): Promise<ClientEvent[]> {
-    const allEvents = await this.getAll();
-    return allEvents.filter(event => event.clientId === clientId);
-  }
-
-  /**
-   * 全Eventを取得
-   */
-  async getAll(): Promise<ClientEvent[]> {
-    const events = storage.get<ClientEvent[]>(STORAGE_KEYS.CLIENT_EVENTS) || [];
-    // 日付昇順でソート（古い順）
-    return events.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
-  }
-
-  /**
-   * Eventを追記（append-only）
-   */
-  async append(event: ClientEvent): Promise<void> {
-    const events = storage.get<ClientEvent[]>(STORAGE_KEYS.CLIENT_EVENTS) || [];
-    
-    // 重複チェック（同じeventIdが既に存在する場合はスキップ）
-    const exists = events.some(e => e.eventId === event.eventId);
-    if (exists) {
-      console.warn(`[LocalStorageClientEventRepository] Event ${event.eventId} already exists. Skipping.`);
-      return;
-    }
-    
-    // 追記
-    events.push(event);
-    storage.set(STORAGE_KEYS.CLIENT_EVENTS, events);
-  }
-
-  /**
-   * 複数Eventを一括追記
-   */
-  async bulkAppend(newEvents: ClientEvent[]): Promise<void> {
-    const events = storage.get<ClientEvent[]>(STORAGE_KEYS.CLIENT_EVENTS) || [];
-    
-    // 重複を除外して追記
-    const existingIds = new Set(events.map(e => e.eventId));
-    const uniqueNewEvents = newEvents.filter(e => !existingIds.has(e.eventId));
-    
-    if (uniqueNewEvents.length === 0) {
-      console.warn('[LocalStorageClientEventRepository] All events already exist. Skipping bulk append.');
-      return;
-    }
-    
-    events.push(...uniqueNewEvents);
-    storage.set(STORAGE_KEYS.CLIENT_EVENTS, events);
-  }
-}
diff --git a/src/src/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts b/src/src/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts
deleted file mode 100644
index 47e914d..0000000
--- a/src/src/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts
+++ /dev/null
@@ -1,120 +0,0 @@
-// LocalStorage Client Repository Implementation
-// Clean Architecture: Infrastructure Layer - Frameworks & Drivers
-// 依存: Application層のPort（interface）を実装
-
-import type { IClientRepository, Client } from '../../../modules/clients/application/ports/IClientRepository';
-import { storage, STORAGE_KEYS } from './storage';
-
-/**
- * LocalStorageベースのClientRepository
- * 
- * Clean Architecture原則:
- * - IClientRepository（Port）を実装
- * - LocalStorageという詳細（Framework）に依存
- * - Application層はこの具象クラスを知らない（DIで注入）
- */
-export class LocalStorageClientRepository implements IClientRepository {
-  /**
-   * 全クライアント取得
-   */
-  async getAllClients(): Promise<Client[]> {
-    return Promise.resolve(storage.get<Client[]>(STORAGE_KEYS.CLIENTS) || []);
-  }
-
-  /**
-   * ID指定でクライアント取得
-   */
-  async getClientById(id: string): Promise<Client | null> {
-    const clients = await this.getAllClients();
-    return clients.find(c => c.id === id) || null;
-  }
-
-  /**
-   * 担当者IDでフィルタリング
-   */
-  async getClientsByRepId(repId: string): Promise<Client[]> {
-    const clients = await this.getAllClients();
-    return clients.filter(c => c.salesRepId === repId || c.directionRepId === repId);
-  }
-
-  /**
-   * クライアント作成
-   */
-  async createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client> {
-    const clients = await this.getAllClients();
-    const newClient: Client = {
-      ...client,
-      id: `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
-      createdAt: new Date().toISOString(),
-      updatedAt: new Date().toISOString(),
-    } as Client;
-    
-    const updated = [...clients, newClient];
-    storage.set(STORAGE_KEYS.CLIENTS, updated);
-    return newClient;
-  }
-
-  /**
-   * クライアント更新
-   */
-  async updateClient(id: string, updates: Partial<Client>): Promise<Client> {
-    const clients = await this.getAllClients();
-    const index = clients.findIndex(c => c.id === id);
-    
-    if (index === -1) {
-      throw new Error(`Client not found: ${id}`);
-    }
-    
-    const updatedClient = {
-      ...clients[index],
-      ...updates,
-      updatedAt: new Date().toISOString(),
-    };
-    
-    clients[index] = updatedClient;
-    storage.set(STORAGE_KEYS.CLIENTS, clients);
-    return updatedClient;
-  }
-
-  /**
-   * クライアント削除
-   */
-  async deleteClient(id: string): Promise<void> {
-    const clients = await this.getAllClients();
-    const filtered = clients.filter(c => c.id !== id);
-    storage.set(STORAGE_KEYS.CLIENTS, filtered);
-  }
-
-  /**
-   * P3-B: 契約月額料金更新
-   * 注: Contract更新はClient Repositoryの責務外だが、暫定的にここに配置
-   * 将来的にはIContractRepositoryへ移行すべき
-   */
-  async updateContractMonthlyFee(clientId: string, contractId: string, monthlyFee: number): Promise<void> {
-    const contracts = storage.get<any[]>(STORAGE_KEYS.CONTRACTS) || [];
-    const contractIndex = contracts.findIndex(c => c.id === contractId && c.clientId === clientId);
-    
-    if (contractIndex === -1) {
-      throw new Error(`Contract not found: ${contractId} for client ${clientId}`);
-    }
-    
-    contracts[contractIndex] = {
-      ...contracts[contractIndex],
-      monthlyFee,
-      updatedAt: new Date().toISOString(),
-    };
-    
-    storage.set(STORAGE_KEYS.CONTRACTS, contracts);
-  }
-
-  /**
-   * 一括作成
-   */
-  async bulkCreateClients(clients: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<Client[]> {
-    const created: Client[] = [];
-    for (const client of clients) {
-      created.push(await this.createClient(client));
-    }
-    return created;
-  }
-}
\ No newline at end of file
diff --git a/src/src/infrastructure/persistence/localStorage/storage.ts b/src/src/infrastructure/persistence/localStorage/storage.ts
deleted file mode 100644
index 9324597..0000000
--- a/src/src/infrastructure/persistence/localStorage/storage.ts
+++ /dev/null
@@ -1,97 +0,0 @@
-// LocalStorage utility functions with type safety
-// Clean Architecture: Infrastructure Layer - Frameworks & Drivers
-// 依存: window.localStorage（ブラウザAPI）
-
-export const storage = {
-  // Get item from localStorage
-  get<T>(key: string, defaultValue?: T): T | null {
-    try {
-      const item = localStorage.getItem(key);
-      return item ? JSON.parse(item) : defaultValue || null;
-    } catch (error) {
-      console.error(`Error reading from localStorage: ${key}`, error);
-      return defaultValue || null;
-    }
-  },
-
-  // Set item in localStorage
-  set<T>(key: string, value: T): boolean {
-    try {
-      localStorage.setItem(key, JSON.stringify(value));
-      return true;
-    } catch (error) {
-      console.error(`Error writing to localStorage: ${key}`, error);
-      return false;
-    }
-  },
-
-  // Remove item from localStorage
-  remove(key: string): boolean {
-    try {
-      localStorage.removeItem(key);
-      return true;
-    } catch (error) {
-      console.error(`Error removing from localStorage: ${key}`, error);
-      return false;
-    }
-  },
-
-  // Clear all localStorage
-  clear(): boolean {
-    try {
-      localStorage.clear();
-      return true;
-    } catch (error) {
-      console.error('Error clearing localStorage', error);
-      return false;
-    }
-  },
-};
-
-// Storage keys
-export const STORAGE_KEYS = {
-  USER_PROFILE: 'palss_user_profile',
-  PROFILE: 'palss_user_profile', // Alias for compatibility
-  NOTIFICATION_SETTINGS: 'palss_notification_settings',
-  PRIVACY_SETTINGS: 'palss_privacy_settings',
-  THEME: 'palss_theme',
-  SESSIONS: 'palss_sessions',
-  MEMBERS: 'palss_members',
-  ROLES: 'palss_roles',
-  INTEGRATIONS: 'palss_integrations',
-  NOTIFICATIONS: 'palss_notifications',
-  CURRENT_USER: 'palss_current_user',
-  CLIENTS: 'palss_clients',
-  TEAM_MEMBERS: 'palss_team_members',
-  
-  // クライアント詳細データ
-  CLIENT_KPI: 'palss_client_kpi',           // クライアントごとのKPIデータ
-  CLIENT_TASKS: 'palss_client_tasks',       // クライアントごとのタスク
-  CLIENT_CONTENT: 'palss_client_content',   // クライアントごとのコンテンツ
-  CLIENT_APPROVALS: 'palss_client_approvals', // クライアントごとの承認待ち
-  
-  // アプリケーション状態
-  APP_STATE: 'palss_app_state',             // グローバルアプリ状態（選択中クライアント等）
-  
-  // 契約データ（Sales Board KPI用）
-  CONTRACTS: 'palss_contracts',             // 契約データ
-  
-  // コメントデータ（Phase 9.3）
-  COMMENTS: 'palss_client_comments',         // クライアントコメント
-  
-  // Event Sourcing（SSOT Phase A）
-  CLIENT_EVENTS: 'palss_client_events',      // Client操作の履歴ログ（append-only）
-  SCHEMA_VERSION: 'palss_schema_version',    // データスキーマのバージョン
-  MIGRATION_REPORTS: 'palss_migration_reports', // Migrationの実行履歴
-} as const;
-
-// Re-export UI/System Storage Keys & Builders
-export { UI_STORAGE_KEYS } from './uiStorageKeys';
-export { SYSTEM_STORAGE_KEYS } from './systemStorageKeys';
-export {
-  STORAGE_KEY_PREFIX,
-  buildAIOutputsKey,
-  buildLegacyAIOutputsKey,
-  buildAIUrlGeneratedAtKey,
-  buildLegacyAIUrlGeneratedAtKey,
-} from './storageKeyBuilders';
\ No newline at end of file
diff --git a/src/src/infrastructure/persistence/localStorage/storageKeyBuilders.ts b/src/src/infrastructure/persistence/localStorage/storageKeyBuilders.ts
deleted file mode 100644
index 860f877..0000000
--- a/src/src/infrastructure/persistence/localStorage/storageKeyBuilders.ts
+++ /dev/null
@@ -1,76 +0,0 @@
-// PALSS SYSTEM — Storage Key Builders (Infrastructure Layer)
-// Clean Architecture: Infrastructure — 動的localStorage キーのbuilder関数
-// NOTE: 直書き禁止、後方互換維持
-
-/**
- * Storage Key Prefix（動的キー用）
- */
-export const STORAGE_KEY_PREFIX = {
-  /**
-   * AI出力結果
-   * 
-   * Format: palss_ai_outputs:<clientId>
-   * Legacy: ai-outputs-<clientId>
-   */
-  AI_OUTPUTS: 'palss_ai_outputs',
-
-  /**
-   * AI URL生成日時
-   * 
-   * Format: palss_ai_url_generated_at:<clientId>
-   * Legacy: ai_url_generated_at_<clientId>
-   */
-  AI_URL_GENERATED_AT: 'palss_ai_url_generated_at',
-} as const;
-
-/**
- * AI出力結果のストレージキーを生成（新形式）
- * 
- * Format: palss_ai_outputs:<clientId>
- * 
- * @param clientId - クライアントID
- * @returns ストレージキー
- */
-export function buildAIOutputsKey(clientId: string): string {
-  return `${STORAGE_KEY_PREFIX.AI_OUTPUTS}:${clientId}`;
-}
-
-/**
- * AI出力結果のストレージキーを生成（旧形式 / Legacy）
- * 
- * Format: ai-outputs-<clientId>
- * 
- * NOTE: 後方互換のため。新規保存には使用しない。
- * 
- * @param clientId - クライアントID
- * @returns 旧形式のストレージキー
- */
-export function buildLegacyAIOutputsKey(clientId: string): string {
-  return `ai-outputs-${clientId}`;
-}
-
-/**
- * AI URL生成日時のストレージキーを生成（新形式）
- * 
- * Format: palss_ai_url_generated_at:<clientId>
- * 
- * @param clientId - クライアントID
- * @returns ストレージキー
- */
-export function buildAIUrlGeneratedAtKey(clientId: string): string {
-  return `${STORAGE_KEY_PREFIX.AI_URL_GENERATED_AT}:${clientId}`;
-}
-
-/**
- * AI URL生成日時のストレージキーを生成（旧形式 / Legacy）
- * 
- * Format: ai_url_generated_at_<clientId>
- * 
- * NOTE: 後方互換のため。新規保存には使用しない。
- * 
- * @param clientId - クライアントID
- * @returns 旧形式のストレージキー
- */
-export function buildLegacyAIUrlGeneratedAtKey(clientId: string): string {
-  return `ai_url_generated_at_${clientId}`;
-}
diff --git a/src/src/infrastructure/persistence/localStorage/systemStorageKeys.ts b/src/src/infrastructure/persistence/localStorage/systemStorageKeys.ts
deleted file mode 100644
index f80128f..0000000
--- a/src/src/infrastructure/persistence/localStorage/systemStorageKeys.ts
+++ /dev/null
@@ -1,29 +0,0 @@
-// PALSS SYSTEM — System Storage Keys (Infrastructure Layer)
-// Clean Architecture: Infrastructure — システム設定用の localStorage キー（非SSOT）
-// NOTE: 保存値のSSOT契約ではないが、直書き禁止のため定数化
-
-/**
- * System Storage Keys（システム設定 / 非SSOT）
- * 
- * Policy:
- * - システム動作モード・QA設定等（SSOTデータではない）
- * - 値の変更は後方互換に注意（既存データ読み替え必要）
- */
-export const SYSTEM_STORAGE_KEYS = {
-  /**
-   * データモード（Supabase / Mock）
-   * 
-   * Value: 'supabase' | 'mock'
-   * Legacy: なし
-   */
-  DATA_MODE: 'palss_data_mode',
-
-  /**
-   * 現在のユーザー（Legacy）
-   * 
-   * Value: User object (JSON)
-   * Legacy: 'current_user' → 'palss_current_user'
-   * NOTE: STORAGE_KEYS.CURRENT_USER を優先使用すること
-   */
-  CURRENT_USER_LEGACY: 'current_user',
-} as const;
diff --git a/src/src/infrastructure/persistence/localStorage/uiStorageKeys.ts b/src/src/infrastructure/persistence/localStorage/uiStorageKeys.ts
deleted file mode 100644
index a0f2555..0000000
--- a/src/src/infrastructure/persistence/localStorage/uiStorageKeys.ts
+++ /dev/null
@@ -1,21 +0,0 @@
-// PALSS SYSTEM — UI Storage Keys (Infrastructure Layer)
-// Clean Architecture: Infrastructure — UI専用の localStorage キー（非SSOT）
-// NOTE: 保存値のSSOT契約ではないが、直書き禁止のため定数化
-
-/**
- * UI Storage Keys（UI専用 / 非SSOT）
- * 
- * Policy:
- * - UIの状態保存のみ（SSOTデータではない）
- * - 壊れても復元可能（アプリ再起動で初期化可能）
- * - 値の変更は可能だが、後方互換に注意
- */
-export const UI_STORAGE_KEYS = {
-  /**
-   * サイドバーの最小化状態
-   * 
-   * Value: boolean (JSON)
-   * Legacy: なし
-   */
-  SIDEBAR_MINIMIZED: 'palss-sidebar-minimized',
-} as const;
diff --git a/src/src/main/di/container.ts b/src/src/main/di/container.ts
deleted file mode 100644
index 859a735..0000000
--- a/src/src/main/di/container.ts
+++ /dev/null
@@ -1,122 +0,0 @@
-// Dependency Injection Container
-// Clean Architecture: Main Layer - Composition Root（究極の詳細）
-// 依存: 全てのレイヤー（唯一、具象クラスを知ることを許される層）
-
-import type { IClientUsecase } from '../../modules/clients/application/usecases/ClientUsecase';
-import type { IClientRepository } from '../../modules/clients/application/ports/IClientRepository';
-import type { IClientEventRepository } from '../../modules/clients/application/ports/IClientEventRepository';
-
-import { ClientUsecase } from '../../modules/clients/application/usecases/ClientUsecase';
-import { LocalStorageClientEventRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
-import { LocalStorageClientRepository } from '../../infrastructure/persistence/localStorage/LocalStorageClientRepository';
-
-/**
- * DI Container
- * 
- * Clean Architecture原則:
- * - 唯一、具象クラスをnewできる場所
- * - 依存性注入の組み立て担当
- * - 環境変数等で実装を切り替え可能
- * 
- * 使い方:
- * - UI層はcontainerから取得したUsecaseを使う
- * - Repositoryの具象実装は隠蔽される
- */
-class Container {
-  private clientEventRepo: IClientEventRepository | null = null;
-  private clientRepo: IClientRepository | null = null;
-  private clientUsecase: IClientUsecase | null = null;
-
-  /**
-   * ClientEventRepository のシングルトンインスタンスを取得
-   */
-  getClientEventRepository(): IClientEventRepository {
-    if (!this.clientEventRepo) {
-      // 環境変数で切り替え可能にする（将来）
-      const mode = this.getDataMode();
-      
-      switch (mode) {
-        case 'localStorage':
-        default:
-          this.clientEventRepo = new LocalStorageClientEventRepository();
-          break;
-        // 将来の拡張
-        // case 'supabase':
-        //   this.clientEventRepo = new SupabaseClientEventRepository();
-        //   break;
-      }
-    }
-    
-    return this.clientEventRepo;
-  }
-
-  /**
-   * ClientRepository のシングルトンインスタンスを取得
-   */
-  getClientRepository(): IClientRepository {
-    if (!this.clientRepo) {
-      const mode = this.getDataMode();
-      
-      switch (mode) {
-        case 'localStorage':
-        default:
-          this.clientRepo = new LocalStorageClientRepository();
-          break;
-        // 将来の拡張
-        // case 'supabase':
-        //   this.clientRepo = new SupabaseClientRepository();
-        //   break;
-      }
-    }
-    
-    return this.clientRepo;
-  }
-
-  /**
-   * ClientUsecase のシングルトンインスタンスを取得
-   */
-  getClientUsecase(): IClientUsecase {
-    if (!this.clientUsecase) {
-      const clientRepo = this.getClientRepository();
-      const eventRepo = this.getClientEventRepository();
-      
-      this.clientUsecase = new ClientUsecase(clientRepo, eventRepo);
-    }
-    
-    return this.clientUsecase;
-  }
-
-  /**
-   * データモードを取得（環境変数 or localStorage設定）
-   */
-  private getDataMode(): 'localStorage' | 'supabase' {
-    // 環境変数チェック（将来）
-    // if (import.meta.env.VITE_DATA_MODE === 'supabase') {
-    //   return 'supabase';
-    // }
-    
-    // デフォルトはlocalStorage
-    return 'localStorage';
-  }
-
-  /**
-   * コンテナをリセット（テスト用）
-   */
-  reset(): void {
-    this.clientEventRepo = null;
-    this.clientRepo = null;
-    this.clientUsecase = null;
-  }
-}
-
-// シングルトンインスタンスをexport
-export const container = new Container();
-
-// 便利関数（よく使うものは直接export）
-export function getClientUsecase(): IClientUsecase {
-  return container.getClientUsecase();
-}
-
-export function getClientEventRepository(): IClientEventRepository {
-  return container.getClientEventRepository();
-}
\ No newline at end of file
diff --git a/src/src/main/di/userContainer.ts b/src/src/main/di/userContainer.ts
deleted file mode 100644
index 5f20693..0000000
--- a/src/src/main/di/userContainer.ts
+++ /dev/null
@@ -1,32 +0,0 @@
-// User DI Container
-// Clean Architecture: Main Layer - Dependency Injection
-// RM-021: CP2_SCHEMA_LINKAGE
-
-import { UserUsecase } from '../../modules/users/application/usecases/UserUsecase';
-import { UserRepository } from '../../modules/users/infrastructure/repositories/UserRepository';
-
-// Singleton instances
-let userUsecaseInstance: UserUsecase | null = null;
-
-/**
- * Get User Usecase instance (singleton)
- * 
- * DI Container Pattern:
- * - 具象クラスのインスタンス化はここだけ
- * - UIレイヤーはこの関数経由でUsecaseを取得
- * - テスト時はモックに差し替え可能
- */
-export function getUserUsecase(): UserUsecase {
-  if (!userUsecaseInstance) {
-    const userRepo = new UserRepository();
-    userUsecaseInstance = new UserUsecase(userRepo);
-  }
-  return userUsecaseInstance;
-}
-
-/**
- * Reset singleton (for testing)
- */
-export function resetUserUsecaseContainer(): void {
-  userUsecaseInstance = null;
-}
diff --git a/src/src/modules/clients/adapters/controllers/useClientUsecases.ts b/src/src/modules/clients/adapters/controllers/useClientUsecases.ts
deleted file mode 100644
index d8af9e7..0000000
--- a/src/src/modules/clients/adapters/controllers/useClientUsecases.ts
+++ /dev/null
@@ -1,188 +0,0 @@
-// Client Usecases Hook
-// Clean Architecture: Adapters Layer - Controllers
-// 依存: Application層（Usecases）とMain層（DI Container）
-// SSOT/SEI仕様完全準拠版
-
-import { useCallback, useMemo } from 'react';
-import type { IClientUsecase } from '../../application/usecases/ClientUsecase';
-import type { ActorId } from '../../../../shared/domain/types/actor';
-import { getClientUsecase } from '../../../../main/di/container';
-
-/**
- * Client Usecases Hook
- * 
- * UIコンポーネントから使いやすいReact Hook
- * - DI Containerから取得したUsecaseを提供
- * - useCallbackでメモ化し、再レンダリングを最小化
- * 
- * SSOT/SEI準拠:
- * - 全ての書き込みはUsecase経由
- * - kebab値はSSO定数から参照
- * 
- * 使い方:
- * ```tsx
- * const { transitionStage, createClient } = useClientUsecases();
- * 
- * // Stage変更
- * await transitionStage({
- *   clientId: 'client-1',
- *   nextStage: CLIENT_STAGE.PROPOSAL,
- *   actorId: 'user:sales-01',
- * });
- * ```
- */
-export function useClientUsecases() {
-  // DIコンテナからUsecaseを取得（シングルトン）
-  const usecase: IClientUsecase = useMemo(() => getClientUsecase(), []);
-
-  // Stage遷移
-  const transitionStage = useCallback(
-    async (params: {
-      clientId: string;
-      nextStage: string;
-      actorId: ActorId;
-      notes?: string;
-    }) => {
-      await usecase.transitionStage(params);
-    },
-    [usecase]
-  );
-
-  // 営業担当者変更
-  const setSalesOwner = useCallback(
-    async (params: {
-      clientId: string;
-      salesRepId: string | null;
-      actorId: ActorId;
-    }) => {
-      await usecase.setSalesOwner(params);
-    },
-    [usecase]
-  );
-
-  // ディレクション担当者変更
-  const setDirectionOwner = useCallback(
-    async (params: {
-      clientId: string;
-      directionRepId: string | null;
-      actorId: ActorId;
-    }) => {
-      await usecase.setDirectionOwner(params);
-    },
-    [usecase]
-  );
-
-  // サポート担当者変更（RM-020: CP2_SCHEMA_LINKAGE）
-  const setSupportOwner = useCallback(
-    async (params: {
-      clientId: string;
-      supportRepId: string | null;
-      actorId: ActorId;
-    }) => {
-      await usecase.setSupportOwner(params);
-    },
-    [usecase]
-  );
-  
-  // AI URL発行イベント記録
-  const recordAiUrlIssued = useCallback(
-    async (params: {
-      clientId: string;
-      aiUrl: string;
-      aiUrlExpiresAt: string;
-      actorId: ActorId;
-      notes?: string;
-    }) => {
-      await usecase.recordAiUrlIssued(params);
-    },
-    [usecase]
-  );
-  
-  // 提案資料準備完了イベント記録
-  const recordProposalReady = useCallback(
-    async (params: {
-      clientId: string;
-      proposalDocumentUrl?: string;
-      proposalNotes?: string;
-      actorId: ActorId;
-    }) => {
-      await usecase.recordProposalReady(params);
-    },
-    [usecase]
-  );
-  
-  // クライアント作成
-  const createClient = useCallback(
-    async (params: {
-      name: string;
-      initialStage: string;
-      salesRepId?: string;
-      directionRepId?: string;
-      actorId: ActorId;
-      notes?: string;
-    }) => {
-      return await usecase.createClient(params);
-    },
-    [usecase]
-  );
-
-  // P3-A: クライアント名変更
-  const updateClientName = useCallback(
-    async (params: {
-      clientId: string;
-      name: string;
-      actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
-      notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
-    }) => {
-      await usecase.updateClientName(params);
-    },
-    [usecase]
-  );
-
-  // P3-B: 月額料金変更
-  const updateMonthlyFee = useCallback(
-    async (params: {
-      clientId: string;
-      contractId: string;
-      monthlyFee: number;
-      actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
-      notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
-    }) => {
-      await usecase.updateMonthlyFee(params);
-    },
-    [usecase]
-  );
-
-  return {
-    transitionStage,
-    setSalesOwner,
-    setDirectionOwner,
-    setSupportOwner,
-    recordAiUrlIssued,
-    recordProposalReady,
-    createClient,
-    updateClientName,
-    updateMonthlyFee,
-  };
-}
-
-/**
- * 便利ヘルパー: システムActorでStage遷移
- */
-export function useClientStageTransition() {
-  const { transitionStage } = useClientUsecases();
-
-  const transitionAsSystem = useCallback(
-    async (clientId: string, nextStage: string, notes?: string) => {
-      await transitionStage({
-        clientId,
-        nextStage,
-        actorId: 'system',
-        notes,
-      });
-    },
-    [transitionStage]
-  );
-
-  return { transitionAsSystem };
-}
\ No newline at end of file
diff --git a/src/src/modules/clients/application/ports/IClientEventRepository.ts b/src/src/modules/clients/application/ports/IClientEventRepository.ts
deleted file mode 100644
index 6cab8c3..0000000
--- a/src/src/modules/clients/application/ports/IClientEventRepository.ts
+++ /dev/null
@@ -1,36 +0,0 @@
-// Client Event Repository Interface (Port)
-// Clean Architecture: Application Layer - Ports
-// 依存: Domain層のみ（Event Entity）
-
-import type { ClientEvent } from '../../domain/entities/clientEvent';
-
-/**
- * Client Event Repository Interface (Port)
- * 
- * イベントストア（Event Sourcing）の永続化インターフェース
- * - append-only（追記専用）
- * - 削除・更新は原則行わない
- */
-export interface IClientEventRepository {
-  /**
-   * 特定Clientのイベント履歴を取得
-   */
-  listByClient(clientId: string): Promise<ClientEvent[]>;
-  
-  /**
-   * 全イベント取得（管理者・デバッグ用）
-   */
-  getAll(): Promise<ClientEvent[]>;
-  
-  /**
-   * イベント追記
-   * append-only: 既存イベントを変更しない
-   */
-  append(event: ClientEvent): Promise<void>;
-  
-  /**
-   * 一括追記
-   * データマイグレーション・初期化用
-   */
-  bulkAppend(events: ClientEvent[]): Promise<void>;
-}
diff --git a/src/src/modules/clients/application/ports/IClientRepository.ts b/src/src/modules/clients/application/ports/IClientRepository.ts
deleted file mode 100644
index 59f790e..0000000
--- a/src/src/modules/clients/application/ports/IClientRepository.ts
+++ /dev/null
@@ -1,66 +0,0 @@
-// Client Repository Interface (Port)
-// Clean Architecture: Application Layer - Ports
-// 依存: Domain層のみ（Entity型定義）
-
-/**
- * Client Entity型定義
- * 注: 完全な型定義は /types/index.ts にあるが、Portは最小限の定義で良い
- * ここでは必要最小限のフィールドのみ定義
- */
-export interface Client {
-  id: string;
-  name: string;
-  contractStatus: string;
-  salesRepId?: string;
-  directionRepId?: string;
-  createdAt: string;
-  updatedAt: string;
-  [key: string]: unknown; // 拡張性のため
-}
-
-/**
- * Client Repository Interface (Port)
- * 
- * Clean Architectureの依存性逆転原則：
- * - Application層（このinterface）が定義
- * - Infrastructure層が実装
- * - Usecase層はこのinterfaceのみに依存
- */
-export interface IClientRepository {
-  /**
-   * 全クライアント取得
-   */
-  getAllClients(): Promise<Client[]>;
-  
-  /**
-   * ID指定でクライアント取得
-   */
-  getClientById(id: string): Promise<Client | null>;
-  
-  /**
-   * 担当者IDでフィルタリング
-   */
-  getClientsByRepId(repId: string): Promise<Client[]>;
-  
-  /**
-   * クライアント作成
-   */
-  createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client>;
-  
-  /**
-   * クライアント更新
-   */
-  updateClient(id: string, updates: Partial<Client>): Promise<Client>;
-  
-  /**
-   * クライアント削除
-   */
-  deleteClient(id: string): Promise<void>;
-  
-  /**
-   * P3-B: 契約月額料金更新
-   * 注: Contract更新はClient Repositoryの責務外だが、暫定的にここに配置
-   * 将来的にはIContractRepositoryへ移行すべき
-   */
-  updateContractMonthlyFee(clientId: string, contractId: string, monthlyFee: number): Promise<void>;
-}
\ No newline at end of file
diff --git a/src/src/modules/clients/application/usecases/ClientUsecase.ts b/src/src/modules/clients/application/usecases/ClientUsecase.ts
deleted file mode 100644
index 3287f83..0000000
--- a/src/src/modules/clients/application/usecases/ClientUsecase.ts
+++ /dev/null
@@ -1,457 +0,0 @@
-// Client Usecase
-// Clean Architecture: Application Layer - Use Cases
-// 依存: Ports（インターフェース）とDomain（エンティティ・ヘルパー関数）のみ
-// SSOT/SEI仕様完全準拠版
-
-import type { IClientRepository } from '../ports/IClientRepository';
-import type { IClientEventRepository } from '../ports/IClientEventRepository';
-import type { ActorId } from '../../../../shared/domain/types/actor';
-import { createClientEvent, CLIENT_EVENT_TYPE } from '../../domain/entities/clientEvent';
-import { CLIENT_STAGE } from '../../domain/constants/status';
-
-/**
- * Client Usecase Interface
- * 
- * SSOT/SEI原則:
- * - Repository直叩き禁止
- * - 全てのClient操作はこのUsecaseを経由
- * - Stage更新とEvent記録を同一操作で実行（二重正の防止）
- * - Gate機能でビジネスルール強制
- */
-export interface IClientUsecase {
-  /**
-   * Stage遷移
-   * - Stage更新 + STAGE_CHANGED Event append を同一操作で実行
-   * - prevStage === nextStage の場合は何もしない（冪等性）
-   * - Gate: nextStage === 'active' の場合、directionOwnerUserId必須
-   */
-  transitionStage(params: {
-    clientId: string;
-    nextStage: string;
-    actorId: ActorId;
-    notes?: string;
-  }): Promise<void>;
-
-  /**
-   * 営業担当者の変更
-   * - salesRepId更新 + SALES_OWNER_CHANGED Event append
-   */
-  setSalesOwner(params: {
-    clientId: string;
-    salesRepId: string | null;
-    actorId: ActorId;
-  }): Promise<void>;
-
-  /**
-   * ディレクション担当者の変更
-   * - directionRepId更新 + DIRECTION_OWNER_CHANGED Event append
-   */
-  setDirectionOwner(params: {
-    clientId: string;
-    directionRepId: string | null;
-    actorId: ActorId;
-  }): Promise<void>;
-
-  /**
-   * サポート担当者の変更（RM-020: CP2_SCHEMA_LINKAGE）
-   * - supportRepId更新 + SUPPORT_OWNER_CHANGED Event append
-   * - OWNERSHIP_MODEL準拠（Support flow対応）
-   */
-  setSupportOwner(params: {
-    clientId: string;
-    supportRepId: string | null;
-    actorId: ActorId;
-  }): Promise<void>;
-  
-  /**
-   * AI URL発行イベント記録
-   * - AI_URL_ISSUED Event append
-   * - Stage変更は別途transitionStageで実行
-   */
-  recordAiUrlIssued(params: {
-    clientId: string;
-    aiUrl: string;
-    aiUrlExpiresAt: string;
-    actorId: ActorId;
-    notes?: string;
-  }): Promise<void>;
-  
-  /**
-   * 提案資料準備完了イベント記録
-   * - PROPOSAL_READY Event append
-   * - Stageは変更しない（読み取り専用イベント）
-   */
-  recordProposalReady(params: {
-    clientId: string;
-    proposalDocumentUrl?: string;
-    proposalNotes?: string;
-    actorId: ActorId;
-  }): Promise<void>;
-  
-  /**
-   * クライアント作成
-   * - Client作成 + CLIENT_CREATED Event append
-   */
-  createClient(params: {
-    name: string;
-    initialStage: string;
-    salesRepId?: string;
-    directionRepId?: string;
-    actorId: ActorId;
-    notes?: string;
-  }): Promise<{ clientId: string }>;
-
-  /**
-   * P3-A: クライアント名変更
-   * - Client name更新（イベント記録なし: 基本情報変更はSSOT範囲外）
-   */
-  updateClientName(params: {
-    clientId: string;
-    name: string;
-    actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
-    notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
-  }): Promise<void>;
-
-  /**
-   * P3-B: 月額料金変更
-   * - Contract monthlyFee更新（イベント記録なし: 契約詳細変更はSSOT範囲外）
-   */
-  updateMonthlyFee(params: {
-    clientId: string;
-    contractId: string;
-    monthlyFee: number;
-    actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
-    notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
-  }): Promise<void>;
-}
-
-/**
- * Client Usecase実装
- * 
- * Clean Architecture原則:
- * - 具象Repositoryに依存しない（Portのみ）
- * - window/localStorage/React等のフレームワーク詳細に依存しない
- * - 純粋なビジネスロジックのみ
- * 
- * SSOT/SEI原則:
- * - 定数はCLIENT_STAGE/CLIENT_EVENT_TYPEから参照
- * - kebab直書き禁止
- */
-export class ClientUsecase implements IClientUsecase {
-  constructor(
-    private clientRepo: IClientRepository,
-    private eventRepo: IClientEventRepository
-  ) {}
-
-  async transitionStage(params: {
-    clientId: string;
-    nextStage: string;
-    actorId: ActorId;
-    notes?: string;
-  }): Promise<void> {
-    const client = await this.clientRepo.getClientById(params.clientId);
-    
-    if (!client) {
-      throw new Error(`Client not found: ${params.clientId}`);
-    }
-
-    // 冪等性チェック（既に同じStageなら何もしない）
-    if (client.contractStatus === params.nextStage) {
-      console.log(`[ClientUsecase] Client ${params.clientId} is already in stage ${params.nextStage}. Skipping.`);
-      return;
-    }
-    
-    // ✅ GATE: active遷移時はdirectionOwnerUserId必須
-    if (params.nextStage === CLIENT_STAGE.ACTIVE) {
-      if (!client.directionRepId) {
-        throw new Error(
-          `Cannot transition to '${CLIENT_STAGE.ACTIVE}' without direction owner. ` +
-          `Client: ${params.clientId}`
-        );
-      }
-    }
-
-    const prevStage = client.contractStatus;
-
-    // Stage更新 + Event append（同一操作）
-    await this.clientRepo.updateClient(params.clientId, {
-      contractStatus: params.nextStage,
-    });
-
-    const event = createClientEvent({
-      clientId: params.clientId,
-      type: CLIENT_EVENT_TYPE.STAGE_CHANGED,
-      payload: {
-        prevStage,
-        nextStage: params.nextStage,
-        notes: params.notes,
-      },
-      actorId: params.actorId,
-    });
-
-    await this.eventRepo.append(event);
-
-    console.log(`[ClientUsecase] Stage transition: ${prevStage} → ${params.nextStage} (Actor: ${params.actorId})`);
-  }
-
-  async setSalesOwner(params: {
-    clientId: string;
-    salesRepId: string | null;
-    actorId: ActorId;
-  }): Promise<void> {
-    const client = await this.clientRepo.getClientById(params.clientId);
-    
-    if (!client) {
-      throw new Error(`Client not found: ${params.clientId}`);
-    }
-
-    const prevOwnerId = client.salesRepId || null;
-
-    // 変更がない場合はスキップ
-    if (prevOwnerId === params.salesRepId) {
-      console.log(`[ClientUsecase] Sales owner unchanged for ${params.clientId}. Skipping.`);
-      return;
-    }
-
-    // Owner更新 + Event append（同一操作）
-    await this.clientRepo.updateClient(params.clientId, {
-      salesRepId: params.salesRepId || undefined,
-    });
-
-    const event = createClientEvent({
-      clientId: params.clientId,
-      type: CLIENT_EVENT_TYPE.SALES_OWNER_CHANGED,
-      payload: {
-        prevOwnerId,
-        nextOwnerId: params.salesRepId,
-      },
-      actorId: params.actorId,
-    });
-
-    await this.eventRepo.append(event);
-
-    console.log(`[ClientUsecase] Sales owner changed: ${prevOwnerId} → ${params.salesRepId} (Actor: ${params.actorId})`);
-  }
-
-  async setDirectionOwner(params: {
-    clientId: string;
-    directionRepId: string | null;
-    actorId: ActorId;
-  }): Promise<void> {
-    const client = await this.clientRepo.getClientById(params.clientId);
-    
-    if (!client) {
-      throw new Error(`Client not found: ${params.clientId}`);
-    }
-
-    const prevOwnerId = client.directionRepId || null;
-
-    // 変更がない場合はスキップ
-    if (prevOwnerId === params.directionRepId) {
-      console.log(`[ClientUsecase] Direction owner unchanged for ${params.clientId}. Skipping.`);
-      return;
-    }
-
-    // Owner更新 + Event append（同一操作）
-    await this.clientRepo.updateClient(params.clientId, {
-      directionRepId: params.directionRepId || undefined,
-    });
-
-    const event = createClientEvent({
-      clientId: params.clientId,
-      type: CLIENT_EVENT_TYPE.DIRECTION_OWNER_CHANGED,
-      payload: {
-        prevOwnerId,
-        nextOwnerId: params.directionRepId,
-      },
-      actorId: params.actorId,
-    });
-
-    await this.eventRepo.append(event);
-
-    console.log(`[ClientUsecase] Direction owner changed: ${prevOwnerId} → ${params.directionRepId} (Actor: ${params.actorId})`);
-  }
-  
-  async setSupportOwner(params: {
-    clientId: string;
-    supportRepId: string | null;
-    actorId: ActorId;
-  }): Promise<void> {
-    const client = await this.clientRepo.getClientById(params.clientId);
-    
-    if (!client) {
-      throw new Error(`Client not found: ${params.clientId}`);
-    }
-
-    const prevOwnerId = client.supportRepId || null;
-
-    // 変更がない場合はスキップ
-    if (prevOwnerId === params.supportRepId) {
-      console.log(`[ClientUsecase] Support owner unchanged for ${params.clientId}. Skipping.`);
-      return;
-    }
-
-    // Owner更新 + Event append（同一操作）
-    await this.clientRepo.updateClient(params.clientId, {
-      supportRepId: params.supportRepId || undefined,
-    });
-
-    const event = createClientEvent({
-      clientId: params.clientId,
-      type: CLIENT_EVENT_TYPE.SUPPORT_OWNER_CHANGED,
-      payload: {
-        prevOwnerId,
-        nextOwnerId: params.supportRepId,
-      },
-      actorId: params.actorId,
-    });
-
-    await this.eventRepo.append(event);
-
-    console.log(`[ClientUsecase] Support owner changed: ${prevOwnerId} → ${params.supportRepId} (Actor: ${params.actorId})`);
-  }
-  
-  async recordAiUrlIssued(params: {
-    clientId: string;
-    aiUrl: string;
-    aiUrlExpiresAt: string;
-    actorId: ActorId;
-    notes?: string;
-  }): Promise<void> {
-    const client = await this.clientRepo.getClientById(params.clientId);
-    
-    if (!client) {
-      throw new Error(`Client not found: ${params.clientId}`);
-    }
-    
-    // AI_URL_ISSUED Event append（Stageは変更しない）
-    const event = createClientEvent({
-      clientId: params.clientId,
-      type: CLIENT_EVENT_TYPE.AI_URL_ISSUED,
-      payload: {
-        aiUrl: params.aiUrl,
-        aiUrlExpiresAt: params.aiUrlExpiresAt,
-        notes: params.notes,
-      },
-      actorId: params.actorId,
-    });
-    
-    await this.eventRepo.append(event);
-    
-    console.log(`[ClientUsecase] AI URL issued for client ${params.clientId} (Actor: ${params.actorId})`);
-  }
-  
-  async recordProposalReady(params: {
-    clientId: string;
-    proposalDocumentUrl?: string;
-    proposalNotes?: string;
-    actorId: ActorId;
-  }): Promise<void> {
-    const client = await this.clientRepo.getClientById(params.clientId);
-    
-    if (!client) {
-      throw new Error(`Client not found: ${params.clientId}`);
-    }
-    
-    // PROPOSAL_READY Event append（Stageは変更しない）
-    const event = createClientEvent({
-      clientId: params.clientId,
-      type: CLIENT_EVENT_TYPE.PROPOSAL_READY,
-      payload: {
-        proposalDocumentUrl: params.proposalDocumentUrl,
-        proposalNotes: params.proposalNotes,
-      },
-      actorId: params.actorId,
-    });
-    
-    await this.eventRepo.append(event);
-    
-    console.log(`[ClientUsecase] Proposal ready for client ${params.clientId} (Actor: ${params.actorId})`);
-  }
-  
-  async createClient(params: {
-    name: string;
-    initialStage: string;
-    salesRepId?: string;
-    directionRepId?: string;
-    actorId: ActorId;
-    notes?: string;
-  }): Promise<{ clientId: string }> {
-    // Client作成
-    const client = await this.clientRepo.createClient({
-      name: params.name,
-      contractStatus: params.initialStage,
-      salesRepId: params.salesRepId,
-      directionRepId: params.directionRepId,
-    });
-    
-    // CLIENT_CREATED Event append
-    const event = createClientEvent({
-      clientId: client.id,
-      type: CLIENT_EVENT_TYPE.CLIENT_CREATED,
-      payload: {
-        initialStage: params.initialStage,
-        clientName: params.name,
-        notes: params.notes,
-      },
-      actorId: params.actorId,
-    });
-    
-    await this.eventRepo.append(event);
-    
-    console.log(`[ClientUsecase] Client created: ${client.id} (Actor: ${params.actorId})`);
-    
-    return { clientId: client.id };
-  }
-
-  async updateClientName(params: {
-    clientId: string;
-    name: string;
-    actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
-    notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
-  }): Promise<void> {
-    const client = await this.clientRepo.getClientById(params.clientId);
-    
-    if (!client) {
-      throw new Error(`Client not found: ${params.clientId}`);
-    }
-
-    // 変更がない場合はスキップ
-    if (client.name === params.name) {
-      console.log(`[ClientUsecase] Client name unchanged for ${params.clientId}. Skipping.`);
-      return;
-    }
-
-    // Client name更新（イベント記録なし: 基本情報変更はSSOT範囲外）
-    await this.clientRepo.updateClient(params.clientId, {
-      name: params.name,
-    });
-
-    console.log(
-      `[ClientUsecase] Client name changed: ${client.name} → ${params.name} ` +
-      `(Actor: ${params.actorId || 'undefined'}${params.notes ? `, Notes: ${params.notes}` : ''})`
-    );
-  }
-
-  async updateMonthlyFee(params: {
-    clientId: string;
-    contractId: string;
-    monthlyFee: number;
-    actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
-    notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
-  }): Promise<void> {
-    const client = await this.clientRepo.getClientById(params.clientId);
-    
-    if (!client) {
-      throw new Error(`Client not found: ${params.clientId}`);
-    }
-
-    // Contract monthlyFee更新（イベント記録なし: 契約詳細変更はSSOT範囲外）
-    await this.clientRepo.updateContractMonthlyFee(params.clientId, params.contractId, params.monthlyFee);
-
-    console.log(
-      `[ClientUsecase] Contract monthly fee changed: ${params.contractId} → ${params.monthlyFee} ` +
-      `(Actor: ${params.actorId || 'undefined'}${params.notes ? `, Notes: ${params.notes}` : ''})`
-    );
-  }
-}
\ No newline at end of file
diff --git a/src/src/modules/clients/domain/constants/status.ts b/src/src/modules/clients/domain/constants/status.ts
deleted file mode 100644
index 59f7f99..0000000
--- a/src/src/modules/clients/domain/constants/status.ts
+++ /dev/null
@@ -1,327 +0,0 @@
-// Status constants (SSOT)
-// Domain Layer: No dependencies
-// SSOT rules:
-// - Persisted contract values are kebab-case and must NOT be renamed.
-// - Code must reference UPPER_SNAKE constants (no string literals).
-// - Legacy values are supported ONLY via LEGACY_STAGE + normalization (not SSOT).
-
-// ======================================
-// Client Stage (SSOT - strict, kebab fixed)
-// ======================================
-export const CLIENT_STAGE = {
-  LEAD: "lead",
-  FIRST_APPOINTMENT_SCHEDULED: "first-appointment-scheduled",
-  AI_URL_ISSUED: "ai-url-issued",
-  HEARING_COMPLETED: "hearing-completed",
-  PROPOSAL_PREPARING: "proposal-preparing",
-  PROPOSAL_MEETING_SCHEDULED: "proposal-meeting-scheduled",
-  PROPOSED: "proposed",
-  CONTRACTED: "contracted",
-  ACTIVE: "active",
-  PAUSED: "paused",
-  LOST: "lost",
-  TERMINATED: "terminated",
-} as const;
-
-export type ClientStage = typeof CLIENT_STAGE[keyof typeof CLIENT_STAGE];
-
-// UI labels (SSOT stage only) — keep existing wording
-export const CLIENT_STAGE_LABELS: Record<ClientStage, string> = {
-  [CLIENT_STAGE.LEAD]: "リード獲得",
-  [CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED]: "初回アポ日確定",
-  [CLIENT_STAGE.AI_URL_ISSUED]: "PALSS AI URL発行",
-  [CLIENT_STAGE.HEARING_COMPLETED]: "ヒアリング完了",
-  [CLIENT_STAGE.PROPOSAL_PREPARING]: "提案作成中",
-  [CLIENT_STAGE.PROPOSAL_MEETING_SCHEDULED]: "提案打合せ日確定",
-  [CLIENT_STAGE.PROPOSED]: "提案実施済",
-  [CLIENT_STAGE.CONTRACTED]: "契約",
-  [CLIENT_STAGE.ACTIVE]: "運用",
-  [CLIENT_STAGE.PAUSED]: "一時停止",
-  [CLIENT_STAGE.LOST]: "失注",
-  [CLIENT_STAGE.TERMINATED]: "解約",
-};
-
-// ======================================
-// Legacy Stage (compatibility - NOT SSOT)
-// ======================================
-export const LEGACY_STAGE = {
-  FIRST_APPOINTMENT: "first-appointment",
-  PALSS_AI: "palss-ai",
-  PROPOSAL: "proposal",
-  CONTRACT: "contract",
-  EXPIRED: "expired",
-  PENDING: "pending",
-  NEGOTIATING: "negotiating",
-} as const;
-
-export type LegacyStage = typeof LEGACY_STAGE[keyof typeof LEGACY_STAGE];
-
-export const LEGACY_STAGE_LABELS: Record<LegacyStage, string> = {
-  [LEGACY_STAGE.FIRST_APPOINTMENT]: "初回アポ",
-  [LEGACY_STAGE.PALSS_AI]: "PALSS AI",
-  [LEGACY_STAGE.PROPOSAL]: "提案",
-  [LEGACY_STAGE.CONTRACT]: "契約",
-  [LEGACY_STAGE.EXPIRED]: "期限切れ",
-  [LEGACY_STAGE.PENDING]: "保留中",
-  [LEGACY_STAGE.NEGOTIATING]: "商談中",
-};
-
-// ======================================
-// Compatibility: Contract Status (UI legacy support)
-// NOTE: This is for UI/data backward compatibility ONLY.
-// Do not treat CONTRACT_STATUS as SSOT.
-// ======================================
-export const CONTRACT_STATUS = { ...CLIENT_STAGE, ...LEGACY_STAGE } as const;
-export type ContractStatus = typeof CONTRACT_STATUS[keyof typeof CONTRACT_STATUS];
-
-// Labels for both SSOT + legacy (for UI compatibility)
-export const CONTRACT_STATUS_LABELS: Record<string, string> = {
-  ...CLIENT_STAGE_LABELS,
-  ...LEGACY_STAGE_LABELS,
-  unknown: "不明",
-};
-
-// ================================
-// Label helpers
-// ================================
-export function getClientStageLabel(stage: string): string {
-  // Prefer SSOT labels, then legacy labels
-  return (
-    CLIENT_STAGE_LABELS[stage as ClientStage] ??
-    LEGACY_STAGE_LABELS[stage as LegacyStage] ??
-    CONTRACT_STATUS_LABELS.unknown
-  );
-}
-
-// Backward compatibility alias
-export const getContractStatusLabel = getClientStageLabel;
-
-// Stopgap alias (if some file calls getContractStatusLabel2)
-export const getContractStatusLabel2 = getContractStatusLabel;
-
-// ======================================
-// Legacy -> SSOT normalization (explicit, with warnings)
-// ======================================
-const LEGACY_TO_STAGE_MAP: Partial<Record<LegacyStage, ClientStage>> = {
-  [LEGACY_STAGE.FIRST_APPOINTMENT]: CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED,
-  [LEGACY_STAGE.PALSS_AI]: CLIENT_STAGE.AI_URL_ISSUED,
-  [LEGACY_STAGE.PROPOSAL]: CLIENT_STAGE.PROPOSAL_PREPARING,
-  [LEGACY_STAGE.CONTRACT]: CLIENT_STAGE.CONTRACTED,
-  [LEGACY_STAGE.EXPIRED]: CLIENT_STAGE.TERMINATED,
-  [LEGACY_STAGE.PENDING]: CLIENT_STAGE.LEAD,
-  [LEGACY_STAGE.NEGOTIATING]: CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED,
-};
-
-/**
- * Normalize input stage into SSOT ClientStage.
- * - SSOT values pass through
- * - legacy values map (with warnings)
- * - unknown returns null + warnings
- */
-export function normalizeClientStage(input: string): {
-  stage: ClientStage | null;
-  warnings: string[];
-} {
-  if ((Object.values(CLIENT_STAGE) as string[]).includes(input)) {
-    return { stage: input as ClientStage, warnings: [] };
-  }
-  if ((Object.values(LEGACY_STAGE) as string[]).includes(input)) {
-    const mapped = LEGACY_TO_STAGE_MAP[input as LegacyStage] ?? null;
-    return {
-      stage: mapped,
-      warnings: [`legacy-stage-detected:${input}${mapped ? `->${mapped}` : ""}`],
-    };
-  }
-  return { stage: null, warnings: [`unknown-stage:${input}`] };
-}
-
-/**
- * Backward compatibility helper.
- * Returns mapped SSOT value if possible; otherwise returns original.
- * (Prefer normalizeClientStage for strict flows.)
- */
-export function migrateOldStatus(oldStatus: string): string {
-  const { stage } = normalizeClientStage(oldStatus);
-  return stage ?? oldStatus;
-}
-
-// ======================================
-// Client Health Status (compat / non-SSOT core)
-// ======================================
-export const CLIENT_HEALTH_STATUS = {
-  HEALTHY: "healthy",
-  APPROVAL_DELAY: "approval-delay",
-  EXTRA_REQUESTS: "extra-requests",
-  RECENT_DELAY: "recent-delay",
-} as const;
-
-export type ClientHealthStatus = typeof CLIENT_HEALTH_STATUS[keyof typeof CLIENT_HEALTH_STATUS];
-
-export const CLIENT_HEALTH_STATUS_LABELS: Record<string, string> = {
-  [CLIENT_HEALTH_STATUS.HEALTHY]: "順調",
-  [CLIENT_HEALTH_STATUS.APPROVAL_DELAY]: "承認滞留",
-  [CLIENT_HEALTH_STATUS.EXTRA_REQUESTS]: "追加要望増",
-  [CLIENT_HEALTH_STATUS.RECENT_DELAY]: "直近遅延",
-};
-
-export function getClientHealthStatusLabel(status: string): string {
-  return CLIENT_HEALTH_STATUS_LABELS[status] || "不明";
-}
-
-// ======================================
-// Client Event Type (SSOT - kebab fixed)
-// ======================================
-export const CLIENT_EVENT_TYPE = {
-  CLIENT_CREATED: "client-created",
-  STAGE_CHANGED: "stage-changed",
-  SALES_OWNER_CHANGED: "sales-owner-changed",
-  DIRECTION_OWNER_CHANGED: "direction-owner-changed",
-  SUPPORT_OWNER_CHANGED: "support-owner-changed", // RM-020: CP2_SCHEMA_LINKAGE
-  AI_URL_ISSUED: "ai-url-issued",
-  OUTBOX_PROCESSED: "outbox-processed",
-  PROPOSAL_READY: "proposal-ready",
-} as const;
-
-export type ClientEventType = typeof CLIENT_EVENT_TYPE[keyof typeof CLIENT_EVENT_TYPE];
-
-export const CLIENT_EVENT_TYPE_LABELS: Record<string, string> = {
-  [CLIENT_EVENT_TYPE.CLIENT_CREATED]: "クライアント作成",
-  [CLIENT_EVENT_TYPE.STAGE_CHANGED]: "ステージ変更",
-  [CLIENT_EVENT_TYPE.SALES_OWNER_CHANGED]: "営業担当変更",
-  [CLIENT_EVENT_TYPE.DIRECTION_OWNER_CHANGED]: "ディレクション担当変更",
-  [CLIENT_EVENT_TYPE.SUPPORT_OWNER_CHANGED]: "サポート担当変更", // RM-020: CP2_SCHEMA_LINKAGE
-  [CLIENT_EVENT_TYPE.AI_URL_ISSUED]: "PALSS AI URL発行",
-  [CLIENT_EVENT_TYPE.OUTBOX_PROCESSED]: "アウトボックス処理完了",
-  [CLIENT_EVENT_TYPE.PROPOSAL_READY]: "提案資料準備完了",
-};
-
-// ======================================
-// AI Output Type (SSOT - kebab fixed)
-// ======================================
-export const AI_OUTPUT_TYPE = {
-  PROPOSAL_DOC: "proposal-doc",
-  STRATEGY: "strategy",
-  CAPTION: "caption",
-  ANALYSIS: "analysis",
-  REPORT: "report",
-} as const;
-
-export type AIOutputType = typeof AI_OUTPUT_TYPE[keyof typeof AI_OUTPUT_TYPE];
-
-export const AI_OUTPUT_TYPE_LABELS: Record<string, string> = {
-  [AI_OUTPUT_TYPE.PROPOSAL_DOC]: "提案資料",
-  [AI_OUTPUT_TYPE.STRATEGY]: "戦略",
-  [AI_OUTPUT_TYPE.CAPTION]: "キャプション",
-  [AI_OUTPUT_TYPE.ANALYSIS]: "分析",
-  [AI_OUTPUT_TYPE.REPORT]: "レポート",
-};
-
-// Optional: UI-level subtypes (keep if current UI uses them)
-export const AI_OUTPUT_SUBTYPE = {
-  POST_IDEA: "post-idea",
-  HASHTAG: "hashtag",
-  CONTENT_PLAN: "content-plan",
-  STRATEGY_DOC: "strategy-doc",
-} as const;
-
-export type AIOutputSubtype = typeof AI_OUTPUT_SUBTYPE[keyof typeof AI_OUTPUT_SUBTYPE];
-
-// ======================================
-// Evaluation Decision (SSOT - kebab fixed)
-// ======================================
-export const EVALUATION_DECISION = {
-  ACCEPTED: "accepted",
-  REJECTED: "rejected",
-  NEEDS_REVISION: "needs-revision",
-} as const;
-
-export type EvaluationDecision = typeof EVALUATION_DECISION[keyof typeof EVALUATION_DECISION];
-
-export const EVALUATION_DECISION_LABELS: Record<string, string> = {
-  [EVALUATION_DECISION.ACCEPTED]: "採用",
-  [EVALUATION_DECISION.REJECTED]: "却下",
-  [EVALUATION_DECISION.NEEDS_REVISION]: "要修正",
-};
-
-// ======================================
-// Evaluation Reason Tag (SSOT - kebab fixed)
-// ======================================
-export const EVALUATION_REASON_TAG = {
-  TONE_MISMATCH: "tone-mismatch",
-  BRAND_VIOLATION: "brand-violation",
-  FACTUAL_ERROR: "factual-error",
-  COMPLIANCE_RISK: "compliance-risk",
-  MISSING_CTA: "missing-cta",
-  OFF_TARGET: "off-target",
-  TOO_LONG: "too-long",
-  TOO_SHORT: "too-short",
-  UNCLEAR: "unclear",
-  FORMAT_WRONG: "format-wrong",
-  DUPLICATE: "duplicate",
-  NEEDS_MORE_INFO: "needs-more-info",
-} as const;
-
-export type EvaluationReasonTag = typeof EVALUATION_REASON_TAG[keyof typeof EVALUATION_REASON_TAG];
-
-export const EVALUATION_REASON_TAG_LABELS: Record<string, string> = {
-  [EVALUATION_REASON_TAG.TONE_MISMATCH]: "トーン不一致",
-  [EVALUATION_REASON_TAG.BRAND_VIOLATION]: "禁止事項/ブランド違反",
-  [EVALUATION_REASON_TAG.FACTUAL_ERROR]: "事実誤認",
-  [EVALUATION_REASON_TAG.COMPLIANCE_RISK]: "法務/規約リスク",
-  [EVALUATION_REASON_TAG.MISSING_CTA]: "CTA不足",
-  [EVALUATION_REASON_TAG.OFF_TARGET]: "ターゲット不一致",
-  [EVALUATION_REASON_TAG.TOO_LONG]: "長すぎ",
-  [EVALUATION_REASON_TAG.TOO_SHORT]: "短すぎ",
-  [EVALUATION_REASON_TAG.UNCLEAR]: "分かりにくい",
-  [EVALUATION_REASON_TAG.FORMAT_WRONG]: "フォーマット違反",
-  [EVALUATION_REASON_TAG.DUPLICATE]: "重複",
-  [EVALUATION_REASON_TAG.NEEDS_MORE_INFO]: "情報不足",
-};
-
-// Optional: extra tags (non-SSOT) — keep only if current UI truly uses them
-export const EVALUATION_REASON_TAG_EXTRA = {
-  OFF_BRAND: "off-brand",
-  LEGAL_RISK: "legal-risk",
-  QUALITY_EXCELLENT: "quality-excellent",
-  CREATIVE_OUTSTANDING: "creative-outstanding",
-} as const;
-
-// ======================================
-// UI helper options (backward compatibility)
-// ======================================
-export function getContractStatusOptions() {
-  return [
-    { value: CLIENT_STAGE.LEAD, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.LEAD] },
-    { value: CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED] },
-    { value: CLIENT_STAGE.AI_URL_ISSUED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.AI_URL_ISSUED] },
-    { value: CLIENT_STAGE.HEARING_COMPLETED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.HEARING_COMPLETED] },
-    { value: CLIENT_STAGE.PROPOSAL_PREPARING, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PROPOSAL_PREPARING] },
-    { value: CLIENT_STAGE.PROPOSAL_MEETING_SCHEDULED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PROPOSAL_MEETING_SCHEDULED] },
-    { value: CLIENT_STAGE.PROPOSED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PROPOSED] },
-    { value: CLIENT_STAGE.CONTRACTED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.CONTRACTED] },
-    { value: CLIENT_STAGE.ACTIVE, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.ACTIVE] },
-    { value: CLIENT_STAGE.PAUSED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PAUSED] },
-    { value: CLIENT_STAGE.LOST, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.LOST] },
-    { value: CLIENT_STAGE.TERMINATED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.TERMINATED] },
-  ];
-}
-
-export function getLegacyContractStatusOptions() {
-  // Keep existing UI behavior (if it expects only active/paused/lead)
-  return [
-    { value: CLIENT_STAGE.LEAD, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.LEAD] },
-    { value: CLIENT_STAGE.ACTIVE, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.ACTIVE] },
-    { value: CLIENT_STAGE.PAUSED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PAUSED] },
-  ];
-}
-
-export function getContractModalStatusOptions() {
-  // Keep existing UI behavior that shows "商談中" (legacy) in a modal
-  // Note: saving should normalize legacy -> SSOT (do it in Usecase/migrate layer)
-  return [
-    { value: LEGACY_STAGE.NEGOTIATING, label: LEGACY_STAGE_LABELS[LEGACY_STAGE.NEGOTIATING] },
-    { value: CLIENT_STAGE.ACTIVE, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.ACTIVE] },
-    { value: CLIENT_STAGE.PAUSED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PAUSED] },
-    { value: CLIENT_STAGE.TERMINATED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.TERMINATED] },
-  ];
-}
\ No newline at end of file
diff --git a/src/src/modules/clients/domain/entities/clientEvent.ts b/src/src/modules/clients/domain/entities/clientEvent.ts
deleted file mode 100644
index 34ef33d..0000000
--- a/src/src/modules/clients/domain/entities/clientEvent.ts
+++ /dev/null
@@ -1,80 +0,0 @@
-// Client Event Types
-// Clean Architecture: Domain Layer - Entities
-// 依存: shared/domain/types/actor のみ
-// SSOT/SEI仕様完全準拠版
-
-import type { ActorId } from '../../../../shared/domain/types/actor';
-import { CLIENT_EVENT_TYPE, type ClientEventType } from '../constants/status';
-
-/**
- * Client Event
- * 
- * Clientに対する全ての操作を記録する不変ログ
- * - append-only（追記専用、削除・更新禁止）
- * - 監査ログとして機能
- * - デバッグ時の原因追跡に使用
- * 
- * SSOT/SEI準拠:
- * - type値はCLIENT_EVENT_TYPE定数から参照
- * - kebab-case固定
- */
-export interface ClientEvent {
-  /** イベントID（UUID） */
-  eventId: string;
-  
-  /** 対象ClientのID */
-  clientId: string;
-  
-  /** イベント種別（SSOT定数から参照） */
-  type: ClientEventType;
-  
-  /** イベント詳細データ */
-  payload: {
-    /** Stage変更の場合 */
-    prevStage?: string;
-    nextStage?: string;
-    
-    /** Owner変更の場合 */
-    prevOwnerId?: string | null;
-    nextOwnerId?: string | null;
-    
-    /** Client作成の場合 */
-    initialStage?: string;
-    clientName?: string;
-    
-    /** AI URL発行の場合 */
-    aiUrl?: string;
-    aiUrlExpiresAt?: string;
-    
-    /** Proposal準備完了の場合 */
-    proposalDocumentUrl?: string;
-    proposalNotes?: string;
-    
-    /** 任意の追加情報 */
-    notes?: string;
-    [key: string]: unknown;
-  };
-  
-  /** 操作主体（誰が実行したか） */
-  actorId: ActorId;
-  
-  /** イベント発生日時（ISO 8601） */
-  createdAt: string;
-}
-
-/**
- * Event作成のヘルパー関数
- * Domain層の純粋関数（外部依存なし）
- */
-export function createClientEvent(
-  params: Omit<ClientEvent, 'eventId' | 'createdAt'>
-): ClientEvent {
-  return {
-    eventId: crypto.randomUUID(),
-    createdAt: new Date().toISOString(),
-    ...params,
-  };
-}
-
-// Re-export for convenience
-export { CLIENT_EVENT_TYPE, type ClientEventType };
\ No newline at end of file
diff --git a/src/src/modules/clients/presentation/constants/clientDisplayStatus.ts b/src/src/modules/clients/presentation/constants/clientDisplayStatus.ts
deleted file mode 100644
index e1a1d76..0000000
--- a/src/src/modules/clients/presentation/constants/clientDisplayStatus.ts
+++ /dev/null
@@ -1,17 +0,0 @@
-// Client Display Status (UI 3-value system)
-// Presentation Layer: UI-specific constants for simplified status display
-// NOTE: This is NOT SSOT. SSOT is ClientStage (12 values).
-// This is a UI-only simplification for Clients list display.
-
-export const CLIENT_DISPLAY_STATUS = {
-  ACTIVE: 'active',
-  PENDING: 'pending',
-  PAUSED: 'paused',
-} as const;
-
-export type ClientDisplayStatus = typeof CLIENT_DISPLAY_STATUS[keyof typeof CLIENT_DISPLAY_STATUS];
-
-// Type guard
-export function isClientDisplayStatus(value: string): value is ClientDisplayStatus {
-  return Object.values(CLIENT_DISPLAY_STATUS).includes(value as ClientDisplayStatus);
-}
diff --git a/src/src/modules/clients/presentation/constants/pipelineFilterId.ts b/src/src/modules/clients/presentation/constants/pipelineFilterId.ts
deleted file mode 100644
index e53c95d..0000000
--- a/src/src/modules/clients/presentation/constants/pipelineFilterId.ts
+++ /dev/null
@@ -1,20 +0,0 @@
-// Pipeline Filter ID (UI 5-value system + 'all')
-// Presentation Layer: UI-specific constants for pipeline filtering
-// NOTE: This is NOT SSOT. SSOT is ClientStage (12 values).
-// This is a UI-only filtering system for the Clients pipeline view.
-
-export const PIPELINE_FILTER_ID = {
-  ALL: 'all',
-  LEAD: 'lead',
-  PROPOSAL: 'proposal',
-  NEGOTIATION: 'negotiation',
-  CONTRACT: 'contract',
-  ACTIVE: 'active',
-} as const;
-
-export type PipelineFilterId = typeof PIPELINE_FILTER_ID[keyof typeof PIPELINE_FILTER_ID];
-
-// Type guard
-export function isPipelineFilterId(value: string): value is PipelineFilterId {
-  return Object.values(PIPELINE_FILTER_ID).includes(value as PipelineFilterId);
-}
diff --git a/src/src/modules/users/adapters/controllers/useUserUsecases.ts b/src/src/modules/users/adapters/controllers/useUserUsecases.ts
deleted file mode 100644
index d1401fe..0000000
--- a/src/src/modules/users/adapters/controllers/useUserUsecases.ts
+++ /dev/null
@@ -1,49 +0,0 @@
-// User Usecases Hook
-// Clean Architecture: Adapters Layer - Controllers
-// 依存: Application層（Usecases）とMain層（DI）
-// RM-021: CP2_SCHEMA_LINKAGE
-
-import { useCallback, useMemo } from 'react';
-import type { IUserUsecase } from '../../application/usecases/UserUsecase';
-import type { ActorId } from '../../../../shared/domain/types/actor';
-import { getUserUsecase } from '../../../../main/di/userContainer';
-
-/**
- * User Usecases Hook
- * 
- * UIコンポーネントから使いやすいReact Hook
- * - DI Containerから取得したUsecaseを提供
- * - useCallbackでメモ化し、再レンダリングを最小化
- * 
- * 使い方:
- * ```tsx
- * const { linkUserToClient } = useUserUsecases();
- * 
- * // Client roleユーザーをクライアントにリンク
- * await linkUserToClient({
- *   userId: 'user-123',
- *   linkedClientId: 'client-456',
- *   actorId: 'user:admin-01',
- * });
- * ```
- */
-export function useUserUsecases() {
-  // DIコンテナからUsecaseを取得（シングルトン）
-  const usecase: IUserUsecase = useMemo(() => getUserUsecase(), []);
-
-  // Client roleユーザーをクライアントにリンク
-  const linkUserToClient = useCallback(
-    async (params: {
-      userId: string;
-      linkedClientId: string | null;
-      actorId: ActorId;
-    }) => {
-      await usecase.linkUserToClient(params);
-    },
-    [usecase]
-  );
-
-  return {
-    linkUserToClient,
-  };
-}
diff --git a/src/src/modules/users/application/usecases/UserUsecase.ts b/src/src/modules/users/application/usecases/UserUsecase.ts
deleted file mode 100644
index b8f6b16..0000000
--- a/src/src/modules/users/application/usecases/UserUsecase.ts
+++ /dev/null
@@ -1,80 +0,0 @@
-// User Usecase
-// Clean Architecture: Application Layer - Use Cases
-// 依存: Ports（インターフェース）とDomain（エンティティ・ヘルパー関数）のみ
-// RM-021: CP2_SCHEMA_LINKAGE
-
-import type { ActorId } from '../../../../shared/domain/types/actor';
-
-/**
- * User Repository Interface（Port）
- */
-export interface IUserRepository {
-  getUserById(userId: string): Promise<{ id: string; linkedClientId?: string | null } | null>;
-  updateUser(userId: string, updates: { linkedClientId?: string | null }): Promise<void>;
-}
-
-/**
- * User Usecase Interface
- * 
- * SSOT/SEI原則:
- * - Repository直叩き禁止
- * - 全てのUser操作はこのUsecaseを経由
- * - linkedClientId更新はUsecase統制
- */
-export interface IUserUsecase {
-  /**
-   * CLIENT roleユーザーのlinkedClientId設定（RM-021: CP2_SCHEMA_LINKAGE）
-   * - User.linkedClientId更新
-   * - actorId必須（監査性が重要）
-   * 
-   * @param params - { userId, linkedClientId, actorId }
-   * @returns Promise<void>
-   */
-  linkUserToClient(params: {
-    userId: string;
-    linkedClientId: string | null;
-    actorId: ActorId;
-  }): Promise<void>;
-}
-
-/**
- * User Usecase実装
- * 
- * Clean Architecture原則:
- * - 具象Repositoryに依存しない（Portのみ）
- * - window/localStorage/React等のフレームワーク詳細に依存しない
- * - 純粋なビジネスロジックのみ
- */
-export class UserUsecase implements IUserUsecase {
-  constructor(private userRepo: IUserRepository) {}
-
-  async linkUserToClient(params: {
-    userId: string;
-    linkedClientId: string | null;
-    actorId: ActorId;
-  }): Promise<void> {
-    const user = await this.userRepo.getUserById(params.userId);
-    
-    if (!user) {
-      throw new Error(`User not found: ${params.userId}`);
-    }
-
-    const prevLinkedClientId = user.linkedClientId || null;
-
-    // 変更がない場合はスキップ
-    if (prevLinkedClientId === params.linkedClientId) {
-      console.log(`[UserUsecase] linkedClientId unchanged for ${params.userId}. Skipping.`);
-      return;
-    }
-
-    // linkedClientId更新
-    await this.userRepo.updateUser(params.userId, {
-      linkedClientId: params.linkedClientId,
-    });
-
-    console.log(
-      `[UserUsecase] linkedClientId changed: ${prevLinkedClientId} → ${params.linkedClientId} ` +
-      `(User: ${params.userId}, Actor: ${params.actorId})`
-    );
-  }
-}
diff --git a/src/src/modules/users/infrastructure/repositories/UserRepository.ts b/src/src/modules/users/infrastructure/repositories/UserRepository.ts
deleted file mode 100644
index 2ec30b7..0000000
--- a/src/src/modules/users/infrastructure/repositories/UserRepository.ts
+++ /dev/null
@@ -1,43 +0,0 @@
-// User Repository (LocalStorage implementation)
-// Clean Architecture: Infrastructure Layer
-// 依存: storage/STORAGE_KEYS のみ
-// RM-021: CP2_SCHEMA_LINKAGE
-
-import { storage, STORAGE_KEYS } from '../../../../infrastructure/persistence/localStorage/storage';
-import type { IUserRepository } from '../../application/usecases/UserUsecase';
-import type { User } from '../../../../../utils/mockDatabase';
-
-/**
- * User Repository (LocalStorage implementation)
- * 
- * SSOT/SEI原則:
- * - STORAGE_KEYS.TEAM_MEMBERS / CURRENT_USER を操作
- * - linkedClientId更新に対応
- */
-export class UserRepository implements IUserRepository {
-  async getUserById(userId: string): Promise<{ id: string; linkedClientId?: string | null } | null> {
-    const users = storage.get<User[]>(STORAGE_KEYS.TEAM_MEMBERS) || [];
-    return users.find(u => u.id === userId) || null;
-  }
-
-  async updateUser(userId: string, updates: { linkedClientId?: string | null }): Promise<void> {
-    // TEAM_MEMBERS更新
-    const users = storage.get<User[]>(STORAGE_KEYS.TEAM_MEMBERS) || [];
-    const index = users.findIndex(u => u.id === userId);
-    
-    if (index === -1) {
-      throw new Error(`User not found in TEAM_MEMBERS: ${userId}`);
-    }
-
-    users[index] = { ...users[index], ...updates };
-    storage.set(STORAGE_KEYS.TEAM_MEMBERS, users);
-
-    // CURRENT_USER更新（対象ユーザーがログイン中の場合）
-    const currentUser = storage.get<User>(STORAGE_KEYS.CURRENT_USER);
-    if (currentUser && currentUser.id === userId) {
-      storage.set(STORAGE_KEYS.CURRENT_USER, { ...currentUser, ...updates });
-    }
-
-    console.log(`[UserRepository] User updated: ${userId}`, updates);
-  }
-}
diff --git a/src/src/shared/domain/constants/approvalStatus.ts b/src/src/shared/domain/constants/approvalStatus.ts
deleted file mode 100644
index 37d3811..0000000
--- a/src/src/shared/domain/constants/approvalStatus.ts
+++ /dev/null
@@ -1,73 +0,0 @@
-// PALSS SYSTEM — SSOT/SEI: Approval Status (Domain Layer)
-// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
-// SSOT_REGISTRY.md v1.0 — B) Tasks/Approvals
-
-/**
- * Approval Status（SSOT / 保存値）
- * 
- * 契約値: kebab-case（immutable / リネーム禁止）
- * - pending
- * - approved
- * - rejected
- * - revision
- */
-export const APPROVAL_STATUS = {
-  PENDING: 'pending',
-  APPROVED: 'approved',
-  REJECTED: 'rejected',
-  REVISION: 'revision',
-} as const;
-
-/**
- * ApprovalStatus型（SSOT定数から導出）
- * 
- * union直書き禁止：型は必ず定数から導出する
- */
-export type ApprovalStatus = typeof APPROVAL_STATUS[keyof typeof APPROVAL_STATUS];
-
-/**
- * APPROVAL_STATUS値の配列（検証用）
- */
-const APPROVAL_STATUS_VALUES = Object.values(APPROVAL_STATUS);
-
-/**
- * ApprovalStatus正規化（unknown検出 + SSOT汚染防止）
- * 
- * Policy:
- * - SSOT値なら value=入力, warnings=[]
- * - それ以外は value=null, warnings=['unknown-approval-status:<input>']
- * - unknownは保存しない（保存口で拒否）
- * 
- * @param input - 入力値（文字列）
- * @returns { value: ApprovalStatus | null, warnings: string[] }
- */
-export function normalizeApprovalStatus(input: string): { 
-  value: ApprovalStatus | null; 
-  warnings: string[] 
-} {
-  // SSOT値チェック
-  if (APPROVAL_STATUS_VALUES.includes(input as ApprovalStatus)) {
-    return {
-      value: input as ApprovalStatus,
-      warnings: [],
-    };
-  }
-
-  // Unknown値
-  return {
-    value: null,
-    warnings: [`unknown-approval-status:${input}`],
-  };
-}
-
-/**
- * ApprovalStatus日本語ラベル（UIレベル / 非SSOT）
- * 
- * NOTE: 表示専用。保存・比較には使用禁止。
- */
-export const APPROVAL_STATUS_LABEL: Record<ApprovalStatus, string> = {
-  [APPROVAL_STATUS.PENDING]: '承認待ち',
-  [APPROVAL_STATUS.APPROVED]: '承認済み',
-  [APPROVAL_STATUS.REJECTED]: '差し戻し',
-  [APPROVAL_STATUS.REVISION]: '修正依頼',
-};
diff --git a/src/src/shared/domain/constants/contentStatus.ts b/src/src/shared/domain/constants/contentStatus.ts
deleted file mode 100644
index 9286bdc..0000000
--- a/src/src/shared/domain/constants/contentStatus.ts
+++ /dev/null
@@ -1,70 +0,0 @@
-// PALSS SYSTEM — SSOT/SEI: Content Status (Domain Layer)
-// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
-// SSOT_REGISTRY.md v1.0 — C) Content
-
-/**
- * Content Status（SSOT / 保存値）
- * 
- * 契約値: 英小文字（immutable / リネーム禁止）
- * - scheduled
- * - published
- * - draft
- */
-export const CONTENT_STATUS = {
-  SCHEDULED: 'scheduled',
-  PUBLISHED: 'published',
-  DRAFT: 'draft',
-} as const;
-
-/**
- * ContentStatus型（SSOT定数から導出）
- * 
- * union直書き禁止：型は必ず定数から導出する
- */
-export type ContentStatus = typeof CONTENT_STATUS[keyof typeof CONTENT_STATUS];
-
-/**
- * CONTENT_STATUS値の配列（検証用）
- */
-const CONTENT_STATUS_VALUES = Object.values(CONTENT_STATUS);
-
-/**
- * ContentStatus正規化（unknown検出 + SSOT汚染防止）
- * 
- * Policy:
- * - SSOT値なら value=入力, warnings=[]
- * - それ以外は value=null, warnings=['unknown-content-status:<input>']
- * - unknownは保存しない（保存口で拒否）
- * 
- * @param input - 入力値（文字列）
- * @returns { value: ContentStatus | null, warnings: string[] }
- */
-export function normalizeContentStatus(input: string): { 
-  value: ContentStatus | null; 
-  warnings: string[] 
-} {
-  // SSOT値チェック
-  if (CONTENT_STATUS_VALUES.includes(input as ContentStatus)) {
-    return {
-      value: input as ContentStatus,
-      warnings: [],
-    };
-  }
-
-  // Unknown値
-  return {
-    value: null,
-    warnings: [`unknown-content-status:${input}`],
-  };
-}
-
-/**
- * ContentStatus日本語ラベル（UIレベル / 非SSOT）
- * 
- * NOTE: 表示専用。保存・比較には使用禁止。
- */
-export const CONTENT_STATUS_LABEL: Record<ContentStatus, string> = {
-  [CONTENT_STATUS.SCHEDULED]: '予約済み',
-  [CONTENT_STATUS.PUBLISHED]: '公開済み',
-  [CONTENT_STATUS.DRAFT]: '下書き',
-};
diff --git a/src/src/shared/domain/constants/contentType.ts b/src/src/shared/domain/constants/contentType.ts
deleted file mode 100644
index 8a7b3f0..0000000
--- a/src/src/shared/domain/constants/contentType.ts
+++ /dev/null
@@ -1,70 +0,0 @@
-// PALSS SYSTEM — SSOT/SEI: Content Type (Domain Layer)
-// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
-// SSOT_REGISTRY.md v1.0 — C) Content
-
-/**
- * Content Type（SSOT / 保存値）
- * 
- * 契約値: 英小文字（immutable / リネーム禁止）
- * - video
- * - image
- * - copy
- */
-export const CONTENT_TYPE = {
-  VIDEO: 'video',
-  IMAGE: 'image',
-  COPY: 'copy',
-} as const;
-
-/**
- * ContentType型（SSOT定数から導出）
- * 
- * union直書き禁止：型は必ず定数から導出する
- */
-export type ContentType = typeof CONTENT_TYPE[keyof typeof CONTENT_TYPE];
-
-/**
- * CONTENT_TYPE値の配列（検証用）
- */
-const CONTENT_TYPE_VALUES = Object.values(CONTENT_TYPE);
-
-/**
- * ContentType正規化（unknown検出 + SSOT汚染防止）
- * 
- * Policy:
- * - SSOT値なら value=入力, warnings=[]
- * - それ以外は value=null, warnings=['unknown-content-type:<input>']
- * - unknownは保存しない（保存口で拒否）
- * 
- * @param input - 入力値（文字列）
- * @returns { value: ContentType | null, warnings: string[] }
- */
-export function normalizeContentType(input: string): { 
-  value: ContentType | null; 
-  warnings: string[] 
-} {
-  // SSOT値チェック
-  if (CONTENT_TYPE_VALUES.includes(input as ContentType)) {
-    return {
-      value: input as ContentType,
-      warnings: [],
-    };
-  }
-
-  // Unknown値
-  return {
-    value: null,
-    warnings: [`unknown-content-type:${input}`],
-  };
-}
-
-/**
- * ContentType日本語ラベル（UIレベル / 非SSOT）
- * 
- * NOTE: 表示専用。保存・比較には使用禁止。
- */
-export const CONTENT_TYPE_LABEL: Record<ContentType, string> = {
-  [CONTENT_TYPE.VIDEO]: '動画',
-  [CONTENT_TYPE.IMAGE]: '画像',
-  [CONTENT_TYPE.COPY]: 'テキスト',
-};
diff --git a/src/src/shared/domain/constants/index.ts b/src/src/shared/domain/constants/index.ts
deleted file mode 100644
index 859ae1f..0000000
--- a/src/src/shared/domain/constants/index.ts
+++ /dev/null
@@ -1,40 +0,0 @@
-// PALSS SYSTEM — SSOT/SEI: Domain Constants (Re-export)
-// Clean Architecture: Domain — 依存ゼロ
-
-// A) Members/Roles
-export {
-  MEMBER_ROLE,
-  MEMBER_ROLE_LABEL,
-  normalizeMemberRole,
-  type MemberRole,
-} from './memberRole';
-
-// B) Tasks/Approvals
-export {
-  TASK_STATUS,
-  TASK_STATUS_LABEL,
-  normalizeTaskStatus,
-  type TaskStatus,
-} from './taskStatus';
-
-export {
-  APPROVAL_STATUS,
-  APPROVAL_STATUS_LABEL,
-  normalizeApprovalStatus,
-  type ApprovalStatus,
-} from './approvalStatus';
-
-// C) Content
-export {
-  CONTENT_TYPE,
-  CONTENT_TYPE_LABEL,
-  normalizeContentType,
-  type ContentType,
-} from './contentType';
-
-export {
-  CONTENT_STATUS,
-  CONTENT_STATUS_LABEL,
-  normalizeContentStatus,
-  type ContentStatus,
-} from './contentStatus';
diff --git a/src/src/shared/domain/constants/memberRole.ts b/src/src/shared/domain/constants/memberRole.ts
deleted file mode 100644
index 1eb43cd..0000000
--- a/src/src/shared/domain/constants/memberRole.ts
+++ /dev/null
@@ -1,94 +0,0 @@
-// PALSS SYSTEM — SSOT/SEI: Member Role (Domain Layer)
-// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
-// SSOT_REGISTRY.md v1.0 — A) Members/Roles
-
-/**
- * Member Role（SSOT / 保存値）
- * 
- * 契約値: 英小文字（immutable / リネーム禁止）
- * - sales
- * - direction
- * - editor
- * - creator
- * - support
- * - client
- */
-export const MEMBER_ROLE = {
-  SALES: 'sales',
-  DIRECTION: 'direction',
-  EDITOR: 'editor',
-  CREATOR: 'creator',
-  SUPPORT: 'support',
-  CLIENT: 'client',
-} as const;
-
-/**
- * MemberRole型（SSOT定数から導出）
- * 
- * union直書き禁止：型は必ず定数から導出する
- */
-export type MemberRole = typeof MEMBER_ROLE[keyof typeof MEMBER_ROLE];
-
-/**
- * MEMBER_ROLE値の配列（検証用）
- */
-const MEMBER_ROLE_VALUES = Object.values(MEMBER_ROLE);
-
-/**
- * MemberRole正規化（unknown検出 + SSOT汚染防止）
- * 
- * Policy:
- * - SSOT値なら value=入力, warnings=[]
- * - それ以外は value=null, warnings=['unknown-member-role:<input>']
- * - unknownは保存しない（保存口で拒否）
- * 
- * @param input - 入力値（文字列）
- * @returns { value: MemberRole | null, warnings: string[] }
- */
-export function normalizeMemberRole(input: string): { 
-  value: MemberRole | null; 
-  warnings: string[] 
-} {
-  // SSOT値チェック
-  if (MEMBER_ROLE_VALUES.includes(input as MemberRole)) {
-    return {
-      value: input as MemberRole,
-      warnings: [],
-    };
-  }
-
-  // Unknown値
-  return {
-    value: null,
-    warnings: [`unknown-member-role:${input}`],
-  };
-}
-
-/**
- * MemberRole日本語ラベル（UIレベル / 非SSOT）
- * 
- * NOTE: 表示専用。保存・比較には使用禁止。
- */
-export const MEMBER_ROLE_LABEL: Record<MemberRole, string> = {
-  [MEMBER_ROLE.SALES]: '営業',
-  [MEMBER_ROLE.DIRECTION]: 'ディレクター',
-  [MEMBER_ROLE.EDITOR]: '編集',
-  [MEMBER_ROLE.CREATOR]: 'クリエイター',
-  [MEMBER_ROLE.SUPPORT]: 'サポート',
-  [MEMBER_ROLE.CLIENT]: 'クライアント',
-};
-
-/**
- * Role表示順序（QAパネル等のUI用）
- * 
- * NOTE: UI表示順序のみ。保存・比較には使用禁止。
- * CLIENT roleは最後（外部ユーザー扱い）
- */
-export const MEMBER_ROLE_DISPLAY_ORDER: MemberRole[] = [
-  MEMBER_ROLE.SALES,
-  MEMBER_ROLE.DIRECTION,
-  MEMBER_ROLE.EDITOR,
-  MEMBER_ROLE.CREATOR,
-  MEMBER_ROLE.SUPPORT,
-  MEMBER_ROLE.CLIENT, // 最後（外部ユーザー）
-];
\ No newline at end of file
diff --git a/src/src/shared/domain/constants/taskStatus.ts b/src/src/shared/domain/constants/taskStatus.ts
deleted file mode 100644
index 13b0bd4..0000000
--- a/src/src/shared/domain/constants/taskStatus.ts
+++ /dev/null
@@ -1,76 +0,0 @@
-// PALSS SYSTEM — SSOT/SEI: Task Status (Domain Layer)
-// Clean Architecture: Domain — 依存ゼロ（React/window/localStorage等を一切importしない）
-// SSOT_REGISTRY.md v1.0 — B) Tasks/Approvals
-
-/**
- * Task Status（SSOT / 保存値）
- * 
- * 契約値: kebab-case（immutable / リネーム禁止）
- * - pending
- * - in-progress
- * - approval
- * - rejected
- * - completed
- */
-export const TASK_STATUS = {
-  PENDING: 'pending',
-  IN_PROGRESS: 'in-progress',
-  APPROVAL: 'approval',
-  REJECTED: 'rejected',
-  COMPLETED: 'completed',
-} as const;
-
-/**
- * TaskStatus型（SSOT定数から導出）
- * 
- * union直書き禁止：型は必ず定数から導出する
- */
-export type TaskStatus = typeof TASK_STATUS[keyof typeof TASK_STATUS];
-
-/**
- * TASK_STATUS値の配列（検証用）
- */
-const TASK_STATUS_VALUES = Object.values(TASK_STATUS);
-
-/**
- * TaskStatus正規化（unknown検出 + SSOT汚染防止）
- * 
- * Policy:
- * - SSOT値なら value=入力, warnings=[]
- * - それ以外は value=null, warnings=['unknown-task-status:<input>']
- * - unknownは保存しない（保存口で拒否）
- * 
- * @param input - 入力値（文字列）
- * @returns { value: TaskStatus | null, warnings: string[] }
- */
-export function normalizeTaskStatus(input: string): { 
-  value: TaskStatus | null; 
-  warnings: string[] 
-} {
-  // SSOT値チェック
-  if (TASK_STATUS_VALUES.includes(input as TaskStatus)) {
-    return {
-      value: input as TaskStatus,
-      warnings: [],
-    };
-  }
-
-  // Unknown値
-  return {
-    value: null,
-    warnings: [`unknown-task-status:${input}`],
-  };
-}
-
-/**
- * TaskStatus日本語ラベル（UIレベル / 非SSOT）
- * 
- * NOTE: 表示専用。保存・比較には使用禁止。
- */
-export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
-  [TASK_STATUS.PENDING]: '未着手',
-  [TASK_STATUS.IN_PROGRESS]: '進行中',
-  [TASK_STATUS.APPROVAL]: '承認待ち',
-  [TASK_STATUS.REJECTED]: '差し戻し',
-  [TASK_STATUS.COMPLETED]: '完了',
-};
diff --git a/src/src/shared/domain/types/actor.ts b/src/src/shared/domain/types/actor.ts
deleted file mode 100644
index e93326f..0000000
--- a/src/src/shared/domain/types/actor.ts
+++ /dev/null
@@ -1,39 +0,0 @@
-// Actor Types
-// Clean Architecture: Shared Domain Layer
-// 依存: なし（共通の概念）
-
-/**
- * Actor ID - 操作主体の識別子
- * 
- * - "system": システム自動処理
- * - "user:{userId}": 社内ユーザー（営業・ディレクター等）
- * - "client:{clientId}": クライアント入力（将来のヒアリング機能用）
- */
-export type ActorId =
-  | "system"
-  | `user:${string}`
-  | `client:${string}`;
-
-/**
- * Actor情報の取得（表示用）
- * @param actorId - Actor ID
- * @returns 表示用のActor名
- */
-export function getActorDisplayName(actorId: ActorId): string {
-  if (actorId === "system") {
-    return "システム";
-  }
-  
-  if (actorId.startsWith("user:")) {
-    const userId = actorId.substring(5);
-    // TODO: 実際のユーザー名を取得するロジック
-    return `ユーザー (${userId})`;
-  }
-  
-  if (actorId.startsWith("client:")) {
-    const clientId = actorId.substring(7);
-    return `クライアント (${clientId})`;
-  }
-  
-  return "不明";
-}
diff --git a/src/types/actor.ts b/src/types/actor.ts
index 5a0cf38..701c1aa 100644
--- a/src/types/actor.ts
+++ b/src/types/actor.ts
@@ -1,8 +1,8 @@
 // Actor Types
 // ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
-// 新規コードは src/shared/domain/types/actor.ts を直接importすること
+// 新規コードは src/core/shared/domain/types/actor.ts を直接importすること
 
 export {
   type ActorId,
   getActorDisplayName,
-} from '../src/shared/domain/types/actor';
+} from '../core/shared/domain/types/actor';
diff --git a/src/types/event.ts b/src/types/event.ts
index a4811b8..133e8c7 100644
--- a/src/types/event.ts
+++ b/src/types/event.ts
@@ -1,9 +1,9 @@
 // Client Event Types
 // ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
-// 新規コードは src/modules/clients/domain/entities/clientEvent.ts を直接importすること
+// 新規コードは src/core/modules/clients/domain/entities/clientEvent.ts を直接importすること
 
 export {
   type ClientEventType,
   type ClientEvent,
   createClientEvent,
-} from '../src/modules/clients/domain/entities/clientEvent';
+} from '../core/modules/clients/domain/entities/clientEvent';
diff --git a/src/usecases/clientUsecase.ts b/src/usecases/clientUsecase.ts
index 589d1f8..e976b8c 100644
--- a/src/usecases/clientUsecase.ts
+++ b/src/usecases/clientUsecase.ts
@@ -1,8 +1,8 @@
 // Client Usecase
 // ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
-// 新規コードは src/modules/clients/application/usecases/ClientUsecase.ts を直接importすること
+// 新規コードは src/core/modules/clients/application/usecases/ClientUsecase.ts を直接importすること
 
 export {
   type IClientUsecase,
   ClientUsecase,
-} from '../src/modules/clients/application/usecases/ClientUsecase';
+} from '../core/modules/clients/application/usecases/ClientUsecase';
diff --git a/src/utils/appState.ts b/src/utils/appState.ts
index 7b31097..d988c43 100644
--- a/src/utils/appState.ts
+++ b/src/utils/appState.ts
@@ -2,7 +2,7 @@
 // UIの見た目を変えず、データ配線のための状態管理
 
 import { storage, STORAGE_KEYS } from './storage';
-import { MEMBER_ROLE } from '../src/shared/domain/constants/memberRole';
+import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
 
 export interface AppState {
   // 選択中のクライアント（グローバル）
diff --git a/src/utils/clientData.ts b/src/utils/clientData.ts
index 1796371..dd126a6 100644
--- a/src/utils/clientData.ts
+++ b/src/utils/clientData.ts
@@ -7,12 +7,12 @@ import { Client, addClient, getAllClients as getDBClients, getCurrentUser, setCu
 import { getOutboxItems, syncPendingOutboxItems, addOutboxItem, updateOutboxItem, deleteOutboxItem, getPendingOutboxCount, updateEntityFieldVersion, getEntityFieldVersion } from './outbox';
 import { isSupabaseAvailable } from './supabase';
 import type { Database } from '../types/database.types';
-import { STORAGE_KEYS } from '../src/infrastructure/persistence/localStorage/storage';
-import { CLIENT_STAGE, LEGACY_STAGE } from '../src/modules/clients/domain/constants/status';
-import { TASK_STATUS, type TaskStatus } from '../src/shared/domain/constants/taskStatus';
-import { APPROVAL_STATUS, type ApprovalStatus } from '../src/shared/domain/constants/approvalStatus';
-import { CONTENT_TYPE, type ContentType } from '../src/shared/domain/constants/contentType';
-import { CONTENT_STATUS, type ContentStatus } from '../src/shared/domain/constants/contentStatus';
+import { STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/storage';
+import { CLIENT_STAGE, LEGACY_STAGE } from '../core/modules/clients/domain/constants/status';
+import { TASK_STATUS, type TaskStatus } from '../core/shared/domain/constants/taskStatus';
+import { APPROVAL_STATUS, type ApprovalStatus } from '../core/shared/domain/constants/approvalStatus';
+import { CONTENT_TYPE, type ContentType } from '../core/shared/domain/constants/contentType';
+import { CONTENT_STATUS, type ContentStatus } from '../core/shared/domain/constants/contentStatus';
 
 import { normalizeTask, normalizeApproval, touchTask, touchApproval, normalizeTasks, normalizeApprovals } from './dataMigration';
 // Phase 9.3: Repository経由でデータ取得
@@ -21,7 +21,7 @@ import { getCurrentAuthUser } from './auth';
 // ✅ Step 4: generateAdditionalClients import削除（不要）
 import { getAllContracts, type Contract } from './contractData';
 // ✅ P1 AUDIT: SSOT型参照を追加
-import type { ClientStage, LegacyStage } from '../src/modules/clients/domain/constants/status';
+import type { ClientStage, LegacyStage } from '../core/modules/clients/domain/constants/status';
 
 export interface ClientBasicInfo {
   id: string;
diff --git a/src/utils/contractData.ts b/src/utils/contractData.ts
index 9330277..e23ed66 100644
--- a/src/utils/contractData.ts
+++ b/src/utils/contractData.ts
@@ -11,7 +11,7 @@ import {
   ClientStage, 
   CLIENT_STAGE, 
   normalizeClientStage 
-} from '../src/modules/clients/domain/constants/status';
+} from '../core/modules/clients/domain/constants/status';
 
 export interface Contract {
   id: string;
diff --git a/src/utils/dataMigration.ts b/src/utils/dataMigration.ts
index 330db1a..be6e50f 100644
--- a/src/utils/dataMigration.ts
+++ b/src/utils/dataMigration.ts
@@ -2,8 +2,8 @@
 // Phase 4: Task/Approvalの不足フィールドを補完する
 
 import { ClientTask, ClientApproval } from './clientData';
-import { TASK_STATUS } from '../src/shared/domain/constants/taskStatus';
-import { APPROVAL_STATUS } from '../src/shared/domain/constants/approvalStatus';
+import { TASK_STATUS } from '../core/shared/domain/constants/taskStatus';
+import { APPROVAL_STATUS } from '../core/shared/domain/constants/approvalStatus';
 
 /**
  * タスクIDからハッシュ値を生成（2-10の範囲）
diff --git a/src/utils/kpiCalculator.ts b/src/utils/kpiCalculator.ts
index e66fe5a..6896139 100644
--- a/src/utils/kpiCalculator.ts
+++ b/src/utils/kpiCalculator.ts
@@ -5,8 +5,8 @@ import { getAllTasks, getAllApprovals, ClientTask, Approval } from './clientData
 import { getAllContracts, Contract } from './contractData';
 import { getQAConfig } from './qaConfig';
 import { normalizeTasks, normalizeApprovals } from './dataMigration';
-import { TASK_STATUS } from '../src/shared/domain/constants/taskStatus';
-import { APPROVAL_STATUS } from '../src/shared/domain/constants/approvalStatus';
+import { TASK_STATUS } from '../core/shared/domain/constants/taskStatus';
+import { APPROVAL_STATUS } from '../core/shared/domain/constants/approvalStatus';
 
 // ========================
 // Direction KPI
diff --git a/src/utils/mockDatabase.ts b/src/utils/mockDatabase.ts
index 0eb416b..39eb238 100644
--- a/src/utils/mockDatabase.ts
+++ b/src/utils/mockDatabase.ts
@@ -1,6 +1,6 @@
 // Mock Database for testing cross-account data sharing
 import { storage, STORAGE_KEYS } from './storage';
-import { MEMBER_ROLE, type MemberRole } from '../src/shared/domain/constants/memberRole';
+import { MEMBER_ROLE, type MemberRole } from '../core/shared/domain/constants/memberRole';
 
 export interface User {
   id: string;
diff --git a/src/utils/screenMap.ts b/src/utils/screenMap.ts
index 78ac71d..16e6646 100644
--- a/src/utils/screenMap.ts
+++ b/src/utils/screenMap.ts
@@ -1,7 +1,7 @@
 // Phase 6: Screen Map Definition
 // 全画面の定義と遷移情報
 
-import { MEMBER_ROLE } from '../src/shared/domain/constants/memberRole';
+import { MEMBER_ROLE } from '../core/shared/domain/constants/memberRole';
 
 export interface ScreenDefinition {
   id: string;
diff --git a/src/utils/storage.ts b/src/utils/storage.ts
index 4409de6..3713ebd 100644
--- a/src/utils/storage.ts
+++ b/src/utils/storage.ts
@@ -1,8 +1,8 @@
 // LocalStorage utility functions with type safety
 // ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
-// 新規コードは src/infrastructure/persistence/localStorage/storage.ts を直接importすること
+// 新規コードは src/core/infrastructure/persistence/localStorage/storage.ts を直接importすること
 
 export {
   storage,
   STORAGE_KEYS,
-} from '../src/infrastructure/persistence/localStorage/storage';
+} from '../core/infrastructure/persistence/localStorage/storage';
diff --git a/src/utils/supabase.ts b/src/utils/supabase.ts
index 731ff58..fdfef92 100644
--- a/src/utils/supabase.ts
+++ b/src/utils/supabase.ts
@@ -1,6 +1,6 @@
 import { createClient, type SupabaseClient } from '@supabase/supabase-js'
 import type { Database } from './database.types'
-import { SYSTEM_STORAGE_KEYS } from '../src/infrastructure/persistence/localStorage/systemStorageKeys';
+import { SYSTEM_STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/systemStorageKeys';
 
 // 環境変数から接続情報を取得
 // Vite環境では import.meta.env が使えないため、空文字列をデフォルトにする
diff --git a/src/utils/userProfile.ts b/src/utils/userProfile.ts
index 2f95dcb..26ecb91 100644
--- a/src/utils/userProfile.ts
+++ b/src/utils/userProfile.ts
@@ -4,8 +4,8 @@
 import { getSupabaseClient } from './supabase';
 import { getCurrentUser, setCurrentUser } from './mockDatabase';
 import type { User } from '../types';
-import { STORAGE_KEYS, SYSTEM_STORAGE_KEYS } from '../src/infrastructure/persistence/localStorage/storage';
-import { MEMBER_ROLE, type MemberRole } from '../src/shared/domain/constants/memberRole';
+import { STORAGE_KEYS, SYSTEM_STORAGE_KEYS } from '../core/infrastructure/persistence/localStorage/storage';
+import { MEMBER_ROLE, type MemberRole } from '../core/shared/domain/constants/memberRole';
 
 // ==============================
 // Types
