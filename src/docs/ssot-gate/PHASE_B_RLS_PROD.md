
---

## 3) `src/docs/ssot-gate/PHASE_B_RLS_PROD.md`

```md
# Phase B — RLS（本番寄せ）＋ client_events append-only
Last updated: 2025-12-31

## 目的
- Sales / Direction / Support のアクセス制御を **DB（RLS）で担保**する（UIで隠さない）
- client_events を append-only（insertのみ）として監査ログにする（update/delete禁止）

---

## 権限要件（本番寄せ）
- Support：全 clients を閲覧/作成/更新できる
- Sales：自分の org の clients のみ閲覧/作成/更新できる
- Direction：Salesから任命された clients（direction_rep_id = auth.uid） のみ閲覧/更新できる
- client_events：
  - SELECT：clientsと同じ可視性
  - INSERT：actor_id = auth.uid、org一致、かつ本人がそのclientを可視できること
  - UPDATE/DELETE：禁止（トリガーで拒否）

---

## 適用前の注意（超重要）
- 既存の “scoped” ポリシーなどが残っていると、OR条件で効いて事故る  
  → **必ず最初に全削除してから入れる**
- 適用順は **members → clients → client_events → trigger** の順が安全

---

## 適用SQL（Supabase SQL Editor：上から順にRun）

### B-0 現状確認（任意）
```sql
select schemaname, tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename in ('members','orgs','clients','client_events')
order by tablename, policyname;

B-RESET 既存ポリシー全削除（必須）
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

B-1 members RLS（自分の行＋supportは全件）
alter table public.members enable row level security;

-- 42P17回避: members参照はSECURITY DEFINER関数に封じる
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
      and role = 'support'::member_role
  );
$$;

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


※ members_update は今回は定義しない（必要になったら別途設計）

B-2 clients RLS（Support/Sales/Direction）
alter table public.clients enable row level security;

-- SELECT
create policy clients_select_support_all
on public.clients
for select
to authenticated
using (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::member_role)
);

create policy clients_select_sales_org
on public.clients
for select
to authenticated
using (
  exists (select 1 from public.members m
          where m.id = auth.uid()
            and m.role = 'sales'::member_role
            and m.org_id = clients.org_id)
);

create policy clients_select_direction_assigned
on public.clients
for select
to authenticated
using (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'direction'::member_role)
  and clients.direction_rep_id = auth.uid()
);

-- INSERT
create policy clients_insert_support_all
on public.clients
for insert
to authenticated
with check (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::member_role)
  and clients.org_id is not null
);

create policy clients_insert_sales_same_org
on public.clients
for insert
to authenticated
with check (
  exists (select 1 from public.members m
          where m.id = auth.uid()
            and m.role = 'sales'::member_role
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
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::member_role)
)
with check (
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::member_role)
);

create policy clients_update_sales_same_org
on public.clients
for update
to authenticated
using (
  exists (select 1 from public.members m
          where m.id = auth.uid()
            and m.role = 'sales'::member_role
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
  exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'direction'::member_role)
  and clients.direction_rep_id = auth.uid()
)
with check (
  clients.direction_rep_id = auth.uid()
);

B-3 client_events RLS（可視性一致＋insert条件）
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
        exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::member_role)
        or exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'sales'::member_role and m.org_id = c.org_id)
        or (exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'direction'::member_role) and c.direction_rep_id = auth.uid())
      )
  )
);

-- INSERT（actor_id強制＋org一致＋可視性一致）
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
        exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'support'::member_role)
        or exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'sales'::member_role and m.org_id = c.org_id)
        or (exists (select 1 from public.members m where m.id = auth.uid() and m.role = 'direction'::member_role) and c.direction_rep_id = auth.uid())
      )
  )
);

B-4 append-onlyトリガー（UPDATE/DELETE拒否）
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

適用後チェック（必須）
ポリシー一覧（期待形）
select schemaname, tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename in ('members','orgs','clients','client_events')
order by tablename, policyname;


期待（今回の実測：合格）

members：members_select_own / members_select_support_all

clients：select/insert/update の support/sales/direction 各ポリシー

client_events：select_visible / insert_visible

トリガー確認（append-only）
select trigger_name, event_manipulation, action_statement
from information_schema.triggers
where event_object_schema='public'
  and event_object_table='client_events'
order by trigger_name;

検証SQL（再帰回避 + 可視性）
```sql
-- membersのポリシー一覧確認
select schemaname, tablename, policyname, cmd
from pg_policies
where schemaname = 'public'
  and tablename = 'members'
order by policyname;

-- support: 全件見える想定（supportアカウントで実行）
select count(*) as members_visible
from public.members;

-- direction: 自分の行のみ見える想定（directionアカウントで実行）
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
