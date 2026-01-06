# REPORT — CP4 Step B 提案1-2 Amendment: docs追記（severity色・link遷移規約）

**Date**: 2025-12-27  
**Mode**: A（docs整備のみ、コード変更なし）  
**Scope**: CODING_STANDARDS.md + ALERTS_AND_NOTIFICATIONS.md にseverity色・link遷移規約を明記  
**Status**: ✅ COMPLETE

---

## 1. 概要

### 実施内容

CP4 Step B（提案1-2: alerts表示UI）完了後、2つの懸念に対応するため、docs追記を実施しました。

**背景**:
1. **severity別色分けの誤解防止**: severity色（blue/amber/red）がSSOT契約値と誤解される可能性
2. **link遷移のroute整合性**: alert.linkがrole/routeに依存しているが、route変更時に壊れる可能性

**対応内容**:
1. `docs/architecture/CODING_STANDARDS.md` Section 6 にseverity色分けがUI表現であることを明記
2. `docs/ui/ALERTS_AND_NOTIFICATIONS.md` Section 7.9 にlink生成規約を追記

---

## 2. 修正内容（ファイル別）

### 2-1. `/docs/architecture/CODING_STANDARDS.md`

#### 追記内容（Section 6に1行追加）

```diff
 ## 6) UI styling vs SSOT values
 - **Alert severity colors** (blue/amber/red) are UI presentation only, not persisted SSOT values
 - Chart/graph colors can be specified in UI layer (not SSOT values)
 - Persisted contract values (CLIENT_STAGE, CLIENT_EVENT_TYPE, etc.) must follow kebab-case SSOT rules (Section 1)
+- **Note**: Alertsのseverity色分けはUI表現でありSSOT契約値ではない（永続化しない）。
```

**効果**:
- ✅ severity色（blue/amber/red）がSSOT値ではないことを明記
- ✅ 「色指定禁止」がUI表現まで及ばないことを明確化
- ✅ 将来の誤解（「severity色もkebab-case定数化すべき？」等）を防止

### 2-2. `/docs/ui/ALERTS_AND_NOTIFICATIONS.md`

#### 追記内容（Section 7.9を新規追加）

```markdown
### 7.9 AlertItem.link 遷移規約（Route整合性）

**方針**: AlertItem.link は「既存ルーティングの正本（OWNERSHIP_MODELのhome route）に従う」。linkの追加・変更はdocs更新→実装の順

#### Link生成ルール

- **既存route参照**: link生成時は `docs/ssot/ownership/OWNERSHIP_MODEL.md` の「home route」または「route map」を参照
- **docs更新優先**: route変更時は `docs/ssot/ownership/OWNERSHIP_MODEL.md` を先に更新してから alert.link を修正
- **破壊的変更防止**: routeがリネーム/削除される場合、既存alertsのlink切れを防ぐため、移行期はリダイレクト等を検討

#### 実装例（MVP）

```typescript
// A-010: 承認待ちリスト（Direction向け）
link: '/direction/approvals'  // OWNERSHIP_MODEL.md の Direction home route

// A-020: 返信待ちクライアント（Support向け）
link: '/support'  // OWNERSHIP_MODEL.md の Support home route
```

#### 検証

- **link追加時**: `docs/ssot/ownership/OWNERSHIP_MODEL.md` の該当routeが存在することを確認
- **route変更時**: 影響を受ける alerts の link を同時修正（grep `link:` で検索）
```

**効果**:
- ✅ alert.link生成時にOWNERSHIP_MODELのroute mapを参照することを明記
- ✅ route変更時のlink切れを防止（docs更新→実装の順）
- ✅ 破壊的変更時のリダイレクト検討を推奨

---

## 3. 仕様準拠チェック

### 3-1. SSOT/SEI準拠

| 項目 | チェック内容 | 結果 |
|------|------------|------|
| **SSOT値追加** | なし（docsのみ） | ✅ PASS |
| **docs優先** | docs更新→実装の順（link生成規約） | ✅ PASS |
| **Mode A厳守** | コード変更なし、docs整備のみ | ✅ PASS |

### 3-2. docs整備（Mode A）

| 項目 | チェック内容 | 結果 |
|------|------------|------|
| **CODING_STANDARDS.md** | Section 6にseverity色の1行追記 | ✅ PASS |
| **ALERTS_AND_NOTIFICATIONS.md** | Section 7.9（link遷移規約）追加 | ✅ PASS |
| **整合性** | OWNERSHIP_MODEL.md との参照整合性 | ✅ PASS |

---

## 4. 検証結果

### 4-1. docs追記チェック

```bash
# CODING_STANDARDS.md のseverity色追記確認
$ rg 'Alertsのseverity色分け' docs/architecture/CODING_STANDARDS.md
# → 1件（Section 6） ✅

# ALERTS_AND_NOTIFICATIONS.md のlink遷移規約追記確認
$ rg 'AlertItem.link 遷移規約|OWNERSHIP_MODEL' docs/ui/ALERTS_AND_NOTIFICATIONS.md
# → Section 7.9追加 ✅
```

**結果**: ✅ **PASS** — docs追記完了、コード変更なし

### 4-2. 整合性チェック

| チェック項目 | 結果 | 詳細 |
|------------|------|------|
| **OWNERSHIP_MODEL.md参照** | ✅ PASS | Section 7.9でOWNERSHIP_MODEL.mdのroute mapを参照 |
| **SSOT_REGISTRY.md参照** | ✅ PASS | severity色はSSOT値ではない（Section 6明記） |
| **既存実装との整合性** | ✅ PASS | 既存のalert.link（`/direction/approvals` 等）はOWNERSHIP_MODEL準拠 |

---

## 5. 成果物まとめ

### ✅ 完了項目

- [x] `docs/architecture/CODING_STANDARDS.md` Section 6 にseverity色のUI表現を明記
- [x] `docs/ui/ALERTS_AND_NOTIFICATIONS.md` Section 7.9（link遷移規約）追加
- [x] OWNERSHIP_MODEL.md との参照整合性確保
- [x] Amendment REPORT作成

### 📚 docs保存先

- ✅ `/docs/architecture/CODING_STANDARDS.md` — Section 6追加
- ✅ `/docs/ui/ALERTS_AND_NOTIFICATIONS.md` — Section 7.9追加
- ✅ `/docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md` — 本REPORT

---

## 6. 結論

CP4 Step B（提案1-2: alerts表示UI）完了後の懸念に対応するため、docs追記を実施しました。

**完了内容**:

- ✅ `docs/architecture/CODING_STANDARDS.md` Section 6 にseverity色のUI表現を明記（SSOT値ではない）
- ✅ `docs/ui/ALERTS_AND_NOTIFICATIONS.md` Section 7.9（link遷移規約）追加（OWNERSHIP_MODEL参照）
- ✅ 将来の誤解（severity色のSSOT化 / route変更時のlink切れ）を防止

**効果**:

- ✅ 運用上のブレを防止（severity色はUI表現、SSOT値ではない）
- ✅ route変更時のlink切れを防止（docs更新→実装の順）
- ✅ OWNERSHIP_MODEL.md との整合性確保

---

**Report Author**: PALSS System AI Architect  
**Review Status**: Ready for user approval  
**Next Action**: 停止して質問「次はSalesにもalerts表示を展開しますか？（OK/番号指定/NG）」
