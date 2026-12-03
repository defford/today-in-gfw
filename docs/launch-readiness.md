# P3 — Launch readiness (December 3, 2026)

Public contributions remain closed. This is a launch audit, not launch authorization.

## Verified
- P0/P1/P2 deployed; PRs #31, #32, #33 merged. Main P2 production deployment READY.
- Ten primary pages returned HTTP 200 (home, charter, initiative, knowledge index, housing and civic-life topics, tracker, journal, privacy, findings). Unauthenticated retention endpoint returned HTTP 401.
- Prior P1 database synthetic tests and closed-mode live smoke tests passed; full open-mode browser/API tests were not performed.
- Both scheduled engines updated with P2 handoff protocol, existing schedules and publication boundaries preserved. Confirm their first subsequent run follows the protocol.
- Official December 1 election result verified and correction prepared; November 25 tourism-commercial proposal has a December 4 comment deadline and is separate from the residential amendment. These editorial updates require successful CI, preview and production verification.

## Launch acceptance gates
| Gate | Status / required action |
|---|---|
| Clear purpose | Mission, charter and first initiative visible; test comprehension with residents. |
| Practical local value | Calendar, briefing, case tracker and knowledge base exist. Recheck overdue housing/infrastructure cases, current registry freshness and deadlines. |
| Under-one-minute contribution | Form implemented, closed; conduct real timed tests with synthetic data in isolated preview. |
| Feedback loop | Receipt lookup and withdrawal implemented; test complete open-mode lifecycle and reviewer workflow. |
| Initiative | 90-day plan exists; choose launch date only after other gates pass. |
| Accountability/privacy | Assign responsible human reviewer and public privacy contact, approve retention, backup/log policy, youth safeguards and escalation procedures. Verify abuse limits. |
| Small resident pilot | Outstanding; invite a small diverse group once test environment and safeguards are approved. |
| Operational capacity | Confirm moderator coverage, response expectations, weekly public synthesis and backup coverage. |
| Retention | Verify first authorized scheduled cleanup and monitoring; no real data should be collected before approval. |

## Proposed initial operating approach
- A small, invitation-only adult pilot first; do not treat children as eligible without an agreed age-appropriate process.
- Responsible human owner and privacy contact must be explicitly designated, using a functioning role mailbox or another agreed channel. Do not invent or publish a personal address.
- Review contributions for relevance, safety and identifiers; keep raw data private, publish only reviewed non-identifying findings. Provide receipt feedback without other residents' details.
- Propose weekly progress summaries and report uncertainties, selection bias and corrections; do not promise response times until staffing is confirmed.
- Keep GFW_PARTICIPATION_OPEN=false until approval, testing and verified operational readiness. Do not use an unisolated preview database to test open submission mode.

## Remaining evidence
Housing and highway source reviews are not fully resolved; no new approval/award is inferred. The knowledge pages show due review dates. Calendar-source freshness and mobile/keyboard/assisted-user testing still need verification. No launch date has been selected and no claim of representative community views has been made.
