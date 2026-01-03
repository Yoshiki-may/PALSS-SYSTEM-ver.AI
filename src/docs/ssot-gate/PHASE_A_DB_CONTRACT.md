# Phase A — DB Contract（SSOTゲートの前提を揃える）
Last updated: 2025-12-31

## 目的
Phase A は「SSOTゲート本番寄せ」を成立させるための **DB契約（schema）** を揃えるフェーズ。  
RLS（Phase B）は Phase A が不完全だと必ず詰まる（見えない/作れない/42501）ので、先に“DBの正本”を確定させる。

---

## 重要前提（絶対）
- org参照は **`public.orgs`** に統一（`organizations`は禁止）
- NOT NULL は **「NULL補完 → SET NOT NULL」** の順序
- `member_role` enum を尊重（role補完は `::member_role` を付ける）
- `members.id = auth.uid()`（今回のDB設計）

---

## Phase A 完了条件（Go/No-Go）
### 必達
- members：`org_id` と `role` が NULL 0
- clients：`org_id` / `sales_rep_id` / `stage` が NULL 0（本番寄せの前提）
- client_events：`payload` / `created_at` / `actor_id` が NULL 0（監査ログの健全性）
- orgs：最低1行以上存在（members/org補完の基盤）

### 推奨
- stageが許可値の範囲に収まる（将来のチェック制約と整合）

---

## 適用SQL（Supabase SQL Editor：上から順にRun）
> **コピペで1ブロックずつ**流す前提。  
> ※ `DO $$ ... $$;` を含むので、必ずブロック単位で実行する。

### A-0 拡張（UUID生成）
```sql
create extension if not exists "pgcrypto";


A-1 orgs（存在保証＋空なら1行作成）
create table if not exists public.orgs (
  id uuid primary key default gen_random_uuid(),
  name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orgs
  add column if not exists updated_at timestamptz not null default now();

update public.orgs
  set name = 'Default Org'
  where name is null;

update public.orgs
  set updated_at = coalesce(updated_at, now())
  where updated_at is null;

insert into public.orgs (name)
select 'Default Org'
where not exists (select 1 from public.orgs);

alter table public.orgs
  alter column name set not null;

A-2 clients（必須列整備）
alter table public.clients
  add column if not exists org_id uuid,
  add column if not exists sales_rep_id uuid,
  add column if not exists direction_rep_id uuid,
  add column if not exists industry text,
  add column if not exists stage text;

A-3 stage 初期同期（contract_statusが存在する場合のみ）
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'clients'
      and column_name = 'contract_status'
  ) then
    execute $q$
      update public.clients
      set stage = contract_status
      where stage is null
    $q$;
  end if;
end $$;

A-4 stage NULL補完＆default付与
update public.clients
  set stage = 'lead'
  where stage is null;

do $$
begin
  alter table public.clients
    alter column stage set default 'lead';
exception when others then
  raise notice 'Skip setting default on clients.stage (type mismatch or already set)';
end $$;

A-5 stage 許可値チェック（安全判定つき）

既存データに想定外 stage がある場合、制約追加で失敗するので“安全判定”でスキップする。

do $$
declare bad_count int;
begin
  select count(*) into bad_count
  from public.clients
  where stage is not null
    and stage not in (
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
    );

  if bad_count = 0 then
    if not exists (select 1 from pg_constraint where conname = 'clients_stage_check') then
      begin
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
      exception when others then
        raise notice 'Skip adding clients_stage_check (already exists or incompatible)';
      end;
    end if;
  else
    raise notice 'Skip adding clients_stage_check because invalid stage rows exist: %', bad_count;
  end if;
end $$;

A-6 client_events（append-only器の整備＋NULL補完）
create table if not exists public.client_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  event_type text not null,
  actor_id uuid,
  payload jsonb,
  created_at timestamptz default now()
);

alter table public.client_events
  add column if not exists org_id uuid,
  add column if not exists client_id uuid,
  add column if not exists event_type text,
  add column if not exists actor_id uuid,
  add column if not exists payload jsonb,
  add column if not exists created_at timestamptz;

update public.client_events set payload = '{}'::jsonb where payload is null;
update public.client_events set created_at = now() where created_at is null;

do $$
begin
  alter table public.client_events alter column payload set default '{}'::jsonb;
exception when others then
  raise notice 'Skip setting default on client_events.payload';
end $$;

do $$
begin
  alter table public.client_events alter column created_at set default now();
exception when others then
  raise notice 'Skip setting default on client_events.created_at';
end $$;

do $$
declare pnull int;
declare cnull int;
begin
  select count(*) into pnull from public.client_events where payload is null;
  select count(*) into cnull from public.client_events where created_at is null;

  if pnull = 0 then
    begin
      alter table public.client_events alter column payload set not null;
    exception when others then
      raise notice 'Skip client_events.payload NOT NULL (already enforced or incompatible)';
    end;
  else
    raise notice 'Skip client_events.payload NOT NULL because null rows exist: %', pnull;
  end if;

  if cnull = 0 then
    begin
      alter table public.client_events alter column created_at set not null;
    exception when others then
      raise notice 'Skip client_events.created_at NOT NULL (already enforced or incompatible)';
    end;
  else
    raise notice 'Skip client_events.created_at NOT NULL because null rows exist: %', cnull;
  end if;
end $$;

A-7 members（NULL補完 → NOT NULL：安全）
update public.members
  set org_id = (select id from public.orgs order by created_at asc limit 1)
  where org_id is null;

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

do $$
declare org_null int;
declare role_null int;
begin
  select count(*) into org_null from public.members where org_id is null;
  select count(*) into role_null from public.members where role is null;

  if org_null = 0 then
    begin
      alter table public.members alter column org_id set not null;
    exception when others then
      raise notice 'Skip members.org_id NOT NULL (already enforced or incompatible)';
    end;
  else
    raise notice 'Skip members.org_id NOT NULL because null rows exist: %', org_null;
  end if;

  if role_null = 0 then
    begin
      alter table public.members alter column role set not null;
    exception when others then
      raise notice 'Skip members.role NOT NULL (already enforced or incompatible)';
    end;
  else
    raise notice 'Skip members.role NOT NULL because null rows exist: %', role_null;
  end if;
end $$;

```

最後のチェック（Phase A 合格判定）

以下をRunし、数値が期待どおりなら Phase Bへ進む。

A-FINAL-1 members NULL確認（必達）
select
  count(*) filter (where org_id is null) as org_id_null,
  count(*) filter (where role is null) as role_null
from public.members;

A-FINAL-2 clients 必須確認（本番寄せ必達）
select
  count(*) filter (where org_id is null) as org_id_null,
  count(*) filter (where sales_rep_id is null) as sales_rep_id_null,
  count(*) filter (where stage is null) as stage_null
from public.clients;

A-FINAL-3 stage分布（許可値内）
select stage, count(*)
from public.clients
group by stage
order by count(*) desc;

A-FINAL-4 client_events NULL確認（監査ログの健全性）
select
  count(*) filter (where payload is null) as payload_null,
  count(*) filter (where created_at is null) as created_at_null,
  count(*) filter (where actor_id is null) as actor_id_null
from public.client_events;

今回の確定（実測）

members：org_id_null=0 / role_null=0

clients：org_id_null=0 / sales_rep_id_null=0 / stage_null=0

stage：lead=2、ai-url-issued=1

client_events：payload_null=0 / created_at_null=0 / actor_id_null=0

→ Phase A は Go（合格）

