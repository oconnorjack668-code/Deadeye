Skills: all 7 loaded

# Activation report, 2026-12-07

Data: [`2026-12-07`](../data/2026-12-07-funnel.md) vs [`2026-11-30`](../data/2026-11-30-funnel.md); support triage [2026-12-07](2026-12-07-support.md);
no notes file (E0 unanswered); Vercel Web Analytics not connected in this run. Counts from 1 to 4 are written "under 5".
**Founder, first job: merge PR #177 (S58 step 1, release PASS, merges cleanly), then run the S58 SQL. Both decide S58; nothing below waits on them.**

## Numbers (owner and test accounts out)

| Step | Everyone 12-07 | vs 11-30 | Joined in 7 days |
| --- | --- | --- | --- |
| Joined | 103 | +35 | **35** (33 the week before) |
| Finished setup | 30 of 103 (29%, 21% to 38%) | up by under 5 | **under 5 of 35** |
| 1st hoops session | under 5 of 30 | 0 | 0 |
| 2nd session | under 5 | 0 | 0 |
| Welcome seen / "not right now" / sample played | 13 / under 5 / under 5 | up by under 5 / up by under 5 / 0 | under 5 / under 5 / 0 |
| Today "Log shots" / logger opened / Finish | under 5 / under 5 / 0 | 0 / up by under 5 / 0 | 0 / under 5 / 0 |
| Tracker opened / rim set / saved | 6 / 6 / under 5 | up by under 5 each / 0 | under 5 / under 5 / 0 |
| "A friend or teammate" (all-time) | 69 joined, 0 first sessions | +34 | at least 30 of the 35 new |

Since 23 Nov: 68 joined, under 5 finished setup. Before 23 Nov: 27 of 35 (61% to 88%). Fisher's exact, p below 0.0001.
Days from first to second session: not in the counts. No TikTok or Instagram answer among the new accounts, though the S48
video went up about 2 Dec (hint; the answer is optional).

**Biggest drop: Joined to Finished setup, 73 of 103 lost, most of them since 23 Nov.** Two weeks running, at least 30 of
each week's new accounts picked the first listed answer with nothing picked by default (`heardFrom.ts`), and under 5 a week
reached any later step. Barrier: most likely **not players** (a form-filling script), medium confidence; a real group whose
school filter drops our email still fits (support-triage, group 1). If they are not players, the real players' biggest drop
is still the old one: setup to a first session, at least 26 of 30 lost.

## S58 decision line, read honestly

The line (set 30 Nov) needs "confirmed" and "opened setup" counts, which exist only on `/admin/funnel` after #177 or in the
founder's SQL. Neither came, and the 12-07 file has no "Before setup" table. So its branch is "None of these: read the 12-07
file". The file says: sign-up, email and setup work end to end for a few new accounts (under 5) on unchanged code, so "setup
broken" goes last; and the first-answer pattern repeats. Read: not decided, leaning "not players". S58 stays `review`.
Line not moved; it is read again the day #177 is live.

## Path walk (setup to a saved session; M = marker)

| Screen (file) | Taps | Dead end / unguided | M |
| --- | --- | --- | --- |
| Sign-up (`(auth)/signup/page.tsx`) | form, optional answer, agree | no bot check of any kind | Joined (confirmed or not) |
| Check your email (`(auth)/verify-email/page.tsx`) | open the link | email never comes: stuck | none on main (#177 adds Confirmed) |
| Setup (`(app)/onboarding/page.tsx`) | 3 steps, Finish | | `setup_started` stored, shown only after #177 |
| Welcome (`(app)/welcome/WelcomeClient.tsx`, `sample/`) | court / not now / sample | | `welcome_*`, `sample_*` |
| Home Today card (`dashboard/page.tsx`, `TodayFirstStep.tsx`) | Log shots or camera link | | taps yes; **seen: none** (E6) |
| Logger (`basketball/new/page.tsx`) | totals, Finish | | `log_opened`, `log_finish_opened` |
| Video AI, tracker (`video/VideoHub.tsx`, `ShotTracker.tsx`) | source, rim taps, start, save | rim taps unguided | `video_opened` to `tracker_saved` |

Changed since 30 Nov: only the tracker (#185, #189, #192, #194; #194 moves clearly-off rim taps onto the ring, part of E12's
idea). Nothing in auth, setup, welcome or Home changed, so both new weeks ran on one code version.

## Results review

- E1, E2, E3 stay **kept** (no new players reached them). E4 stays **dropped**. No item shipped since 30 Nov.
- S58 step 1 (E13): built, not live (#177 open 7 days). S42: no new real setups to read. E6: paused, not live.
- Last three predictions (E6, S42, E13): none judged, 6 weeks running. Pattern: each measurement item waited on a founder
  merge or check. Lesson added: while the deciding item waits on the founder, `NEXT` should be a change whose read comes from
  the public Monday file.

## Top 3 experiments at the biggest drop (ICE 1-5; hints)

| # | Experiment | I | C | E | Confidence evidence |
| --- | --- | --- | --- | --- | --- |
| E14 | Hidden "honeypot" field on sign-up; filled = skip sign-up, show the usual screen | 3 | 3 | 5 | first-answer pick at least 30 of 35 and at least 31 of 33, nothing preselected; practitioner sources: catches form-fillers, misses headless and direct-API scripts |
| E16 | Email-domain spread as two counts (different domains, most from one) on `/admin/funnel` and the file; no domain printed | 3 | 3 | 3 | it is support-triage's A-or-B test, readable without the founder; after #177 (same file); safety-reviewer reads first (email handling) |
| E15 | "Check your email": where to look, plus a 6-digit code | 3 | 2 | 3 | only if real players do not confirm (B); no evidence of B yet |

Safety question first, not scored: CAPTCHA (third party sees under-18s); S61 deleting unconfirmed accounts after 7 days.

**NEXT: E14.** One file and a test, nothing players see, no data, no third party, no founder approval needed to build; its
read comes from the public file's Joined row. Success line (set today, before build), first full week live, 7-day column:
Joined 10 or fewer (from 33 and 35) = a form script; keep it, S61 next after safety. Joined 25 or more with the same
first-answer pattern = not a browser form-filler; CAPTCHA or E15, by #177's Confirmed row. 11 to 24: read one more week.
Guardrail: the founder's phone sign-up with the phone's password manager on still gets the email (autofill can fill hidden
fields). Limit: a script could stop by itself; read with #177's Confirmed row once live. Reach: every sign-up, about 35 a week.
Read: the first Monday file with 7 full days live, then the next one.
