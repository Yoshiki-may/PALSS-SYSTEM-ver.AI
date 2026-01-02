# Verification Baseline（policy/function/enum スナップショット）
最終更新: 2025-12-31

## 既知の検証データ（例）
- org_id: `cc1dbc44-49be-4c47-99db-8c3bc77e6b7a`
- direction_uid: `5b5513f1-14d0-43ee-b1b1-a9d3dd36b435`
- sales_uid: `d1c265c6-7d07-4df1-811f-5c943ceebfba`
- client_id: `91a4fd11-909b-4370-b34e-5b59e52fc0fe`

---

## Policies
```sql
select schemaname, tablename, policyname, cmd, qual, with_check
from pg_policies
where schemaname='public'
  and tablename in ('members','clients','client_events')
order by tablename, cmd, policyname;
```

## Functions
```sql
select n.nspname as schema, p.proname, pg_get_functiondef(p.oid) as def
from pg_proc p
join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public'
  and p.proname in ('set_updated_at','block_client_events_mutation','is_support')
order by p.proname;
```

## Enums
```sql
select unnest(enum_range(null::public.member_role))::text as member_role;
select unnest(enum_range(null::public.client_stage))::text as client_stage;
select unnest(enum_range(null::public.client_event_type))::text as client_event_type;
```

---

## 検証ログ（実行済み）
- Step10（ROLLBACK, support）: is_support()=true / members_visible_count=6
- Step11（direction）: is_support()=false / members_visible_count=1
- client_events append-only: UPDATE/DELETE が P0001 で拒否
