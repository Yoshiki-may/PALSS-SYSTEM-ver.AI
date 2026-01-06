# SSOT_AI — AI SSOT (Org/Client Two-Layer)
Last updated: 2025-12-31

## 0. Purpose
Define AI SSOT for PALSS SYSTEM with a two-layer model:
- Org layer: global policy, templates, evaluation rules
- Client layer: client-scoped AI outputs and evaluations

SSOT原则: persisted values must be kebab-case and referenced only via constants.

## 1. Source of Truth
- SSOT constants: `AI_OUTPUT_TYPE`, `AI_OUTPUT_SUBTYPE`, `EVALUATION_DECISION`, `EVALUATION_REASON_TAG` in `core/modules/clients/domain/constants/status.ts`.
- Storage keys: SSOT_REGISTRY.md (AI outputs key prefix and builders).

## 2. Org AI SSOT (Org Layer)
Org layer is the canonical policy layer. It is not client-specific.

### 2.1 Stored Objects (Org Layer)
- Status: **not yet persisted** in storage keys.
- If persisted later, **MUST** be registered in SSOT_REGISTRY.md with immutable keys.

### 2.2 Canonical Fields (Org Layer)
- orgPolicy
  - purpose: define scope, risk rules, and output constraints
  - source: docs/guidelines/Guidelines.md (current canonical text)
- promptTemplates
  - purpose: standardized prompt layouts per AI_OUTPUT_TYPE
- evaluationRubric
  - purpose: acceptable decisions/tags for output review
  - uses: EVALUATION_DECISION, EVALUATION_REASON_TAG constants

### 2.3 Generated Artifacts (Org Layer)
- raw: internal authoring drafts for prompts/rules (non-persisted by default)
- summary: condensed policy for UI display (derived)
- output: published policy bundle used by clients (derived)

## 3. Client AI SSOT (Client Layer)
Client layer is a per-client append-only output ledger.

### 3.1 Storage Contract
- Primary key prefix: `palss_ai_outputs`
- Builder: `buildAIOutputsKey(clientId)`
- Legacy fallback: `buildLegacyAIOutputsKey(clientId)` (read only)
- Read policy: new key first, fallback to legacy

### 3.2 Canonical Output (Persisted)
Persisted AI output record must include:
- id: string
- clientId: string
- clientName: string
- type: AI_OUTPUT_TYPE
- subtype?: AI_OUTPUT_SUBTYPE
- generatedAt: ISO string
- sections: [{ id, title, content }]
- color?: UI-only

Notes:
- Output records are append-only.
- If capped in UI (e.g., 20 items), the cap is **non-SSOT** and must not delete history in the canonical store.

### 3.3 Evaluation (Client Layer)
Evaluation is attached to a specific AI output record.
- decision: EVALUATION_DECISION
- reasonTags: EVALUATION_REASON_TAG[]
- reviewerId: ActorId
- notes?: string
- evaluatedAt: ISO string

### 3.4 Generated Artifacts (Client Layer)
- raw: model raw completion text
  - policy: **optional**; not persisted unless registered in SSOT_REGISTRY
- summary: derived summary for dashboards and alerts
  - policy: **derived** (no persistence unless registered)
- output: saved AI output record (persisted; append-only)

## 4. AI Input Ledger (Client Layer)
Client questionnaire answers are stored in an append-only input ledger. Re-answers must be appended as new records.

### 4.1 Append-Only Record Schema (SSOT)
- id: string
- clientId: string
- questionnaireId: string
- schemaVersion: string
- answersRaw: unknown
- answersNormalized: object
- submittedAt: ISO string
- submittedBy: ActorId | "client" | "system"
- source: "client" | "staff" | "import"

### 4.2 Read/Write Rules
- Re-answers create a new record (no overwrite).
- UI reads the latest snapshot (client AI SSOT) derived from the ledger.
- AI outputs must store `inputRecordId`, `promptVersion`, and `model`.

### 4.3 Evaluation Linkage
- Evaluation must include `decision`, `reasonTags`, `reviewerId`, `evaluatedAt`.
- Evaluation belongs to an AI output record, which references the input record.

## 5. Write Rules (SSOT/SEI)
- UI must not write directly to storage.
- Writes must go through Usecase (e.g., saveAIOutputUsecase.execute).
- All evented writes require actorId and append-only events if applicable.

## 6. Failure Handling
- Missing actorId for evented writes: reject operation.
- Unknown types/status: normalize and reject persistence if null.
- Storage failure: no partial writes; keep UI state unchanged.
