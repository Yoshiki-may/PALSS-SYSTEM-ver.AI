# DASHBOARD_CARDS_CATALOG — Inventory & Evolution Plan (v1.0)
Last updated: 2025-12-27
Purpose: make dashboards consistent, non-hardcoded, and extensible.

## SSOT/SEI Compliance (MUST)
- If dashboard card IDs or layouts are persisted → card IDs must be kebab-case constants.
- Card logic must not embed literals for SSOT values; it must consume Metric outputs.
- UI changes require Mode B approval; Mode A can refactor internals only.
- References:
  - docs/ui/METRICS_CATALOG.md
  - docs/ssot/ownership/OWNERSHIP_MODEL.md
  - docs/architecture/CODING_STANDARDS.md
  - docs/plan/MODE_AB_PLAYBOOK.md

---

## 1. Why this doc exists
Dashboards drift when:
- each screen computes metrics differently
- cards are hardcoded and duplicated
- additions require touching many components

We solve this by:
- defining a “Card Inventory”
- mapping each card to a Metric definition
- introducing a “Card Registry” architecture (optional upgrade)

---

## 2. Card Inventory (Template)
When reviewing existing dashboards, list all cards here.

Use this table:
| card_key | screen | purpose | metric_ids | keep? (Y/N/Defer) | reason | data_cost | notes |
|---|---|---|---|---|---|---|---|

Decision criteria:
- Keep if: used weekly, clearly actionable, stable definition, low compute cost
- Remove if: duplicates another card, unclear value, unstable definition, data not reliable
- Defer if: needs schema work (supportRepId, linkedClientId) or missing events

---

## 3. MVP Cards (Recommended)
### Sales (MVP)
- Assigned Clients Count (S-001)
- Stage Distribution (S-010)
- MRR (S-020)
- New Clients This Week (S-030)

### Direction (MVP) ✅ RM-031 Target
- **Approval Pending** (D-001) — keep: 承認待ち数の可視化、Direction最重要KPI
- **Overdue Tasks** (D-010) — keep: 期限切れタスク数、アクション必須
- **No-reply Comments** (D-030) — defer: データモデル確定後（lastReplyFromTeamAt未実装）
- **Renewal Soon** (D-020) — defer: contract.renewalDate モデル確定後

**RM-031実装範囲**: D-001（Approval Pending）、D-010（Overdue Tasks）のみ  
**理由**: D-030/D-020はデータモデル拡張が必要（次Phase対応）

### Support (MVP)
- **Assigned Clients Count** (P-001) — keep: Support担当クライアント数、可視範囲の基準
- **Urgent Overdue Tasks** (P-010) — keep: 期限切れタスク数（D-010と同じロジック）
- **Client Waiting Response** (P-020) — keep: 未返信コメント数、Support最重要アクション指標

**RM-032実装範囲**: P-001/P-010/P-020 すべて実装予定  
**データモデル**: Comment.isFromClient使用（既存フィールドで実装可能）

### Client (MVP)
- **Pending Approvals** (C-001) — keep: クライアント側で確認すべき承認待ち数
- **Scheduled Content** (C-010) — keep: 予約済みコンテンツ数、投稿予定の可視化

**RM-033実装範囲**: C-001/C-010 QueryService実装予定  
**データモデル**: Approval.status / Content.status 使用（既存フィールドで実装可能）  
**UI統合**: 別タスク（Mode B）で実施予定（Client role向けUI未存在）

---

## CP4: Alerts Section（Derived Alerts / UI表現のみ）

**目的**: QueryServiceで生成されたalerts（AlertItem[]）を各ダッシュボードに表示する

**方針**:
- **Derived Alerts**: 保存しない（毎回QueryServiceで生成）
- **UI表現**: severity色分け（info: blue / warning: amber / critical: red）は UI表現でありSSOT契約値ではない（永続化しない）
- **参照**: docs/architecture/CODING_STANDARDS.md Section 6 / docs/ui/ALERTS_AND_NOTIFICATIONS.md Section 7.9

**実装範囲**（CP4B）:
- ✅ **Direction**: Derived Alerts表示セクション追加（ヘッダとQuick Statsの間、severity別色分け、link遷移対応）
- ✅ **Sales**: Derived Alerts表示セクション追加完了（KPISnapshotの直後、severity別色分け、link遷移対応）
- ✅ **Support**: Derived Alerts表示セクション追加完了（SupportDashboard.tsx 新規作成、alerts表示のみ）
- ✅ **Client**: Derived Alerts表示セクション追加完了（ClientDashboard.tsx 新規作成、alerts表示のみ、漏洩防止）

**Alerts種別**（MVP）:
- A-001: New Client Created（Sales/Direction/Support向け、24h以内）
- A-010: Pending Approvals（Direction/Client向け、閾値>0）
- A-020: Waiting Response（Support/Direction向け、isFromClient判定）

**データモデル**:
- `DashboardQueryOutput.alerts: AlertItem[]`
- `AlertItem.link` は OWNERSHIP_MODEL.md の route map に従う（docs更新→実装の順）

**Gate**:
- Gate-SSOT: ✅ PASS（新SSOT値追加なし、APPLICATION層の型のみ）
- Gate-Query: ✅ PASS（UI集計なし、QueryService生成のみ）
- Gate-Architecture: ✅ PASS（UI→Application依存のみ、Infrastructure直importゼロ）

---

## Executive (RM-ORG-001)

**目的**: Executive役割向けに全社KPI を OrganizationQueryService で生成し、UI側の計算ロジックを排除する。

### 現状分析（RM-ORG-001 Step 0）

#### KPIReports.tsx（organizationタブ）
| card_key | purpose | metric_ids | 現状 | keep? | data_cost | notes |
|---|---|---|---|---|---|---|
| org-total-revenue | 全社売上 | E-010 | ❌ UI内reduce | Keep | Low | activeContracts.reduce(monthlyFee) |
| org-total-contracts | 全社契約数 | E-001 | ❌ UI内filter | Keep | Low | activeContracts.length |
| org-avg-conversion | チーム平均成約率 | E-050 | ❌ ハードコード（72固定） | Defer | Medium | 定義未確定、データモデル拡張必要 |
| org-new-clients | 新規顧客獲得 | E-020 | ❌ UI内filter | Keep | Low | clients.filter(createdAt >= monthStart) |
| org-total-clients | 総クライアント数 | E-030 | ❌ UI内count | Keep | Low | allClients.length |
| org-retention-rate | 平均継続率 | E-070 | ❌ ハードコード（88固定） | Defer | High | 定義未確定、データモデル拡張必要 |

**問題点**:
- KPIReports.tsx L219-237: loadOrganizationMetrics() が UI内で reduce/filter実行（UI集計禁止違反）
- utils/mockDatabase, utils/clientData, utils/contractData を直接import（Infrastructure直import違反）
- ハードコードKPI（チーム平均成約率、平均継続率）がデータと連携していない

#### ExecutiveDashboard.tsx
| card_key | purpose | metric_ids | 現状 | keep? | data_cost | notes |
|---|---|---|---|---|---|---|
| exec-monthly-revenue | 月間売上 | E-010 | ❌ ハードコード（¥24,500,000固定） | Keep | Low | 実データ未連携 |
| exec-active-projects | 進行中案件 | （未定義） | ❌ ハードコード（47固定） | Defer | Medium | 案件=Contract? Task? 定義未確定 |
| exec-active-clients | アクティブクライアント | E-001 | ❌ ハードコード（28固定） | Keep | Low | 実データ未連携 |
| exec-team-utilization | チーム稼働率 | （未定義） | ❌ ハードコード（87%固定） | Defer | High | 稼働率=タスク完了率? 工数? 定義未確定 |

**問題点**:
- ExecutiveDashboard.tsx L4-41: kpiData がすべてハードコード
- boardStats / recentActivities / alerts もハードコード
- 実データと完全に乖離

### Step A実装範囲（Mode A: UI不変）

#### OrganizationQueryService実装
- **ファイル**: `src/core/application/query/OrganizationQueryService.ts`
- **Input**:
  ```typescript
  interface OrganizationQueryInput {
    now?: Date; // デフォルト: new Date()
    clients: ClientBasicInfo[];
    contracts: Contract[];
  }
  ```
- **Output**:
  ```typescript
  interface OrganizationQueryOutput {
    kpis: OrganizationKPIs;
    alerts?: AlertItem[]; // 全社alerts（後で拡張）
  }

  interface OrganizationKPIs {
    totalActiveClients: number; // E-001
    totalContractedClients: number; // E-002
    totalMrrActual: number; // E-010
    totalMrrForecast: number; // E-011
    newClientsThisMonth: number; // E-020
    totalClientCount: number; // E-030
    stageDistribution: Record<ClientStage, number>; // E-040
  }
  ```

#### KPIReports.tsx修正
- **変更箇所**: `loadOrganizationMetrics()` 関数（L219-237）
- **変更内容**:
  - UI内のreduce/filterを削除
  - OrganizationQueryServiceを呼び出し
  - 既存のKPIMetric[]に変換（UI表示不変）
- **削除**: utils/mockDatabase, utils/clientData, utils/contractData の直接import
- **追加**: Application層の集約export経由でOrganizationQueryService import

#### 棚卸し結果
| Metric | ID | Keep? | Reason | Step A対応 |
|--------|-----|-------|--------|-----------|
| **全社売上** | E-010 | ✅ Keep | 経営指標、最重要KPI | QueryService実装 |
| **全社契約数** | E-001 | ✅ Keep | アクティブクライアント数、重要KPI | QueryService実装 |
| **新規顧客獲得** | E-020 | ✅ Keep | 成長指標、月次トレンド可視化 | QueryService実装 |
| **総クライアント数** | E-030 | ✅ Keep | 基本指標 | QueryService実装 |
| **チーム平均成約率** | E-050 | ⏸️ Defer | 定義未確定（どのstageを成約とするか） | ハードコード維持 |
| **平均継続率** | E-070 | ⏸️ Defer | 定義未確定（解約率データ必要） | ハードコード維持 |

### Step B提案範囲（Mode B: UI差し替え）

#### ExecutiveDashboard.tsx修正提案
- ハードコードKPIをOrganizationQueryService連携に変更
- 不要カード削除（定義未確定のKPI）
- boardStats / recentActivities のハードコード削除または実データ連携提案
- alerts表示追加（全社alerts生成）

#### 提案リスト（RM-ORG-001 Step B）
**B1: 2カード実データ化**（今回実装）
1. **月間売上** → E-010（totalMrrActual）に置換
2. **アクティブクライアント** → E-001（totalActiveClients）に置換
3. **進行中案件** → 現状維持（Defer、定義未確定）
4. **チーム稼働率** → 現状維持（Defer、定義未確定）

**B2: 不要カード削除**（今回スキップ、提案のみ残す）
- boardStats → 削除または別タスク（Board別KPI未定義）
- recentActivities → 削除または別タスク（Activity log未実装）
- alerts → 全社alerts生成に変更（A-001等、role=executive向け）

**B3: グラフ化**（今回実装）
1. **MRR（確定 vs 見込み）** — 2本棒グラフ（現時点比較）
   - 確定: E-010（totalMrrActual）
   - 見込み: E-011（totalMrrForecast）
2. **Stage distribution** — 棒グラフ（各stageのcount）
   - E-040（stageDistribution）— SSOT動的生成済み

**配置ルール**:
- 既存4カードの直下に「Trends」セクション追加（レイアウト崩し禁止）
- 文言は最小、既存トーンに合わせる

### Step B実装範囲（RM-ORG-001: B1+B3のみ）
- ✅ **Step A完了**: KPIReports.tsx（loadOrganizationMetrics OrganizationQueryService経由）
- ⏸️ **Step B開始**: ExecutiveDashboard.tsx（B1: 2カード実データ化 + B3: グラフ追加）
- ⏸️ **B2スキップ**: 不要カード削除は今回実装しない（提案のみ残す）

### Reference
- docs/ui/METRICS_CATALOG.md Section 7: Executive KPIs
- docs/ssot/ownership/OWNERSHIP_MODEL.md: Executive role（全Client可視）
- docs/architecture/CODING_STANDARDS.md: UI集計禁止

---

## 4. High-performance Dashboard Upgrade Path (Optional)
This is a plan you can pause/resume later.

### 4.1 DashboardQueryService (recommended baseline)
- Application layer computes:
  - visibleClients
  - kpis
  - alerts
- UI only renders

### 4.2 Card Registry (upgrade)
Introduce a registry so new cards are “pluggable”:

- CardDefinition:
  - id (kebab-case if persisted)
  - titleKey
  - requiredMetrics[]
  - render(data)

Benefits:
- easier to add/remove cards
- consistent data dependency management
- can enable/disable cards by feature flags

### 4.3 Caching strategy (upgrade)
- cache computed KPIs per (role,userId) snapshot
- invalidate on relevant events (client-created, stage-changed, task-updated)

---

## 5. Mode AB Rules for Cards
- Mode A: internal refactor only (move compute out of UI, keep same visible cards)
- Mode B: adding/removing/reordering cards, changing labels, changing layouts (requires approval)

---

## 6. Pause/Resume Tokens
- `CARD_INV_SALES`
- `CARD_INV_DIRECTION`
- `CARD_INV_SUPPORT`
- `CARD_INV_CLIENT`
You can inventory each screen independently and resume later.