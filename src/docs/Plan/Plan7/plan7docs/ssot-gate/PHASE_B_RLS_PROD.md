# PHASE B — RLS 本番寄せ（Production-like）
最終更新: 2025-12-31

## 要件（RLS）
- Sales: 自orgのみ
- Direction: 任命済みのみ（`clients.direction_rep_id = auth.uid()`）
- Support: 全件
- client_events: INSERTのみ（append-only）

---

## members: 42P17（無限再帰）対策の確定実装
### 背景
`members_select_support_all` の policy qual が `members` を参照すると、RLS評価が自己再帰して **42P17** になります。

### 対策（確定）
policyから `members` 直接参照を排除し、**SECURITY DEFINER関数** `public.is_support()` 経由にします。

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

drop policy if exists members_select_support_all on public.members;

create policy members_select_support_all
on public.members
for select
to authenticated
using (public.is_support());
```

---

## 検証SQL（再帰回避 + 可視性）
> set_config は最適化で消える場合があるため、検証は DO ブロックで実行する。

```sql
-- members policies
select policyname, cmd, qual
from pg_policies
where schemaname='public' and tablename='members'
order by policyname;

-- Step10: ROLLBACK 検証（support）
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

-- Step11: direction 自分のみ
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

## 検証ログ（実行済み）
- Step10（ROLLBACK, support）: `is_support() = true` / `members_visible_count = 6`
- Step11（direction）: `is_support() = false` / `members_visible_count = 1`
