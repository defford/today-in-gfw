-- Run only on a dedicated, empty TEST project. All changes roll back.
begin;
do $test$
declare
  test_hash text := repeat('a',64);
  test_bucket text := 'test-' || gen_random_uuid()::text;
  i integer;
begin
  if exists(select 1 from public.community_contributions) or exists(select 1 from public.community_rate_limits) then
    raise exception 'Acceptance tests require an empty test database';
  end if;
  if has_table_privilege('anon','public.community_contributions','SELECT,INSERT,UPDATE,DELETE')
     or has_table_privilege('authenticated','public.community_contributions','SELECT,INSERT,UPDATE,DELETE')
     or has_table_privilege('anon','public.community_rate_limits','SELECT,INSERT,UPDATE,DELETE')
     or has_table_privilege('authenticated','public.community_rate_limits','SELECT,INSERT,UPDATE,DELETE')
     or has_function_privilege('anon','public.community_submit(text,text,text,text)','EXECUTE')
     or has_function_privilege('authenticated','public.community_submit(text,text,text,text)','EXECUTE') then
    raise exception 'Unexpected public privilege';
  end if;
  if (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('community_contributions','community_rate_limits') and c.relrowsecurity) <> 2 then
    raise exception 'RLS not enabled on both tables';
  end if;
  if not public.community_submit(test_hash,'pride','Synthetic acceptance test response',test_bucket) then raise exception 'Submit failed'; end if;
  if not exists(select 1 from public.community_contributions where receipt_hash=test_hash and status='received') then raise exception 'Receipt status failed'; end if;
  update public.community_contributions set status='reviewed',feedback='Synthetic test',updated_at=now() where receipt_hash=test_hash;
  if not exists(select 1 from public.community_contributions where receipt_hash=test_hash and status='reviewed' and feedback='Synthetic test') then raise exception 'Review failed'; end if;
  delete from public.community_contributions where receipt_hash=test_hash;
  if exists(select 1 from public.community_contributions where receipt_hash=test_hash) then raise exception 'Withdrawal failed'; end if;
  for i in 2..8 loop
    if not public.community_submit(lpad(to_hex(i),64,'0'),'pride','Synthetic throttle test response',test_bucket) then raise exception 'Unexpected throttle'; end if;
  end loop;
  if public.community_submit(repeat('b',64),'pride','Synthetic throttle test response',test_bucket) then raise exception 'Throttle failed'; end if;
  insert into public.community_contributions(receipt_hash,prompt_id,response,created_at) values (repeat('c',64),'pride','Synthetic expired response',now()-interval '181 days');
  insert into public.community_rate_limits(bucket,window_start,attempts) values ('expired-test',now()-interval '8 days',1);
  delete from public.community_contributions where created_at < now()-interval '180 days';
  delete from public.community_rate_limits where window_start < now()-interval '7 days';
  if exists(select 1 from public.community_contributions where receipt_hash=repeat('c',64)) or exists(select 1 from public.community_rate_limits where bucket='expired-test') then raise exception 'Retention failed'; end if;
  if (select count(*) from public.community_contributions) <> 7 then raise exception 'Retention removed fresh responses'; end if;
  raise notice 'Database acceptance checks passed; rolling back synthetic rows';
end; $test$;
rollback;
