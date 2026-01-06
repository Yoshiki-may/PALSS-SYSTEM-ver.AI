# ROUTE_B_DIRECTION — Direction Route Spec (SSOT)
Last updated: 2025-12-29

## 0. Scope
- Role: MEMBER_ROLE.DIRECTION
- Entry: HOME (`/direction/home`)
- Route priority: A → B → E → D → C
- Source of truth: SSOT_REGISTRY + core constants

## 1. Global Rules (SSOT/SEI)
- Persisted values use SSOT constants only.
- Writes go through Usecase (no UI direct storage writes).
- ClientEvent is append-only.
- Unknown values are rejected via normalize* functions.

## 2. Screens and Flows

### 2.1 HOME (DirectionDashboard)
- Screen: DirectionDashboard
- User actions: view KPIs, navigate to tasks/approvals/my-clients
- SSOT updates: none (read-only)
- Events: none
- Permission: directionRepId visibility only
- Failure: missing data -> empty state

### 2.2 My Clients (MyClients)
- Screen: MyClients (direction scoped)
- User actions: open client detail
- SSOT updates: none
- Events: none
- Permission: directionRepId-only visibility
- Failure: if client not visible, do not open detail

### 2.3 Direction Client Detail (DirectionClientDetail)
- Screen: DirectionClientDetail
- User actions: view tasks/approvals/content, read AI analysis
- SSOT updates: usecases only (tasks/approvals updates)
- Events: task/approval status changes append audit records
- Permission: canEditClient for direction-owned clients
- Failure: if clientId missing, render safe empty state

### 2.4 Direction Tasks (DirectionTasks)
- Screen: DirectionTasks
- User actions: add task, update task status
- SSOT updates: addTaskUsecase / updateTaskUsecase
- Events: task-updated (if evented) or audit notes
- Permission: direction-owned clients only
- Failure: normalizeTaskStatus null -> block save

### 2.5 Direction Approvals (DirectionApprovals)
- Screen: DirectionApprovals
- User actions: approve/reject/revise approvals
- SSOT updates: updateApprovalUsecase
- Events: approval status change appended (client event or approval event)
- Permission: direction-owned clients only
- Failure: normalizeApprovalStatus null -> block save

### 2.6 PALSS AI (PALSSAIHome/AIResearch)
- Screen: PALSSAIHome, AIResearch
- User actions: generate analysis and view outputs
- SSOT updates: saveAIOutputUsecase.execute (client-scoped)
- Events: optional AI output saved event (if defined)
- Permission: visible clients only
- Failure: storage or usecase failure -> no persistence

### 2.7 Schedule / SNSNews / Chat / Settings
- Screens: Schedule, SNSNews, Chat, Settings
- SSOT updates: none (UI only)
- Events: none
- Permission: role-based
- Failure: safe empty state

## 3. Stage and Status Rules
### 3.1 Client Stage (SSOT)
- Values: CLIENT_STAGE.* (see status.ts)
- Transition: transitionStageUsecase.execute only
- Legacy values must be normalized; unknown rejected

### 3.2 Task Status (SSOT)
- Values: TASK_STATUS.PENDING, IN_PROGRESS, APPROVAL, REJECTED, COMPLETED
- Updates: usecase only

### 3.3 Approval Status (SSOT)
- Values: APPROVAL_STATUS.PENDING, APPROVED, REJECTED, REVISION
- Updates: usecase only

## 4. Permissions (OwnershipPolicy)
- Direction can view/edit only directionRepId-linked clients
- Client role data is never visible unless linkedClientId matches

## 5. Failure Handling (Standard)
- actorId missing on evented writes: block operation
- normalization returns null: do not persist; record warning
- visibility check fails: deny access
