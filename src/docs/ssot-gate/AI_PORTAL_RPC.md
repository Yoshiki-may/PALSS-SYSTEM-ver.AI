# AI Portal Token — DB/RPC（SSOT Gate）
Last updated: 2025-12-31

目的: AIヒアリングURLを token 方式（1回のみ / 7日 / 再発行）で発行し、append-only な監査ログを残す。

---

## 適用SQL（Supabase SQL Editor）
```sql
create extension if not exists "pgcrypto";

create table if not exists public.client_ai_portals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  submission_count int not null default 0,
  max_submissions int not null default 1,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid
);

create index if not exists client_ai_portals_client_id_idx
  on public.client_ai_portals (client_id);

create table if not exists public.client_ai_submissions (
  id uuid primary key default gen_random_uuid(),
  portal_id uuid not null references public.client_ai_portals(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  payload jsonb not null,
  submitted_at timestamptz not null default now()
);

create index if not exists client_ai_submissions_client_id_idx
  on public.client_ai_submissions (client_id);

create or replace function public.rpc_issue_ai_portal(p_client_id uuid)
returns table(token text, portal_id uuid, expires_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_token text;
  v_hash text;
  v_portal_id uuid;
  v_expires_at timestamptz;
begin
  v_token := encode(gen_random_bytes(32), 'hex');
  v_hash := encode(digest(v_token, 'sha256'), 'hex');
  v_expires_at := now() + interval '7 days';

  insert into public.client_ai_portals (
    client_id, token_hash, expires_at, created_by
  ) values (
    p_client_id, v_hash, v_expires_at, auth.uid()
  )
  returning id into v_portal_id;

  insert into public.client_events (client_id, org_id, type, actor_id, payload)
  select c.id, c.org_id, 'ai-url-issued'::public.client_event_type, auth.uid(),
         jsonb_build_object('v', 1, 'portal_id', v_portal_id, 'expires_at', v_expires_at)
  from public.clients c
  where c.id = p_client_id;

  return query select v_token, v_portal_id, v_expires_at;
end;
$$;

create or replace function public.rpc_reissue_ai_portal(p_client_id uuid)
returns table(token text, portal_id uuid, expires_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_token text;
  v_hash text;
  v_portal_id uuid;
  v_expires_at timestamptz;
begin
  update public.client_ai_portals
  set revoked_at = now()
  where client_id = p_client_id
    and revoked_at is null
    and expires_at > now();

  v_token := encode(gen_random_bytes(32), 'hex');
  v_hash := encode(digest(v_token, 'sha256'), 'hex');
  v_expires_at := now() + interval '7 days';

  insert into public.client_ai_portals (
    client_id, token_hash, expires_at, created_by
  ) values (
    p_client_id, v_hash, v_expires_at, auth.uid()
  )
  returning id into v_portal_id;

  insert into public.client_events (client_id, org_id, type, actor_id, payload)
  select c.id, c.org_id, 'ai-url-issued'::public.client_event_type, auth.uid(),
         jsonb_build_object('v', 1, 'portal_id', v_portal_id, 'expires_at', v_expires_at, 'reissue', true)
  from public.clients c
  where c.id = p_client_id;

  return query select v_token, v_portal_id, v_expires_at;
end;
$$;
```

---

## 検証SQL（実行後の確認）
```sql
select id, client_id, expires_at, submission_count, revoked_at, created_at
from public.client_ai_portals
order by created_at desc
limit 5;

select id, portal_id, client_id, submitted_at
from public.client_ai_submissions
order by submitted_at desc
limit 5;

select id, client_id, type, created_at, payload
from public.client_events
where type = 'hearing-completed'
order by created_at desc
limit 5;
```

---

## 運用メモ
- token は平文保存せず、DBには sha256 hash を保存する。
- 回答は Edge Function（service_role）経由で client_ai_submissions に保存する。
- 契約後ログイン運用へ移行するため、将来 `clients.linked_client_user_id` を利用する前提で設計する。
- 公開URL `/hearing?token=...` はクライアント向け最小レイアウトで表示し、token が無い場合はエラー表示とする。
