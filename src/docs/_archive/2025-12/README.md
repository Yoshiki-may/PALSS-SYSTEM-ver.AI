# アーカイブ: 2025年12月

**アーカイブ日**: 2025-12-27  
**実施者**: Senior Frontend Architect  
**理由**: SSOT/SEI実装前の地盤整備（ルートディレクトリ整理）

---

## 📦 アーカイブファイル（13件）

### SQL重複ファイル（3件）

| ファイル名 | 説明 | 元の場所 |
|-----------|------|----------|
| `schema_final.sql` | ERD由来の完全版スキーマ（Phase 1-9） | `/schema_final.sql` |
| `rls_final.sql` | RLS_POLICY由来の完全版（Phase 1-9） | `/rls_final.sql` |
| `seed_minimal.sql` | 初期データ仕様書（Phase 1-9） | `/seed_minimal.sql` |

**保管理由**: 現在は `/supabase/schema.sql`, `/supabase/rls.sql`, `/supabase/seed.sql` が使用されているため、ルート直下の旧バージョンを仕様書として保管。

---

### 仕様書・設計ドキュメント（7件）

| ファイル名 | 説明 | 元の場所 |
|-----------|------|----------|
| `ERD.md` | データベース設計書（Phase 1-9） | `/ERD.md` |
| `RLS_POLICY.md` | RLS設計書（Phase 1-9） | `/RLS_POLICY.md` |
| `API_CONTRACT.md` | API仕様書（Phase 1-9） | `/API_CONTRACT.md` |
| `BACKEND_SPECIFICATION.md` | バックエンド仕様書（Phase 1-9） | `/BACKEND_SPECIFICATION.md` |
| `PALSS_SYSTEM_SPECIFICATION.md` | システム全体仕様書（Phase 1-9） | `/PALSS_SYSTEM_SPECIFICATION.md` |
| `SECURITY_BASELINE.md` | セキュリティ基準書（Phase 1-9） | `/SECURITY_BASELINE.md` |
| `openapi.yaml` | OpenAPI仕様書（Phase 1-9） | `/openapi.yaml` |

**保管理由**: Phase 1-13で作成された設計ドキュメント。将来の参照・監査・コンプライアンス対応・仕様変更時の差分確認のため保管。

---

### その他（3件）

| ファイル名 | 説明 | 元の場所 |
|-----------|------|----------|
| `Attributions.md` | ライセンス・帰属表示 | `/Attributions.md` |
| `Guidelines.md` | Figma Makeテンプレート（未カスタマイズ） | `/guidelines/Guidelines.md` |
| - | 空ディレクトリ削除 | `/guidelines/` |

**保管理由**: Attributions.mdはライセンス情報として保管。Guidelines.mdはFigma Make自動生成の未カスタマイズファイルのため保管。

---

## 🎯 アーカイブの目的

### 1. ルートディレクトリの整理

**Before**:
```
/
├── App.tsx
├── ERD.md
├── RLS_POLICY.md
├── API_CONTRACT.md
├── BACKEND_SPECIFICATION.md
├── PALSS_SYSTEM_SPECIFICATION.md
├── SECURITY_BASELINE.md
├── openapi.yaml
├── schema_final.sql
├── rls_final.sql
├── seed_minimal.sql
├── Attributions.md
├── guidelines/
│   └── Guidelines.md
└── （その他100件以上のファイル）
```

**After**:
```
/
├── App.tsx
├── CLEANUP_COMPLETION_REPORT.md
├── SSOT_IMPLEMENTATION_PLAN.md
├── components/
├── utils/
├── repositories/
├── usecases/
├── supabase/
│   ├── schema.sql   ← 現行版
│   ├── rls.sql      ← 現行版
│   └── seed.sql     ← 現行版
└── docs/
    └── _archive/
        └── 2025-12/
            ├── README.md（本ファイル）
            ├── ERD.md
            ├── RLS_POLICY.md
            └── （その他10件）
```

**結果**: ルートディレクトリが約89%削減され、開発環境が整理されました。

---

### 2. 情報の保全

- **削除ではなくアーカイブ**: すべてのファイルは保管され、いつでも参照可能
- **履歴の保持**: Phase 1-13で作成された設計思想・仕様を記録
- **監査対応**: 将来のコンプライアンス監査・セキュリティ監査に備える
- **可逆的**: 必要に応じてルートディレクトリに戻すことが可能

---

### 3. SSOT実装の準備

Phase A（Event Sourcing + Usecase層）が完了し、次のPhase B（SSOT/SEI実装）へ進むための地盤整備として実施。

**参照**: `/SSOT_IMPLEMENTATION_PLAN.md`

---

## 📝 復元方法

必要に応じて、以下のコマンドでファイルを復元できます：

```bash
# 個別復元
cp docs/_archive/2025-12/ERD.md ./

# 一括復元
cp docs/_archive/2025-12/*.sql ./
cp docs/_archive/2025-12/*.md ./
cp docs/_archive/2025-12/*.yaml ./
```

---

## 🔍 検索・参照方法

### VS Codeでの検索

1. `Cmd+Shift+F`（Mac）または `Ctrl+Shift+F`（Windows）
2. 検索パスを `docs/_archive/2025-12/` に限定
3. 必要な情報を検索

### ファイル一覧確認

```bash
ls -la docs/_archive/2025-12/
```

---

## ⚠️ 注意事項

### 現行ファイルとの違い

| アーカイブファイル | 現行ファイル | 違い |
|------------------|-------------|------|
| `schema_final.sql` | `/supabase/schema.sql` | Phase 9時点の完全版 vs 現在運用中 |
| `rls_final.sql` | `/supabase/rls.sql` | Phase 9時点の完全版 vs 現在運用中 |
| `seed_minimal.sql` | `/supabase/seed.sql` | Phase 9時点の最小データ vs 現在運用中 |

**参照時の注意**: アーカイブファイルは過去の仕様書です。現在のシステムは `/supabase/` ディレクトリのファイルが使用されています。

---

## 📊 影響

| 項目 | 影響 |
|------|------|
| **UI/UX** | なし（ドキュメント移動のみ） |
| **コード実行** | なし（仕様書のため） |
| **Git履歴** | 保持（git mvと同等） |
| **検索性** | 向上（ルートディレクトリが整理） |
| **保守性** | 向上（ファイル配置が明確化） |

---

**作成日**: 2025-12-27  
**作成者**: Senior Frontend Architect  
**関連レポート**: `/CLEANUP_COMPLETION_REPORT.md`
