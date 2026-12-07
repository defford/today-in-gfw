# Editorial CI recovery

The release gate is unchanged: current main compatibility, reviewed exact PR diff and source evidence, successful GitHub Actions content validation, typecheck and production build, relevant additional tests, and a READY Vercel preview for the same head commit. Never treat missing, skipped or pending checks as success.

## Missing or delayed Actions runs

1. Read the current PR head SHA and base, compare against main, and inspect the Actions run list and the active `quality.yml` workflow. Check GitHub service status and repository Actions settings if no run appears. Recheck within the current run when feasible; December 7, 2026 showed that runs can arrive late.
2. If the PR trigger has not produced a run, dispatch **Editorial and build checks** from the Actions UI (or `gh workflow run quality.yml --ref <pr-head-branch>` using an authorized account). The workflow must already support `workflow_dispatch` on the default branch. The GitHub connector may not expose dispatch; in that case request the owner to use the UI. Never dispatch or run unreviewed external code.
3. Inspect the resulting workflow run and the `verify` job: Validate editorial data, Typecheck and Next.js production build must each conclude success. Match the run's head SHA to the current PR head; a successful run on main or an older head is not a substitute. A manual dispatch validates that branch's head, so ensure the head includes the current main before accepting it; if branch protection requires a PR check, satisfy that requirement as well. Failed jobs may be rerun only after diagnosing the failure; changed code requires a new run.
4. Confirm relevant extra tests and the READY Vercel preview for the exact SHA, then recheck main compatibility and merge eligibility. If any required check is missing, leave the PR open and report the exact blocker. Never bypass protections or merge on the preview alone.
5. After merge, confirm the production deployment is READY for the merged commit and assigned both `todayingfw.ca` and `today-in-gfw.vercel.app`; check rendered content separately where accessible.

## Repository owner safeguards

Protect `main` with a required pull request, the `verify` status check from GitHub Actions (select the exact observed check in the UI), and the Vercel check when available. Require branches to be up to date before merging, prohibit force pushes/deletion, and apply restrictions to administrators without bypass. Do not require human approvals solely for routine automated editorial PRs unless the owner chooses to change the existing policy. Confirm that the rules are enforced before claiming protection is active. Repository settings are not changed by this document.

No changes to public participation, privacy, the daily schedule, or source spreadsheets are authorized by CI recovery.
