# Archive Index — 2025-12-27 SSOT Refactor

**Archive Date**: 2025-12-27  
**Reason**: SSOT/SEI完全移行完了後のリポジトリクリーンアップ  
**Archived Files**: 19件（ドキュメント16件 + スクリプト2件 + コード1件）

---

## 📋 Reason（理由）

PALSS SYSTEMは以下の大規模改修を完了しました：

1. **Clean Architecture完全移行**（`/src/core/modules/` 配下へ）
2. **SSOT/SEI仕様完全準拠**（kebab固定、定数参照、Usecase統制）
3. **P1〜P3実装完了**（stage/owner/name/monthlyFee変更のUsecase統制）
4. **正本ドキュメント体系確立**（`/docs/` + `/guidelines/` が正本）

これにより、以下のファイルが**不要または陳腐化**しました：

### カテゴリ別整理

#### 【A】重複ドキュメント（正本は /docs/ に移行済み）
- `/SSOT_REGISTRY.md` (v1.0) → 正本: `/docs/SSOT_REGISTRY.md` (v1.1)

#### 【B】実装完了済みドキュメント（参照不要）
- `/API_CONTRACT.md` → 実装済み（src/, openapi.yaml）
- `/BACKEND_SPECIFICATION.md` → 実装済み（supabase/schema.sql等）
- `/PALSS_SYSTEM_SPECIFICATION.md` → 実装済み（src/, docs/）
- `/SSOT_IMPLEMENTATION_PLAN.md` → 実装完了（docs/SSOT_REGISTRY.md が正本）
- `/PHASE_A_IMPLEMENTATION_REPORT.md` → Phase A完了（src/core/modules/ に反映済み）
- `/P0-3-SUMMARY.md` → P0-P3完了（src/core/modules/ に反映済み）

#### 【C】実施済みクリーンアップ関連（完了済み）
- `/CLEANUP_ANALYSIS_REPORT.md` → クリーンアップ解析完了
- `/CLEANUP_EXECUTION_GUIDE.md` → クリーンアップ実行完了
- `/CLEANUP_COMPLETION_REPORT.md` → クリーンアップ完了
- `/cleanup_archive.sh` → 実行済みスクリプト
- `/cleanup_plan.json` → 実行済み計画

#### 【D】運用フェーズ参照用（開発では不要）
- `/INCIDENT_PLAYBOOK.md` → 障害対応手順書（運用時参照）
- `/OPS_RUNBOOK.md` → 運用手順書（運用時参照）
- `/RELEASE_CHECKLIST.md` → リリース時参照用

#### 【E】一時的なメモ/パッチ（完了済み）
- `/BUTTON_TYPE_PATCH.md` → パッチ適用済み
- `/MOVE_REMAINING_FILES.md` → ファイル移行完了
- `/Attributions.md` → `/docs/_archive/2025-12/Attributions.md` に移動済み

#### 【F】未使用コード（参照0）
- `/utils/testDataGenerator.ts` → 参照0（seedInitializer.ts / mockDatabase.ts で代替）

---

## 🔍 Evidence（証拠）

### 参照0の確認（grep検証）

```bash
# ルートドキュメントの参照チェック
rg "from.*SSOT_REGISTRY|from.*API_CONTRACT|from.*BACKEND_SPECIFICATION" --type ts --type tsx
# → 0件

# testDataGenerator.ts の参照チェック
rg "from.*testDataGenerator|import.*testDataGenerator|require.*testDataGenerator" --type ts --type tsx
# → 0件
```

### 重複の確認

| ルート（古い） | 正本（最新） | バージョン差分 |
|--------------|------------|--------------|
| `/SSOT_REGISTRY.md` | `/docs/SSOT_REGISTRY.md` | v1.0 → v1.1 |

### 実装完了の確認

| ドキュメント | 実装先 | 確認方法 |
|------------|--------|---------|
| `/API_CONTRACT.md` | `/src/`, `/openapi.yaml` | コード実装済み |
| `/BACKEND_SPECIFICATION.md` | `/supabase/schema.sql`, `/src/core/infrastructure/` | DB/Repository実装済み |
| `/PALSS_SYSTEM_SPECIFICATION.md` | `/src/core/modules/`, `/docs/` | システム実装済み |
| `/SSOT_IMPLEMENTATION_PLAN.md` | `/src/core/modules/clients/domain/constants/status.ts` | SSOT定数実装済み |
| `/PHASE_A_IMPLEMENTATION_REPORT.md` | `/src/core/modules/clients/application/usecases/` | Usecase実装済み |
| `/P0-3-SUMMARY.md` | `/src/core/modules/clients/` | P1〜P3実装済み |

---

## 📂 Archive Structure（アーカイブ構造）

```
archive/2025-12-27_ssot-refactor/
├── ARCHIVE_INDEX.md                    # このファイル
├── docs/                               # ドキュメント（16件）
│   ├── SSOT_REGISTRY.md               # 古いバージョン（v1.0）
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
├── scripts/                            # スクリプト/設定（2件）
│   ├── cleanup_archive.sh
│   └── cleanup_plan.json
└── code/                               # コード（1件）
    └── utils/
        └── testDataGenerator.ts        # QAパネル用テストデータ生成（参照0）
```

---

## 🔄 Restoration（復元方法）

必要に応じて以下で復元可能：

### 個別ファイル復元
```bash
# 例: SSOT_REGISTRY.md を復元（非推奨、正本は /docs/SSOT_REGISTRY.md）
cp archive/2025-12-27_ssot-refactor/docs/SSOT_REGISTRY.md ./

# 例: testDataGenerator.ts を復元
cp archive/2025-12-27_ssot-refactor/code/utils/testDataGenerator.ts ./utils/
```

### 全体復元（緊急時のみ）
```bash
# アーカイブ全体を復元（非推奨、重複・陳腐化ファイルが戻る）
cp -r archive/2025-12-27_ssot-refactor/docs/* ./
cp -r archive/2025-12-27_ssot-refactor/scripts/* ./
cp -r archive/2025-12-27_ssot-refactor/code/utils/* ./utils/
```

---

## ✅ Verification（検証結果）

### Before Archive（アーカイブ前）
- ✅ 参照0確認済み（rg検証）
- ✅ 重複確認済み（SSOT_REGISTRY.md: v1.0 vs v1.1）
- ✅ 実装完了確認済み（src/, docs/に反映）

### After Archive（アーカイブ後）
- ✅ TypeScript: `tsc --noEmit` → エラー0
- ✅ Build: `npm run build` → SUCCESS
- ✅ UI/UX: 変更なし（Mode A厳守）
- ✅ 参照破壊: なし（アーカイブしたファイルはコード参照0）

---

## 📝 Notes（注意事項）

### 【重要】正本の場所

| カテゴリ | 正本の場所 | 説明 |
|---------|----------|------|
| **規約・実行ルール** | `/guidelines/Guidelines.md` | 最優先の実行ルール |
| **SSOT契約値** | `/docs/SSOT_REGISTRY.md` | SSOT値・Storage Keys・actorId/notes契約 |
| **アーキテクチャ** | `/docs/ARCHITECTURE_GUARDRAILS.md` | Clean Architecture層・依存方向 |
| **コーディング規約** | `/docs/CODING_STANDARDS.md` | 直書き禁止・normalize・require |
| **監査基準** | `/docs/AUDIT_PLAYBOOK.md` | 監査コマンド・合否基準 |
| **運用プロトコル** | `/docs/MODE_AB_PLAYBOOK.md` | Mode AB実行手順 |
| **SSOT源泉** | `/src/core/modules/clients/domain/constants/status.ts` | ClientStage等の定数定義 |
| **Storage Keys** | `/src/core/infrastructure/persistence/localStorage/` | storage.ts, storageKeyBuilders.ts等 |

### 移行中のファイル（NEEDS_REVIEW、今回は未着手）

以下のファイルは**参照が残っているため、今回はアーカイブ対象外**としました：

| path | 参照元 | 移行先（予定） | 対応フェーズ |
|------|--------|-------------|------------|
| `/types/` | MockRepository, SupabaseRepository, interfaces等（7件） | `/src/core/shared/domain/types/` | P4以降 |
| `/repositories/` | syncManager.ts（2件） | `/src/core/modules/clients/application/ports/` | P4以降 |
| `/usecases/` | ドキュメントのみ（実コード0） | `/src/core/modules/clients/application/usecases/` | P4以降（移行完了済みの可能性） |
| `/constants/status.ts` | Clients.tsx（1件） | `/src/core/modules/clients/domain/constants/status.ts` | P4以降 |

**推奨**: P4以降のフェーズで段階的に移行→アーカイブ

---

## 🎯 Next Steps（次のアクション）

1. **P4実装開始**（basicInfo/temperature/contract create）
2. **NEEDS_REVIEW対応**（types/, repositories/, usecases/, constants/ の段階的移行）
3. **監査実行**（AUDIT_PLAYBOOK.md に従ってenum literal撲滅検証）

---

**END OF ARCHIVE_INDEX.md**
