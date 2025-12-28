# AUDIT_PLAYBOOK.md — PALSS SYSTEM
Version: v1.0
Updated: 2025-12-27

---

## A) Literal audit (enum)
rg -n "'(sales|direction|editor|creator|support|client)'" src components utils
rg -n "'(pending|in-progress|approval|rejected|completed)'" src components utils
rg -n "'(pending|approved|rejected|revision)'" src components utils
rg -n "'(video|image|copy)'" src components utils
rg -n "'(scheduled|published|draft)'" src components utils

## B) Storage key literal audit
rg -n "localStorage\.(getItem|setItem|removeItem)\(" .
rg -n "'palss_" .
rg -n "`ai-outputs-\$\{clientId\}`|ai_url_generated_at_" .

## C) Usecase gate audit (UI->repo writes)
rg -n "updateContract\(|updateClientReps\(|updateClientName\(|updateClientBasicInfo\(|updateClientTemperature\(" components

## D) require() audit
rg -n "\brequire\(" components utils src

## E) Build gate
tsc --noEmit
npm run build

Pass criteria:
- No string literals for SSOT enums (except inside SSOT constants files)
- No UI direct writes for scoped flows
- Build passes
