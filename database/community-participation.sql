-- Apply only to a dedicated Today in GFW Supabase project.
begin;
create table public.community_contributions (
  id uuid primary key default gen_random_uuid(),
  receipt_hash text unique not null check (receipt_hash ~ '^[a-f0-9]{64}$'),
  prompt_id text not null check (prompt_id in ('pride','aspiration','need','capability','question')),
  response text not null check (char_length(trim(response)) between 10 and 1500),
  status text not null default 'received' check (status in ('received','reviewed','included','not_included')),
  feedback text check (char_length(feedback) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.community_rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  attempts integer not null check (attempts > 0),
  primary key (bucket,window_start)
);
alter table public.community_contributions enable row level security;
alter table public.community_rate_limits enable row level security;
revoke all on public.community_contributions, public.community_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.community_contributions, public.community_rate_limits to service_role;

create function public.community_submit(p_hash text,p_prompt text,p_response text,p_bucket text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  w timestamptz := date_trunc('hour',now());
  n integer;
begin
  -- Atomic counters; no raw IP is stored. Both limits apply to submissions.
  insert into public.community_rate_limits as r (bucket,window_start,attempts)
    values ('global',w,1) on conflict (bucket,window_start) do update set attempts=r.attempts+1 returning attempts into n;
  if n > 250 then return false; end if;
  insert into public.community_rate_limits as r (bucket,window_start,attempts)
    values (p_bucket,w,1) on conflict (bucket,window_start) do update set attempts=r.attempts+1 returning attempts into n;
  if n > 8 then return false; end if;
  insert into public.community_contributions(receipt_hash,prompt_id,response)
    values (p_hash,p_prompt,p_response);
  return true;
end; $$;
revoke all on function public.community_submit(text,text,text,text) from public, anon, authenticated;
grant execute on function public.community_submit(text,text,text,text) to service_role;
commit;
