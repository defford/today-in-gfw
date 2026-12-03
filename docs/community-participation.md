# P1 — Community participation: deployment and review

This is a staged implementation, not an open initiative. Do not enable submissions until all launch gates below pass. P0 PR #29 and P1 PR #30 were merged; PR #31 integrates the P1 branch into main.

## Dedicated storage
Neon project `calm-brook-99110121` (neon-byzantine-battery) is connected to Today in GFW in Vercel, on the Free plan in Northern Virginia, USA. The canonical schema in database/community-participation.sql has been applied to its empty primary database. Both tables have RLS enabled and only the database owner has direct privileges; the submit function is security invoker and not publicly executable.

Vercel has provisioned DATABASE_URL through the Neon integration. Server-only GFW_RATE_SECRET and CRON_SECRET are configured. GFW_PARTICIPATION_OPEN=false for preview and production. Never expose connection strings or secrets. Confirm isolated preview storage before enabling synthetic HTTP submissions. The database-level synthetic submission, storage, review and throttle checks passed in a rolled-back subtransaction; no synthetic rows remain. Full HTTP lifecycle tests remain required.

Set platform-level abuse protection, verify trusted forwarding headers and ensure no request bodies are captured in observability tools. The database implements atomic hourly submission limits, not a complete denial-of-service defense.

## Reviewer workflow
Use access-controlled Neon Console table editor with named authorized reviewers, MFA and least privilege. No public admin panel or shared password. Review original submissions for privacy and relevance. Do not upload raw responses to AI services. Mark the status received / reviewed / included / not_included. Feedback is visible to the holder of the private receipt: do not include third-party details, moderator-only notes or identifying material. Set updated_at on each change. Example:
```sql
update public.community_contributions
set status='reviewed', feedback='Thank you. Your perspective is being considered in our discovery.', updated_at=now()
where id='<verified-row-uuid>';
```
Use the table editor to inspect only the data necessary for review. Never export raw responses into GitHub, email, or public pages.

## Public feedback
Publish reviewed non-identifying findings at /our-future/findings using versioned editorial updates. Include publication date, source context, response count where disclosure is safe, selection bias, disagreements, evidence gaps, corrections and next steps. Do not represent voluntary contributions as town-wide consensus or publish identifiable quotes. For a contribution marked included, feedback should explain the relevant published theme and where to find the update. No synthetic counts or public raw responses.

## Retention
The approved interim retention period (December 3, 2026) is 180 days for original responses and seven days for rate counters. The initial pilot is restricted to 19+ via explicit age self-attestation (no DOB or ID collected). The authenticated /api/community-retention route and Vercel Cron configuration (daily 03:00 UTC) are committed. Vercel Cron wakes the Neon compute; database-local pg_cron is not relied upon. Verify actual production job execution, failure monitoring and backup/log policy. Do not open participation until the policy, privacy contact, reviewer responsibilities, youth participation safeguards and US hosting disclosure are approved. No live contribution collection is authorized yet.

## Acceptance test (preview only)

On an empty isolated test database, run `database/community-acceptance-test.sql` for transactional permission, RLS, submission, review, withdrawal, throttle and retention checks. It rolls back synthetic rows. For HTTP checks, use `GFW_TEST_BASE_URL=<isolated-preview-url> GFW_TEST_MODE=closed node scripts/test-community-api.mjs`; for open-mode synthetic tests additionally set `GFW_TEST_MODE=open GFW_SYNTHETIC_TEST_CONFIRMED=yes`. Use authenticated preview access where required. No resident data should be used.
1. With missing configuration or participation closed, submissions are unavailable and POST submit returns 503.
2. With dedicated test database and flag true, submit a synthetic response; confirm receipt and exactly one database row. No raw receipt is stored.
3. Verify invalid prompt, absent consent, missing or false adult confirmation, honeypot, short/oversized responses and malformed/oversized requests are rejected.
4. Confirm wrong receipt returns 404; valid receipt only exposes status, feedback and updated time, never original response. Confirm raw tables and RPC are inaccessible with non-owner database roles.
5. Modify test row status and feedback; verify the resident sees the update.
6. Withdraw via receipt; confirm row removal and subsequent lookup returns 404.
7. Test concurrent submissions, hourly limit, proxy header and abuse defenses. Verify no secrets or private responses appear in client bundle, logs, URL or public findings.
8. Test phone and desktop, keyboard navigation, focus, error announcements and receipt saving. Test typecheck, build and existing content validation.
9. Verify privacy contact, reviewer access, retention cleanup, backup policy, weekly public reporting cadence and approved opening dates. Only then enable live submissions.

The public findings page starts with an honest empty state; updates are manual editorial work in P1. P2 will integrate reviewed knowledge, not automatically ingest raw contributions.
