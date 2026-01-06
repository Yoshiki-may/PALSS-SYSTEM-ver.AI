# PALSS SYSTEM - kebab直書き撲滅作戦 - 進捗レポート

**Date**: 2025-12-27  
**Status**: 🔄 進行中（Phase 1完了）

---

## ✅ Phase 1完了: Clients.tsx

### 修正内容

#### 1. import追加
```typescript
import { 
  getContractStatusLabel, 
  getLegacyContractStatusOptions,
  CLIENT_STAGE,
  LEGACY_STAGE,
  CONTRACT_STATUS
} from '../constants/status';
```

#### 2. convertToClientFormat内の修正
```typescript
// ❌ Before
if (clientData.contractStatus === 'negotiating' || clientData.contractStatus === 'pending') {
// ✅ After
if (clientData.contractStatus === LEGACY_STAGE.NEGOTIATING || clientData.contractStatus === LEGACY_STAGE.PENDING) {
```

#### 3. pipelineStats計算の修正
```typescript
// ❌ Before
lead: relevantClientsData.filter(c => c.contractStatus === 'lead').length,
firstAppointmentScheduled: relevantClientsData.filter(c => c.contractStatus === 'first-appointment-scheduled').length,
// ✅ After
lead: relevantClientsData.filter(c => c.contractStatus === CLIENT_STAGE.LEAD).length,
firstAppointmentScheduled: relevantClientsData.filter(c => c.contractStatus === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED).length,
```

---

## ⏳ 残作業

### A. 高優先度（Client Stage関連）

| ファイル | 箇所数 | 主な内容 |
|---------|-------|---------|
| `AddClientModal.tsx` | 4 | select option values |
| `ClientDetailPage.tsx` | 4 | select value、条件分岐 |
| `ContractModal.tsx` | 3 | select option values |
| `Pipeline.tsx` | 6 | stage比較、if-else chain |
| `PipelineStepper.tsx` | 6 | filter比較 |
| `InboxAlerts.tsx` | 1 | status比較 |
| `ClientsSection.tsx` | 1 | status比較 |
| `ClientsQuickView.tsx` | 3 | status比較、dbStatus代入 |

### B. 除外（別ドメイン）

以下は **Client stage とは別ドメイン** のため対象外：

- `MembersSettings_Complete.tsx` - メンバーステータス（active/pending/inactive）
- `DirectionTasks.tsx` - タスクステータス（pending/in-progress）
- `PermissionsSettings_Complete.tsx` - ロールステータス
- `ProjectPortfolio.tsx` - プロジェクトステータス

---

## 📋 次のアクション

1. AddClientModal.tsx修正
2. ClientDetailPage.tsx修正
3. ContractModal.tsx修正
4. Pipeline.tsx修正
5. その他のファイル修正
6. 最終検証

---

**End of Progress Report**
