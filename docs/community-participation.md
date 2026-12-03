# P1 — Community participation: deployment and review

This is a staged implementation, not an open initiative. Do not enable submissions until all launch gates below pass. P0 PR #29 and P1 PR #30 were merged; PR #31 integrates the P1 branch into main.

## Dedicated storage
Use a dedicated Today in GFW Supabase project (not another community organization's database). Apply database/community-participation.sql through the SQL editor to a new project. The public and authenticated roles have no table access or function execution; only the server-side service role can access records. Verify grants and RLS with test requests before deployment. No new paid resource has been provisioned.

Configure server-only environment variables in the hosting project:
- GFW_SUPABASE_URL: dedicated project's HTTPS URL.
- GFW_SUPABASE_SERVICE_ROLE_KEY: legacy service_role JWT key; never expose in browser or logs.
- GFW_RATE_SECRET: randomly generated secret of at least 32 characters.
- GFW_PARTICIPATION_OPEN: false by default; set true only after approval and operational checks.

Separate preview/test credentials from production. Use synthetic submissions only during testing. Rotate credentials if exposed. Set platform-level rate limiting / bot protection for the API, verify trusted forwarding headers, and ensure no request bodies are captured in observability tools. The database implements atomic hourly submission limits; this is not a complete denial-of-service defense.

## Reviewer workflow
Use access-controlled Supabase Dashboard table editor with named authorized reviewers, MFA and least privilege. No public admin panel or shared password. Review original submissions for privacy and relevance. Do not upload raw responses to AI services. Mark the status received / reviewed / included / not_included. Feedback is visible to the holder of the private receipt: do not include third-party details, moderator-only notes or identifying material. Set updated_at on each change. Example:
```sql
update public.community_contributions
set status='reviewed', feedback='Thank you. Your perspective is being considered in our discovery.', updated_at=now()
where id='<verified-row-uuid>';
```
Use the table editor to inspect only the data necessary for review. Never export raw responses into GitHub, email, or public pages.

## Public feedback
Publish reviewed non-identifying findings at /our-future/findings using versioned editorial updates. Include publication date, source context, response count where disclosure is safe, selection bias, disagreements, evidence gaps, corrections and next steps. Do not represent voluntary contributions as town-wide consensus or publish identifiable quotes. For a contribution marked included, feedback should explain the relevant published theme and where to find the update. No synthetic counts or public raw responses.

## Retention
Before opening, appoint a privacy contact and publish the contact and approved retention policy. Configure and verify scheduled cleanup (daily) for originals older than 180 days and rate counters older than seven days; ensure backups and logs align with the approved policy. Proposed SQL:
```sql
delete from public.community_contributions where created_at < now() - interval '180 days';
delete from public.community_rate_limits where window_start < now() - interval '7 days';
```
Review the actual hosting/data residency, provider processing, youth participation, access and incident procedures before public collection. Executable scheduling SQL is available in `database/community-retention.sql`; apply only after the retention policy is approved, and verify the scheduled job and its run history. No retention automation has been installed in a hosted database yet.

## Acceptance test (preview only)

On an empty isolated test database, run `database/community-acceptance-test.sql` for transactional permission, RLS, submission, review, withdrawal, throttle and retention checks. It rolls back synthetic rows. For HTTP checks, use `GFW_TEST_BASE_URL=<isolated-preview-url> GFW_TEST_MODE=closed node scripts/test-community-api.mjs`; for open-mode synthetic tests additionally set `GFW_TEST_MODE=open GFW_SYNTHETIC_TEST_CONFIRMED=yes`. Use authenticated preview access where required. No resident data should be used.
1. With missing configuration or participation closed, submissions are unavailable and POST submit returns 503.
2. With dedicated test database and flag true, submit a synthetic response; confirm receipt and exactly one database row. No raw receipt is stored.
3. Verify invalid prompt, absent consent, honeypot, short/oversized responses and malformed/oversized requests are rejected.
4. Confirm wrong receipt returns 404; valid receipt only exposes status, feedback and updated time, never original response. Confirm raw tables and RPC are inaccessible with anon and authenticated keys.
5. Modify test row status and feedback; verify the resident sees the update.
6. Withdraw via receipt; confirm row removal and subsequent lookup returns 404.
7. Test concurrent submissions, hourly limit, proxy header and abuse defenses. Verify no secrets or private responses appear in client bundle, logs, URL or public findings.
8. Test phone and desktop, keyboard navigation, focus, error announcements and receipt saving. Test typecheck, build and existing content validation.
9. Verify privacy contact, reviewer access, retention cleanup, backup policy, weekly public reporting cadence and approved opening dates. Only then enable live submissions.

The public findings page starts with an honest empty state; updates are manual editorial work in P1. P2 will integrate reviewed knowledge, not automatically ingest raw contributions.
