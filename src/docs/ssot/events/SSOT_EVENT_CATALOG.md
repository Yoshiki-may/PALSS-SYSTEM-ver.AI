# SSOT Event Catalog（public.client_events）
最終更新: 2025-12-31

目的：監査ログ（append-only）をAI/統合が解釈できる仕様にする。

---

## 1. 正の列
- **type（enum: public.client_event_type）**を正として扱う
- event_type（text）はレガシー（新実装では使わない）


### enum実測貼付欄（DB実測）
```sql
select unnest(enum_range(null::public.client_event_type))::text as client_event_type;
```

実測（CONFIRMED DB）:
- client-created
- stage-changed
- sales-owner-changed
- direction-owner-changed
- support-owner-changed
- ai-url-issued
- hearing-completed
- proposal-ready

---

## 2. 共通項目
- client_id: 対象クライアント（clients.id）
- actor_id: 操作主体（auth.uid）
- created_at: 発生時刻（DB default now()）
- payload: 詳細（最低限キーを規約化）

---

## 3. イベント定義（payload規約）
### 3.1 Confirmed（DB実測）
type（enum）:
- client-created
- stage-changed
- sales-owner-changed
- direction-owner-changed
- support-owner-changed
- ai-url-issued
- hearing-completed
- proposal-ready

payload規約（確定）:
- stage-changed
  - 必須キー: from_stage / to_stage

payload規約（TBD: DB実装と合意後に確定）:
- client-created（候補: initial_stage / created_by_role）
- sales-owner-changed（候補: from_sales_rep_id / to_sales_rep_id）
- direction-owner-changed（候補: from_direction_rep_id / to_direction_rep_id）
- support-owner-changed（候補: from_support_rep_id / to_support_rep_id）
- ai-url-issued（候補: url / issued_at）
- hearing-completed（候補: completed_at）
- proposal-ready（候補: document_id / prepared_at）

---

## 4. 監査の読み方（統一）
- **現在状態**: `public.clients`（正）
- **履歴/根拠**: `public.client_events`（補助）
- actor_id は **操作主体**。Support/システム実行時の扱いは運用で明記する。

---

## 5. Append-only
- client_events は UPDATE/DELETE をトリガーで禁止
- アプリは INSERT のみ行う

---

## [FUTURE] 追加候補（未確定）
- outbox-processed
