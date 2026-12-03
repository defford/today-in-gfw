-- Retention is invoked by authenticated Vercel Cron (03:00 UTC), not pg_cron:
-- Neon computes may suspend when idle. Do not run this manually against production
-- without reviewing the approved retention policy.
begin;
delete from public.community_contributions where created_at < now() - interval '180 days';
delete from public.community_rate_limits where window_start < now() - interval '7 days';
commit;
