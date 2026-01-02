# Client Data Dictionary（SSOT）
最終更新: 2025-12-31

目的：AI/アプリ/社内統合で「どのテーブルのどの列が何か」を迷わない状態にする。

---

## 0. 対象
- public.orgs
- public.members
- public.clients
- public.client_events

---

## 1. public.orgs
### Columns（SQLで抽出して貼る）
```sql
select ordinal_position, column_name, data_type, udt_schema, udt_name, is_nullable, column_default
from information_schema.columns
where table_schema='public' and table_name='orgs'
order by ordinal_position;
```

### Meaning（埋める）
- id: uuid - 組織主キー
- name: text - 組織名
- created_at: timestamptz - 作成日時

---

## 2. public.members
### Columns
```sql
select ordinal_position, column_name, data_type, udt_schema, udt_name, is_nullable, column_default
from information_schema.columns
where table_schema='public' and table_name='members'
order by ordinal_position;
```

### member_role enum
```sql
select unnest(enum_range(null::public.member_role))::text as member_role;
```

### Meaning（埋める）
- id: uuid - auth.users.id と一致
- org_id: uuid - 所属org
- role: member_role - sales/direction/support

### Access（要点）
- direction: 自分の行のみ
- support: public.is_support() が true のとき全件

---

## 3. public.clients（クライアント）
### Columns
```sql
select ordinal_position, column_name, data_type, udt_schema, udt_name, is_nullable, column_default
from information_schema.columns
where table_schema='public' and table_name='clients'
order by ordinal_position;
```

### client_stage enum
```sql
select unnest(enum_range(null::public.client_stage))::text as client_stage;
```

### Key fields（必須）
- id: uuid - クライアント主キー
- name: text - 表示名
- org_id: uuid - 所属org
- stage: client_stage - 現在状態
- sales_rep_id: uuid - Sales担当（auth.uid）
- direction_rep_id: uuid|null - Direction担当（任命済みでセット）

### 更新責任
- direction_rep_id: Salesが任命
- stage: Direction（任命済み）/Support

### 監査
- stageが変わると client_events.type='stage-changed' を追記（append-only）

---

## 4. public.client_events（監査ログ / append-only）
### Columns
```sql
select ordinal_position, column_name, data_type, udt_schema, udt_name, is_nullable, column_default
from information_schema.columns
where table_schema='public' and table_name='client_events'
order by ordinal_position;
```

### client_event_type enum
```sql
select unnest(enum_range(null::public.client_event_type))::text as client_event_type;
```

### Invariants（絶対条件）
- append-only：UPDATE/DELETE禁止
- actor_id / created_at / payload は必須
- type（enum）を正として利用（event_typeはレガシー扱い）

---

## 付録：既知の例（テストデータ）
- org_id: cc1dbc44-49be-4c47-99db-8c3bc77e6b7a
- direction_uid: 5b5513f1-14d0-43ee-b1b1-a9d3dd36b435
- sales_uid: d1c265c6-7d07-4df1-811f-5c943ceebfba
- client_id: 91a4fd11-909b-4370-b34e-5b59e52fc0fe
