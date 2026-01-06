アプリE2E（合格条件）

Support：全件見える／作れる／更新できる

Sales：自orgのみ見える／作れる／更新できる

Direction：任命済みのみ見える／更新できる

client_events：insertは増える、update/deleteは拒否


---

## 4) `src/docs/implementation/supabase/VERIFICATION_A_TO_B.md`

```md
# Verification — Phase A → Phase B（今回の確定値・Go判定・証跡）
Last updated: 2025-12-31

このファイルは「今回確定した事実（実測）」を固定して、次回以降の復旧/検証を爆速にするための証跡です。

---

## 1) Phase A（DB Contract）Go判定：実測
### members（必達）
- org_id_null = 0
- role_null = 0

### clients（本番寄せ必達）
- org_id_null = 0
- sales_rep_id_null = 0
- stage_null = 0

### stage分布
- lead = 2
- ai-url-issued = 1

### client_events（監査ログ健全性）
- payload_null = 0
- created_at_null = 0
- actor_id_null = 0

判定：**Go（Phase Bへ進行可能）**

---

## 2) Phase B（RLS本番寄せ）適用後：policies一覧（実測）
以下が `pg_policies` の結果（合格形）：

| tablename     | policyname                        | cmd    |
|--------------|-----------------------------------|--------|
| client_events | client_events_insert_visible      | INSERT |
| client_events | client_events_select_visible      | SELECT |
| clients       | clients_insert_sales_same_org     | INSERT |
| clients       | clients_insert_support_all        | INSERT |
| clients       | clients_select_direction_assigned | SELECT |
| clients       | clients_select_sales_org          | SELECT |
| clients       | clients_select_support_all        | SELECT |
| clients       | clients_update_direction_assigned | UPDATE |
| clients       | clients_update_sales_same_org     | UPDATE |
| clients       | clients_update_support_all        | UPDATE |
| members       | members_select_own                | SELECT |
| members       | members_select_support_all        | SELECT |

判定：**DB側適用は完了（Go）**

---

## 3) Phase B（アプリE2E）チェックリスト
> ここはあなたがログインして確認する（support/sales/direction）

### Support（demo@palss.com）
- [ ] 全クライアントが見える
- [ ] 新規追加できる
- [ ] ステージ変更できる
- [ ] client_events が増える

### Sales（sales@palss.com）
- [ ] 自orgのみ見える（他orgが見えない）
- [ ] 新規追加できる（即反映＆リロード保持）
- [ ] ステージ変更できる（自org範囲）

### Direction（direction@palss.com）
- [ ] 任命前：空
- [ ] Salesが direction_rep_id をセット後：そのclientだけ見える
- [ ] ステージ変更できる（任命済みのみ）
- [ ] client_events が増える

---

## 4) すぐ再検証できるSQL
### pg_policies
```sql
select schemaname, tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename in ('members','orgs','clients','client_events')
order by tablename, policyname;

client_eventsトリガー
select trigger_name, event_manipulation, action_statement
from information_schema.triggers
where event_object_schema='public'
  and event_object_table='client_events'
order by trigger_name;