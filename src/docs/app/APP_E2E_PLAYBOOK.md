# App E2E Playbook（UI）
最終更新: 2025-12-31

目的：DB側でPASSしたDirection E2Eを、アプリUI操作でも再現できるようにする。

---

## 0. 前提
- SSOT: Supabase public schema
- RLS:
  - Sales: 自orgのみ
  - Direction: 任命済みのみ（clients.direction_rep_id = auth.uid）
  - Support: 全件（membersは public.is_support()）
- client_events: append-only（UPDATE/DELETE禁止）

---

## 1. テストデータ（例）
- org_id: cc1dbc44-49be-4c47-99db-8c3bc77e6b7a
- direction user: direction@palss.com（uid: 5b5513f1-14d0-43ee-b1b1-a9d3dd36b435）
- sales uid: d1c265c6-7d07-4df1-811f-5c943ceebfba
- client: 91a4fd11-909b-4370-b34e-5b59e52fc0fe

---

## 2. UI手順

### 2.1 Salesログイン → Direction任命
期待：
- clients.direction_rep_id が direction_uid になる
- （RPC採用なら）direction-owner-changed を insert

確認SQL（任意）:
```sql
select id, direction_rep_id
from public.clients
where id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid;
```

### 2.2 Directionログイン → 任命済みのみ可視
期待：
- 任命前は0件（正常）
- 任命後は対象clientが見える

### 2.3 Directionでステージ変更
期待：
- clients.stage が更新される
- client_events に stage-changed が追記（payload from/to）

確認SQL:
```sql
select stage::text
from public.clients
where id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid;

select type::text as type, payload, created_at
from public.client_events
where client_id = '91a4fd11-909b-4370-b34e-5b59e52fc0fe'::uuid
order by created_at desc
limit 5;
```

---

## 3. 代表的な失敗と見方
- 0件: 任命前なら正常。任命後も0件なら direction_rep_id 未設定 or RLS不整合
- 42P17: members policyの自己参照 → is_support()経由へ
- set_config不発: CTE最適化 → DOブロックで検証
