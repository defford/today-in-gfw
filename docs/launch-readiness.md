# P3 — Launch readiness (December 3, 2026)

Public contributions remain closed. This is a launch audit, not launch authorization.

## Verified
- P0/P1/P2 deployed; PRs #31, #32, #33 merged. Main P2 production deployment READY.
- Ten primary pages returned HTTP 200 (home, charter, initiative, knowledge index, housing and civic-life topics, tracker, journal, privacy, findings). Unauthenticated retention endpoint returned HTTP 401.
- P1 database synthetic tests and closed-mode live smoke tests passed. The isolated open-mode HTTP acceptance test also passed (Vercel deployment dpl_5qv4WLDw2z1sNaFwBGMr1bxE1GLR). Interactive browser/accessibility and timed human tests remain outstanding.
- The site owner explicitly accepted the interim responsible operator/moderator role; the dedicated hello@todayingfw.ca mailbox was confirmed working in both directions by the owner on December 3, 2026.
- Both scheduled engines updated with P2 handoff protocol, existing schedules and publication boundaries preserved. Confirm their first subsequent run follows the protocol.
- Official December 1 election result verified and correction prepared; November 25 tourism-commercial proposal has a December 4 comment deadline and is separate from the residential amendment. These editorial updates require successful CI, preview and production verification.

- Interim policies approved by the responsible operator on December 3, 2026: 19+ initial pilot (self-attestation; no DOB or identification collection), 180-day original contribution retention and seven-day rate-limit record retention. Implementation and testing do not authorize opening collection.

## Launch acceptance gates
| Gate | Status / required action |
|---|---|
| Clear purpose | Mission, charter and first initiative visible; test comprehension with residents. |
| Practical local value | Calendar, briefing, case tracker and knowledge base exist. Recheck overdue housing/infrastructure cases, current registry freshness and deadlines. |
| Under-one-minute contribution | Form implemented, closed; conduct real timed tests with synthetic data in isolated preview. |
| Feedback loop | Isolated HTTP receipt/review/withdraw lifecycle passed; verify human reviewer workflow in pilot. |
| Initiative | 90-day plan exists; choose launch date only after other gates pass. |
| Accountability/privacy | Primary human reviewer and public role mailbox confirmed; interim 19+ and retention policies approved; verify enforcement, backup/log policy, escalation procedures and abuse limits. |
| Small resident pilot | Outstanding; invite a small diverse group once test environment and safeguards are approved. |
| Operational capacity | Primary moderator assigned; confirm response expectations, weekly public synthesis and backup coverage. |
| Retention | Verify first authorized scheduled cleanup and monitoring; no real data should be collected before approval. |

## Proposed initial operating approach
- A small, invitation-only pilot for residents 19+; approved interim policy. Do not admit minors without a separately agreed age-appropriate process.
- Interim operator/moderator confirmed; hello@todayingfw.ca is the designated role mailbox, with two-way email tested by the owner. Do not publish a personal address.
- Review contributions for relevance, safety and identifiers; keep raw data private, publish only reviewed non-identifying findings. Provide receipt feedback without other residents' details.
- Propose weekly progress summaries and report uncertainties, selection bias and corrections; do not promise response times until staffing is confirmed.
- Keep GFW_PARTICIPATION_OPEN=false until approval, testing and verified operational readiness. Do not use an unisolated preview database to test open submission mode.

## Remaining evidence
Housing and highway source reviews are not fully resolved; no new approval/award is inferred. The knowledge pages show due review dates. Calendar-source freshness and mobile/keyboard/assisted-user testing still need verification. No launch date has been selected and no claim of representative community views has been made.

## December 3 security and operational update
- Vercel WAF active rule `rule_gfw_participation_api_burst_protection_65Sz4F` limits /api/community and /api/moderator to 60 requests per IP per minute. No paid upgrade. Retention and public pages excluded. Live threshold behavior still needs a controlled synthetic test.
- Neon project setting history_retention_seconds=21600 (six hours), verified directly. Do not create copies of real contributions in test branches, exports, email or logs. Restore procedures must reapply expired-record cleanup and reconcile withdrawals before reopening; provider-level backup/log handling remains subject to review.
- Added durable, aggregate-only retention success record; scheduled success remains unverified until actual cron execution. No raw response logging.
- Moderator workspace is disabled unless a strong owner-configured server-only credential exists in production. The current design serves one authorized operator, not a multi-user governance system. See docs/moderator-operations.md. Never share the credential or expose it in chat, client code, logs or GitHub.

## Moderator authentication change
- Operator requested Google sign-in rather than a memorized password. The replacement uses OAuth authorization code + PKCE, state and nonce checks, signed Google ID token verification, exact verified-email allowlist, one-hour secure session, and no password fallback. Google client configuration and actual owner sign-in are still required. Do not open contributions.
