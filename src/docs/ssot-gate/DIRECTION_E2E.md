# Direction E2E（DB側）
最終更新: 2025-12-31

## 1. 目的
- 任命前は見えない
- 任命後は見える
- stage更新と client_events 追記がセットで行われる
- client_events は append-only（UPDATE/DELETE拒否）

---

## 2. テストデータ（例）
- org_id: `cc1dbc44-49be-4c47-99db-8c3bc77e6b7a`
- direction_uid: `5b5513f1-14d0-43ee-b1b1-a9d3dd36b435`
- sales_uid: `d1c265c6-7d07-4df1-811f-5c943ceebfba`
- client_id: `91a4fd11-909b-4370-b34e-5b59e52fc0fe`

---

## 3. 手順（ROLLBACK前提）
> set_config は **DOブロック**で実行する（CTE最適化落ち回避）。

### 3.1 任命前：Direction から対象 client が見えない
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
期待:
- 0行（任命前は見えないのが正常）

### 3.2 Sales任命 → Direction可視 → stage更新 + events追記（同一Tx）
```sql
begin;

-- Salesが任命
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

-- Direction可視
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

-- stage更新 + audit event
update public.clients
set stage = 'ai-url-issued'::public.client_stage
where id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid
returning id, stage::text as stage, updated_at;

insert into public.client_events (client_id, type, actor_id, payload, org_id)
values (
  '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid,
  'stage-changed'::public.client_event_type,
  auth.uid(),
  jsonb_build_object('from_stage','lead','to_stage','ai-url-issued'),
  'cc1dbc44-49be-4c47-99db-8c3bc77e6b7a'::uuid
)
returning id, type::text as type, actor_id, created_at, payload;

rollback;
```
期待:
- Direction可視: 1行返る
- stage更新 + events追記が同一Txで確認できる

---

## 4. append-only 検証（UPDATE/DELETE が P0001）
> 期待されるエラーを確認する。各SQLは単体実行する。

### 4.1 UPDATE should fail
```sql
update public.client_events
set payload = payload || jsonb_build_object('tamper_test', true)
where id = '1996b765-c16b-40d0-87b7-114abaa0eb16'::uuid;
```
期待:
- `P0001: client_events is append-only`

### 4.2 DELETE should fail
```sql
delete from public.client_events
where id = '1996b765-c16b-40d0-87b7-114abaa0eb16'::uuid;
```
期待:
- `P0001: client_events is append-only`

---

## 5. 実行済みログ
- 任命前0件: 未実行 / TODO: paste result
- 任命後可視: 未実行 / TODO: paste result
- stage更新 + events追記: 未実行 / TODO: paste result
- append-only: `P0001: client_events is append-only`

---

## [FUTURE] RPC（Phase6以降）
- rpc.assign_direction_rep
- rpc.transition_client_stage
