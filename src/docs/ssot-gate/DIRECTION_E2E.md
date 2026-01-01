# Direction E2E — Stage不整合の最小リスク修正
Last updated: 2025-12-31

## 目的
- Direction の「任命→可視→stage更新→events追記」E2E を **監査ログと実データが一致**する形で完了させる
- clients.stage が lead 固定になる不整合を、最小リスクで確実に解消する

---

## 前提（今回の確定値）
- org_id（既定org）= `cc1dbc44-49be-4c47-99db-8c3bc77e6b7a`
- direction_uid = `5b5513f1-14d0-43ee-b1b1-a9d3dd36b435`
- sales_uid = `d1c265c6-7d07-4df1-811f-5c943ceebfba`
- client_id（検証対象）= `91a4fd11-909b-4370-b34e-5b59e52fc0fe`
- public.clients.stage は enum `public.client_stage`（default 'lead'）
- public.client_events.type は enum `public.client_event_type`
- client_events は UPDATE/DELETE ブロックトリガーあり（append-only）
- members のRLSは self-select のみで安定（42P17 解消済み）

---

## 1) set_updated_at() の確認と修正（必須）
### 1-1 確認SQL（定義確認）
```sql
select n.nspname as schema, p.proname, pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where p.proname = 'set_updated_at';
```

### 1-2 正しい実装（NEWを返す）
> RETURN OLD や NEW の上書きがあれば、この定義で差し替える。
```sql
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
```

### 1-3 動作確認（stage更新が反映されること）
```sql
update public.clients
set stage = 'ai-url-issued'
where id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'
returning id, stage, updated_at;
```

---

## 2) RPC（原子的に stage更新 + events追記）
> RLS は **security invoker** で適用される前提（デフォルト）。

### 2-1 stage遷移RPC（transition_client_stage）
```sql
create or replace function public.transition_client_stage(
  client_id uuid,
  next_stage public.client_stage,
  actor_id uuid,
  notes text default null
)
returns public.clients
language plpgsql
as $$
declare
  v_client public.clients;
  v_prev_stage public.client_stage;
  has_type boolean;
  has_event_type boolean;
begin
  select stage
    into v_prev_stage
  from public.clients
  where id = client_id
  for update;

  update public.clients
  set stage = next_stage
  where id = client_id
  returning * into v_client;

  if v_client.id is null then
    raise exception 'client not found: %', client_id;
  end if;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'client_events'
      and column_name = 'type'
  ) into has_type;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'client_events'
      and column_name = 'event_type'
  ) into has_event_type;

  if has_type then
    insert into public.client_events (org_id, client_id, type, actor_id, payload, created_at)
    values (
      v_client.org_id,
      v_client.id,
      'stage-changed'::public.client_event_type,
      actor_id,
      jsonb_build_object('from_stage', v_prev_stage, 'to_stage', next_stage, 'notes', notes),
      now()
    );
  elsif has_event_type then
    insert into public.client_events (org_id, client_id, event_type, actor_id, payload, created_at)
    values (
      v_client.org_id,
      v_client.id,
      'stage-changed',
      actor_id,
      jsonb_build_object('from_stage', v_prev_stage, 'to_stage', next_stage, 'notes', notes),
      now()
    );
  else
    raise exception 'client_events has neither type nor event_type column';
  end if;

  return v_client;
end;
$$;
```

### 2-2 Direction任命RPC（assign_direction_rep）
```sql
create or replace function public.assign_direction_rep(
  client_id uuid,
  direction_uid uuid,
  actor_id uuid
)
returns public.clients
language plpgsql
as $$
declare
  v_client public.clients;
  v_prev_owner uuid;
  has_type boolean;
  has_event_type boolean;
begin
  select direction_rep_id
    into v_prev_owner
  from public.clients
  where id = client_id
  for update;

  update public.clients
  set direction_rep_id = direction_uid
  where id = client_id
  returning * into v_client;

  if v_client.id is null then
    raise exception 'client not found: %', client_id;
  end if;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'client_events'
      and column_name = 'type'
  ) into has_type;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'client_events'
      and column_name = 'event_type'
  ) into has_event_type;

  if has_type then
    insert into public.client_events (org_id, client_id, type, actor_id, payload, created_at)
    values (
      v_client.org_id,
      v_client.id,
      'direction-owner-changed'::public.client_event_type,
      actor_id,
      jsonb_build_object('prev_owner_id', v_prev_owner, 'next_owner_id', direction_uid),
      now()
    );
  elsif has_event_type then
    insert into public.client_events (org_id, client_id, event_type, actor_id, payload, created_at)
    values (
      v_client.org_id,
      v_client.id,
      'direction-owner-changed',
      actor_id,
      jsonb_build_object('prev_owner_id', v_prev_owner, 'next_owner_id', direction_uid),
      now()
    );
  else
    raise exception 'client_events has neither type nor event_type column';
  end if;

  return v_client;
end;
$$;
```

---

## 3) 検証（E2E）
### 3-1 任命（Sales）
```sql
select public.assign_direction_rep(
  '91a4fd11-909b-4370-b34e-5b59e52fc0fe',
  '5b5513f1-14d0-43ee-b1b1-a9d3dd36b435',
  'd1c265c6-7d07-4df1-811f-5c943ceebfba'
);
```

### 3-2 Stage更新（Direction）
```sql
select public.transition_client_stage(
  '91a4fd11-909b-4370-b34e-5b59e52fc0fe',
  'ai-url-issued',
  '5b5513f1-14d0-43ee-b1b1-a9d3dd36b435',
  'Direction stage update'
);
```

### 3-3 反映確認
```sql
select id, stage, updated_at
from public.clients
where id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe';

select org_id, client_id, actor_id, payload, created_at
from public.client_events
where client_id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'
order by created_at desc
limit 10;
```

### 3-4 append-only確認
```sql
update public.client_events
set payload = payload
where client_id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe';
```

### 3-5 members可視性（support/direction）
```sql
-- support: 全件見える
select count(*) as members_visible
from public.members;

-- direction: 自分の行のみ見える
select count(*) as members_visible
from public.members;
```

### 検証ログ（実行済）
- Step10 ROLLBACK検証:
  - is_support() = true
  - members_visible_count = 6
  - 手順: salesユーザーを一時的にsupportへ変更 → JWT注入 → count → ROLLBACK（永続変更なし）
- Step11 ROLLBACK検証（direction）:
  - auth_uid = 5b5513f1-14d0-43ee-b1b1-a9d3dd36b435
  - is_support() = false
  - members_visible_count = 1

---

## 4) 失敗例と復旧
- 42501（RLS）: Direction/Sales が対象clientを見られない
  - clients のRLS（direction_rep_id / org_id）を確認
- 42P17（members recursion）: members_select_support_all がある場合に発生
  - members は self-select のみに戻す
- stage更新が反映されない:
  - set_updated_at() が NEW を返すか確認
  - RPCが clients.stage を更新しているか確認
