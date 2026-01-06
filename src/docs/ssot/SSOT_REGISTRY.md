# SSOT_REGISTRY.md — PALSS SYSTEM
Version: v1.1
Updated: 2025-12-27
Owner: Architecture/CTO
Scope: Persisted values + branching enums + storage keys + key builders + audit params

---

## 0) SSOT Principles (Non-Negotiables)
1. Persisted values are immutable (rename forbidden)
2. No string literals for persisted/branching values (use UPPER_SNAKE constants)
3. Writes are Usecase-only (UI must not write to Storage/Repo directly)
4. Append-only events (no overwrite/delete; corrections are new events)
5. Unknown must never be silently saved (normalize -> null + warnings)

---

## 1) Clients SSOT (CONFIRMED)
Source: `/src/core/modules/clients/domain/constants/status.ts`

### 1.1 Client Stage (SSOT / Persisted)
Const: CLIENT_STAGE (kebab fixed, immutable)
Type: ClientStage

- lead
- first-appointment-scheduled
- ai-url-issued
- hearing-completed
- proposal-preparing
- proposal-meeting-scheduled
- proposed
- contracted
- active
- paused
- lost
- terminated

### 1.2 Legacy Stage (compat only / NOT persisted)
Const: LEGACY_STAGE
Type: LegacyStage

- first-appointment
- palss-ai
- proposal
- contract
- expired
- pending
- negotiating

Policy: legacy is read/normalize only; never persisted.

### 1.3 Normalization (legacy -> SSOT)
normalizeClientStage(input) -> { stage: ClientStage|null, warnings: string[] }

Mapping:
- first-appointment -> first-appointment-scheduled
- palss-ai -> ai-url-issued
- proposal -> proposal-preparing
- contract -> contracted
- expired -> terminated
- pending -> lead
- negotiating -> first-appointment-scheduled

Unknown: stage=null, warnings=["unknown-stage:<input>"] => must not save

### 1.4 Client Event Types (SSOT / append-only)
Const: CLIENT_EVENT_TYPE (kebab fixed)
- client-created
- stage-changed
- sales-owner-changed
- direction-owner-changed
- support-owner-changed (RM-020: CP2_SCHEMA_LINKAGE — Already implemented)
- ai-url-issued
- hearing-completed
- proposal-ready

**Change Control for EventType Addition**:
1. **docs/ssot/SSOT_REGISTRY.md 先行更新必須** — 新eventType追加はここへ記載が先
2. **ROADMAP承認** — Phase/Checkpoint計画に組み込み
3. **実装** — constants/status.ts へ追加（Mode B扱い）
4. **Audit** — append-only/kebab固定/定数参照を検証

**Note**: support-owner-changed はRM-020実装時に手順違反で先行実装されたが、SSOT準拠のため継続使用。今後は上記手順厳守。

---

## 1.5 AIヒアリング公開導線（E2E）
- Sales が AI URL を発行 → `/hearing?token=...` を送付
- クライアントが要望を入力 → Edge Function が token を検証し1回のみ保存
- `client_ai_submissions` に保存し、`client_events` に `hearing-completed` を append
- 状態遷移: `clients.stage` を `ai-url-issued` → `hearing-completed` に更新（stage-changedを記録）
- 既存データは backfill SQL で `clients.stage` を揃える（監査は任意）
- Done条件: portal消費(1回) / submissions保存 / events append / clients.stage更新

---

## 1.6 Member Onboarding / Profile（E2E）
- 初回ログイン時は必ず `/onboarding` へ遷移（display_name 空 / must_change_password=true / profile_completed_at=NULL）
- Onboarding で display_name とパスワード変更を完了
- 以後 `/profile` から display_name を変更可能（SSOTは public.members.display_name）

検証SQL（例）:
```sql
select id, email, display_name, must_change_password, profile_completed_at
from public.members
where id = auth.uid() or auth_uid = auth.uid();
```

Done条件:
- display_name が設定済み
- must_change_password = false
- profile_completed_at がNULLでない

---

## 2) ABC SSOT (Persisted / Branching Enums) — CONFIRMED
### 2.1 Member Role (SSOT)
Persisted in: Member.role (palss_members / palss_roles配下)
Values:
- sales
- direction
- editor
- creator
- support
- client

### 2.2 Task Status (SSOT)
Persisted in: Task.status (palss_client_tasks)
Values:
- pending
- in-progress
- approval
- rejected
- completed

### 2.3 Approval Status (SSOT)
Persisted in: Approval.status (palss_client_approvals)
Values:
- pending
- approved
- rejected
- revision

### 2.4 Content Type (SSOT)
Persisted in: Approval.type 等
Values:
- video
- image
- copy

### 2.5 Content Status (SSOT)
Persisted in: ClientContent.status (palss_client_content)
Values:
- scheduled
- published
- draft

---

## 3) Storage Contract (Keys are immutable)
Source: STORAGE_KEYS (Infrastructure/localStorage wrapper)

### 3.1 Schema + Migration (Must)
- STORAGE_KEYS.SCHEMA_VERSION = palss_schema_version
- STORAGE_KEYS.MIGRATION_REPORTS = palss_migration_reports

### 3.2 SSOT Storage Keys (Migrate Target)
- palss_clients
- palss_contracts
- palss_client_events
- palss_client_kpi
- palss_client_tasks
- palss_client_content
- palss_client_approvals
- palss_client_comments

### 3.3 Non-SSOT Keys (No migrate by default)
Auth/session/settings/ui state/cache. (破壊しても復元可能)

---

## 4) Key Builders (No dynamic key literals)
### 4.1 UI-only keys (non-SSOT but no literals)
- UI_STORAGE_KEYS.SIDEBAR_MINIMIZED = palss-sidebar-minimized

### 4.2 System/Legacy keys (non-SSOT but no literals)
- SYSTEM_STORAGE_KEYS.DATA_MODE = palss_data_mode
- SYSTEM_STORAGE_KEYS.CURRENT_USER_LEGACY = current_user

### 4.3 Dynamic keys (SSOT-critical)
AI outputs:
- prefix: STORAGE_KEY_PREFIX.AI_OUTPUTS = palss_ai_outputs
- builder: buildAIOutputsKey(clientId) => `${prefix}:${clientId}`
- legacy builder: buildLegacyAIOutputsKey(clientId) => `ai-outputs-${clientId}`
Read policy: new key first, fallback to legacy

AI URL generated time:
- builder: buildAIUrlGeneratedAtKey(clientId) => `ai_url_generated_at_${clientId}`
Read policy: builder only (string must match legacy behavior)

### 4.4 AI Input Ledger (Supabase SSOT)
- Table: `ai_input_ledger`
- Append-only（UPDATE/DELETE禁止）
- Fields: `id`, `client_id`, `questionnaire_id`, `schema_version`, `answers_raw`, `answers_normalized`, `submitted_at`, `submitted_by`, `source`

### 4.5 AI Outputs (Supabase SSOT)
- Table: `ai_outputs`
- Append-only（UPDATE/DELETE禁止）
- Fields: `id`, `client_id`, `client_name`, `input_record_id`, `type`, `subtype`, `prompt_version`, `model`, `generated_at`, `sections`
- Evaluation: `evaluation_decision`, `evaluation_reason_tags`, `reviewer_id`, `evaluated_at`, `evaluation_notes`

---

## 5) Audit Params Contract (actorId / notes)
Purpose: preserve traceability without breaking Mode A behavior.

### 5.1 Actions that append events (actorId required)
- stage transition (transitionStage)
- owner change (setSalesOwner / setDirectionOwner)
Rule:
- actorId: required (never undefined)
- UI may guard if actorId not present (because audit/event would break)

### 5.2 Actions without events (actorId optional + notes recommended)
- updateClientName
- updateMonthlyFee
Rule:
- actorId?: optional to preserve Mode A behavior (do not block save)
- notes?: required-by-guideline (固定文字列OK, e.g. "ui:client-header")
- If actorId undefined, notes must still be present to keep traceability.

---

## 6) Change Control
- SSOT value rename: forbidden
- SSOT value add: requires registry update + constants update + migrate plan + audit update
- Storage key rename: forbidden (alias only)
