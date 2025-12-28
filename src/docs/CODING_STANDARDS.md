# CODING_STANDARDS.md — PALSS SYSTEM
Version: v1.0
Updated: 2025-12-27

---

## 1) No string literals (SSOT)
- Any persisted/branching values must use constants:
  - CLIENT_STAGE.*, MEMBER_ROLE.*, TASK_STATUS.*, ...
- Union literals in types are forbidden (derive from const map)

## 2) Normalize pattern (strict)
- normalizeXxx(input) => { value|null, warnings[] }
- unknown => null + warnings, never silently saved

## 3) No require() for write flows
- use import + usecase hook. require remains only in legacy read-only until migrated.
- If changing a flow, remove require in that flow only (do not expand scope).

## 4) actorId / notes contract
- If action appends event: actorId required
- If no event: actorId optional, notes required-by-guideline (fixed string ok)

## 5) Storage keys
- Always use STORAGE_KEYS / builders / UI_STORAGE_KEYS / SYSTEM_STORAGE_KEYS
- No direct localStorage.getItem("...") literals in app code

## 6) UI styling vs SSOT values
- **Alert severity colors** (blue/amber/red) are UI presentation only, not persisted SSOT values
- Chart/graph colors can be specified in UI layer (not SSOT values)
- Persisted contract values (CLIENT_STAGE, CLIENT_EVENT_TYPE, etc.) must follow kebab-case SSOT rules (Section 1)
- **Note**: Alertsのseverity色分けはUI表現でありSSOT契約値ではない（永続化しない）。