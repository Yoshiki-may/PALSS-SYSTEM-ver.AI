# SSOT Event Catalog（public.client_events）
目的：監査ログ（append-only）をAI/統合が解釈できる仕様にする。

---

## 1. 正の列
- **type（enum: public.client_event_type）**を正として扱う
- event_type（text）はレガシー（新実装では使わない）

---

## 2. 共通項目
- client_id: 対象クライアント（clients.id）
- actor_id: 操作主体（auth.uid）
- created_at: 発生時刻（DB default now()）
- payload: 詳細（最低限キーを規約化）

---

## 3. イベント定義（最低限のpayload規約）

### stage-changed
- payload 必須キー
  - from_stage
  - to_stage

### direction-owner-changed（任命）
- payload 推奨キー
  - from_direction_rep_id（null可）
  - to_direction_rep_id

### client-created
- payload 推奨キー
  - initial_stage

（必要に応じて追加）
- sales-owner-changed
- support-owner-changed
- ai-url-issued / hearing-completed / proposal-ready（業務定義と整合）

---

## 4. Append-only
- client_events は UPDATE/DELETE をトリガーで禁止
- アプリは INSERT のみ行う
