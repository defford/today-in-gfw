# P2 — Collective community intelligence
## Purpose
Maintain a living, public, source-linked understanding of Grand Falls-Windsor: what has been documented, what we infer, what residents experience, where views differ, and what we still need to investigate. Never assert that editorial conclusions represent the town's consensus.

## Canonical records
- Private Prosperity Engine: the existing civic intelligence spreadsheet remains the canonical research/opportunity queue. Do not replicate it wholesale into the public repository.
- Public daily briefing: data/stories.json. Time-sensitive public notices and useful context; archive or correct expired actions.
- Public civic tracker: data/civic-issues.json. Verified case stages, known facts, open questions, source dates and revision history.
- Research journal: data/perspectives.json. Sourced arguments, evidence, interpretation, limitations, questions and revision log.
- Public topic index: data/knowledge-topics.json. Stable topic IDs, household implications, essay/case references and investigable questions. Link to existing records instead of copying text or inventing new facts. Every essay and tracked case must map to at least one topic.
- Private P1 contributions: Neon. Only authorized reviewers may read them. Never export raw responses, receipts, hashes, feedback, personal details or rate-limit buckets to the public GitHub repository, AI tools or public sheet.
- Reviewed public synthesis: data/community-findings.json. Only deliberately approved, non-identifying findings with methods, limitations, differences, open questions, next steps and revision history. Empty until sufficient reviewed evidence exists. The findings page and topic pages read this same file.

## Daily handoff: research to publication
1. Prosperity Engine records candidate evidence and opportunities in its existing private ledger, including source URL, event date, check date, affected households, uncertainty, plausible benefits/costs, relevant topic ID and next verification step. Distinguish leads from facts. Do not treat announcements as completed outcomes.
2. Editorial Engine reviews the public source independently, checks the latest repository state and selects the appropriate existing record to revise or creates a new record when warranted. Preserve actual source-check dates, and explain consequential changes in the existing logs. Check overdue cases and expired calls to action before publishing fresh material.
3. Update the topic index only when relationships or research questions genuinely change; keep IDs stable. Never manufacture a daily update or resident agreement. Public findings require human privacy/editorial review, not automatic publication.
4. Run npm run validate:content and npm run typecheck; ensure build succeeds. Submit public editorial changes through the existing review/merge policy; retain the previously authorized automatic event refresh as a separate process.
5. On each run, report new evidence, what changed in the shared understanding, unresolved questions and any action required. Keep the two engines complementary rather than duplicating research.

## Resident synthesis workflow
The initial initiative remains closed. When launch safeguards are approved, authorized moderators can review private contributions and manually write a non-identifying aggregate summary. Do not use raw text in AI services. Avoid small groups or combinations of details that identify individuals; do not publish identifiable quotations. Explain how responses were collected, scope, coverage gaps, possible selection bias and conflicting views. Counts, if safely disclosed, refer to submissions, not necessarily unique residents. A finding is not a vote or official decision.

A public finding has this shape (illustrative schema, not a real finding):
- id: stable slug; topic: existing topic slug
- title, summary: non-identifying synthesis
- published, updated: ISO dates
- methodology, limitations: explicit text
- commonGround, differences, questions, nextSteps: text arrays; empty means not established
- sources: array of {label,url} for verified public context; may be empty for a reviewed resident synthesis
- revisions: array of {date,note}; updated date must have a revision

Keep review status private. Update a resident's receipt feedback with the relevant published theme if included; do not identify other residents. Withdrawal removes original responses subject to the published policy; review whether a published synthesis needs correction. Do not claim that retention or public collection safeguards have passed before they actually have.

## Launch gates and limitations
This phase introduces a structured, navigable knowledge base, not an AI chatbot or automated community consensus detector. It reads only public repository data and has no database dependency. No citizen submission opening, privacy changes, raw data ingestion or new paid infrastructure. Review topic labels and household implications with residents over time. Source dates are inherited from existing records and are not newly verified in this implementation; overdue case checks are visible. Research engine and editorial engine schedule changes require separately verified access to their saved prompts. Until then, this document is the canonical handoff proposal.
