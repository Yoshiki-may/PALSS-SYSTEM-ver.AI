# ARCHITECTURE_GUARDRAILS.md — PALSS SYSTEM
Version: v1.0
Updated: 2025-12-27

---

## 1) Layering (Clean Architecture)
- Domain: entities, value objects, SSOT constants, pure functions (normalize). **No external deps**
- Application/Usecase: business rules & write orchestration. Depends on Ports only
- Ports: repository interfaces (IClientRepository etc)
- Infrastructure: localStorage/supabase implementations of Ports
- Presentation: React UI. Can call Usecases (via controller hook). **Must not write to Infra directly**
- Composition Root (Main/DI): wires implementations to ports/usecases. Only place that knows concrete classes.

---

## 2) Dependency Rules (must)
- Domain must not import React/window/localStorage/supabase/utils
- Usecase must not import React/window/localStorage/supabase
- Infrastructure implements Ports; does not import Usecase
- Presentation must not import Infrastructure to write (read ok is discouraged; prefer usecase)
- Only DI wires concrete implementations

---

## 3) Where things live (canonical)
- SSOT constants: `/src/**/domain/constants/*`
- Shared SSOT enums (A/B/C): `/src/core/shared/domain/constants/*`
- Key builders: `/src/core/infrastructure/persistence/localStorage/*` (window/localStorage concerns)
- Usecase hooks/controllers: `/src/core/modules/**/adapters/controllers/use*Usecases.ts`
- Repository ports: `/src/core/modules/**/ports/*`
- Infra repos: `/src/core/modules/**/infrastructure/*`

---

## 4) Write Gate (single entry)
- stage/owner/name/fee/basicInfo/temperature/contract create... all writes go through Usecase
- No UI->utils->localStorage write calls
