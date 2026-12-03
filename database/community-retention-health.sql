-- Additive migration; no resident rows are read or deleted.
create table if not exists public.community_retention_health (
 singleton boolean primary key default true check(singleton),
 last_success_at timestamptz not null,
 contributions_removed integer not null check(contributions_removed>=0),
 rate_records_removed integer not null check(rate_records_removed>=0)
);
alter table public.community_retention_health enable row level security;
revoke all on public.community_retention_health from public;
