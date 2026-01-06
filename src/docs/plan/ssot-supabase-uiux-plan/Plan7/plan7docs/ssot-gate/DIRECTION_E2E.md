# Direction E2E（DB側）— 任命→可視→更新→監査（append-only）
最終更新: 2025-12-31

## 目的
Directionロールが「任命済みクライアントのみ」見え、ステージ変更でき、変更が **append-only監査ログ**として残ることを証明する。

## テストデータ（例）
- org_id: `cc1dbc44-49be-4c47-99db-8c3bc77e6b7a`
- direction_uid: `5b5513f1-14d0-43ee-b1b1-a9d3dd36b435`
- sales_uid: `d1c265c6-7d07-4df1-811f-5c943ceebfba`
- client_id: `91a4fd11-909b-4370-b34e-5b59e52fc0fe`

---

## 1) 任命前：Direction から対象 client が見えない
```sql
begin;
set local role authenticated;

do $$
begin
  perform set_config('request.jwt.claim.sub',  '5b5513f1-14d0-43ee-b1b1-a9d3dd36b435', true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"5b5513f1-14d0-43ee-b1b1-a9d3dd36b435","role":"authenticated"}', true);
end $$;

select id, name, stage::text as stage, direction_rep_id
from public.clients
where id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid;

rollback;
```

期待：0行（任命前は見えないのが正常）

---

## 2) Sales が任命（direction_rep_id をセット）
```sql
begin;
set local role authenticated;

do $$
begin
  perform set_config('request.jwt.claim.sub',  'd1c265c6-7d07-4df1-811f-5c943ceebfba', true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"d1c265c6-7d07-4df1-811f-5c943ceebfba","role":"authenticated"}', true);
end $$;

update public.clients
set direction_rep_id = '5b5513f1-14d0-43ee-b1b1-a9d3dd36b435'::uuid
where id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid
returning id, name, stage::text as stage, direction_rep_id;

commit;
```

期待：1行返る（direction_rep_idが入る）

---

## 3) 任命後：Direction から見える（RLS証明）
```sql
begin;
set local role authenticated;

do $$
begin
  perform set_config('request.jwt.claim.sub',  '5b5513f1-14d0-43ee-b1b1-a9d3dd36b435', true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"5b5513f1-14d0-43ee-b1b1-a9d3dd36b435","role":"authenticated"}', true);
end $$;

select id, name, stage::text as stage, direction_rep_id
from public.clients
where id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid;

rollback;
```

期待：1行返る

---

## 4) Direction が stage を更新し、client_events に stage-changed を追記
```sql
begin;
set local role authenticated;

do $$
begin
  perform set_config('request.jwt.claim.sub',  '5b5513f1-14d0-43ee-b1b1-a9d3dd36b435', true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"5b5513f1-14d0-43ee-b1b1-a9d3dd36b435","role":"authenticated"}', true);
end $$;

-- clients.stage update
update public.clients
set stage = 'ai-url-issued'::public.client_stage
where id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid
returning id, stage::text as stage, updated_at;

-- audit event insert
insert into public.client_events (client_id, type, actor_id, payload, org_id)
values (
  '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid,
  'stage-changed'::public.client_event_type,
  auth.uid(),
  jsonb_build_object('from_stage','lead','to_stage','ai-url-issued'),
  'cc1dbc44-49be-4c47-99db-8c3bc77e6b7a'::uuid
)
returning id, type::text as type, actor_id, created_at, payload;

commit;
```

---

## 5) append-only 証明（UPDATE/DELETE が拒否される）
```sql
-- UPDATE should fail
update public.client_events
set payload = payload || jsonb_build_object('tamper_test', true)
where id = '1996b765-c16b-40d0-87b7-114abaa0eb16'::uuid;

-- DELETE should fail
delete from public.client_events
where id = '1996b765-c16b-40d0-87b7-114abaa0eb16'::uuid;
```

期待：いずれも `P0001: client_events is append-only`

---

## 検証ログ（実行済み：例）
- `client_events` UPDATE/DELETE は `P0001` で拒否（append-only確定）
