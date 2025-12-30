# ROUTE_E_CLIENT — Client Route Spec (SSOT)
Last updated: 2025-12-29

## 0. Scope
- Role: MEMBER_ROLE.CLIENT
- Entry: HOME (`/client/home`)
- Route priority: A → B → E → D → C
- Source of truth: SSOT_REGISTRY + core constants

## 1. Global Rules (SSOT/SEI)
- Client role can view only linkedClientId (OwnershipPolicy).
- Persisted values use SSOT constants only.
- Writes go through Usecase; ClientEvent is append-only.

## 2. Screens and Flows

### 2.1 HOME (ClientDashboard)
- Screen: ClientDashboard (client-home)
- User actions: view status, navigate to approvals/reports/messages
- SSOT updates: none (read-only)
- Events: none
- Permission: linkedClientId only
- Failure: if linkedClientId missing, show empty/registration state

### 2.2 Client Dashboard (ClientDashboardView)
- Screen: ClientDashboardView
- User actions: view KPIs and alerts
- SSOT updates: none
- Events: none
- Permission: linked client only
- Failure: missing data -> empty state

### 2.3 Client Calendar (ClientCalendarView)
- Screen: ClientCalendarView
- User actions: view schedule
- SSOT updates: none (read-only)
- Events: none
- Permission: linked client only
- Failure: empty state on missing data

### 2.4 Client Approvals (ClientApprovalsView)
- Screen: ClientApprovalsView
- User actions: approve/reject/revise content
- SSOT updates: updateApprovalUsecase (ApprovalStatus only)
- Events: approval status change appended
- Permission: linked client only
- Failure: normalizeApprovalStatus null -> block save

### 2.5 Client Reports (ClientReportsView)
- Screen: ClientReportsView
- User actions: view reports
- SSOT updates: none
- Events: none
- Permission: linked client only
- Failure: empty state on missing data

### 2.6 Client Messages (ClientMessagesView)
- Screen: ClientMessagesView
- User actions: view/send messages (if supported)
- SSOT updates: comments/messages usecases only (no direct storage writes)
- Events: optional message/comment event append
- Permission: linked client only
- Failure: if write fails, keep UI state unchanged

### 2.7 Client Documents (ClientDocumentsView)
- Screen: ClientDocumentsView
- User actions: view/download docs
- SSOT updates: none
- Events: none
- Permission: linked client only
- Failure: empty state on missing data

### 2.8 Client Settings (ClientSettingsView)
- Screen: ClientSettingsView
- User actions: update UI settings
- SSOT updates: none (non-SSOT)
- Events: none
- Permission: linked client only
- Failure: safe fallback

## 3. Stage and Status Rules
### 3.1 Client Stage (SSOT)
- Values: CLIENT_STAGE.*
- Client role does not change stage directly

### 3.2 Task Status (SSOT)
- Values: TASK_STATUS.*
- Client role does not change task status unless explicitly allowed

### 3.3 Approval Status (SSOT)
- Values: APPROVAL_STATUS.PENDING, APPROVED, REJECTED, REVISION
- Client approvals must use usecase and append event

## 4. Permissions (OwnershipPolicy)
- Client visibility: client.id === user.linkedClientId
- No owner assignment or stage transition rights

## 5. Failure Handling (Standard)
- linkedClientId missing: deny access and show safe state
- normalization returns null: do not persist
- actorId missing for evented actions: block operation
