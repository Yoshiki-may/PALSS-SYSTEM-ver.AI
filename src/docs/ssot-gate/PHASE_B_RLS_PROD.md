# Phase B — RLS 本番寄せ（Production-like）＋ client_events append-only
最終更新: 2025-12-31

## 1. 目的 / 要件
### 目的
- Sales / Direction / Support のアクセス制御を **DB（RLS）で担保**する（UIで隠さない）
- client_events を append-only（insertのみ）として監査ログにする（update/delete禁止）

### 要件（RLS）
- Sales: 自orgのみ
- Direction: 任命済みのみ（`clients.direction_rep_id = auth.uid()`）
- Support: 全件
- client_events: INSERTのみ（append-only）

---

## 2. 重要な罠（必ず守る）
- set_config を CTE に入れると最適化で消えることがある  
  → **検証は DO ブロックで set_config を実行**
- SQL内の「同一ステート参照」は誤読が起きる  
  → UPDATE ... RETURNING か、別SQLで確定する

---

## 3. 適用SQL（参考：再適用用）
> 既に適用済みの場合は **実行しない**。  
> 実行する場合は **1ブロックずつ**。
> 本番では実行しない（staging/devに限定し、影響範囲を確認する）。

### 3.1 is_support（42P17回避）
```sql
create or replace function public.is_support()
returns boolean
language sql
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.members
    where id = auth.uid()
      and role = 'support'::public.member_role
  );
$$;

revoke all on function public.is_support() from public;
grant execute on function public.is_support() to authenticated;
```

### 3.2 members RLS（自分の行 + supportは全件）
```sql
alter table public.members enable row level security;

create policy members_select_own
on public.members
for select
to authenticated
using (auth.uid() = id);

create policy members_select_support_all
on public.members
for select
to authenticated
using (public.is_support());
```

### 3.3 clients RLS（Support/Sales/Direction）
```sql
alter table public.clients enable row level security;

-- SELECT
create policy clients_select_support_all
on public.clients
for select
to authenticated
using (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::public.member_role)
);

create policy clients_select_sales_org
on public.clients
for select
to authenticated
using (
  exists (select 1 from public.members m
          where m.id = auth.uid()
            and m.role = 'sales'::public.member_role
            and m.org_id = clients.org_id)
);

create policy clients_select_direction_assigned
on public.clients
for select
to authenticated
using (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'direction'::public.member_role)
  and clients.direction_rep_id = auth.uid()
);

-- INSERT
create policy clients_insert_support_all
on public.clients
for insert
to authenticated
with check (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::public.member_role)
  and clients.org_id is not null
);

create policy clients_insert_sales_same_org
on public.clients
for insert
to authenticated
with check (
  exists (select 1 from public.members m
          where m.id = auth.uid()
            and m.role = 'sales'::public.member_role
            and m.org_id = clients.org_id)
  and clients.sales_rep_id = auth.uid()
  and clients.org_id is not null
);

-- UPDATE
create policy clients_update_support_all
on public.clients
for update
to authenticated
using (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::public.member_role)
)
with check (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::public.member_role)
);

create policy clients_update_sales_same_org
on public.clients
for update
to authenticated
using (
  exists (select 1 from public.members m
          where m.id = auth.uid()
            and m.role = 'sales'::public.member_role
            and m.org_id = clients.org_id)
)
with check (
  clients.org_id = (select org_id from public.members where id = auth.uid())
);

create policy clients_update_direction_assigned
on public.clients
for update
to authenticated
using (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'direction'::public.member_role)
  and clients.direction_rep_id = auth.uid()
)
with check (
  clients.direction_rep_id = auth.uid()
);
```

### 3.4 client_events RLS（可視性一致 + insert条件）
```sql
alter table public.client_events enable row level security;

-- SELECT（clientsと同等の可視性）
create policy client_events_select_visible
on public.client_events
for select
to authenticated
using (
  exists (
    select 1 from public.clients c
    where c.id = client_events.client_id
      and (
        exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::public.member_role)
        or exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'sales'::public.member_role and m.org_id = c.org_id)
        or (exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'direction'::public.member_role) and c.direction_rep_id = auth.uid())
      )
  )
);

-- INSERT（actor_id強制 + org一致 + 可視性一致）
create policy client_events_insert_visible
on public.client_events
for insert
to authenticated
with check (
  client_events.actor_id = auth.uid()
  and client_events.org_id = (select org_id from public.clients where id = client_events.client_id)
  and exists (
    select 1 from public.clients c
    where c.id = client_events.client_id
      and (
        exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::public.member_role)
        or exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'sales'::public.member_role and m.org_id = c.org_id)
        or (exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'direction'::public.member_role) and c.direction_rep_id = auth.uid())
      )
  )
);
```

### 3.5 append-onlyトリガー（UPDATE/DELETE拒否）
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

---

## 4. 検証SQL（ROLLBACK前提）
> set_config は **DOブロック**で実行する。

### 4.1 members可視性（support）
```sql
begin;

update public.members
set role = 'support'::public.member_role
where id = 'd1c265c6-7d07-4df1-811f-5c943ceebfba'::uuid;

set local role authenticated;

do $$
begin
  perform set_config('request.jwt.claim.sub',  'd1c265c6-7d07-4df1-811f-5c943ceebfba', true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"d1c265c6-7d07-4df1-811f-5c943ceebfba","role":"authenticated"}', true);
end $$;

select jsonb_build_object(
  'auth_uid', auth.uid(),
  'is_support()', public.is_support(),
  'members_visible_count', (select count(*) from public.members)
) as result;

rollback;
```

### 4.2 members可視性（direction）
```sql
begin;
set local role authenticated;

do $$
begin
  perform set_config('request.jwt.claim.sub',  '5b5513f1-14d0-43ee-b1b1-a9d3dd36b435', true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"5b5513f1-14d0-43ee-b1b1-a9d3dd36b435","role":"authenticated"}', true);
end $$;

select jsonb_build_object(
  'auth_uid', auth.uid(),
  'is_support()', public.is_support(),
  'members_visible_count', (select count(*) from public.members)
) as result;

rollback;
```

---

## 5. 検証ログ（実行済み）
- Step10（support）: is_support() = true / members_visible_count = 6
- Step11（direction）: is_support() = false / members_visible_count = 1

---

## 6. Appendix（破壊的操作 / 通常手順に含めない）
### A-1 既存ポリシー全削除（強い警告）
> **WARNING**: 既存の全policyを削除します。  
> 適用事故のリスクが高いため、通常手順には置かない。

```sql
do $$
declare r record;
begin
  for r in
    select tablename, policyname
    from pg_policies
    where schemaname='public'
      and tablename in ('members','orgs','clients','client_events')
  loop
    execute format('drop policy if exists %I on public.%I;', r.policyname, r.tablename);
  end loop;
end $$;
```
