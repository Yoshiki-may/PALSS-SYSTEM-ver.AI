# GLOBAL_STABILITY report

## status overview
- request scope: execute GLOBAL_STABILITY_PLAN phases 0-7 and report outcomes
- this run: Phase0〜7の実装とレポート更新を実施
- source of truth: repo state + per-phase reports

## latest fix (App.tsx TDZ)
- cause: `currentBoard/currentView` が `useState` 宣言前に参照され、TDZでクラッシュ
- fix: `useState` 群を先頭へ移動し、参照は宣言後のみ
- verification: build/dev未実行（npm/pnpmが未導入のため実行不可）

## situation (before)
- white screen crashes caused by data shape mismatch (e.g., `undefined.substring`) and mixed data sources (Supabase vs local cache) were the main risk
- incremental pull logic could drop rows when `updated_at == since` and when `lastPulledAt` was invalid
- logout/login switches could surface null state timing issues

## improvements applied (current repo state)
- Phase 0: global error capture + page-level ErrorBoundary added
- Phase 1: client normalizer + cache migration (missing/invalid fields are補完)
- Phase 2: client repository入口の安全化（data/error扱い、例外伝播回避）
- Phase 3: incremental pull gte化 + lastPulledAt妥当性 + empty pullフォールバック
- Phase 4: members解決の単一化 + 未解決時フェイルセーフ表示
- Phase 5: client未取得時ガード追加（PalssAiSystem）
- Phase 6: cache versioning + clients移行の起動時実行
- Phase 7: SSOT runtime rules doc + report更新

## results (current)
- incremental pull should no longer drop rows when `updated_at == since`
- invalid/未来値のlastPulledAtはFull Pullへフォールバック
- members未解決時も白画面にならずフェイルセーフ表示
- UI/UXの変更は最小（フェイル表示のみ）

## verification
- not executed in this run (no build/test commands run)
- expected checks:
  - initial full pull returns existing data
  - incremental pull returns rows with `updated_at == since`
  - login -> navigate major pages -> logout -> login does not produce white screen

## remaining gaps vs plan
- Phase5のガードは全ページへは未展開（主要導線のみ）
- 実機/ビルド検証は未実行

## references
- `src/docs/reports/wiring_plan_report.md`
- `src/docs/reports/autopull_clients_incremental_fix.md`
- `src/docs/reports/supabasereports.md`
- `src/docs/reports/REPORT_GLOBAL_STABILITY_PHASE0.md`
- `src/docs/reports/REPORT_GLOBAL_STABILITY_PHASE1.md`
- `src/docs/reports/REPORT_GLOBAL_STABILITY_PHASE2.md`
- `src/docs/reports/REPORT_GLOBAL_STABILITY_PHASE3.md`
- `src/docs/reports/REPORT_GLOBAL_STABILITY_PHASE4.md`
- `src/docs/reports/REPORT_GLOBAL_STABILITY_PHASE5.md`
- `src/docs/reports/REPORT_GLOBAL_STABILITY_PHASE6.md`
