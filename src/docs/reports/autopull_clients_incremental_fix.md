# autoPull clients incremental fix report

## cause
- `clients` incremental pull used `updated_at > since`, so rows with `updated_at == since` were skipped.
- invalid/empty `lastPulledAt` still triggered incremental mode, which could send bad `since` values.

## fix
- switch clients incremental filter to `updated_at >= since` in `SupabaseRepository`.
- treat missing/invalid `lastPulledAt` as Full Pull (no `updated_at` filter) via timestamp validation in `autoPullState`.
- keep `lastPulledAt` updates based on the max timestamp from fetched data (no `now()` usage in the state).

## verification
- not run locally (build/tools not executed in this run).
- expected: first pull uses Full Pull when `lastPulledAt` is unset/invalid.
- expected: incremental pulls include rows where `updated_at == since` without dropping them.
