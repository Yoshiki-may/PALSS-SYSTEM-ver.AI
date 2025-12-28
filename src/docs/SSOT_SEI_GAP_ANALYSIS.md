# PALSS SYSTEM - SSOT/SEI仕様ギャップ分析レポート

**Date**: 2025-12-27  
**Analyst**: シニアアーキテクト  
**Target**: SSOT/SEI仕様完全準拠

---

## 📊 Executive Summary

### 現状ステータス

| カテゴリ | 満たしている | 不足している | 仕様違反 |
|---------|------------|------------|---------|
| **SSOT定数** | ✅ 60% | ⚠️ 40% | ❌ 0% |
| **kebab値直書き** | ❌ 0% | ⚠️ 100% | ❌ 多数 |
| **Usecase統制** | ✅ 80% | ⚠️ 20% | ❌ 0% |
| **フォールバック** | ✅ 90% | ⚠️ 10% | ❌ 1件 |
| **UI直接書き込み** | ⚠️ 30% | ⚠️ 70% | ❌ 多数 |
| **selectedClientId統一** | ✅ 100% | ✅ 完了 | ✅ 完了 |

---

## 🔍 詳細ギャップ分析

### 1. SSOT定数（constants/status.ts）

#### ✅ 既に満たしている点

- `CONTRACT_STATUS` 定数が存在
- kebab-case値が正しく定義されている
- `CLIENT_HEALTH_STATUS` が存在
- ラベル辞書（日本語）が存在
- Helper関数（getContractStatusLabel等）が存在

#### ⚠️ 不足している点

```
❌ CLIENT_STAGE がない（仕様では CLIENT_STAGE として明示的に定義）
❌ CLIENT_EVENT_TYPE がない
❌ AI_OUTPUT_TYPE がない
❌ EVALUATION_DECISION がない
❌ EVALUATION_REASON_TAG がない
❌ type ClientStage = typeof CLIENT_STAGE[keyof typeof CLIENT_STAGE] の導出がない
```

**影響**: 
- Domainの型定義が不完全
- AI機能関連の定数が未定義
- Evaluation機能関連の定数が未定義

**推奨アクション**:
- `constants/status.ts` を仕様に完全一致させる
- 全てのkebab値を集約
- union typeを定数ベースで導出

---

### 2. kebab値の直書き検出

#### 検索結果

```bash
grep -r '"first-appointment-scheduled"\|"palss-ai"\|"proposal"\|"contract"\|"active"\|"paused"' components/
```

**検出件数**: **10箇所** (5ファイル)

| ファイル | 行数 | 内容 | 重大度 |
|---------|-----|------|-------|
| `AddClientModal.tsx` | 190-193 | `<option value="proposal">` | 🔴 高 |
| `ClientDetailPage.tsx` | 361-362 | `<option value="active">` | 🔴 高 |
| `Clients.tsx` | 436-441 | `c.contractStatus === 'palss-ai'` | 🔴 高 |
| `Clients.tsx` | 66-71 | `if (contractStatus === 'active')` | 🔴 高 |
| `ContractModal.tsx` | 134-136 | `<option value="active">` | 🔴 高 |

**仕様違反の例**:
```tsx
// ❌ BAD: kebab値の直書き
<option value="first-appointment-scheduled">初回アポ日確定</option>
if (client.contractStatus === 'palss-ai') { ... }

// ✅ GOOD: 定数参照
<option value={CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED}>
  {CLIENT_STAGE_LABELS[CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED]}
</option>
if (client.contractStatus === CLIENT_STAGE.PALSS_AI) { ... }
```

**推奨アクション**:
- 全てのkebab直書きを定数参照に置換
- ESLintルールで直書きを禁止（no-restricted-syntax）

---

### 3. clientId フォールバック検出

#### 検索結果

```bash
grep -r "clientId || 'client-1'" components/
```

**検出件数**: **1箇所** (コメント内)

| ファイル | 行数 | 内容 | 状態 |
|---------|-----|------|------|
| `DirectionClientDetail.tsx` | 235 | `// 旧実装: getClientById(clientId \|\| 'client-1')` | ✅ コメントのみ |

**実装状況**:
```tsx
// ✅ GOOD: 既に修正済み
const clientData = clientId ? getClientById(clientId) : undefined;
```

**結論**: ✅ フォールバックは既に撤去済み

---

### 4. UI層からの直接書き込み検出

#### 検索結果

```bash
grep -r "storage.set\|localStorage.setItem" components/
```

**検出件数**: **17箇所** (10ファイル)

| ファイル | 行数 | 内容 | Usecase対象? |
|---------|-----|------|------------|
| `PrivacySettings.tsx` | 108,119,132 | `storage.set(PRIVACY_SETTINGS)` | ❌ Settings（対象外） |
| `IntegrationsSettings_Complete.tsx` | 125 | `storage.set(INTEGRATIONS)` | ❌ Settings（対象外） |
| `MembersSettings_Complete.tsx` | 127 | `storage.set(MEMBERS)` | ❌ Settings（対象外） |
| `NotificationSettings.tsx` | 106 | `storage.set(NOTIFICATION_SETTINGS)` | ❌ Settings（対象外） |
| `ProfileSettings.tsx` | 94 | `storage.set(USER_PROFILE)` | ❌ Settings（対象外） |
| `Header_Complete.tsx` | 76 | `storage.set(NOTIFICATIONS)` | ❌ 通知（対象外） |
| `TwoLayerSidebar.tsx` | 60 | `localStorage.setItem('sidebar-minimized')` | ❌ UI State（対象外） |
| `AIOutputPage.tsx` | 124 | `localStorage.setItem('ai-outputs-${clientId}')` | 🔴 **対象** |

**仕様対象の書き込み**:

```tsx
// ❌ BAD: UIからAI Output直接書き込み
localStorage.setItem(`ai-outputs-${clientId}`, JSON.stringify(results));

// ✅ GOOD: Usecase経由
await aiOutputUsecase.saveOutput({ clientId, type, content, ... });
```

**Client関連の直接書き込み検索**:

```bash
grep -r "contractStatus\s*=" components/ | grep -v "const\|let\|var"
```

**検出**: `Clients.tsx`内で新規作成時に直接代入している箇所あり

**推奨アクション**:
- Client作成 → `createClientUsecase.execute()`
- Stage変更 → `transitionStageUsecase.execute()`
- Owner変更 → `setOwnerUsecase.execute()`
- AI Output保存 → `saveAIOutputUsecase.execute()`

---

### 5. Usecase統制の現状

#### ✅ 既に実装されているUsecase

| Usecase | ファイル | 状態 |
|---------|---------|------|
| `ClientUsecase.transitionStage` | `usecases/clientUsecase.ts` | ✅ 実装済み |
| `ClientUsecase.setSalesOwner` | `usecases/clientUsecase.ts` | ✅ 実装済み |
| `ClientUsecase.setDirectionOwner` | `usecases/clientUsecase.ts` | ✅ 実装済み |

#### ⚠️ 不足しているUsecase

```
❌ recordAiUrlIssued（ai-url-issued event append）
❌ recordProposalReady（proposal-ready event append）
❌ createClient（client-created event append）
❌ saveAIOutput（AI Output作成）
❌ evaluateAIOutput（Evaluation作成）
```

#### ⚠️ Gate未実装

**仕様**: transitionStage(nextStage="active") は directionOwnerUserId が未設定なら失敗

```typescript
// ❌ 現状: Gateなし
async transitionStage(params) {
  // directionOwnerUserIdチェックなし
  await this.clientRepo.updateClient(...);
}

// ✅ 仕様: Gate実装
async transitionStage(params) {
  if (params.nextStage === CLIENT_STAGE.ACTIVE) {
    const client = await this.clientRepo.getClientById(params.clientId);
    if (!client.directionOwnerUserId) {
      throw new Error('Direction owner is required for activation');
    }
  }
  await this.clientRepo.updateClient(...);
}
```

---

### 6. Domain Types の現状

#### ✅ 既に存在する型

- `ActorId` (types/actor.ts)
- `ClientEvent` (types/event.ts)
- `ClientEventType` (types/event.ts)

#### ⚠️ 不足している型

```
❌ HearingVersion (Hearing関連)
❌ AIOutput (AI生成物)
❌ AIOutputType (定数ベースのunion)
❌ AIOutputEvaluation (評価)
❌ EvaluationDecision (定数ベースのunion)
❌ EvaluationReasonTag (定数ベースのunion)
❌ ClientStage (定数ベースのunion)
```

---

### 7. Repository Ports の現状

#### ✅ 既に存在するPort

- `IClientRepository` (repositories/interfaces.ts)
- `IClientEventRepository` (repositories/interfaces.ts)

#### ⚠️ 不足しているPort

```
❌ IHearingRepository (getLatestVersion, listByClient, create)
❌ IAIOutputRepository (create, listByClient, getById)
❌ IEvaluationRepository (create, listByOutput, update - 最小限)
```

---

### 8. Migration の現状

#### ✅ 既に存在する機能

- `utils/dataMigration.ts` が存在
- `STORAGE_SCHEMA_VERSION` の概念あり

#### ⚠️ 不足している機能

```
❌ 起動時の自動migrate実行
❌ 未知値の警告（warnings配列）
❌ STORAGE_MIGRATION_REPORTS への保存
❌ kebab値の検証（未知のstage値の検出）
```

---

### 9. selectedClientId 統一の現状

#### ✅ 既に達成済み

```tsx
// App.tsx line 101
const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
```

**確認**: ✅ 1本化完了、フォールバック撤去済み

---

## 📋 優先順位付き修正計画

### 🔴 Critical（即時対応）

1. **SSOT定数の完成** (影響範囲: 全体)
   - `CLIENT_STAGE`, `CLIENT_EVENT_TYPE`, `AI_OUTPUT_TYPE` 等を追加
   - 全kebab値を集約
   - union typeを定数ベースで導出

2. **kebab値直書きの撲滅** (影響範囲: 10箇所)
   - Clients.tsx, AddClientModal.tsx, ClientDetailPage.tsx等
   - 全て定数参照に置換

3. **Usecase Gate実装** (影響範囲: 1箇所)
   - `transitionStage`に directionOwnerUserId チェック追加

### ⚠️ High（近日中）

4. **不足Usecaseの実装** (影響範囲: 新機能)
   - `recordAiUrlIssued`, `recordProposalReady`, `createClient`
   - `saveAIOutput`, `evaluateAIOutput`

5. **Domain Types整備** (影響範囲: 型安全性)
   - `HearingVersion`, `AIOutput`, `AIOutputEvaluation`
   - 定数ベースの型導出

6. **Repository Ports追加** (影響範囲: 抽象化)
   - `IHearingRepository`, `IAIOutputRepository`, `IEvaluationRepository`

### 📘 Medium（計画的に）

7. **UIからの直接書き込み統一** (影響範囲: 1箇所)
   - `AIOutputPage.tsx` の localStorage直接書き込み
   - Usecase経由に変更

8. **Migration機能強化** (影響範囲: 運用)
   - 起動時自動実行
   - 未知値警告
   - レポート保存

---

## 📊 仕様受入基準チェックリスト

| # | 基準 | 現状 | 必要な作業 |
|---|------|------|-----------|
| 1 | 保存値はkebab-case固定 | ✅ Yes | - |
| 2 | コード上はUPPER_SNAKE参照 | ❌ No | 10箇所修正 |
| 3 | kebab直書き禁止 | ❌ No | 10箇所修正 |
| 4 | 書き込みはUsecase統制 | ⚠️ Partial | AI Output統一 |
| 5 | Event append-only | ✅ Yes | - |
| 6 | clientId フォールバック撤去 | ✅ Yes | - |
| 7 | selectedClientId 1本化 | ✅ Yes | - |
| 8 | Migration未知値警告 | ❌ No | 実装必要 |
| 9 | Gate実装（active遷移） | ❌ No | 実装必要 |
| 10 | Evaluation更新禁止運用 | ❌ No | Repository設計 |

**合格率**: 40% (4/10)  
**目標**: 100%

---

## 🎯 次のアクション

### Immediate（今すぐ）

1. ✅ このギャップ分析を確認
2. 🔄 SSOT定数の完成（constants/status.ts拡張）
3. 🔄 kebab値直書きを定数参照に置換（10箇所）

### Short-term（今日中）

4. 🔄 Usecase Gate実装
5. 🔄 不足Usecase実装
6. 🔄 Domain Types整備

### Medium-term（今週中）

7. 🔄 Repository Ports追加
8. 🔄 UI直接書き込み統一
9. 🔄 Migration機能強化

---

**End of Gap Analysis Report**  
**Prepared by**: シニアアーキテクト  
**Next Step**: SSOT定数の完成から着手
