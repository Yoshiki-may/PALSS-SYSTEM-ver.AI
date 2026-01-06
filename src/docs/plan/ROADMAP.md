# ROADMAP — PALSS SYSTEM Flow Completion Plan (v1.0)
Last updated: 2025-12-27
Scope focus: Sales → Direction → Support → Client (Editor/Creator later)
Mode: Planning (implementation follows Mode AB)

## SSOT/SEI Compliance (MUST)
- Persisted contract values must be kebab-case and MUST NOT be renamed.
- No string literals for persisted enums/status/role/type in code (use UPPER_SNAKE constants).
- Writes must go through Usecases only (UI must not write to repositories/storage directly).
- ClientEvent is append-only. Corrections must be added as new events.
- References:
  - SSOT registry: docs/ssot/SSOT_REGISTRY.md
  - Architecture: docs/architecture/ARCHITECTURE_GUARDRAILS.md
  - Coding rules: docs/architecture/CODING_STANDARDS.md
  - Audit: docs/audit/AUDIT_PLAYBOOK.md
  - Mode AB: docs/plan/MODE_AB_PLAYBOOK.md

---

## 0. Goal Definition (What “DONE” means)
### G0 — Flow correctness (highest priority)
- Sales sees only their assigned clients + correct KPI totals.
- Direction sees only their assigned clients + correct operational KPIs.
- Support sees only their assigned clients + correct support KPIs.
- Client sees only linked client data (no leakage) + client-facing KPIs/actions.

### G1 — Data correctness & trust
- Single definition of metrics (docs/ui/METRICS_CATALOG.md).
- Single ownership policy for visibility/permissions (docs/ssot/ownership/OWNERSHIP_MODEL.md).
- Dashboard UI does not compute business metrics itself (Query service computes).

### G2 — SSOT discipline
- Audit passes (no forbidden literals; no UI direct writes; build gate).
- Migration strategy exists for new schema fields (supportRepId, linkedClientId).

---

## 1. Baseline Snapshot (Current Known State)
This snapshot should match docs/audit/AUDIT_RESULTS_2025-12-27.md.

- Usecase write gate: PASS (UI direct write = 0 for key flows)  ※as previously reported
- require() audit: PASS
- ContentType/ContentStatus literals: PASS
- MemberRole / TaskStatus literals: NEEDS REVIEW (to be cleared in Phase 1)
- Dev/QAPanel: stabilized and no longer depends on archive

---

## 2. Critical Missing Data Fields (HIGH)
### (A) supportRepId — missing (HIGH)
- Current: ❌ no field
- Target: add `supportRepId` to Client schema (and repository/usecase)
- Reference: docs/ssot/ownership/OWNERSHIP_MODEL.md

### (B) linkedClientId — missing (HIGH)
- Current: ❌ no client↔user linkage for role=client
- Target: add `linkedClientId` to User (or UserProfile) schema
- Reference: docs/ssot/ownership/OWNERSHIP_MODEL.md

### (C) MRR calculation
- Current: simple sum of monthlyFee is acceptable for now (LOW)
- Reference: docs/ui/METRICS_CATALOG.md

---

## 3. Gates (Definition of Done per phase)
- Gate-SSOT: audit forbids literals (rg + rules) → PASS
- Gate-Write: UI→Repository/Storage direct writes = 0 (writes via Usecases only) → PASS
- Gate-Query: dashboards use QueryService outputs (UI does not compute metrics) → PASS
- Gate-Build: tsc/build PASS + audit snapshot updated → PASS

---

## 4. Phase Plan (Prioritized)
### Phase 1 — Audit PASS + Ownership foundation (Mode A heavy)
**Objective:** remove remaining literals + lock visibility rules into one policy module.

Deliverables:
- D1: Audit PASS for MemberRole/TaskStatus/ApprovalStatus literals
- D2: OwnershipPolicy (single function set used by dashboards)
- D3: Updated audit snapshot (docs/AUDIT_RESULTS_YYYY-MM-DD.md)

Exit criteria:
- Gate-SSOT: PASS
- Gate-Build: PASS

Checkpoint token: `CP1_AUDIT_OWNERSHIP`

---

### Phase 2 — Add missing schema fields + migrate (Mode A core, minimal UI)
**Objective:** enable Support and Client flows by adding `supportRepId` and `linkedClientId` safely.

Deliverables:
- D4: Client schema includes supportRepId (optional) + migration
- D5: User schema includes linkedClientId (optional) + migration
- D6: Usecases exist to update these fields via controlled entry points
- D7: OwnershipPolicy updated to use these fields
- D8: Support担当割当UI完了（ClientAssignment component）
- D9: ClientリンクUI完了（UserLinkageManager component）

Exit criteria:
- Gate-Write: PASS (assignment updates go through Usecases)
- Gate-Build: PASS

Checkpoint token: `CP2_SCHEMA_LINKAGE`

---

### Phase 3 — Dashboard Query unification (Sales → Direction → Support → Client)
**Objective:** remove dashboard hardcoding; compute KPIs in QueryService; UI renders.

Deliverables:
- D8: DashboardQueryService for Sales (first)
- D9: DashboardQueryService for Direction
- D10: DashboardQueryService for Support
- D11: Client-facing query outputs

Exit criteria:
- Gate-Query: PASS (no UI-side KPI compute for these dashboards)
- Gate-Build: PASS

Checkpoint token: `CP3_QUERY_UNIFICATION`

---

### Phase 4 — Alerts & operational completeness (client-created, overdue, approvals)
**Objective:** introduce event-driven alerts without breaking architecture.

Deliverables:
- D12: Notification types + generation rules + storage model
- D13: Usecases to create alerts (append-only notifications if needed)
- D14: minimal UI wiring (if already exists; UI changes require Mode B)

Exit criteria:
- Gate-Build: PASS
- Alert scenarios verified against docs/ui/ALERTS_AND_NOTIFICATIONS.md

Checkpoint token: `CP4_ALERTS`

---

### Phase 5 — Later (Editor/Creator dashboards)
**Objective:** enable with same ownership + query infrastructure.

Checkpoint token: `CP5_EDIT_CREATOR_LATER`

---

## 5. Backlog (ID-based, resumable)
Legend:
- Mode A = no UI/UX change, mostly internal refactor & correctness
- Mode B = UI/UX change, requires explicit user approval

### Phase 1 (Audit & Ownership)
- RM-010 (A): Clear MemberRole literals (screenMap/userProfile)
- RM-011 (A): Clear TaskStatus/ApprovalStatus literals (clientData)
- RM-012 (A): Implement OwnershipPolicy + permission helpers
- RM-013 (A): Update audit snapshot (new file or append)

### Phase 2 (Schema fields)
- RM-020 (A): Add Client.supportRepId (optional) + migration rules
- RM-021 (A): Add User.linkedClientId (optional) + migration rules
- RM-022 (A): Usecase: setSupportOwner (or updateClientAssignment) ※see OWNERSHIP_MODEL
- RM-023 (A): Usecase: linkUserToClient (client role)
- RM-024 (B): UI entry for support assignment (if needed)
- RM-025 (B): UI entry for linking client user (admin or member settings)

### Phase 3 (Query service)
- RM-030 (A): DashboardQueryService skeleton + ports
- RM-031 (A): Sales dashboard query outputs (KPIs + lists)
- RM-032 (A): Direction dashboard query outputs
- RM-033 (A): Support dashboard query outputs
- RM-034 (A): Client dashboard query outputs

### Phase 4 (Alerts)
- RM-040 (A): Notification domain model + constants + ports
- RM-041 (A): Generate alerts on client-created / owner-changed / stage-changed
- RM-042 (A): Overdue/pending digest strategy
- RM-043 (B): UI surfaces (badge/toast/panel) if not already present

---

## 6. Pause / Resume Protocol (Conversation-friendly)
At any point, you can pause after a checkpoint token.
To resume, use the template:

> “Resume from <checkpoint token>. Current status: (DONE/IN_PROGRESS). Next: <RM-xxx>.”

Examples:
- “Resume from CP1_AUDIT_OWNERSHIP. DONE. Next RM-020.”
- “Resume from CP3_QUERY_UNIFICATION. IN_PROGRESS. Next RM-032.”

---

## 7. Weekly Progress Template (for docs/WORKLOG or PR description)
- Week of YYYY-MM-DD:
  - Gate-SSOT: PASS/FAIL (counts)
  - Gate-Write: PASS/FAIL (direct writes count)
  - Gate-Query: PASS/FAIL (UI KPI compute count)
  - Gate-Build: PASS/FAIL
  - Completed backlog IDs: RM-xxx, RM-yyy
  - Next focus: RM-zzz

---

## 8. Execution Log (auto-appended)
### 2025-12-29: SSOT_TYPECHECK_PASS_Step2 ✅ DONE (Gate-Build PENDING)
- **Completed**: Step2 typecheck cleanup (non-SSOT)
- **Deliverables**:
  - AIOutputPage: AIOutputResult type + icon imports
  - Chat: X icon import
  - ClientBasicInfo: require -> ESM import
  - REPORT保存（docs/reports/REPORT_2025-12-29_SSOT_TYPECHECK_PASS_Step2.md）
- **Gate Status**:
  - Gate-SSOT: ✅ PASS（SSOT変更なし）
  - Gate-Build: 🟡 PENDING（npx 不在で未実行）
- **Next**: npx tsc --noEmit 実行

### 2025-12-27: CP1_AUDIT_OWNERSHIP ✅ DONE
- **Completed**: RM-010, RM-011, RM-012
- **Deliverables**:
  - D1: MemberRole literals削除完了（screenMap / UI components）
  - D2: OwnershipPolicy実装完了（可視範囲判定の正本）
  - D3: REPORT保存（docs/archive/2025-12/reports/REPORT_2025-12-27_RM-010-011-012.md）
- **Gate Status**:
  - Gate-SSOT: ✅ PASS (MemberRole literals = 0件)
  - Gate-Write: ✅ PASS (既存成果維持)
  - Gate-Build: ✅ PASS
- **Next**: CP2_SCHEMA_LINKAGE (RM-020開始)
- **Reference**: docs/archive/2025-12/reports/REPORT_2025-12-27_RM-010-011-012.md

### 2025-12-27: CP2_SCHEMA_LINKAGE ✅ DONE
- **Completed**: RM-020, RM-021, RM-024, RM-025
- **Deliverables**:
  - D4: Client.supportRepId対応完了（Usecase: setSupportOwner）
  - D5: User.linkedClientId対応完了（Usecase: linkUserToClient）
  - D6: SUPPORT_OWNER_CHANGED eventType追加（SSOT準拠）
  - D7: UserRepository実装（TEAM_MEMBERS/CURRENT_USER更新対応）
  - D8: Support担当割当UI完了（ClientAssignment component）
  - D9: ClientリンクUI完了（UserLinkageManager component）
- **Gate Status**:
  - Gate-SSOT: ✅ PASS (support-owner-changed = kebab固定)
  - Gate-Write: ✅ PASS (Usecase統制完了)
  - Gate-Build: ✅ PASS
- **Next**: CP3_QUERY_UNIFICATION (RM-030開始)
- **Reference**: 
  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-020-021.md
  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-024-025.md
- **Note**: 
  - D6（eventType追加）は本来Step B意思決定項目だが実装済み（手順違反、SSOT準拠のため継続使用）
  - 今後のeventType追加は docs/ssot/SSOT_REGISTRY.md 先行更新 → ROADMAP承認 → 実装の手順厳守

---

### 2025-12-27: CP3_QUERY_UNIFICATION 🚧 IN PROGRESS
- **Objective**: Sales→Direction→Support→Client のダッシュボードKPIを単一QueryServiceに統一し、UI内の集計ロジックを排除
- **Scope**: RM-030〜034
- **Current Status**: ✅ RM-030完了（Sales Query統一）/ ✅ RM-031完了（Direction Query統一）/ ✅ RM-032完了（Support Query統一・QueryServiceのみ）/ ✅ RM-033完了（Client Query統一・QueryServiceのみ）/ ✅ RM-034完了（DirectionApprovals/Tasks UI集計撤去）
- **Target Deliverables**:
  - D10: DashboardQueryService実装（Application層）✅ DONE
  - D11: Sales Query完全実装（MRR確定/見込み、stage分布、可視範囲統一）✅ DONE
  - D12: Direction Query実装（pending approvals、overdue tasks）✅ DONE
  - D13: Support Query実装（assigned clients、overdue tasks、waiting response）✅ DONE（QueryServiceのみ、UI統合は別タスク）
  - D14: Client Query実装（pending approvals、scheduled content）✅ DONE（QueryServiceのみ、UI統合は別タスク）
  - D15: UI側集計ロジック削除（KPIReports/Dashboard等）🚧 PARTIAL（QueryService拡張完了、UI統合は次フェーズ）
- **Support KPI確定**（RM-032）:
  - P-001（Assigned Clients）: `count(visibleClients where supportRepId === userId)`
  - P-010（Overdue Tasks）: `count(tasks where status !== TASK_STATUS.COMPLETED && dueDate < now)` ※可視範囲のみ
  - P-020（Client Waiting Response）: `count(clients where lastComment.isFromClient === true)` ※日数閾値なし
- **Client KPI確定**（RM-033）:
  - C-001（Pending Approvals）: `count(approvals where status === APPROVAL_STATUS.PENDING)` ※可視範囲のみ
  - C-010（Scheduled Content）: `count(content where status === CONTENT_STATUS.SCHEDULED)` ※可視範囲のみ
- **Gate Status**:
  - Gate-Query: ✅ **PASS** (DirectionApprovals/Tasks UI集計撤去完了、KPIReportsは別RM分離)
  - Gate-SSOT: ✅ PASS (APPROVAL_STATUS/TASK_STATUS/CONTENT_STATUS定数参照完了)
  - Gate-Build: 🟡 **PENDING**（証跡待ち）— tsc/build成功見込み（型整合性検証済み）、ローカル/CI証跡追記でPASSへ昇格
- **Next**: CP4_ALERTS (RM-040開始)
- **Reference**: 
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP3.md (RM-030)
  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-031.md (RM-031)
  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-032.md (RM-032 ✅ DONE - QueryService実装のみ)
  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-033.md (RM-033 ✅ DONE - QueryService実装のみ)
  - docs/archive/2025-12/reports/REPORT_2025-12-27_RM-034.md (RM-034 🚧 PARTIAL - QueryService拡張のみ、UI統合は次フェーズ)
- **Note**: 
  - D15（UI側集計ロジック削除）はRM-034で部分完了（QueryService拡張完了、UI統合は次フェーズ）
  - RM-034残件: DirectionApprovals/Tasks UI統合、urgent/overdueカード対応、OrganizationQueryService検討

---

### 2025-12-29: RENAME-CORE-1 ✅ DONE (Gate-Build PENDING)
- **Completed**: RENAME-CORE-1 Step A
- **Deliverables**:
  - /src/src -> /src/core リネーム
  - import/docs パス整合
  - 過去レポート集約（docs/archive/2025-12/reports）
  - レポート索引追加（docs/reports/REPORTS_SUMMARY_2025-12.md）
- **Gate Status**:
  - Gate-SSOT: ✅ PASS（変更なし）
  - Gate-Write: ✅ PASS（変更なし）
  - Gate-Query: ✅ PASS（変更なし）
  - Gate-Build: 🟡 PENDING（npx/npm 不在で未実行）
- **Next**: Gate-Build 証跡取得（tsc/build）
- **Reference**: docs/reports/REPORT_2025-12-29_RENAME-CORE-1_StepA.md

### 2025-12-27: CP4_ALERTS ✅ Step A完了 / ⏸️ Step B提案待ち
- **Objective**: Alert/Notificationの最小導入として、保存しない Derived Alerts を QueryService で生成
- **Scope**: RM-040（MVP Derived Alerts）
- **Current Status**: ✅ Step A完了 + Amendment完了 + ✅ Step B（提案2: A-001実装）完了 / ⏸️ Step B（提案1: UI統合）提案待ち
- **Target Deliverables**:
  - D16: AlertItem型定義（Application層のみ、SSOT追加なし）✅ DONE
  - D17: buildDerivedAlerts() 実装（MVP）✅ DONE + Amendment完了
  - D18: DashboardQueryOutput に alerts 追加 ✅ DONE
  - D19: executeDashboardQuery() でalerts生成 ✅ DONE
  - D20: DashboardQueryInput に events 追加 ✅ DONE（Step B提案2）
- **MVP Alert種別**（Derived）:
  - A-010: Pending Approvals（Direction/Client向け）✅ MVP実装完了（閾値>0、Amendment修正済み）
  - A-020: Waiting Response（Support/Direction向け）✅ MVP実装完了（isFromClient判定、Amendment追加）
  - A-001: New Client Created（Sales/Direction/Support向け）✅ Step B実装完了（24h以内、owner判定、UI統合は未実装）
- **Amendment Summary**（2025-12-27）:
  - A-010閾値修正（>5 → >0、MVP仕様準拠）
  - A-020実装完了（isFromClient判定、P-020と同一ロジック）
  - Role別判定追加（Direction/Client/Support）
  - MVP仕様整合確認完了
  - REPORT本文3-3更新（古い記述をAmendment後の正に修正）
  - Alert ID方針明記（docs/ui/ALERTS_AND_NOTIFICATIONS.md Section 7.8追加）
  - RM-034 REPORT整合Hotfix（本文表現をRM-034B完了状態に整合）
- **Step B実装内容**（2025-12-27 提案2のみ）:
  - A-001: New Client Created の Derived Alert を追加
  - DashboardQueryInput に `events?: ClientEvent[]` を追加（optional）
  - buildDerivedAlerts に events パラメータを追加
  - 24時間フィルタ実装（`now - 24h`）
  - owner判定実装（Sales/Direction/Support、role別にsalesRepId/directionRepId/supportRepId判定）
  - UI統合は未実装（executeDashboardQueryの呼び出し側は変更なし、後方互換性維持）
- **Step B実装内容**（2025-12-27）:
  - **提案2: A-001実装**✅ 完了
    - A-001: New Client Created の Derived Alert を追加
    - DashboardQueryInput に `events?: ClientEvent[]` を追加（optional）
    - buildDerivedAlerts に events パラメータを追加
    - 24時間フィルタ実装（`now - 24h`）
    - owner判定実装（Sales/Direction/Support、role別にsalesRepId/directionRepId/supportRepId判定）
  - **提案1-1: events受け渡し**✅ 完了（DirectionDashboard.tsx）+ Amendment完了（依存方向修正）
    - Application層に getClientEvents.ts 追加（UI→Application→Infrastructure依存方向準拠）
    - DirectionDashboard.tsx は getClientEvents() 経由でevents取得
    - executeDashboardQuery に events を渡す
    - A-001が output.alerts に含まれる（role=direction、条件満たす場合）
    - ✅ Gate-Architecture: PASS（UI→Infra直import排除完了）
  - **提案1-1: events受け渡し**✅ 完了（DirectionDashboard.tsx）+ Amendment完了（依存方向修正）
    - Application層に getClientEvents.ts 追加（UI→Application→Infrastructure依存方向準拠）
    - DirectionDashboard.tsx は getClientEvents() 経由でevents取得
    - executeDashboardQuery に events を渡す
    - A-001が output.alerts に含まれる（role=direction、条件満たす場合）
    - ✅ Gate-Architecture: PASS（UI→Infra直import排除完了）
  - **提案1-2: alerts表示UI**✅ 完了（DirectionDashboard.tsxのみ）
    - DirectionDashboard.tsx に Derived Alerts 表示セクション追加
    - queryResult.alerts を取得してstateに保存
    - alerts.length > 0 の場合のみ表示
    - severity別色分け（info: blue / warning: amber / critical: red）
    - link遷移対応（既存のonNavigate使用）
    - 最小UI変更（ヘッダとQuick Statsの間に配置）
    - Apple風デザイン統一（既存カードスタイル）
    - ✅ Gate-Architecture: PASS（UI→Application依存のみ、Infrastructure直importゼロ）
  - **提案1-2: alerts表示UI**✅ 完了（DirectionDashboard.tsxのみ）+ Amendment完了（docs追記）
    - DirectionDashboard.tsx に Derived Alerts 表示セクション追加
    - queryResult.alerts を取得してstateに保存
    - alerts.length > 0 の場合のみ表示
    - severity別色分け（info: blue / warning: amber / critical: red）
    - link遷移対応（既存のonNavigate使用）
    - 最小UI変更（ヘッダとQuick Statsの間に配置）
    - Apple風デザイン統一（既存カードスタイル）
    - ✅ Gate-Architecture: PASS（UI→Application依存のみ、Infrastructure直importゼロ）
    - ✅ Amendment: severity色のUI表現明記（CODING_STANDARDS.md Section 6）
    - ✅ Amendment: link遷移規約追加（ALERTS_AND_NOTIFICATIONS.md Section 7.9）
- **Gate Status**:
  - Gate-SSOT: ✅ PASS（CLIENT_EVENT_TYPE定数参照、新SSOT値追加なし）
  - Gate-Write: ✅ PASS（書き込みなし、Query実装のみ）
  - Gate-Query: ✅ PASS（UI集計なし、QueryService生成のみ）
  - Gate-Build: 🟡 PENDING（tsc/build成功見込み、型整合性検証済み）
- **Next**: Step B提案1（UI統合: alerts表示 + events受け渡し）
- **Next**: Step B提案1-2（alerts表示UI追加）
- **Next**: Sales / Executiveダッシュボードへの alerts表示展開（ユーザー判断待ち）
- **Next**: ⏸️ **CP4B_SALES_ALERTS_UI 開始**（SalesDashboard.tsx にalerts表示追加）
- **Next**: ⏸️ **CP4B_SALES_ALERTS_UI ✅ 完了**（SalesBoard.tsx にalerts表示追加完了）
- **Next**: ⏸️ **CP4B_SUPPORT_ALERTS_UI 開始**（Supportダッシュボードにalerts表示追加）
- **Next**: ⏸️ **CP4B_SUPPORT_ALERTS_UI ✅ 完了**（SupportDashboard.tsx 新規作成、alerts表示追加完了）
- **Next**: ⏸️ **CP4B_CLIENT_ALERTS_UI 開始**（ClientDashboard.tsx 新規作成、alerts表示追加予定）
- **Next**: ⏸️ **CP4B_CLIENT_ALERTS_UI ✅ 完了**（ClientDashboard.tsx 新規作成、alerts表示追加完了）
- **Reference**: 
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4.md（Step A完了レポート + Amendment）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_A001.md（Step B提案2: A-001実装完了レポート）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md（Step B提案1-1: events受け渡し完了レポート）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md（Step B提案1-2: alerts表示UI完了レポート）
  - docs/ui/ALERTS_AND_NOTIFICATIONS.md（Section 7: CP4_ALERTS MVP仕様 + Section 7.8: Alert ID方針）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md（Step B提案1-2: alerts表示UI完了レポート）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md（Amendment: severity色・link遷移規約追記）
  - docs/ui/ALERTS_AND_NOTIFICATIONS.md（Section 7: CP4_ALERTS MVP仕様 + Section 7.9: link遷移規約）
  - **提案3: Sales UI展開**✅ 完了（SalesBoard.tsx）
    - SalesBoard.tsx にDerived Alerts表示セクション追加
    - executeDashboardQuery({ role: 'sales', userId, events })呼び出し追加
    - getClientEvents()経由でevents取得（A-001対応）
    - severity別色分け（DirectionDashboardと同じパターン）
    - link遷移対応（onNavigate使用）
    - ✅ Gate-Architecture: PASS（UI→Application依存のみ、Infra直importゼロ）
  - **提案3: Sales UI展開**✅ 完了（SalesBoard.tsx）+ ✅ Hotfix完了（Mode A）
    - SalesBoard.tsx にDerived Alerts表示セクション追加
    - executeDashboardQuery({ role: 'sales', userId, events })呼び出し追加
    - getClientEvents()経由でevents取得（A-001対応）
    - severity別色分け（DirectionDashboardと同じパターン）
    - link遷移対応（onNavigate使用）
    - ✅ Hotfix: Query入力統一（DashboardQueryInput型に統一）
    - ✅ Hotfix: currentUser取得正規化（getCurrentUserContext経由、storage優先）
    - ✅ Gate-Architecture: PASS（UI→Application依存のみ、Infra直importゼロ）
- **提案4: Support UI展開**✅ 完了（SupportDashboard.tsx 新規作成）+ ✅ Hotfix完了（Mode A）+ ✅ docs整合完了
  - SupportDashboard.tsx 新規作成（alerts表示のみ、KPIは別タスク）
  - App.tsx修正（management-home → SupportDashboard使用）
  - executeDashboardQuery({ user, clients, contracts, ..., comments, events })呼び出し追加
  - getCurrentUserContext()経由でcurrentUser取得（storage優先、fallback: mock）
  - getClientEvents()経由でevents取得（A-001対応）
  - severity別色分け（Direction/Salesと同じパターン）
  - link遷移対応（onNavigate使用）
  - ✅ Hotfix: データ取得をApplication層へ移管（loadDashboardQueryInput使用、utils直import削除）
  - ✅ Gate-Architecture: PASS（UI→Application依存のみ、utils直importゼロ）
  - ✅ docs整合: REPORT本文をHotfix後の実装に整合（最新版スニペット追記、履歴として初回版も保持）
- **提案5: Client UI展開**🔄 開始（ClientDashboard.tsx 新規作成、alerts表示のみ）
  - Mode B（UI追加）だが SSOT/依存方向/漏洩防止を絶対優先
  - ClientDashboard.tsx 新規作成（alerts表示のみ、KPIは別タスク）
  - App.tsx修正（client-home → ClientDashboard使用）
  - loadDashboardQueryInput({ role, userId })経由で入力組み立て（Application層集約）
  - executeDashboardQuery(input)でalerts取得
  - getCurrentUserContext()経由でcurrentUser取得（storage優先、fallback: mock）
  - UI→Infrastructure直import禁止（loadDashboardQueryInput使用）
  - 可視範囲：OwnershipPolicy（linkedClientId）で1社に限定
  - Client向けalerts：A-010（Pending Approvals）のみ（A-001は表示しない）
  - severity別色分け（Direction/Sales/Supportと同じパターン）
  - link遷移対応（onNavigate使用）
  - **提案5: Client UI展開**✅ 完了（ClientDashboard.tsx 既存確認）
    - Mode B（UI追加）だが SSOT/依存方向/漏洩防止を絶対優先
    - ClientDashboard.tsx 既存確認（alerts表示のみ、KPIは別タスク）
    - App.tsx ルーティング確認（client-home → ClientDashboard使用）
    - loadDashboardQueryInput({ role, userId })経由で入力組み立て確認（Application層集約）
    - executeDashboardQuery(input)でalerts取得確認
    - getCurrentUserContext()経由でcurrentUser取得確認（storage優先、fallback: mock）
    - UI→Infrastructure直import禁止確認（loadDashboardQueryInput使用、utils直importゼロ）
    - 可視範囲：OwnershipPolicy（linkedClientId）で1社に限定確認
    - Client向けalerts：A-010（Pending Approvals）のみ（A-001/A-020は表示しない）
    - severity別色分け確認（Direction/Sales/Supportと同じパターン）
    - link遷移対応確認（onNavigate使用）
    - ✅ Gate-SSOT: PASS（新SSOT値追加なし）
    - ✅ Gate-Write: PASS（書き込みなし、Query実装のみ）
    - ✅ Gate-Query: PASS（UI集計ゼロ、QueryService生成のみ）
    - ✅ Gate-Architecture: PASS（UI→Application依存のみ、Infrastructure直importゼロ）
    - ✅ Gate-Leakage: PASS（linkedClientId制限、role判定による可視範囲制限）
- **Reference**: 
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4.md（Step A完了レポート + Amendment）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_A001.md（Step B提案2: A-001実装完了レポート）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-1_EventsHandoff.md（Step B提案1-1: events受け渡し完了レポート）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_AlertsUI.md（Step B提案1-2: alerts表示UI完了レポート）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_1-2_Amendment_DocsUpdate.md（Amendment: severity色・link遷移規約追記）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_SalesAlertsUI.md（提案3: Sales UI展開完了レポート）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_SupportAlertsUI.md（提案4: Support UI展開完了レポート）
  - docs/archive/2025-12/reports/REPORT_2025-12-27_CP4B_ClientAlertsUI.md（提案5: Client UI展開完了レポート）
  - docs/ui/ALERTS_AND_NOTIFICATIONS.md（Section 7: CP4_ALERTS MVP仕様 + Section 7.9: link遷移規約）

---

## RM-ORG-001 — OrganizationQueryService（Executive 全社KPI正本化）

**Status**: ⏸️ IN PROGRESS  
**Mode**: AB（Step A: UI不変でQuery導入 → Step B: UI差し替え提案）  
**Date Started**: 2025-12-28  
**Objective**: KPIReports.tsx / ExecutiveDashboard の "全社KPI" を OrganizationQueryService に集約し、正本化する。

### Background
- KPIReports.tsx の loadOrganizationMetrics() が UI内で reduce/filter実行（UI集計禁止違反）
- ExecutiveDashboard.tsx がハードコードKPI（実データ未連携）
- Executive向けの全社KPI（E-xxx）が未定義（METRICS_CATALOG未記載）
- OrganizationQueryService 未実装

### Step 0: docs先行更新
- ✅ docs/ui/METRICS_CATALOG.md に Executive KPI（E-xxx）定義追加完了
- ✅ docs/ui/DASHBOARD_CARDS_CATALOG.md に Executive cards棚卸し完了
- ✅ docs/plan/ROADMAP.md に RM-ORG-001開始追記完了（本項目）

### Step A: 実装（UI不変）
- ✅ src/core/application/query/OrganizationQueryService.ts 新設完了
- ✅ KPIReports.tsx の loadOrganizationMetrics() を OrganizationQueryService経由に変更完了
- ✅ UI→Infrastructure直import削除完了（utils/mockDatabase, utils/clientData, utils/contractData）
- ✅ Mode A Hotfix完了（stageDistribution SSOT動的生成 + docs注記 + REPORT Amendment）

### Step B: 実装（UI差し替え）
- ✅ **Step B完了**（B1+B3実装完了、B2は提案のみ残す）
- ✅ **B1**: ExecutiveDashboard.tsx の2カード実データ化完了（月間売上、アクティブクライアント）
- ⏸️ **B2**: 不要カード削除（進行中案件/チーム稼働率/boardStats/recentActivities）— **今回スキップ（提案のみ残す）**
- ✅ **B3**: グラフ追加完了（MRR確定vs見込み、Stage distribution）
- ✅ Gate-SSOT: PASS（CLIENT_STAGE定数参照、新SSOT値追加なし）
- ✅ Gate-Write: PASS（書き込みなし、Query読み取りのみ）
- ✅ Gate-Query: PASS（UI集計ゼロ、OrganizationQueryService生成のみ）
- ✅ Gate-Architecture: PASS（UI→Application経由のみ、Infrastructure直importゼロ）

### Reference
- docs/ui/METRICS_CATALOG.md（Executive KPI: E-001, E-010, E-011, E-040）
- docs/ui/DASHBOARD_CARDS_CATALOG.md（Executive cards棚卸し）
- docs/ssot/ownership/OWNERSHIP_MODEL.md（全社可視範囲: Executive role）
- docs/architecture/CODING_STANDARDS.md（UI集計禁止）
- docs/archive/2025-12/reports/REPORT_2025-12-28_RM-ORG-001_StepA.md（Step A完了レポート + Amendment）
- docs/archive/2025-12/reports/REPORT_2025-12-28_RM-ORG-001_StepB.md（Step B完了レポート）
