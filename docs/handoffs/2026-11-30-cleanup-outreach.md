# Old items closed, credits and transfer check, E0 message (2026-11-30)

Agent: Claude Code, Opus 5.5 · Commits: #179, #180, #181, #182 · PR: #179 (code), #180-#182 (STATUS) · Status: shipped

## Outcome
Looked at Hoop Addicts (a pickup-game finder) and decided not to copy it. Cleared a batch of old
STATUS items, found the last rim-detector dataset, recorded the Data Privacy Framework check, dropped
the age-bracket backup table, and wrote the founder's E0 outreach message.

## Decisions
- Hoop Addicts (strangers meeting by location, paid runs) is not brought in: it breaks Deadeye's
  13+ rules (no location data, no private contact, R3 in the DPIA). Coach-scheduled "team runs"
  were also turned down for now: no club is using Deadeye yet (founder agreed).
- S48 yes: the 60-second makes video uses the 18 Nov footage; no court needed (founder).
- S51 moves to the first day the founder can get to a court (no court for a few days).
- S41 "blur my face" dropped (founder).
- S15 Sentry closed: Deadeye already logs its own crashes (`app_errors`, /admin/errors, weekly
  counts). The old STATUS reason was wrong. Consider a new-crash email at the Play Store launch;
  the reminder is in the S3 row (founder).
- My opinions, given and not yet acted on: S43 wait until an online-community route is used; S19
  park until a club trial; S32 skip.

## Where things are
- `ml/rim-detector/ATTRIBUTION.md`, `/privacy#credits`: 4th dataset is "Basketball Hoop" by
  rishaan-mehta, https://universe.roboflow.com/rishaan-mehta/basketball-hoop-dmd08 (matched by the
  export README `basketball-shot-tracking-ctq1b` and file names IMG_3522-3525).
- `docs/legal/dpia.md` action 7: Anthropic not on dataprivacyframework.gov/list (checked 30 Nov in
  a browser), SCCs are the basis, short transfer assessment for the founder to confirm when signing (S1).
- Crash check, 30 Nov: three open /video reports. The 14 Nov `importScripts` and `undefined is not
  iterable` came before #120 (stale tracker worker) and haven't come back since. The "Clip decoding
  failed ... no frame in 8s" ones (14 and 23 Nov) are the handled fallback (`ShotTracker.tsx`, `failed`):
  the clip plays instead. Mark the 14 Nov ones resolved; watch the decode one.
- E0 message for the founder (S11), casual, to send one at a time:

```
Hey! I've been building a basketball app called Deadeye. You prop your phone up beside the hoop and it counts your makes and misses while you shoot.

Would you give it one go this week? Even 10 minutes. Then just tell me what was confusing or annoying, honest is better than nice 😅

The first 100 people to join get 3 months of Pro free, so you'd be getting in early.

deadeye.ie

(If you're under 16 a parent has to approve it with a link, takes a minute)
```

## Status changes
- Closed: S2, S5, S13, S15, S21, S27, S36, S37, S38, S41, S57
- Opened: none

## Gotchas
- `git show origin/main:<path>` breaks in Git Bash for paths starting with `.` (MSYS path
  conversion); use PowerShell for those.
- A worktree needs its own `npm ci` and `npx next typegen` before `tsc` (else `RouteContext` and
  `LayoutProps` errors); a junction to the main checkout's node_modules fails because it is 105 commits old.
- A PR whose branch falls behind main fails to merge with "Required status check is expected":
  `gh pr update-branch <n>`, wait for checks, merge.
- Instagram blocks fetches; the reel's caption was readable in Chrome. hoopaddicts.app is blocked
  for the Chrome tool, but the web-fetch agent could read it.
