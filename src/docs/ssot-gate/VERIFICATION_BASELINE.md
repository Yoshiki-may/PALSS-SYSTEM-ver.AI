# Verification Baseline（policy/function/enum/trigger/columns スナップショット）
最終更新: 2025-12-31

このドキュメントは「今のDBはこの状態」という基準点（Baseline）を固定するためのスナップショットです。  
以後の変更は必ずこのBaselineとの差分で説明できる状態にします。

---

## 既知の検証データ（例）
- org_id: `cc1dbc44-49be-4c47-99db-8c3bc77e6b7a`
- direction_uid: `5b5513f1-14d0-43ee-b1b1-a9d3dd36b435`
- sales_uid: `d1c265c6-7d07-4df1-811f-5c943ceebfba`
- client_id: `91a4fd11-909b-4370-b34e-5b59e52fc0fe`

---

## 1) Policies（RLS）
```sql
select schemaname, tablename, policyname, cmd, qual, with_check
from pg_policies
where schemaname='public'
  and tablename in ('members','clients','client_events')
order by tablename, cmd, policyname;
```
TODO: paste output

---

## 2) Functions
```sql
select n.nspname as schema, p.proname, pg_get_functiondef(p.oid) as def
from pg_proc p
join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public'
  and p.proname in ('set_updated_at','block_client_events_mutation','is_support')
order by p.proname;
```
TODO: paste output

---

## 3) Enums
```sql
select unnest(enum_range(null::public.member_role))::text as member_role;
select unnest(enum_range(null::public.client_stage))::text as client_stage;
select unnest(enum_range(null::public.client_event_type))::text as client_event_type;
```
member_role（実測）:
- sales
- direction
- editor
- creator
- support
- client

client_stage（実測）:
- lead
- first-appointment-scheduled
- ai-url-issued
- hearing-completed
- proposal-preparing
- proposal-meeting-scheduled
- proposed
- contracted
- active
- paused
- lost
- terminated

client_event_type（実測）:
- client-created
- stage-changed
- sales-owner-changed
- direction-owner-changed
- support-owner-changed
- ai-url-issued
- hearing-completed
- proposal-ready

---

## 4) Triggers（clients / client_events）
```sql
select trigger_name, event_object_table, action_timing, event_manipulation, action_statement
from information_schema.triggers
where event_object_schema = 'public'
  and event_object_table in ('clients','client_events')
order by event_object_table, trigger_name;
```
実測:
| trigger_name | event_object_table | action_timing | event_manipulation | action_statement |
|---|---|---|---|---|
| client_events_block_delete | client_events | BEFORE | DELETE | EXECUTE FUNCTION block_client_events_mutation() |
| client_events_block_update | client_events | BEFORE | UPDATE | EXECUTE FUNCTION block_client_events_mutation() |
| trg_clients_updated_at | clients | BEFORE | UPDATE | EXECUTE FUNCTION set_updated_at() |

---

## 5) Columns（information_schema）
```sql
select ordinal_position, column_name, data_type, udt_schema, udt_name, is_nullable, column_default
from information_schema.columns
where table_schema='public' and table_name in ('orgs','members','clients','client_events')
order by table_name, ordinal_position;
```

### 実測メモ（抜粋）
- members.org_id: NOT NULL + default org
- clients.org_id / sales_rep_id / direction_rep_id: nullable（YES）
- clients.industry: 存在
- clients.ai_url: 存在
- clients.linked_client_user_id: nullable（YES）
- clients.contact_email / contact_phone / contact_person: 存在しない
- client_events.type: enum（client_event_type）
- client_events.event_type: text（nullable、レガシー）
- client_events.org_id: nullable（YES）

#### public.orgs（最低限）
- id: uuid
- name: text
- created_at: timestamptz
- updated_at: timestamptz

#### public.members（最低限）
- id: uuid
- email: text (nullable)
- org_id: uuid (default org)
- role: member_role (default 'sales')
- auth_uid: uuid (nullable)
- created_at: timestamptz
- updated_at: timestamptz

#### public.clients（最低限）
- id: uuid
- org_id: uuid (nullable)
- name: text
- sales_rep_id: uuid (nullable)
- direction_rep_id: uuid (nullable)
- linked_client_user_id: uuid (nullable)
- ai_url: text (nullable)
- stage: client_stage
- industry: text (nullable)
- created_at: timestamptz
- updated_at: timestamptz

#### public.client_events（最低限）
- id: uuid
- org_id: uuid (nullable)
- client_id: uuid
- type: client_event_type
- event_type: text (nullable, レガシー)
- actor_id: uuid
- payload: jsonb (default {})
- created_at: timestamptz

---

## 6) 検証ログ（実行済み）
- Step10（ROLLBACK, support）: is_support()=true / members_visible_count=6
- Step11（direction）: is_support()=false / members_visible_count=1
- client_events append-only: UPDATE/DELETE が `P0001` で拒否
