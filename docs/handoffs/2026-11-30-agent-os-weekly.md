# Weekly Agent OS run (2026-11-30)

Agent: Claude Code (scheduled cloud routine) · Commits: agent-os bd302d1..HEAD, exp/S58-before-setup-counts 7ce47ce, 657d9bd · PR: #177 (S58), #95 (agent-os, updated) · Status: in progress (waiting on founder)

## Outcome
33 people joined 23-30 Nov (68 in all) and none reached setup. Before that, most did. Support-triage and the analyst made this S58, the one P1. PR #177 adds "Before setup" counts and stops the public counts file printing 1 to 4. Marketing, clubs and outreach plans are drafted and reviewed; nothing was sent.

## Decisions
- S58 replaces E6 as NEXT. E6 goes back to idea; its under-5 fix moved into #177, and its marker gets rebuilt from main later (support-triage and analyst).
- Wexford Blazers `paused` until the week of 4 Jan 2027, by the pipeline's own 30 Nov rule (club-growth).
- STATUS PR not self-merged: this run's instructions forbid merging anything. The founder says `merge <n>` for it.

## Where things are
- `docs/agent-os/reports/2026-11-30-support.md`, `2026-11-30-activation.md`, `2026-11-30-safety-drafts.md`: the week's findings
- `docs/agent-os/qa/2026-11-30-qa.md`: signed-out QA (11 of 12 pass; S41 demo bug still open)
- `docs/agent-os/marketing/2026-11-30-plan.md`, `2026-11-30-play-store-listing.md`: marketing plan and the S47 draft
- `docs/agent-os/clubs/2026-11-30-clubs.md`, `docs/agent-os/outreach/2026-11-30-outreach.md`: drafts, reviewed by marketing and safety
- `docs/agent-os/backlog.md` S58: founder SQL, decision line, safety verdict, founder checklist

## Status changes
- Closed: none
- Opened: S58, S59 (updated S11, S42, S44, S47)

## Gotchas
- safety-reviewer failed to start once because `origin/HEAD` was unset in the fresh clone. Fixed with `git remote set-head origin main`.
- No Vercel or Sentry tools in the cloud run, so live errors were not checked this week.
