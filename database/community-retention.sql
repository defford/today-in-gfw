-- Run only on the dedicated Today in GFW project after approving retention.
-- Supabase Cron executes this database-local job daily at 03:00 UTC.
begin;
create extension if not exists pg_cron;
create index if not exists community_contributions_created_idx on public.community_contributions(created_at);
create index if not exists community_rate_limits_window_idx on public.community_rate_limits(window_start);
select cron.schedule('gfw-community-retention','0 3 * * *',$job$
  delete from public.community_contributions where created_at < now() - interval '180 days';
  delete from public.community_rate_limits where window_start < now() - interval '7 days';
$job$);
commit;
-- Verify active schedule and review cron.job_run_details after the first execution.
select jobid,jobname,schedule,active from cron.job where jobname='gfw-community-retention';
