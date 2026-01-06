# DB_MIGRATIONS_SSOT_GATE.md（差し替え完全版）
目的: SSOTゲート（clients / client_events / members / orgs）を「本番寄せ」に成立させるためのDB差分を明確化し、**適用順でSQLを固定**する。

## 重要前提（絶対）
- `organizations` 参照は禁止（org参照は **必ず `public.orgs`**）
- NOT NULL は **「NULL補完 → SET NOT NULL」** の順序で適用（いきなりNOT NULLは失敗リスク）
- role補完は `member_role` enum を尊重（存在しない値で更新しない）
- `members.id` は `auth.users.id` と同値運用（あなたのDB設計に合わせる）

---

# Step A-1: schema introspection（確認用SQL）
> まず実DBの“真実”を取得してから以降のSQLを適用する。

```sql
-- テーブル一覧
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

-- カラム一覧（型/nullable含む）
select table_name, column_name, data_type, udt_name, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in ('orgs', 'members', 'clients', 'client_events')
order by table_name, ordinal_position;

-- clients の制約確認（stage check 等）
select conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'public.clients'::regclass
order by conname;

-- client_events の制約確認（FK/制約）
select conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'public.client_events'::regclass
order by conname;
```

## Step A-2〜A-5: 適用順SQL（Supabase SQL Editor想定）

### 0) 拡張（必要なら）
```sql
create extension if not exists "pgcrypto";
```

### 1) orgs の保険（organizations参照禁止）
```sql
create table if not exists public.orgs (
  id uuid primary key default gen_random_uuid(),
  name text,
  created_at timestamp with time zone default now()
);
```

### 2) clients の契約整備（列不足で落ちない）
```sql
alter table public.clients
  add column if not exists org_id uuid,
  add column if not exists sales_rep_id uuid,
  add column if not exists direction_rep_id uuid,
  add column if not exists industry text,
  add column if not exists stage text;

-- stageの初期同期（contract_statusがある場合のみ）
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'clients'
      and column_name = 'contract_status'
  ) then
    update public.clients
      set stage = contract_status
      where stage is null;
  end if;
end $$;

-- stage未設定は補完
update public.clients
  set stage = 'lead'
  where stage is null;

alter table public.clients
  alter column stage set default 'lead';

-- SSOT stageの許可値（既存運用値に合わせる）
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'clients_stage_check'
  ) then
    alter table public.clients
      add constraint clients_stage_check check (stage in (
        'lead',
        'first-appointment-scheduled',
        'ai-url-issued',
        'hearing-completed',
        'proposal-preparing',
        'proposal-meeting-scheduled',
        'proposed',
        'contracted',
        'active',
        'paused',
        'lost',
        'terminated'
      ));
  end if;
end $$;
```

### 3) client_events の契約整備（append-only器）
```sql
create table if not exists public.client_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  event_type text not null,
  actor_id uuid,
  payload jsonb,
  created_at timestamp with time zone default now()
);

alter table public.client_events
  add column if not exists org_id uuid,
  add column if not exists client_id uuid,
  add column if not exists event_type text,
  add column if not exists actor_id uuid,
  add column if not exists payload jsonb,
  add column if not exists created_at timestamp with time zone default now();
```

### 4) members のNULL補完 → NOT NULL
```sql
-- org_id NULL を既存orgへ寄せる（orgsが空ならスキップ）
update public.members
  set org_id = (select id from public.orgs order by id limit 1)
  where org_id is null
    and exists (select 1 from public.orgs);

-- role NULL を補完（member_role enumを尊重）
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'members'
      and column_name = 'role'
      and udt_name = 'member_role'
  ) then
    update public.members
      set role = 'sales'::member_role
      where role is null;
  else
    update public.members
      set role = 'sales'
      where role is null;
  end if;
end $$;

alter table public.members
  alter column org_id set not null,
  alter column role set not null;
```

---

## Step A-6: 検証SQL（適用後チェック）
```sql
-- テーブル一覧
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

-- カラム一覧
select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name in ('orgs', 'members', 'clients', 'client_events')
order by table_name, ordinal_position;

-- members NULL確認
select
  count(*) filter (where org_id is null) as org_id_null,
  count(*) filter (where role is null) as role_null
from public.members;

-- clients org_id欠損確認（推奨）
select count(*) as org_id_null
from public.clients
where org_id is null;

-- clients 代表行
select id, name, org_id, sales_rep_id, direction_rep_id, stage, industry, created_at, updated_at
from public.clients
order by created_at desc
limit 20;

-- client_events 代表行
select id, org_id, client_id, event_type, actor_id, created_at
from public.client_events
order by created_at desc
limit 20;
```

---

# Step B-1〜B-5: RLS本番寄せ（Phase B）
> Phase A 検証が Go の場合のみ適用する。

## 1) members RLS（自分の行 + support全件）
```sql
alter table public.members enable row level security;

drop policy if exists members_select_self on public.members;
drop policy if exists members_select_support on public.members;

create policy members_select_self on public.members
for select to authenticated
using (id = auth.uid());

create policy members_select_support on public.members
for select to authenticated
using (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.role = 'support'::member_role
  )
);
```

## 2) orgs RLS（support全件 / sales・direction自分のorg）
```sql
alter table public.orgs enable row level security;

drop policy if exists orgs_select_support on public.orgs;
drop policy if exists orgs_select_own on public.orgs;

create policy orgs_select_support on public.orgs
for select to authenticated
using (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.role = 'support'::member_role
  )
);

create policy orgs_select_own on public.orgs
for select to authenticated
using (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.org_id = orgs.id
  )
);
```

## 3) clients RLS（Support/Sales/Direction）
```sql
alter table public.clients enable row level security;

drop policy if exists clients_select_support on public.clients;
drop policy if exists clients_select_sales_org on public.clients;
drop policy if exists clients_select_direction on public.clients;
drop policy if exists clients_insert_support on public.clients;
drop policy if exists clients_insert_sales on public.clients;
drop policy if exists clients_update_support on public.clients;
drop policy if exists clients_update_sales_org on public.clients;
drop policy if exists clients_update_direction on public.clients;

create policy clients_select_support on public.clients
for select to authenticated
using (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.role = 'support'::member_role
  )
);

create policy clients_select_sales_org on public.clients
for select to authenticated
using (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.role = 'sales'::member_role
      and m.org_id = clients.org_id
  )
);

create policy clients_select_direction on public.clients
for select to authenticated
using (clients.direction_rep_id = auth.uid());

create policy clients_insert_support on public.clients
for insert to authenticated
with check (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.role = 'support'::member_role
  )
);

create policy clients_insert_sales on public.clients
for insert to authenticated
with check (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.role = 'sales'::member_role
      and m.org_id = clients.org_id
  )
  and clients.sales_rep_id = auth.uid()
);

create policy clients_update_support on public.clients
for update to authenticated
using (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.role = 'support'::member_role
  )
);

create policy clients_update_sales_org on public.clients
for update to authenticated
using (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.role = 'sales'::member_role
      and m.org_id = clients.org_id
  )
)
with check (
  exists (
    select 1
    from public.members m
    where m.id = auth.uid()
      and m.role = 'sales'::member_role
      and m.org_id = clients.org_id
  )
);

create policy clients_update_direction on public.clients
for update to authenticated
using (clients.direction_rep_id = auth.uid())
with check (clients.direction_rep_id = auth.uid());
```

## 4) client_events RLS（append-only）
```sql
alter table public.client_events enable row level security;

drop policy if exists client_events_select_visible on public.client_events;
drop policy if exists client_events_insert_visible on public.client_events;

create policy client_events_select_visible on public.client_events
for select to authenticated
using (
  exists (
    select 1
    from public.clients c
    where c.id = client_events.client_id
      and (
        exists (
          select 1
          from public.members m
          where m.id = auth.uid()
            and m.role = 'support'::member_role
        )
        or (
          exists (
            select 1
            from public.members m
            where m.id = auth.uid()
              and m.role = 'sales'::member_role
              and m.org_id = c.org_id
          )
        )
        or (c.direction_rep_id = auth.uid())
      )
  )
);

create policy client_events_insert_visible on public.client_events
for insert to authenticated
with check (
  client_events.actor_id = auth.uid()
  and exists (
    select 1
    from public.clients c
    where c.id = client_events.client_id
      and c.org_id = client_events.org_id
      and (
        exists (
          select 1
          from public.members m
          where m.id = auth.uid()
            and m.role = 'support'::member_role
        )
        or (
          exists (
            select 1
            from public.members m
            where m.id = auth.uid()
              and m.role = 'sales'::member_role
              and m.org_id = c.org_id
          )
        )
        or (c.direction_rep_id = auth.uid())
      )
  )
);
```

## 5) append-only 強制（UPDATE/DELETE拒否）
```sql
create or replace function public.block_client_events_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'client_events is append-only';
end;
$$;

drop trigger if exists client_events_block_update on public.client_events;
drop trigger if exists client_events_block_delete on public.client_events;

create trigger client_events_block_update
before update on public.client_events
for each row execute function public.block_client_events_mutation();

create trigger client_events_block_delete
before delete on public.client_events
for each row execute function public.block_client_events_mutation();
```
