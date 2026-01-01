# Client Context Bundle v1（AI向け）
最終更新: 2025-12-31

目的：AIがクライアント理解に必要な “文脈の束” をSSOTから取得する仕様。

---

## 1. Bundle JSON（標準形）
```json
{
  "client": {},
  "owners": {
    "sales": {"id":"uuid","name":"string?"},
    "direction": {"id":"uuid","name":"string?"}
  },
  "current_stage": "lead",
  "events": [
    {"id":"uuid","type":"stage-changed","actor_id":"uuid","created_at":"ts","payload":{}}
  ],
  "meta": {"org_id":"uuid","updated_at":"ts"}
}
```

---

## 2. 取得順序（安定運用）
1. clients（1行）
2. members（owners: sales/direction）
3. client_events（最新N件）

---

## 3. SQL例（検証用）
```sql
-- :client_id に '91a4fd11-909b-4370-b34e-5b59e52fc0fe' などを入れる
select jsonb_build_object(
  'client', (select row_to_json(c) from public.clients c where c.id = :client_id::uuid),
  'current_stage', (select stage::text from public.clients where id = :client_id::uuid),
  'events', (
    select coalesce(jsonb_agg(row_to_json(e) order by e.created_at desc), '[]'::jsonb)
    from (
      select id, type::text as type, actor_id, created_at, payload, org_id
      from public.client_events
      where client_id = :client_id::uuid
      order by created_at desc
      limit 50
    ) e
  ),
  'meta', (
    select jsonb_build_object('org_id', org_id, 'updated_at', updated_at)
    from public.clients where id = :client_id::uuid
  )
) as bundle;
```
SQL例は未実行（TODO: paste logs）

---

## 4. Supabase SDK 例（擬似コード）
```ts
const { data: client } = await supabase
  .from('clients')
  .select('*')
  .eq('id', clientId)
  .single();

const { data: events } = await supabase
  .from('client_events')
  .select('id,type,actor_id,created_at,payload,org_id')
  .eq('client_id', clientId)
  .order('created_at', { ascending: false })
  .limit(50);

const { data: owners } = await supabase
  .from('members')
  .select('id,role')
  .in('id', [client.sales_rep_id, client.direction_rep_id].filter(Boolean));

const bundle = {
  client,
  owners: {
    sales: owners?.find(m => m.id === client.sales_rep_id) ?? null,
    direction: owners?.find(m => m.id === client.direction_rep_id) ?? null,
  },
  current_stage: client.stage,
  events: events ?? [],
  meta: { org_id: client.org_id, updated_at: client.updated_at },
};
```

---

## 5. 安定キー（事故防止）
- client.id（UUID）を主キー
- eventsは `id` と `created_at` をセットで扱う
- stageは `clients.stage` を正とし、履歴は補助

---

## 6. 権限/運用注意
- AIが読む権限は専用 “AI reader” を推奨（service_role直持ちは避ける）
- Directionは任命済みのみ見える（RLS）
