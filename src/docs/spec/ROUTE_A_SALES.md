# ROUTE_A_SALES — Sales Route Spec (SSOT)
Last updated: 2025-12-29

## 0. Scope
- Role: MEMBER_ROLE.SALES
- Entry: HOME (`/sales/home`)
- Route priority: A(Sales) → B(Direction) → E(Client) → D(Exec) → C(Creator/Editor)
- Source of truth: SSOT_REGISTRY + core constants (CLIENT_STAGE/TASK_STATUS/APPROVAL_STATUS)

## 1. Global Rules (SSOT/SEI)
- Persisted values must use SSOT constants only (no string literals).
- All writes go through Usecase (UI must not write to storage directly).
- ClientEvent is append-only; corrections are new events.
- Unknown values are rejected: normalizeClientStage / normalizeTaskStatus / normalizeApprovalStatus.

## 2. Screens and Flows
Below, each screen lists: Screen, User actions, SSOT updates, Events, Permission, Failure handling.

### 2.1 HOME (SalesBoard)
- Screen: SalesBoard (home)
- User actions: View KPIs, navigate to pipeline/clients/tasks/alerts/AI
- SSOT updates: None (read-only)
- Events: None
- Permission: visible clients from OwnershipPolicy (salesRepId)
- Failure: if data missing, show empty state; no writes

### 2.2 My Clients (MyClients)
- Screen: MyClients (sales scoped)
- User actions: Open client detail
- SSOT updates: None
- Events: None
- Permission: salesRepId-only visibility
- Failure: if client not visible, do not open detail

### 2.3 Clients All (Clients)
- Screen: Clients list and filters
- User actions: Create client, open detail, filter by pipeline
- SSOT updates: createClientUsecase.execute (new client), transitionStageUsecase.execute (stage changes)
- Events: CLIENT_EVENT_TYPE.CLIENT_CREATED, CLIENT_EVENT_TYPE.STAGE_CHANGED
- Permission: sales only; create/edit limited to visible clients
- Failure: if actorId missing for evented writes, block operation

### 2.4 Client Detail (ClientDetailPage)
- Screen: ClientDetailPage
- User actions: update basic info, stage transitions, assign owners
- SSOT updates: usecases only
  - transitionStageUsecase.execute
  - setSalesOwnerUsecase.execute
  - setDirectionOwnerUsecase.execute
- Events: stage-changed, sales-owner-changed, direction-owner-changed
- Permission: canEditClient must be true (OwnershipPolicy)
- Failure: if usecase gate fails (missing owner, invalid stage), show error and keep state unchanged

### 2.5 Sales Client Detail (DirectionClientDetail reuse)
- Screen: DirectionClientDetail (sales view)
- User actions: view approvals/tasks, view AI analysis
- SSOT updates: none by default; any write must use usecase
- Events: none by default
- Permission: must be visible client
- Failure: if clientId missing, render safe empty state

### 2.6 Pipeline (Pipeline)
- Screen: Pipeline
- User actions: view pipeline distribution
- SSOT updates: none (read-only)
- Events: none
- Permission: visible clients only
- Failure: if normalization yields null, exclude from aggregates

### 2.7 Tasks (Tasks)
- Screen: Tasks
- User actions: add task, update status
- SSOT updates: addTaskUsecase / updateTaskUsecase (status must be TASK_STATUS.*)
- Events: task-updated (if evented), or append audit notes
- Permission: sales-visible clients only
- Failure: if normalizeTaskStatus returns null, block save and report warning

### 2.8 Inbox Alerts (InboxAlerts)
- Screen: InboxAlerts
- User actions: view alerts
- SSOT updates: none (derived alerts)
- Events: none
- Permission: visible clients only
- Failure: missing data -> empty list

### 2.9 KPI Reports (KPIReports)
- Screen: KPIReports
- User actions: view KPIs
- SSOT updates: none (read-only)
- Events: none
- Permission: visible clients only
- Failure: missing data -> empty state

### 2.10 Reports Weekly (Reports)
- Screen: Reports
- User actions: view reports
- SSOT updates: none
- Events: none
- Permission: visible clients only
- Failure: missing data -> empty state

### 2.11 PALSS AI (PALSSAI) + AI Output (AIOutputPage)
- Screen: PALSSAI, AIOutputPage
- User actions: generate output, save output, download
- SSOT updates: saveAIOutputUsecase.execute (client-scoped output)
- Events: optional AI output saved event (if defined)
- Permission: visible clients only
- Failure: if storage/write fails, do not persist and show error state

### 2.12 AI System (PalssAiSystem)
- Screen: PalssAiSystem
- User actions: view AI system stage, generate AI URL
- SSOT updates: recordAiUrlIssuedUsecase.execute (if implemented)
- Events: CLIENT_EVENT_TYPE.AI_URL_ISSUED
- Permission: visible clients only
- Failure: if actorId missing, block evented write

### 2.13 Non-SSOT Screens
- Screens: Schedule, SNSNews, Chat, Settings, TelemarketingList
- SSOT updates: none (UI state only)
- Events: none
- Permission: role-based access only
- Failure: safe fallback to empty view

## 3. Stage and Status Rules
### 3.1 Client Stage (SSOT)
- Values: CLIENT_STAGE.LEAD, FIRST_APPOINTMENT_SCHEDULED, AI_URL_ISSUED, HEARING_COMPLETED, PROPOSAL_PREPARING, PROPOSAL_MEETING_SCHEDULED, PROPOSED, CONTRACTED, ACTIVE, PAUSED, LOST, TERMINATED
- Transition: only via transitionStageUsecase.execute (append event)
- Legacy values are normalized via normalizeClientStage; unknown rejected

### 3.2 Task Status (SSOT)
- Values: TASK_STATUS.PENDING, IN_PROGRESS, APPROVAL, REJECTED, COMPLETED
- Updates: usecase only; normalizeTaskStatus required

### 3.3 Approval Status (SSOT)
- Values: APPROVAL_STATUS.PENDING, APPROVED, REJECTED, REVISION
- Updates: usecase only; normalizeApprovalStatus required

## 4. Permissions (OwnershipPolicy)
- Sales can view/edit only salesRepId-linked clients
- Client linkage and owner changes must be audited (actorId required)

## 5. Failure Handling (Standard)
- actorId missing on evented writes: block operation
- normalization returns null: do not persist; record warning
- visibility check fails: deny access and hide client data
