# SSOT (Source of Truth)

## Scope
- This folder contains **values, contracts, and meanings** only.
- SQL, RPC specs, operational steps, and runbooks are **not allowed** here.
- Implementation materials live under `docs/implementation/`.

## Prohibited Content
- SQL / migrations / RLS policies
- RPC specs
- Runbooks / operational procedures

## RAG Scope
- SSOT documents in this folder are eligible for retrieval.
- Implementation documents are excluded by default and should be referenced only when necessary.

## Canonical Index
- [SSOT_REGISTRY.md](SSOT_REGISTRY.md) (single source of truth)
- [CLIENT_DATA_DICTIONARY.md](data/CLIENT_DATA_DICTIONARY.md)
- [SSOT_EVENT_CATALOG.md](events/SSOT_EVENT_CATALOG.md)
- [DASHBOARD_FIELD_MAP.md](ui-map/DASHBOARD_FIELD_MAP.md)
- [OWNERSHIP_MODEL.md](ownership/OWNERSHIP_MODEL.md)
- [SSOT_RUNTIME_RULES.md](runtime/SSOT_RUNTIME_RULES.md)
