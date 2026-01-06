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
### Columns（SQLで抽出）
```sql
select ordinal_position, column_name, data_type, udt_schema, udt_name, is_nullable, column_default
from information_schema.columns
where table_schema='public' and table_name='orgs'
order by ordinal_position;
```

### Meaning / Ownership / AI用途
| Column | Meaning | Updated by | Event | AI用途 |
|---|---|---|---|---|
| id | 組織主キー | System | - | 必須 |
| name | 組織名 | Support | - | 推奨 |
| created_at | 作成日時 | System | - | 任意 |
| updated_at | 更新日時 | System | - | 任意 |

---

## 2. public.members
### Columns
```sql
select ordinal_position, column_name, data_type, udt_schema, udt_name, is_nullable, column_default
from information_schema.columns
where table_schema='public' and table_name='members'
order by ordinal_position;
```

特記事項（実測）:
- members.org_id: is_nullable = NO / column_default = default org
- members.email: is_nullable = YES
- members.auth_uid: is_nullable = YES
- members.role: column_default = 'sales'

### member_role enum
```sql
select unnest(enum_range(null::public.member_role))::text as member_role;
```

### enum_range実測（CONFIRMED DB）
- sales
- direction
- editor
- creator
- support
- client

### Meaning / Ownership / AI用途
| Column | Meaning | Updated by | Event | AI用途 |
|---|---|---|---|---|
| id | auth.users.id と一致 | System | - | 必須 |
| email | 連絡先メール | Support/システム | - | 推奨 |
| org_id | 所属org | Support | - | 必須 |
| role | 権限（sales/direction/support等） | Support | - | 必須 |
| auth_uid | 旧auth連携ID | System | - | 任意 |
| created_at | 作成日時 | System | - | 任意 |
| updated_at | 更新日時 | System | - | 任意 |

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

特記事項（実測）:
- clients.org_id: is_nullable = YES
- clients.sales_rep_id: is_nullable = YES
- clients.direction_rep_id: is_nullable = YES
- clients.industry: 存在
- clients.ai_url: 存在
- clients.linked_client_user_id: is_nullable = YES
- clients.contact_email / contact_phone / contact_person: 存在しない

### client_stage enum
```sql
select unnest(enum_range(null::public.client_stage))::text as client_stage;
```

### enum_range実測（CONFIRMED DB）
- lead
- first-appointment-scheduled
- ai-url-issued
- hearing-completed
- proposal-preparing
- proposal-meeting-scheduled
- proposed
- contracted
- active
- paused
- lost
- terminated

### Key fields（必須）
| Column | Meaning | Updated by | Event | AI用途 |
|---|---|---|---|---|
| id | クライアント主キー | System | - | 必須 |
| name | 表示名 | Sales/Support/システム | client-created | 必須 |
| org_id | 所属org | Sales/Support/システム | client-created | 必須 |
| stage | 現在状態（SSOT） | Direction（任命済み）/Support/システム | stage-changed | 必須 |
| sales_rep_id | Sales担当（auth.uid） | Support/システム | sales-owner-changed | 推奨 |
| direction_rep_id | Direction担当（任命済みでセット） | Sales/システム | direction-owner-changed | 推奨 |
| linked_client_user_id | 連携ユーザーID | System | - | 任意 |
| industry | 業種 | Sales/Support | - | 任意 |
| ai_url | AI URL | Sales/Support/システム | ai-url-issued | 任意 |
| created_at | 作成日時 | System | - | 任意 |
| updated_at | 更新日時 | System | - | 任意 |

### [FUTURE] DB未実装カラム（UI/localStorage）
- contact_email / contact_phone / contact_person  
  → 画面項目は `src/docs/ssot/ui-map/DASHBOARD_FIELD_MAP.md` でUI-onlyとして扱う

### 更新責任
- direction_rep_id: Salesが任命
- stage: Direction（任命済み）/Support/システム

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

特記事項（実測）:
- client_events.type: enum（client_event_type）
- client_events.event_type: text（nullable、レガシー）
- client_events.org_id: is_nullable = YES
- client_events.payload: column_default = '{}'

### client_event_type enum
```sql
select unnest(enum_range(null::public.client_event_type))::text as client_event_type;
```

### enum_range実測貼付
- client-created
- stage-changed
- sales-owner-changed
- direction-owner-changed
- support-owner-changed
- ai-url-issued
- hearing-completed
- proposal-ready

### Invariants（絶対条件）
- append-only：UPDATE/DELETE禁止
- actor_id / created_at / payload は必須
- type（enum）を正として利用（event_typeはレガシー扱い）

### Meaning / Ownership / AI用途
| Column | Meaning | Updated by | Event | AI用途 |
|---|---|---|---|---|
| id | 監査ログ主キー | System | - | 必須 |
| org_id | 組織ID | System | - | 必須 |
| client_id | 対象client | System | - | 必須 |
| type | SSOTイベント種別（enum） | App/DB | - | 必須 |
| event_type | レガシー text | App/DB | - | 任意 |
| actor_id | 操作主体（auth.uid） | App/DB | - | 必須 |
| payload | 詳細（JSONB） | App/DB | type別 | 必須 |
| created_at | 発生時刻 | DB default | - | 必須 |

---

## 5. enum値（実測貼付）
- member_role: CONFIRMED (DB)
- client_stage: CONFIRMED (DB)
- client_event_type: CONFIRMED (DB)

### [CONFIRMED (DB)] member_role（enum_range実測）
- sales
- direction
- editor
- creator
- support
- client

### [CONFIRMED (DB)] client_stage（enum_range実測）
- lead
- first-appointment-scheduled
- ai-url-issued
- hearing-completed
- proposal-preparing
- proposal-meeting-scheduled
- proposed
- contracted
- active
- paused
- lost
- terminated

### [CONFIRMED (DB)] client_event_type（enum_range実測）
- client-created
- stage-changed
- sales-owner-changed
- direction-owner-changed
- support-owner-changed
- ai-url-issued
- hearing-completed
- proposal-ready

### [FUTURE] client_event_type（DB未実測・設計候補）
- outbox-processed

---

## 付録：既知の例（テストデータ）
- org_id: cc1dbc44-49be-4c47-99db-8c3bc77e6b7a
- direction_uid: 5b5513f1-14d0-43ee-b1b1-a9d3dd36b435
- sales_uid: d1c265c6-7d07-4df1-811f-5c943ceebfba
- client_id: 91a4fd11-909b-4370-b34e-5b59e52fc0fe
