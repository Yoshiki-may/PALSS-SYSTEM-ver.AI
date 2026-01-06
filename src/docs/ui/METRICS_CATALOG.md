# METRICS_CATALOG — KPI SSOT (v1.0)
Last updated: 2025-12-27
Target dashboards: Sales / Direction / Support / Client

## SSOT/SEI Compliance (MUST)
- Metric definitions must not be duplicated across UI components.
- Persisted statuses/roles/types must be constants-only (SSOT).
- Dashboards must consume KPIs from a QueryService, not compute inside UI.
- References:
  - docs/ssot/SSOT_REGISTRY.md
  - docs/ssot/ownership/OWNERSHIP_MODEL.md
  - docs/architecture/CODING_STANDARDS.md

---

## 1. Data Sources (Authoritative)
- Clients: STORAGE_KEYS.CLIENTS (ClientData[])
- Contracts: STORAGE_KEYS.CONTRACTS (Contract[])
- Tasks: STORAGE_KEYS.CLIENT_TASKS (Task[])
- Approvals: STORAGE_KEYS.CLIENT_APPROVALS (Approval[])
- Contents: STORAGE_KEYS.CLIENT_CONTENT (Content[])
- Comments: STORAGE_KEYS.COMMENTS (Comment[])
- Events: STORAGE_KEYS.CLIENT_EVENTS (ClientEvent[]) — append-only

All filtering must use OwnershipPolicy from docs/ssot/ownership/OWNERSHIP_MODEL.md.

---

## 2. Common Concepts
### 2.1 Visible clients
For any role R, define:
VisibleClients = OwnershipPolicy.getVisibleClientsForUser(role, userId, clients)

All metrics must be computed against VisibleClients only.

### 2.2 Time windows (standard)
- “Today”: local date
- “This week”: Mon-Sun (define in code; must be consistent)
- “Last 7 days”: rolling

(Exact definition should be documented in code once decided; avoid per-screen variations.)

---

## 3. Sales KPIs (MVP)
### S-001 — Assigned client count
- Definition: count(VisibleClients)
- Type: number

### S-010 — Stage distribution
- Definition: group VisibleClients by ClientStage (SSOT)
- Output: { [stage]: count }

### S-020 — MRR（確定 / Actual）
- Definition: sum(monthlyFee) for contracts where status == CLIENT_STAGE.ACTIVE
- Scope: VisibleClients (OwnershipPolicy) の契約のみ
- Notes:
  - "確定MRR" は運用開始（ACTIVE）分のみ計上する
  - monthlyFee は現状「単純合計」でOK（税/通貨/複数契約の例外は後で拡張）

### S-021 — MRR（見込み / Forecast）
- Definition: sum(monthlyFee) for contracts where status in { CLIENT_STAGE.CONTRACTED, CLIENT_STAGE.ACTIVE }
- Scope: VisibleClients (OwnershipPolicy) の契約のみ
- Notes:
  - "見込みMRR" は契約済（CONTRACTED）＋運用（ACTIVE）
  - 確定MRRとの差分 = "開始前の見込み" として扱う

### S-030 — New clients created (time window)
- Definition: count(ClientEventType.CLIENT_CREATED) within time window for VisibleClients
- Requires: events available and appended on create

---

## 4. Direction KPIs (MVP)
### D-001 — Approval pending count
- Definition: count(approvals where status == APPROVAL_STATUS.PENDING within VisibleClients)
- Scope: VisibleClients（OwnershipPolicyでDirection可視範囲に限定）
- SSOT: APPROVAL_STATUS.PENDING 定数参照必須
- Implementation: DashboardQueryService.calculateDirectionKPIs()

### D-010 — Task overdue count
- Definition:
  - TaskStatus != TASK_STATUS.COMPLETED
  - dueDate < now
  - VisibleClients scope
- Scope: VisibleClients（OwnershipPolicyでDirection可視範囲に限定）
- SSOT: TASK_STATUS.COMPLETED 定数参照必須
- Notes: dueDate判定は「現在時刻」との比較（timezone考慮は後で拡張）
- Implementation: DashboardQueryService.calculateDirectionKPIs()

### D-020 — Renewal soon count (30 days)
- Definition:
  - contract renewal date exists and <= now+30days
  - VisibleClients scope
- If renewal date is not modeled, keep as "TBD" or compute from lastUpdated heuristics (not recommended).
- Implementation: 後で拡張（RM-031では未実装）

### D-030 — No-reply comment count
- Definition:
  - comments where lastReplyFromTeamAt is null or older than threshold
  - VisibleClients scope
- Exact heuristic must be fixed in docs once known.
- Implementation: 後で拡張（RM-031では未実装、データモデル確定後）

---

## 5. Support KPIs (MVP)
### P-001 — Support assigned clients count
- Definition: count(VisibleClients for support role)
- Depends on: Client.supportRepId
- Scope: VisibleClients（OwnershipPolicy: client.supportRepId === user.id）
- Implementation: DashboardQueryService.calculateSupportKPIs()

### P-010 — Urgent overdue tasks
- Definition: Task overdue count with severity weighting (optional)
- MVP: same as Direction overdue tasks
- Scope: VisibleClients（OwnershipPolicy: client.supportRepId === user.id）
- Notes: D-010ロジック流用（TASK_STATUS.COMPLETED以外 && dueDate < now）
- Implementation: DashboardQueryService.calculateSupportKPIs()

### P-020 — Client waiting response（未返信コメント数）
- Definition:
  - Count comments where:
    - lastMessageFrom == "client"（クライアント発信が最後）
    - and teamReplyCount == 0（または lastTeamReplyAt が null）
  - 実装方針（既存Comment型に合わせた判定）:
    - 各clientIdごとに最新コメントを取得
    - 最新コメントが isFromClient === true の場合、「未返信」としてカウント
- Scope: VisibleClients for support role (OwnershipPolicy: client.supportRepId === user.id)
- Notes:
  - 「未返信」の正本はこの定義（時間経過では判定しない）
  - データモデル: Comment.isFromClient を使用（true=クライアント発信、false=チーム返信）
- Implementation: DashboardQueryService.calculateSupportKPIs()

---

## 6. Client KPIs (MVP)
### C-001 — Pending approvals
- Definition: count(approvals where status == APPROVAL_STATUS.PENDING within VisibleClients)
- Scope: VisibleClients（OwnershipPolicy: user.linkedClientId）
- SSOT: APPROVAL_STATUS.PENDING 定数参照必須
- Notes: Client roleは自分の紐付きクライアントのみ可視（0 or 1件想定）
- Implementation: DashboardQueryService.calculateClientKPIs()

### C-010 — Upcoming scheduled content
- Definition: count(content where status == CONTENT_STATUS.SCHEDULED within VisibleClients)
- Scope: VisibleClients（OwnershipPolicy: user.linkedClientId）
- SSOT: CONTENT_STATUS.SCHEDULED 定数参照必須
- Notes: scheduledAt範囲フィルタは後で拡張可能（MVP: SCHEDULED全件）
- Implementation: DashboardQueryService.calculateClientKPIs()

---

## 7. Executive KPIs (RM-ORG-001)
Executive role は全社KPIを参照する（OwnershipPolicy: 全Client可視）。

### E-001 — Total active clients（全社アクティブクライアント数）
- Definition: count(clients where contract.status === CLIENT_STAGE.ACTIVE)
- Scope: 全Client（ownershipなし、全社可視）
- SSOT: CLIENT_STAGE.ACTIVE 定数参照必須
- Type: number
- Notes: 現状は1 client = 1 contract前提のため、contract countで近似している（将来複数契約対応時に再定義）
- Implementation: OrganizationQueryService.calculateOrganizationKPIs()

### E-002 — Total contracted clients（全社契約済みクライアント数）
- Definition: count(clients where contract.status === CLIENT_STAGE.CONTRACTED)
- Scope: 全Client（ownershipなし、全社可視）
- SSOT: CLIENT_STAGE.CONTRACTED 定数参照必須
- Type: number
- Notes: 現状は1 client = 1 contract前提のため、contract countで近似している（将来複数契約対応時に再定義）
- Implementation: OrganizationQueryService.calculateOrganizationKPIs()

### E-010 — Total MRR actual（全社確定MRR）
- Definition: sum(contract.monthlyFee where contract.status === CLIENT_STAGE.ACTIVE)
- Scope: 全Contract（ACTIVE only）
- SSOT: CLIENT_STAGE.ACTIVE 定数参照必須
- Type: number（単位: 円）
- Notes: S-020（Sales確定MRR）と同一計算ロジック（全社集計版）
- Implementation: OrganizationQueryService.calculateOrganizationKPIs()

### E-011 — Total MRR forecast（全社見込みMRR）
- Definition: sum(contract.monthlyFee where contract.status === CLIENT_STAGE.ACTIVE OR contract.status === CLIENT_STAGE.CONTRACTED)
- Scope: 全Contract（CONTRACTED + ACTIVE）
- SSOT: CLIENT_STAGE.ACTIVE / CLIENT_STAGE.CONTRACTED 定数参照必須
- Type: number（単位: 円）
- Notes: S-021（Sales見込みMRR）と同一計算ロジック（全社集計版）
- Implementation: OrganizationQueryService.calculateOrganizationKPIs()

### E-020 — New clients this month（今月の新規クライアント数）
- Definition: count(clients where createdAt >= monthStart && createdAt < now)
- Scope: 全Client（ownershipなし、全社可視）
- Type: number
- Notes: monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
- Implementation: OrganizationQueryService.calculateOrganizationKPIs()

### E-030 — Total client count（全社クライアント総数）
- Definition: count(clients)
- Scope: 全Client（ownershipなし、全社可視）
- Type: number
- Implementation: OrganizationQueryService.calculateOrganizationKPIs()

### E-040 — Stage distribution（全社stage分布）
- Definition: Record<ClientStage, number>
- Scope: 全Contract（ownershipなし、全社可視）
- SSOT: CLIENT_STAGE.* 定数参照必須
- Type: Record<ClientStage, number>
- Notes: S-010（Sales stage分布）と同一計算ロジック（全社集計版）
- Implementation: OrganizationQueryService.calculateOrganizationKPIs()

### Future (Defer)
- E-050: Average conversion rate（全社平均成約率）
- E-060: Average contract value（全社平均契約単価）
- E-070: Retention rate（全社継続率）

---