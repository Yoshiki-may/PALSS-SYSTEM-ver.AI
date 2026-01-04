-- AI Portal Guards (SSOT Gate)
-- Purpose: prevent invalid active portals at the DB layer.

alter table public.client_ai_portals
  add constraint client_ai_portals_token_plain_required
  check (revoked_at is not null or submission_count > 0 or token_plain is not null);

alter table public.client_ai_portals
  add constraint client_ai_portals_max_submissions_one
  check (max_submissions = 1);

alter table public.client_ai_portals
  add constraint client_ai_portals_used_requires_last_used_at
  check (submission_count = 0 or last_used_at is not null);

create unique index if not exists client_ai_portals_active_unique
  on public.client_ai_portals (client_id)
  where revoked_at is null and submission_count = 0;
