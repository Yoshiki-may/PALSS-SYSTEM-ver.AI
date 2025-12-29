# PALSS SYSTEM — Repository Archive Plan

**Version**: 1.0  
**Date**: 2025-12-27  
**Scope**: SSOT/SEI完全移行後のリポジトリクリーンアップ  
**Mode**: AB（洗い出し→提案→停止）

---

## 📊 Summary（サマリー）

| Category | Count | Action |
|----------|-------|--------|
| **SAFE_ARCHIVE** | 18 | アーカイブ推奨（参照0、陳腐化、重複） |
| **NEEDS_REVIEW** | 4 | 要確認（参照薄い、移行中） |
| **DELETE_CANDIDATE** | 1 | 削除候補（参照0、不要確定） |
| **DO_NOT_TOUCH** | N/A | 現役使用中（docs/, src/, components/, utils/主要ファイル等） |

**Total Files to Archive/Delete**: 19  
**Archive Destination**: `archive/2025-12-27_ssot-refactor/`

---

## 📋 Candidate List（候補一覧）

### 【SAFE_ARCHIVE】安全にアーカイブ可（18件）

| id | path | type | reason | evidence | replacement | risk |
|----|------|------|--------|----------|-------------|------|
| SA-01 | `/SSOT_REGISTRY.md` | doc | 古いバージョン（v1.0）、正本は /docs/SSOT_REGISTRY.md（v1.1） | `rg "from.*SSOT_REGISTRY" --type ts` → 0件 | `/docs/SSOT_REGISTRY.md` | ✅ SAFE |
| SA-02 | `/API_CONTRACT.md` | doc | API契約書、コード参照0 | `rg "from.*API_CONTRACT" --type ts` → 0件 | 実装済み（src/, openapi.yaml） | ✅ SAFE |
| SA-03 | `/BACKEND_SPECIFICATION.md` | doc | バックエンド仕様書（2398行）、コード参照0 | `rg "from.*BACKEND_SPECIFICATION" --type ts` → 0件 | 実装済み（supabase/schema.sql等） | ✅ SAFE |
| SA-04 | `/PALSS_SYSTEM_SPECIFICATION.md` | doc | システム仕様書（765行）、コード参照0 | `rg "from.*PALSS_SYSTEM_SPECIFICATION" --type ts` → 0件 | 実装済み（src/, docs/） | ✅ SAFE |
| SA-05 | `/INCIDENT_PLAYBOOK.md` | doc | 障害対応手順書、コード参照0 | `rg "from.*INCIDENT_PLAYBOOK" --type ts` → 0件 | OPS_RUNBOOK.md に統合可能 | ✅ SAFE |
| SA-06 | `/OPS_RUNBOOK.md` | doc | 運用手順書、コード参照0 | `rg "from.*OPS_RUNBOOK" --type ts` → 0件 | 運用フェーズで参照（開発では不要） | ✅ SAFE |
| SA-07 | `/RELEASE_CHECKLIST.md` | doc | リリースチェックリスト、コード参照0 | `rg "from.*RELEASE_CHECKLIST" --type ts` → 0件 | リリース時の参照用（開発では不要） | ✅ SAFE |
| SA-08 | `/SSOT_IMPLEMENTATION_PLAN.md` | doc | SSOT実装計画書、実装完了済み | `rg "from.*SSOT_IMPLEMENTATION_PLAN" --type ts` → 0件（docs/のみ参照） | 実装完了（docs/SSOT_REGISTRY.md が正本） | ✅ SAFE |
| SA-09 | `/PHASE_A_IMPLEMENTATION_REPORT.md` | doc | Phase A完了レポート、実装完了済み | `rg "from.*PHASE_A_IMPLEMENTATION_REPORT" --type ts` → 0件 | 実装完了（src/core/modules/ に反映済み） | ✅ SAFE |
| SA-10 | `/P0-3-SUMMARY.md` | doc | P0-P3サマリー、実装完了済み | `rg "from.*P0-3-SUMMARY" --type ts` → 0件 | 実装完了（src/core/modules/ に反映済み） | ✅ SAFE |
| SA-11 | `/CLEANUP_ANALYSIS_REPORT.md` | doc | クリーンアップ解析レポート、実施済み | `rg "from.*CLEANUP_ANALYSIS" --type ts` → 0件 | 実施完了（不要） | ✅ SAFE |
| SA-12 | `/CLEANUP_EXECUTION_GUIDE.md` | doc | クリーンアップ実行ガイド、実施済み | `rg "from.*CLEANUP_EXECUTION" --type ts` → 0件 | 実施完了（不要） | ✅ SAFE |
| SA-13 | `/CLEANUP_COMPLETION_REPORT.md` | doc | クリーンアップ完了レポート、実施済み | `rg "from.*CLEANUP_COMPLETION" --type ts` → 0件 | 実施完了（不要） | ✅ SAFE |
| SA-14 | `/BUTTON_TYPE_PATCH.md` | doc | パッチメモ、一時的なメモ | `rg "from.*BUTTON_TYPE_PATCH" --type ts` → 0件 | 修正済み（不要） | ✅ SAFE |
| SA-15 | `/MOVE_REMAINING_FILES.md` | doc | ファイル移行メモ、一時的なメモ | `rg "from.*MOVE_REMAINING_FILES" --type ts` → 0件 | 移行完了（不要） | ✅ SAFE |
| SA-16 | `/cleanup_archive.sh` | script | クリーンアップスクリプト、実行済み | 手動実行済み（履歴不要） | 実行完了（不要） | ✅ SAFE |
| SA-17 | `/cleanup_plan.json` | config | クリーンアップ計画、実行済み | 参照0 | 実行完了（不要） | ✅ SAFE |
| SA-18 | `/Attributions.md` | doc | ライセンス情報、docs/_archive/に移動済み | `rg "from.*Attributions" --type ts` → 0件 | `/docs/_archive/2025-12/Attributions.md` | ✅ SAFE |

---

### 【NEEDS_REVIEW】要確認（移行中、4件）

| id | path | type | reason | evidence | status | risk |
|----|------|------|--------|----------|--------|------|
| NR-01 | `/types/` | code | 7件参照（旧Repository/utils から）、src/へ移行中 | `rg "from.*['\"]../types" --type ts` → 7件（MockRepository, SupabaseRepository, interfaces, autoPull, syncManager, userProfile） | 移行中（src/core/shared/domain/types/ へ） | ⚠️ REVIEW |
| NR-02 | `/repositories/` | code | 2件参照（syncManager.ts から）、src/へ移行中 | `rg "from.*['\"]../repositories" --type ts` → 2件（syncManager.ts のみ） | 移行中（src/core/modules/clients/application/ports/ へ） | ⚠️ REVIEW |
| NR-03 | `/usecases/` | code | ドキュメントのみ参照（実コード0）、src/へ移行完了 | `rg "from.*['\"]./usecases" --type ts` → 0件（MD内のみ） | 移行完了の可能性（要確認） | ⚠️ REVIEW |
| NR-04 | `/constants/status.ts` | code | 1件参照（Clients.tsx から）、src/へ移行中 | `rg "from.*['\"]../constants/status" --type tsx` → 1件（Clients.tsx L36） | 移行中（src/core/modules/clients/domain/constants/status.ts へ） | ⚠️ REVIEW |

**推奨アクション（NEEDS_REVIEW）**:
1. NR-01〜NR-04 の参照元を `/src/core/modules/` の新実装へ置換
2. 置換完了後、再度参照0を確認してから SAFE_ARCHIVE へ格上げ
3. 段階的移行（P4以降のフェーズで対応）

---

### 【DELETE_CANDIDATE】削除候補（1件）

| id | path | type | reason | evidence | replacement | risk |
|----|------|------|--------|----------|-------------|------|
| DC-01 | `/utils/testDataGenerator.ts` | code | 参照0、テストデータ生成（本番不要） | `rg "from.*testDataGenerator" --type ts` → 0件 | seedInitializer.ts / mockDatabase.ts で代替 | ✅ SAFE |

**推奨アクション（DELETE_CANDIDATE）**:
- 削除前に最終確認（git log で履歴確認）
- 削除ではなくアーカイブを推奨（復元可能性を維持）

---

### 【DO_NOT_TOUCH】現役使用中（触らない）

以下は現役使用中または正本のため、**アーカイブ/削除禁止**:

| Category | Paths | Reason |
|----------|-------|--------|
| **正本ドキュメント** | `/docs/SSOT_REGISTRY.md`, `/docs/ARCHITECTURE_GUARDRAILS.md`, `/docs/CODING_STANDARDS.md`, `/docs/AUDIT_PLAYBOOK.md`, `/docs/MODE_AB_PLAYBOOK.md` | 正本（Guidelines.md から参照） |
| **規約** | `/guidelines/Guidelines.md` | 最優先の実行ルール |
| **新アーキテクチャ** | `/src/core/modules/**`, `/src/core/infrastructure/**`, `/src/core/main/**`, `/src/core/shared/**` | Clean Architecture実装（SSOT源泉） |
| **UI層** | `/components/**`, `/App.tsx` | Presentation層（現役） |
| **現役utils** | `/utils/mockDatabase.ts` (13件参照), `/utils/storage.ts` (3件参照), `/utils/autoPull.ts` (App.tsx), `/utils/clientData.ts`, `/utils/contractData.ts` 等 | 移行中だが現役使用中 |
| **ビルド/起動** | `/styles/globals.css`, `/openapi.yaml` | 必須ファイル |
| **Supabase** | `/supabase/**` | DB/RLS/Seed定義 |
| **アーカイブ済み** | `/docs/_archive/2025-12/**` | 既にアーカイブ済み（保持） |

---

## 🗂️ Archive Destination（アーカイブ先）

### Structure（構造）

```
archive/
└── 2025-12-27_ssot-refactor/
    ├── ARCHIVE_INDEX.md          # このアーカイブの理由と証拠
    ├── docs/                     # ルート直下のドキュメント
    │   ├── SSOT_REGISTRY.md
    │   ├── API_CONTRACT.md
    │   ├── BACKEND_SPECIFICATION.md
    │   ├── PALSS_SYSTEM_SPECIFICATION.md
    │   ├── INCIDENT_PLAYBOOK.md
    │   ├── OPS_RUNBOOK.md
    │   ├── RELEASE_CHECKLIST.md
    │   ├── SSOT_IMPLEMENTATION_PLAN.md
    │   ├── PHASE_A_IMPLEMENTATION_REPORT.md
    │   ├── P0-3-SUMMARY.md
    │   ├── CLEANUP_ANALYSIS_REPORT.md
    │   ├── CLEANUP_EXECUTION_GUIDE.md
    │   ├── CLEANUP_COMPLETION_REPORT.md
    │   ├── BUTTON_TYPE_PATCH.md
    │   ├── MOVE_REMAINING_FILES.md
    │   └── Attributions.md
    ├── scripts/
    │   ├── cleanup_archive.sh
    │   └── cleanup_plan.json
    └── code/
        └── utils/
            └── testDataGenerator.ts
```

### ARCHIVE_INDEX.md（テンプレート）

```markdown
# Archive Index — 2025-12-27 SSOT Refactor

**Archive Date**: 2025-12-27  
**Reason**: SSOT/SEI完全移行完了後のリポジトリクリーンアップ  
**Archived Files**: 19件  

## Reason（理由）

PALSS SYSTEMは以下の大規模改修を完了しました：
1. Clean Architecture完全移行（/src/core/modules/ 配下へ）
2. SSOT/SEI仕様完全準拠（kebab固定、定数参照、Usecase統制）
3. P1〜P3実装完了（stage/owner/name/monthlyFee変更のUsecase統制）

これにより、以下のファイルが不要または陳腐化しました：
- ルート直下のドキュメント群（実装完了済み、/docs/が正本）
- 実行済みスクリプト/計画（cleanup_archive.sh等）
- 参照0のコード（testDataGenerator.ts）

## Evidence（証拠）

### 参照0の確認
```bash
# ルートドキュメントの参照チェック
rg "from.*SSOT_REGISTRY|from.*API_CONTRACT|from.*BACKEND_SPECIFICATION" --type ts
# → 0件

# testDataGenerator.ts の参照チェック
rg "from.*testDataGenerator" --type ts
# → 0件
```

### 重複の確認
- `/SSOT_REGISTRY.md` (v1.0) vs `/docs/SSOT_REGISTRY.md` (v1.1) → 正本は /docs/

## Restoration（復元方法）

必要に応じて以下で復元可能：
```bash
# 個別ファイル復元
cp archive/2025-12-27_ssot-refactor/docs/SSOT_REGISTRY.md ./

# 全体復元（緊急時のみ）
cp -r archive/2025-12-27_ssot-refactor/* ./
```
```

---

## 🔄 Execution Plan（実行手順）

### Phase 1: SAFE_ARCHIVE（安全アーカイブ、18件）

```bash
# 1. アーカイブディレクトリ作成
mkdir -p archive/2025-12-27_ssot-refactor/{docs,scripts,code/utils}

# 2. ドキュメント移動（16件）
mv SSOT_REGISTRY.md archive/2025-12-27_ssot-refactor/docs/
mv API_CONTRACT.md archive/2025-12-27_ssot-refactor/docs/
mv BACKEND_SPECIFICATION.md archive/2025-12-27_ssot-refactor/docs/
mv PALSS_SYSTEM_SPECIFICATION.md archive/2025-12-27_ssot-refactor/docs/
mv INCIDENT_PLAYBOOK.md archive/2025-12-27_ssot-refactor/docs/
mv OPS_RUNBOOK.md archive/2025-12-27_ssot-refactor/docs/
mv RELEASE_CHECKLIST.md archive/2025-12-27_ssot-refactor/docs/
mv SSOT_IMPLEMENTATION_PLAN.md archive/2025-12-27_ssot-refactor/docs/
mv PHASE_A_IMPLEMENTATION_REPORT.md archive/2025-12-27_ssot-refactor/docs/
mv P0-3-SUMMARY.md archive/2025-12-27_ssot-refactor/docs/
mv CLEANUP_ANALYSIS_REPORT.md archive/2025-12-27_ssot-refactor/docs/
mv CLEANUP_EXECUTION_GUIDE.md archive/2025-12-27_ssot-refactor/docs/
mv CLEANUP_COMPLETION_REPORT.md archive/2025-12-27_ssot-refactor/docs/
mv BUTTON_TYPE_PATCH.md archive/2025-12-27_ssot-refactor/docs/
mv MOVE_REMAINING_FILES.md archive/2025-12-27_ssot-refactor/docs/
mv Attributions.md archive/2025-12-27_ssot-refactor/docs/

# 3. スクリプト/設定移動（2件）
mv cleanup_archive.sh archive/2025-12-27_ssot-refactor/scripts/
mv cleanup_plan.json archive/2025-12-27_ssot-refactor/scripts/

# 4. ARCHIVE_INDEX.md 作成（上記テンプレート使用）
# （手動 or スクリプトで作成）

# 5. 検証（参照0確認）
rg "SSOT_REGISTRY.md|API_CONTRACT.md|testDataGenerator" --type ts --type tsx
# → 0件であることを確認
```

### Phase 2: DELETE_CANDIDATE（削除候補、1件）

```bash
# testDataGenerator.ts をアーカイブ（削除ではなく）
mv utils/testDataGenerator.ts archive/2025-12-27_ssot-refactor/code/utils/

# 検証
rg "testDataGenerator" --type ts --type tsx
# → 0件であることを確認
```

### Phase 3: NEEDS_REVIEW（要確認、4件）— 後続フェーズで対応

```bash
# P4以降のフェーズで段階的に移行
# 1. /types/ → /src/core/shared/domain/types/ への参照置換
# 2. /repositories/ → /src/core/modules/clients/application/ports/ への参照置換
# 3. /usecases/ → /src/core/modules/clients/application/usecases/ への参照置換（完了済みの可能性）
# 4. /constants/status.ts → /src/core/modules/clients/domain/constants/status.ts への参照置換

# 移行完了後、再度参照0確認してアーカイブ
```

---

## ✅ Verification（検証）

### Before Archive（アーカイブ前）
```bash
# 1. 現状の参照確認
rg "from.*SSOT_REGISTRY|from.*API_CONTRACT|from.*testDataGenerator" --type ts --type tsx

# 2. Git status確認
git status

# 3. ビルド確認
npm run build  # または yarn build
```

### After Archive（アーカイブ後）
```bash
# 1. 参照0確認（アーカイブ済みファイルが参照されていないこと）
rg "SSOT_REGISTRY.md|API_CONTRACT.md|cleanup_archive.sh|testDataGenerator" --type ts --type tsx
# → 0件であることを確認

# 2. ビルド確認（破壊的変更なし）
npm run build
# → SUCCESS

# 3. TypeScript確認
tsc --noEmit
# → エラー0

# 4. UI/UX確認（Mode A厳守：変更なし）
# - 画面表示確認
# - 主要導線確認（ログイン→ダッシュボード→クライアント詳細等）
```

---

## 📊 Risk Assessment（リスク評価）

| Phase | Files | Risk Level | Impact if Wrong | Rollback Method |
|-------|-------|------------|-----------------|-----------------|
| **Phase 1 (SAFE_ARCHIVE)** | 18 docs/scripts | ✅ LOW | ドキュメント欠損のみ（コード影響なし） | `cp -r archive/2025-12-27_ssot-refactor/* ./` |
| **Phase 2 (DELETE_CANDIDATE)** | 1 code | ✅ LOW | testDataGenerator参照エラー（参照0確認済み） | `cp archive/.../testDataGenerator.ts utils/` |
| **Phase 3 (NEEDS_REVIEW)** | 4 code | ⚠️ MEDIUM | ビルドエラー、ランタイムエラーの可能性 | Git revert（段階的移行） |

**総合リスク**: ✅ **LOW〜MEDIUM**  
**推奨**: Phase 1〜2を先行実施、Phase 3は後続フェーズで段階的に対応

---

## 🎯 Next Steps（次のアクション）

### 【Step B提案】ユーザー選択後に実施

以下の選択肢を提示し、ユーザーの明示許可後に実行：

1. **SAFE全部実行**（推奨）
   - Phase 1〜2を一括実行（18+1=19件アーカイブ）
   - リスク: LOW
   - 所要時間: 5分

2. **段階的実行**
   - Phase 1のみ（ドキュメント18件）
   - Phase 2は保留（testDataGenerator.tsは残す）
   - リスク: 最小
   - 所要時間: 3分

3. **id指定実行**
   - 特定のファイルのみアーカイブ（例: SA-01〜SA-10のみ）
   - リスク: 最小
   - 所要時間: 1〜3分

4. **NEEDS_REVIEW対応優先**
   - Phase 1〜2はスキップ
   - NR-01〜NR-04の移行作業を優先（P4以降で対応）
   - リスク: なし（アーカイブなし）
   - 所要時間: N/A（別途フェーズで対応）

5. **全部保留**
   - アーカイブは実施しない
   - P4実装を優先

---

## 📝 Notes

- **Mode A厳守**: アーカイブはUI/UX変更なし（ドキュメント/未使用コードの整理のみ）
- **復元可能性**: すべてアーカイブ（削除ではない）、git履歴も残る
- **段階的実行**: SAFE → DELETE → NEEDS_REVIEW の順で安全に進める
- **P4以降の対応**: NEEDS_REVIEW（NR-01〜NR-04）は別途フェーズで移行

---

**END OF ARCHIVE_PLAN.md**
