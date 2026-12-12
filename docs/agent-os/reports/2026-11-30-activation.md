Skills: all 7 loaded

# Activation report, 2026-11-30

Data: [`2026-11-30`](../data/2026-11-30-funnel.md) vs [`2026-11-23`](../data/2026-11-23-funnel.md); no notes file (E0 unanswered); Vercel Web
Analytics not connected in this run (no page views). Counts from 1 to 4 are written "under 5"; exact ones are on `/admin/funnel`.
**Founder, two checks today (10 minutes, before any build): see "Founder checks" below. Sign-up to setup may be broken.**

## Numbers (owner and test accounts out)

| Step | Everyone 11-30 | vs 11-23 | Joined in 7 days |
| --- | --- | --- | --- |
| Joined | 68 | +33 | **33** |
| Finished setup | 28 of 68 (41%, 30% to 53%) | up by under 5, all older joiners | **0 of 33** (0% to 10%) |
| 1st hoops session | under 5 of 28 | 0 | 0 |
| 2nd session | under 5 | 0 | 0 |
| Welcome seen / Today "Log shots" / logger opened / Finish | 11 / under 5 / under 5 / 0 | each up by under 5 | 0 |
| Tracker opened / saved | 5 / under 5 | up by under 5 / 0 | 0 |
| Reminders on | under 5 | from 0 | 0 |
| "A friend or teammate" (all-time) | 35 joined, 0 first sessions | from under 5 | at least 31 of the 33 new |

**Biggest drop: Joined to Finished setup, 40 of 68 lost. It is new:** last week this step lost 8 of 35. Every player who joined in
the last 7 days stopped before setup: 0 of 33, against 27 of 35 (61% to 88%) for everyone before them. Fisher's exact test,
p below 0.0001: not chance. Something stops them, or they are not players; none reached any recorded step. Old drop, still
there: setup to a first session, at least 24 of 28 lost; older joiners (under 5) made the first logger open ever, no Finish.

## Path walk: sign-up to setup (new this week; M = counted in the funnel)

| Screen (file) | What happens | Dead end / blind spot | M |
| --- | --- | --- | --- |
| Sign-up (`(auth)/signup/page.tsx`) | name, email, password, 16 or older?, optional "heard from" list (1st option "A friend or teammate"), agree | no CAPTCHA, no honeypot | Joined = every account, **confirmed or not** (`funnel-server.ts`) |
| Check your email (`(auth)/verify-email/page.tsx`) | resend, wrong-address link (D3, #164) | email never arrives: stuck | none (`email_confirmed_at` stored, not counted) |
| Email link (`auth/callback/route.ts`) | to `/onboarding`; failure to `/login?error` | | none |
| Under 16 (`(app)/layout.tsx` l.35-36) | sent to `/parent-approval` until a parent approves; unapproved deleted after 30 days | waits on a parent | none |
| Setup (`(app)/onboarding/page.tsx`, D4 #168) | role question, then 3 steps, Finish saves and opens `/welcome` | not seen on a phone since D4 (S56 open) | `setup_started` fires (l.156) and is stored, **but `funnel.ts` does not show it**: not on `/admin/funnel` or in this file |

After setup the path is as on 11-23 (welcome, Home Today card now D6, logger, tracker); Home still has no "seen" marker (E6).

## Why 0 of 33: what the evidence says

Three causes fit, and the public counts cannot tell them apart, because no step between sign-up and setup is counted.
1. **Not players (automated sign-ups), medium.** OWASP's signs of bulk account creation (OAT-019) all match: a jump from 0 to 33
   in a week, nothing filled in after sign-up, nothing used. At least 31 of 33 chose the first answer on the list. A real team
   told by a friend would also give one answer, but 0 of 33 setting up is unlikely for real teenagers if the flow works.
2. **A block before setup, medium.** Confirmation email not arriving (last confirmed working 20 Nov, S52), or a youth team of
   under-16s all waiting at the parent page.
3. **Setup itself broken by D4, low to medium; cannot be ruled out.** Against it: migrations 00068 and 00069 were applied on 24 Nov
   before the code went live, with checks (STATUS); live build is main (`e041f4f`); `/signup`, `/verify-email` and `/login` load;
   reading the save code found no fault; the openings (#170-#176) run on sign-up too, and 33 got through it. For it: this week's
   few setups (under 5, older joiners) may predate D4, and setup was never tried on a phone (S56). Tests not run here (no `node_modules`).

**Founder checks (today):** (1) on a phone, private window, a new email: sign up as 16 or older, open the email, finish setup,
reach the welcome screen; note any step that fails. (2) Run the counts-only SQL under S58 (backlog) in the Supabase SQL editor:
joined, confirmed, opened setup, waiting for a parent, sign-up days, most in one hour, since 23 Nov. If (1) fails: P1 fix first.

## Results review

- **E1** kept: the first logger open ever (under 5), no Finish; not enough players yet. **E2** kept: "not right now" up by
  under 5; not enough players. **E3** kept: markers still record.
- **E4** stays **dropped** (read 11-23, line not moved). Reminders went from 0 to under 5 after the read; which card did it is unknown.
- **S42** (Today card, read about 8 Dec): it needs new players who finished setup; 0 of 33 did. It cannot be read on 8 Dec;
  move it to two weeks after sign-up to setup works again (lead's call, STATUS).
- Last three predictions (E4, E6, Today card): none judged on its idea; confidence still untested (5 weeks running). Safety: the 11-30 public file again prints raw 1-4 counts (2nd session, welcome, tracker, reminder rows, and a 1st-session
  figure in the "heard from" table). The `agentCounts.ts` fix is still only on E6's stale branch; it moves into S58's first build.

## Top 3 new experiments (ICE 1-5; hints, under 30 players)

| # | Experiment | I | C | E | Confidence evidence |
| --- | --- | --- | --- | --- | --- |
| E13 | "Before setup" funnel rows (confirmed email, waiting for a parent, opened setup) + under-5 fix; built as S58 step 1 | 4 | 4 | 4 | the step losing 40 has no count inside it; data already stored, so it reads all 33 the day it is live |
| E14 | Honeypot field on sign-up (only if E13 or the SQL show non-players) | 3 | 2 | 5 | OAT-019 signs match; unconfirmed |
| E15 | "Check your email": where to look, and a 6-digit code as well as the link (only if real players do not confirm) | 3 | 2 | 3 | vendor data: 20-30% never confirm; 0 of 33 is far beyond that |

Safety question first, not scored: Turnstile CAPTCHA (a third party sees under-18s); under-16 setup while waiting for a parent.

**NEXT: S58** (support-triage's P1, same drop; kept as the one NEXT, not replaced). Its first build is E13: no screen
change, no migration, no approval to wait for, and it carries the overdue under-5 fix. Decision line set today in S58, read the
day it is live on `/admin/funnel`, then the 12-07 file. CAPTCHA only after the founder's check and safety-reviewer. Builder
fallback if "too big": the under-5 fix as its own PR first. E6 stays `idea` (support-triage set it), rebuilt from main later.
