# AI Portal Token — DB/RPC（SSOT Gate）
Last updated: 2025-12-31

目的: AIヒアリングURLを token 方式（1回のみ / 7日 / 再発行）で発行し、append-only な監査ログを残す。

---

## 定常仕様（SSOT Gate）

### 適用SQL（Supabase SQL Editor）
```sql
create extension if not exists "pgcrypto";

create table if not exists public.client_ai_portals (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null,
  token_hash text not null unique,
  token_plain text,
  submission_count int not null default 0,
  max_submissions int not null default 1,
  revoked_at timestamptz,
  last_used_at timestamptz,
  created_by uuid,
  constraint client_ai_portals_max_submissions_one check (max_submissions = 1)
);

create index if not exists client_ai_portals_client_id_idx
  on public.client_ai_portals (client_id);

create table if not exists public.client_ai_submissions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs(id) on delete cascade,
  portal_id uuid not null references public.client_ai_portals(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  respondent jsonb,
  payload jsonb not null,
  created_at timestamptz not null default now()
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
  v_issued_at timestamptz;
  v_org_id uuid;
begin
  if not can_access_client(p_client_id) then
    raise exception 'permission denied';
  end if;

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  v_hash := encode(extensions.digest(v_token, 'sha256'), 'hex');
  v_issued_at := now();
  v_expires_at := now() + interval '7 days';

  insert into public.client_ai_portals (
    org_id, client_id, issued_at, expires_at, token_hash, token_plain, created_by
  ) values (
    (select org_id from public.clients where id = p_client_id),
    p_client_id, v_issued_at, v_expires_at, v_hash, v_token, auth.uid()
  )
  returning id into v_portal_id;

  update public.clients
  set stage = 'ai-url-issued'
  where id = p_client_id
    and stage is distinct from 'ai-url-issued';

  insert into public.client_events (client_id, org_id, type, actor_id, payload)
  select c.id, c.org_id, 'ai-url-issued'::public.client_event_type, auth.uid(),
         jsonb_build_object('v', 1, 'portal_id', v_portal_id, 'issued_at', v_issued_at, 'expires_at', v_expires_at)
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
  v_issued_at timestamptz;
begin
  if not can_access_client(p_client_id) then
    raise exception 'permission denied';
  end if;

  update public.client_ai_portals
  set revoked_at = now()
  where client_id = p_client_id
    and revoked_at is null
    and expires_at > now();

  update public.client_ai_portals
  set revoked_at = now()
  where client_id = p_client_id
    and revoked_at is null
    and expires_at <= now();

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  v_hash := encode(extensions.digest(v_token, 'sha256'), 'hex');
  v_issued_at := now();
  v_expires_at := now() + interval '7 days';

  insert into public.client_ai_portals (
    org_id, client_id, issued_at, expires_at, token_hash, token_plain, created_by
  ) values (
    (select org_id from public.clients where id = p_client_id),
    p_client_id, v_issued_at, v_expires_at, v_hash, v_token, auth.uid()
  )
  returning id into v_portal_id;

  update public.clients
  set stage = 'ai-url-issued'
  where id = p_client_id
    and stage is distinct from 'ai-url-issued';

  insert into public.client_events (client_id, org_id, type, actor_id, payload)
  select c.id, c.org_id, 'ai-url-issued'::public.client_event_type, auth.uid(),
         jsonb_build_object('v', 1, 'portal_id', v_portal_id, 'issued_at', v_issued_at, 'expires_at', v_expires_at, 'reissue', true)
  from public.clients c
  where c.id = p_client_id;

  return query select v_token, v_portal_id, v_expires_at;
end;
$$;

create or replace function public.rpc_get_active_ai_portal(p_client_id uuid)
returns table(token_plain text, issued_at timestamptz, expires_at timestamptz, submission_count int, revoked_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not can_access_client(p_client_id) then
    raise exception 'permission denied';
  end if;

  return query
  select token_plain, issued_at, expires_at, submission_count, revoked_at
  from public.client_ai_portals
  where client_id = p_client_id
    and revoked_at is null
    and expires_at > now()
  order by created_at desc
  limit 1;
end;
$$;
```

---

### ガードSQL（必須）
- `src/docs/implementation/ai-portal/AI_PORTAL_GUARDS.sql`

---

### 検証SQL（実行後の確認）
```sql
select id, client_id, issued_at, expires_at, submission_count, revoked_at, last_used_at
from public.client_ai_portals
order by issued_at desc
limit 5;

select id, portal_id, client_id, created_at
from public.client_ai_submissions
order by created_at desc
limit 5;

select id, client_id, type, created_at, payload
from public.client_events
where type in ('hearing-completed','stage-changed')
order by created_at desc
limit 5;

select id, stage, updated_at
from public.clients
order by updated_at desc
limit 5;
```

---

### Edge Function 定常処理（ai-hearing-submit）
以下は成功時に portalを1回消費し、`clients.stage` を `hearing-completed` へ更新し、監査として `stage-changed` を追加する差分例。

```ts
// success path (excerpt)
// 1) fetch client
const { data: client, error: clientError } = await supabaseAdmin
  .from('clients')
  .select('id, org_id, stage')
  .eq('id', clientId)
  .single();
if (clientError) throw clientError;

// 2) claim portal (submission_count=0)
const { data: portal, error: claimError } = await supabaseAdmin
  .from('client_ai_portals')
  .update({ submission_count: 1, last_used_at: new Date().toISOString() })
  .eq('id', portalId)
  .eq('submission_count', 0)
  .select('id, client_id')
  .single();
if (claimError) throw claimError;

// 3) insert submission (payload v1)
const { error: submissionError } = await supabaseAdmin
  .from('client_ai_submissions')
  .insert({
    org_id: client.org_id,
    portal_id: portalId,
    client_id: clientId,
    respondent,
    payload,
    created_at: new Date().toISOString(),
  });
if (submissionError) throw submissionError;

// 4) update stage + audit

if (client.stage !== 'hearing-completed') {
  const { error: updateError } = await supabaseAdmin
    .from('clients')
    .update({ stage: 'hearing-completed' })
    .eq('id', clientId);
  if (updateError) throw updateError;

  const { error: eventError } = await supabaseAdmin
    .from('client_events')
    .insert({
      client_id: client.id,
      org_id: client.org_id,
      type: 'stage-changed',
      actor_id: null,
      payload: {
        v: 1,
        source: 'anonymous',
        portal_id: portalId,
        from_stage: client.stage,
        to_stage: 'hearing-completed',
        reason: 'hearing submitted',
      },
    });
  if (eventError) throw eventError;
}
```

---

### バックフィルSQL（既存データ整合）
hearing-completed イベントがある client の `clients.stage` を揃える。
※最小差分のため監査イベントは省略してよい。

```sql
update public.clients c
set stage = 'hearing-completed'
where c.stage is distinct from 'hearing-completed'
  and exists (
    select 1
    from public.client_events e
    where e.client_id = c.id
      and e.type = 'hearing-completed'
  );
```

---

### 運用メモ
- token は平文保存せず、DBには sha256 hash を保存する。
- token_plain は再表示要件のため保存するが、取得は RPC 経由のみ（直SELECT禁止）。
- 回答は Edge Function（service_role）経由で client_ai_submissions に保存する。
- Edge Function 成功時に `clients.stage='hearing-completed'` を更新し、`stage-changed` を append する。
- Edge Function は Verify JWT OFF（token認可）を前提とする。
- 契約後ログイン運用へ移行するため、将来 `clients.linked_client_user_id` を利用する前提で設計する。
- 公開URL `/hearing?token=...` はクライアント向け最小レイアウトで表示し、token が無い場合はエラー表示とする。
- 本番は `VITE_PUBLIC_APP_URL=https://d1f764cjfvq2kz.cloudfront.net` を必須とする（未設定なら発行不可）。
- CloudFront/S3 の SPA ルーティングは `/hearing` を index.html へリライトする設定が必要。
- token_hash 衝突時は再生成する設計とする（RPC内で再生成ループを許容）。

---

## ワンタイム移行（ARCHIVE）
このブロックは履歴目的のため別ファイルに隔離した。
`src/docs/implementation/ai-portal/AI_PORTAL_MIGRATION_ONE_TIME.md` を参照。
