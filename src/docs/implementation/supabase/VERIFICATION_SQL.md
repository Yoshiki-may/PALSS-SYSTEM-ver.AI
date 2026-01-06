# Verification SQL — AI Portal / SSOT Gate
Last updated: 2025-12-31

目的: 定常運用の検証SQLを1セットに統合する。

---

## 1) Portals
```sql
select id, client_id, issued_at, expires_at, submission_count, revoked_at, last_used_at
from public.client_ai_portals
order by issued_at desc
limit 5;
```

## 2) Submissions
```sql
select id, portal_id, client_id, created_at
from public.client_ai_submissions
order by created_at desc
limit 5;
```

## 3) Events
```sql
select id, client_id, type, created_at, payload
from public.client_events
where type in ('hearing-completed','stage-changed')
order by created_at desc
limit 10;
```

## 4) Clients.stage
```sql
select id, stage, updated_at
from public.clients
order by updated_at desc
limit 5;
```
