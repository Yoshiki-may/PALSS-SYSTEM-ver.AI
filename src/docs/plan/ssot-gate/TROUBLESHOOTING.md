# Troubleshooting（SSOT Gate）
最終更新: 2025-12-31

このファイルは、よく起きる詰まりを最短で解決するためのポイント集です。

---

## 1) 42P17 infinite recursion（members policy）
- 症状: `infinite recursion detected in policy for relation "members"`
- 原因: policy qual 内で members を直接参照
- 対策: SECURITY DEFINER 関数（`public.is_support()`）に隔離して policy から直接参照しない

---

## 2) set_config が効かない（CTE最適化落ち）
- 症状: UPDATEが0行なのにエラーが出ない / RLS結果が想定と違う
- 原因: CTE内 set_config が最適化で消える
- 対策: DOブロックで set_config を実行する

```sql
do $$
begin
  perform set_config('request.jwt.claim.sub',  '<uid>', true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claims', '{"sub":"<uid>","role":"authenticated"}', true);
end $$;
```

---

## 3) 同一SQL内の参照誤読（UPDATE直後のSELECT）
- 症状: 直後のSELECT結果が想定と違う（見えない/古い値）
- 原因: 同一SQL内で参照順序を誤認している
- 対策: UPDATE ... RETURNING を使う / 別SQLで確定する

---

## 4) append-onlyが守られていない
- 症状: client_events の UPDATE/DELETE が通ってしまう
- 原因: トリガー未適用 / 関数が落ちている
- 対策: `block_client_events_mutation()` と trigger を再確認

```sql
select trigger_name, event_object_table, action_statement
from information_schema.triggers
where event_object_schema='public'
  and event_object_table='client_events';
```
