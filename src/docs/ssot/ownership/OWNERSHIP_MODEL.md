# OWNERSHIP_MODEL — Visibility & Assignment SSOT (v1.0)
Last updated: 2025-12-27
Primary goal: Make “who sees which clients” a Single Source of Truth.

## SSOT/SEI Compliance (MUST)
- Role values are SSOT: use MEMBER_ROLE constants (no literals).
- Writes for assignment must go through Usecases.
- Any persisted *enum-like* identifiers (role, status) must be kebab-case and constants-only.
- References:
  - docs/ssot/SSOT_REGISTRY.md
  - ../architecture/ARCHITECTURE_GUARDRAILS.md
  - ../architecture/CODING_STANDARDS.md

---

## 1. Problem We Solve
Today, dashboards and screens often hardcode:
- which clients a user sees
- which KPIs to compute
- which role routes to which screen

That creates drift and broken flows.
This doc defines the “only correct” ownership & visibility rules.

---

## 2. Core Entities & Fields

### 2.1 MemberRole (SSOT)
- Values must come from `MEMBER_ROLE.*`
- Roles in scope:
  - sales, direction, support, client, editor, creator

### 2.2 Client ownership fields (target schema)
**Client**
- id: ClientId
- salesRepId?: UserId | null
- directionRepId?: UserId | null
- supportRepId?: UserId | null   ✅ NEW (HIGH)
- (later) editorIds?: UserId[]
- (later) creatorIds?: UserId[]
- contractStatus/stage: ClientStage (SSOT)

**Decision: naming**
- We keep `*RepId` for consistency with existing code (`salesRepId`, `directionRepId`).
- New field uses `supportRepId`.

### 2.3 Client user linkage (target schema)
**User / UserProfile**
- id: UserId
- role: MemberRole (SSOT)
- linkedClientId?: ClientId | null   ✅ NEW (HIGH)

Why:
- Role=client must not see all clients. It must be linked.

---

## 3. Visibility Policy (Single Implementation Point)
We define functions that answer all “can see?” questions.
These must live in Application/Domain (not UI), and be imported by Query services.

### 3.1 Visibility rules (MVP)
- **Sales**: visible if `client.salesRepId === user.id`
- **Direction**: visible if `client.directionRepId === user.id`
- **Support**: visible if `client.supportRepId === user.id` ✅ NEW (RM-020/021完了)
- **Client**: visible if `client.id === user.linkedClientId` ✅ NEW (RM-020/021完了)
- **Editor/Creator** (later): visible if `user.id in editorIds/creatorIds`

**Notes**:
- Support可視条件: Client.supportRepId フィールドを使用（RM-020で追加済み）
- Client可視条件: User.linkedClientId フィールドを使用（RM-021で追加済み）
- すべての可視判定は `OwnershipPolicy.getVisibleClientsForUser()` を経由すること（UI内でのロール判定禁止）

### 3.2 Permission levels (edit rights)
Minimum viable:
- Sales can edit sales-owned clients (name, stage transitions via usecase gates)
- Direction can edit direction-owned clients (tasks/approvals)
- Support can edit support-owned clients (support notes)
- Client can act on approvals/comments where permitted (must not change internal ownership)

Note:
- Exact edit matrix can be extended without changing visibility policy.

---

## 4. OwnershipPolicy API (recommended shape)
These functions are the only approved API for visibility checks:

- getVisibleClientsForUser({ user, clients }): Client[]
- canViewClient({ user, client }): boolean
- canEditClient({ user, client }): boolean
- getHomeRouteForRole(role): string  (role routing SSOT)

Implementation notes:
- Role values use MEMBER_ROLE constants.
- No hardcoded role strings in UI switch/case.

---

## 5. Usecases (Write Gate for assignment)
We must add write gates so ownership changes do not happen via UI→repo.

Existing (already):
- setSalesOwner({ clientId, salesOwnerId, actorId, notes })
- setDirectionOwner({ clientId, directionOwnerId, actorId, notes })

New (HIGH):
- setSupportOwner({ clientId, supportRepId, actorId, notes })

Client linkage (HIGH):
- linkUserToClient({ userId, linkedClientId, actorId, notes })

### actorId / notes contract
- Any operation that appends ClientEvent must require actorId (audit integrity).
- For operations where actorId can be optional (Mode A compatibility), notes SHOULD be set in usecase layer.
- All usecase inputs should accept `notes?: string` (optional), and internally default notes when missing:
  - example: `notes ?? "ui:<component-or-flow-id>"`

(Exact contract is governed by docs/ssot/SSOT_REGISTRY.md and CODING_STANDARDS.)

---

## 6. Events (Append-only)
We SHOULD record ownership changes as events.
If adding new event types, update SSOT_REGISTRY first.

Recommended event types:
- sales-owner-changed (already)
- direction-owner-changed (already)
- support-owner-changed (NEW)  ※requires SSOT_REGISTRY update
- client-linked (NEW, optional)

If we decide not to add event types now:
- still keep usecase gate, but log notes in migration reports or non-SSOT logs.
(Prefer proper event types for auditability.)

---

## 7. Migration Rules (Schema changes)
Because we add new persisted fields, we must be safe.

- Adding optional fields is backward compatible.
- Migration should ensure missing fields become null (or remain undefined but handled).

Migration for Client:
- if supportRepId is missing → set null

Migration for User:
- if linkedClientId is missing → set null

If SCHEMA_VERSION is in use:
- bump version and write MIGRATION_REPORTS.
(See SSOT_REGISTRY and storage migration guidelines.)

---

## 8. Open Decisions (to finalize later)
- Are multiple roles per user supported? (if yes, we need primaryRole)
- Who is allowed to set supportRepId and linkedClientId? (admin only vs sales/direction)
- Should we enforce "every client must have supportRepId" or allow optional?

Recommended default:
- admin-only assignment for client linkage
- sales/direction can assign support within their client scope

---

## 9. Role vs Board Concept (Important Clarification)
- **`role`** (MemberRole): user属性、SSOT保存値（kebab-case固定）
- **`board`**: UI表示概念（画面グループ化）
- 現状（Phase 1完了時点）: **暫定的にroleをboardキーとして流用**している（例: `BOARD_LABELS[MEMBER_ROLE.SALES]`）
- 将来（Phase後期）: **BOARD_ID を導入して分離予定**（1 role → N boards 対応）
- **重要**: BOARD_LABELS は UI表示用文字列であり、保存値ではない。保存値として扱う場合は docs/ssot/SSOT_REGISTRY.md へ登録が必須。
