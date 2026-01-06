# PALSS 仕様書パック（SSOT Gate / App / AI）
最終更新: 2025-12-31

このフォルダは、PALSS SYSTEM を **Supabase を正本（SSOT）**として運用・実装するための仕様書パックです。  
社内エンジニアが「すぐ統合」できるよう、**DB（正本）・画面（ダッシュボード）・イベント（監査ログ）・AI取得束**を揃えています。

---

## まず読む（10分）
1. **SSOT Gate（DB契約）**: `src/docs/implementation/supabase/PHASE_A_DB_CONTRACT.md`
2. **RLS本番寄せ**: `src/docs/implementation/supabase/PHASE_B_RLS_PROD.md`
3. **Direction E2E（DB側）**: `src/docs/plan/ssot-gate/DIRECTION_E2E.md`
4. **データ辞書（AI/統合の基礎）**: `src/docs/ssot/data/CLIENT_DATA_DICTIONARY.md`
5. **画面→DBマップ**: `src/docs/ssot/ui-map/DASHBOARD_FIELD_MAP.md`
6. **イベント規約**: `src/docs/ssot/events/SSOT_EVENT_CATALOG.md`
7. **AI取得束（Bundle）**: `src/docs/implementation/integration/CLIENT_CONTEXT_BUNDLE.md`
8. **アプリE2E（UI手順）**: `app/APP_E2E_PLAYBOOK.md`

---

## 用語（最小）
- **SSOT**: Supabase（public schema）が正本
- **Sales**: 自orgのみ
- **Direction**: 任命済みのみ（`clients.direction_rep_id = auth.uid()`）
- **Support**: 全件（membersは `public.is_support()` 経由で全件参照）
- **監査ログ**: `public.client_events`（append-only: UPDATE/DELETE禁止）

---

## 既知の検証データ（例）
- org_id: `cc1dbc44-49be-4c47-99db-8c3bc77e6b7a`
- direction_uid: `5b5513f1-14d0-43ee-b1b1-a9d3dd36b435`（direction@palss.com）
- sales_uid: `d1c265c6-7d07-4df1-811f-5c943ceebfba`
- client_id: `91a4fd11-909b-4370-b34e-5b59e52fc0fe`（テスト対象）
