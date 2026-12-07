# Activation backlog

The experiments, ranked. activation-analyst adds and ranks them and marks
exactly one `NEXT`; builder takes that one; the founder approves the merge.

Status: `idea` · `NEXT` · `building (branch)` · `review` · `shipped YYYY-MM-DD` · `kept` · `dropped` · `founder`

Each item:

```
## E<n> · <title> · <status>
- Hypothesis: <why players stall here>
- Change: <the smallest change that tests it>
- Signal: <the funnel step that should move, and by how much>
- Safety: <safety-reviewer verdict>
- Founder checklist: <from release-checker>
- Result: <after a week live: the numbers, then kept or dropped>
```

## E1 · First log opens in "Enter totals" · kept (shipped 2026-10-22)

Report: [2026-10-22](reports/2026-10-22-activation.md) · Branch: `exp/E1-totals-first-log` (commit 34cd6a8, 1 commit ahead of main)

- Hypothesis: the welcome screen, the Today card and the starting steps all promise "tap where you shot from,
  then how many went in" (Enter totals). But `src/app/(app)/basketball/new/page.tsx` opens a new player in
  "Track every shot" (`useState('track')`), which needs a MAKE or MISS tap after every shot while shooting.
  It cannot log a session from memory, and leaves the mode switch to an unguided choice.
- Change: a player with no saved session and no saved mode preference (`hoopiq-hoops-prefs-v1`) opens the
  logger in Enter totals. A saved preference still wins, so returning players are unchanged. Update
  `__tests__/hoops-logging.test.tsx`.
- Signal: finished setup to first hoops session within 7 days, from 11% (2 of 18,
  [2026-10-22](data/2026-10-22-funnel.md)) towards 30%, read over 2 weekly data files. Under 30 players this
  is a hint; weight E0 notes above it.
- Built: the session-count check the first-log tips already make (`basketball/new/page.tsx`) now also
  sets Enter totals when the count is 0 and `hoopiq-hoops-prefs-v1` is empty. Nothing is written to the
  phone until the player changes mode. Offline, signed out, or no answer: Track every shot, as before.
  3 new tests in `__tests__/hoops-logging.test.tsx`; the new-player test fails on main.
- Safety: PASS (2026-10-22). Files: `src/app/(app)/basketball/new/page.tsx`, `__tests__/hoops-logging.test.tsx`.
  Parent gate: no new feature, only the default of the existing logger behind the app's age gate. New
  personal data: none; reads the player's own session count (already read for the tips) and a key on the
  phone, writes nothing. Messages: no new copy; the existing Enter totals tip is neutral. AI provider, public
  surfaces: not touched. Access: client query on `training_sessions` for the signed-in user, under its
  existing row-level security (00002); no new route or table. Test file: no rules apply.
- Release check (2026-10-22): `npx tsc --noEmit` pass (a fresh clone needs `npx next typegen` first, for
  `LayoutProps` in `src/app/layout.tsx`; not this branch). `npx eslint` on both changed files pass.
  `npm test` pass, 729 passed, 1 skipped. New migrations: none. New `.env.example` variables: none.
- Founder checklist:
  1. Migrations to run in the Supabase SQL editor: none.
  2. Env vars to set in Vercel: none.
  3. Merge: on github.com open a pull request from `exp/E1-totals-first-log` into `main` and merge it.
     (Locally: `git checkout main && git merge --ff-only exp/E1-totals-first-log && git push`.) Then merge
     `agent-os` into `main` the same way, so the backlog and reports land too.
  4. After Vercel deploys, check deadeyeapp.vercel.app with a tester account that has no saved session,
     in a private window: Log shots opens with "Enter totals" pressed and the "Step 1 of 3" tip. It may show
     "Track every shot" for a moment while the app checks for saved sessions.
  5. With an account that has logged before, Log shots still opens in "Track every shot", unless that
     phone has a mode saved.
- Live check (2026-10-22, founder): merged to main (pull request 18). A new account's first log opens in
  Enter totals; an account that has logged before still opens in Track every shot.
- Result (2026-11-09, [report](reports/2026-11-09-activation.md)): 3 of 24 (12%, range 4% to 32%) against 2 of 18 (2% to 34%); a hint only, and the one new session marker is a tracker save. No signups since 2026-10-24, so almost no new player has met it. **kept** by default, not confirmed; re-read after two weeks of new signups.

## E2 · "Trained already? Log it" for players away from a court · kept (shipped 2026-10-25)

Report: [2026-10-22](reports/2026-10-22-activation.md) · Branch: `agent-os` (commit 204d097)

- Hypothesis: most new players sign up away from a court. The "Not right now" branch of
  `src/app/(app)/welcome/WelcomeClient.tsx` and the end of the sample (`welcome/sample/SampleClient.tsx`)
  offer reminders, the IQ question and the tracker, but never logging a session they already trained today.
- Change: a "Trained today already? Log it by hand" link to `/basketball/new` on the "later" branch, and a
  "Log shots by hand" button beside "Open the tracker" in the sample's end card.
- Signal: first session within 7 days of setup, 11% towards 30%; and first sessions saved on the day of setup.
  Read with E3's `log_opened` and `log_finish_opened` (how many reach the logger, and how many reach Finish).
- Built: the link sits as one quiet orange line above the reminders card (the sample stays the one highlighted
  row), padded to a 44px tap target; on the sample's end card it is an outline button between "Open the tracker"
  and "Back to my dashboard". Nothing else changes: both go to the existing logger, which already opens a
  first-time player in Enter totals (E1). Tests: `__tests__/welcome-activation.test.tsx` (the link on the later
  branch only, the button once the sample is watched); 4 of its tests fail on main.
- Safety: PASS (2026-10-25), after one BLOCK that was fixed. Files: `welcome/WelcomeClient.tsx`, `welcome/sample/SampleClient.tsx`.
  Parent gate: both links go to pages under `(app)/layout.tsx`, which sends ask-age and needs-parent players
  away before rendering, so no gate is bypassed. New personal data: none. Messages: the two link labels are
  neutral, no urgency or guilt. AI provider, public surfaces: not touched.
- Release check (2026-10-25): `npx tsc --noEmit` pass. `npx eslint .` clean, no warnings. `npm test` pass,
  870 passed, 1 skipped. New migrations: none. New `.env.example` variables: none.
- Founder checklist:
  1. Migrations to run in the Supabase SQL editor: none.
  2. Env vars to set in Vercel: none.
  3. Merge the pull request that holds `agent-os` into `main` on github.com.
  4. After Vercel deploys, on a test account in a private window: sign up, answer "Not right now". "Trained
     today already? Log it by hand" shows under the intro, and opens the logger in Enter totals.
  5. Open Watch the tracker call a session, let it finish: the end card has Open the tracker, Log shots by hand
     and Back to my dashboard.
- Result: read after two weeks live, from `/admin/funnel` "Everyone", against 2 of 18 (11%). Merged and live 2026-10-25 (PR #45). As of 2026-11-01 no player has signed up since 2026-10-24, so nobody has reached it yet: the two weeks start from the first new signup. 2026-11-09: still none (33 joined, unchanged), welcome answers 0 and logger opens 0. **kept** by default, not confirmed.

## E3 · Markers for the welcome answer and the by-hand logger · kept (shipped 2026-10-25)

Report: [2026-10-22](reports/2026-10-22-activation.md) · Branch: `agent-os` (commit 204d097)

- Hypothesis: nothing is recorded between `welcome_seen` and a saved session on the by-hand path, so a
  stall at welcome, dashboard or logger looks the same in the counts.
- Change: add `welcome_court`, `welcome_later`, `log_opened` and `log_finish_opened` to `src/lib/events.ts`.
  Call `track()` in `WelcomeClient.tsx` and `basketball/new/page.tsx`, and list them on `/admin/funnel` and
  in `docs/funnel-counts.sql`. No migration: the `app_events` name check is a regex (00045).
- Signal: not activation itself; the next data file shows a count at each by-hand step.
- Built: `welcome_court` and `welcome_later` when a player taps their answer; `log_opened` when the logger
  page opens (either mode); `log_finish_opened` when Finish opens, which needs something logged. They show
  as two new rows under Welcome and a new "Logging shots" group on `/admin/funnel`, so they are also in the
  weekly counts file the Monday job writes (it reads the groups as they come). Same table and rules as every
  other step: one row per player, step and day. Tests: `welcome-activation.test.tsx`, `funnel.test.ts`,
  `hoops-logging.test.tsx`; the new ones fail on main.
- Safety: BLOCK, then PASS (2026-10-25). Files: `events.ts`, `funnel.ts`, `docs/funnel-counts.sql`,
  `basketball/new/page.tsx`, `welcome/WelcomeClient.tsx`. The reviewer blocked on two points, both fixed in this
  branch: the privacy policy (`src/app/privacy/page.tsx`) now names the welcome answer and the shot logger steps,
  and `app_events` is now in the data export (`api/account/export/route.ts`, with a test; it was missing for the
  older steps too). New personal data otherwise: none beyond a step name tied to the player id, one row a day,
  deleted with the account and after 90 days. The new counts are counts only: `/admin/funnel` is owner-only, the
  weekly file prints set sizes. Note: the funnel has no small-number suppression, so a count of 1 in the 7-day
  column is close to a statement about one player; the repo holding `docs/agent-os/data/` must stay private.
- Release check (2026-10-25): as E2 (same branch, same run).
- Founder checklist:
  1. Migrations to run in the Supabase SQL editor: none.
  2. Env vars to set in Vercel: none.
  3. Merge: with E2, the same pull request.
  4. After Vercel deploys, do the E2 live check on a test account, then open Log shots and press Finish with a
     spot logged. At `/admin/funnel` the new rows show 1 at each step you reached (the page counts players who
     joined in the window, so use a new test account).
  5. The next Monday data file in `docs/agent-os/data/` has the new rows under Welcome and "Logging shots".
- Result: read in the next data file, then after two weeks. As of 2026-11-01: 0 rows for all four steps, as expected with no signups since 2026-10-24 (not a fault). 2026-11-09: still 0 for real players, so the markers are unverified in production (test accounts are left out of the counts). **kept**; confirm on the first real signup.

## E4 · Training-days reminder on the dashboard for a player with no session · shipped 2026-11-09

Report: [2026-11-09](reports/2026-11-09-activation.md)

- Shipped: PR #74, merged and live 2026-11-09. Follow-up (branch `fix/e4-followups`, from the three safety
  notes): default days show as "Suggested" until reminders are on; a message after each save says what is still
  missing; `reminder_set` now fires only when reminders end up on (turned on, or days changed while on), so read
  it as reminders that can arrive; the privacy clause says so in its own sentence.

- Hypothesis: barrier **forgot** (no cue). About 17 of the 24 who finished setup did so before the welcome
  screen existed (10-21) and never saw its reminders card; `dashboard/page.tsx` has no reminder prompt, and
  reminders live only on the welcome "later" branch and the profile. Unconfirmed until E0 notes arrive.
- Change: for a player with no saved session, show the existing `RemindersCard` (`showWeekly={false}`) on the
  dashboard under the Today card and starting steps, with the copy "When do you next train? Pick your days."
  Nothing is asked on load: the card's existing tap flow asks for push permission. Add one marker,
  `reminder_set`, fired when the player saves training days (`src/lib/events.ts`; no migration, the name check
  is a regex). iPhone not installed to the Home Screen: no web push there; the card already says to add
  Deadeye to the Home Screen, and the reminder is the only thing lost, so reach is lower than it looks.
- Signal: `reminder_set` count, then first session within 7 days from 3 of 24 (12%). Under 30 players: a hint.
  Needs new signups or returning stalled players to read at all.
- Safety: PASS (2026-11-09), commit 9b23ff3, with three non-blocking notes. Files: `dashboard/page.tsx`,
  `profile/RemindersCard.tsx`, `events.ts`, `funnel.ts`, `docs/funnel-counts.sql`, `privacy/page.tsx`. Parent gate:
  the dashboard sits in the `(app)` layout, which sends under-16s without approval to `/parent-approval`. Personal
  data: one more step name in `app_events` (no free text), in the privacy policy, in the export, deleted with the
  account and after 90 days. Wording: neutral and a question, no urgency. Push permission only after the tap on
  "Turn on notifications on this device". Notes: (1) the policy clause says "saving training days" but the marker
  also fires on turning "Remind me" on; say "or turning reminders on", and split the clause into its own sentence
  (`privacy/page.tsx:122`). (2) The Mon/Wed/Fri default shows as picked before anything is saved, and a day tap
  gives no message; "Pick your days" can read as done with no reminder set until notifications are turned on.
  Consider "Saved. Turn on notifications to get the reminder." (3) `reminder_set` fires on a day tap even with
  reminders off, so it counts days saved, not reminders that can arrive; read it that way. DPIA: no new kind of
  processing (existing events table, existing push address); mention the step in the next DPIA update.
- Founder checklist (release-checker, 2026-11-09, branch `exp/E4-dashboard-reminder`, commit 9b23ff3, up to date
  with `origin/main`). Checks: types pass, eslint on the 7 changed files pass, tests pass (1021 passed, 2 skipped).
  No migrations. No new env vars. Skills: deploy-checklist was not installed, so this follows the release-checker
  knowledge file's checklist.
  1. Migrations to run in the Supabase SQL editor: none. The `reminder_set` name fits the existing `app_events`
     name rule (`^[a-z_]{1,40}$`), so nothing to run.
  2. Env vars to set in Vercel: none new. The card already reads `NEXT_PUBLIC_VAPID_PUBLIC_KEY`; confirm by name
     that `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` are both in Vercel Production (Settings ->
     Environment Variables). Without them the card's push button cannot work. If you had to add either, then
     redeploy (the public one is built into the page until you do). Never change the pair once players have
     subscribed.
  3. Merge: the agent opens the pull request for `exp/E4-dashboard-reminder` (none exists yet). When its checks are
     green, reply `merge <PR number>`. `main` is protected, so it goes through the pull request, never a direct
     push; the agent merges with `--match-head-commit 9b23ff3`.
  4. After Vercel deploys, at deadeyeapp.vercel.app signed in as the tester account (use one with no saved
     session, or a new test account):
     - Dashboard shows the "Training reminders" card reading "When do you next train? Pick your days." with no
       weekly-report toggle, and the browser does not ask for notification permission on load.
     - Tap a day: it saves with no error. Tap "Turn on notifications on this device" on a phone installed to the
       Home Screen: the permission prompt appears only then.
     - Save a session for the tester account: the card is gone from the dashboard.
     - `/admin/funnel` shows a "Reminders" row with 1 after you saved days (new test account; test accounts may be
       left out of the counts, as with E2).
     - Open `/privacy`: the events clause mentions saving training days.
  5. If it is broken: Vercel -> project -> Instant Rollback, then "Undo Rollback" once fixed. No migration to undo.
  - Known, non-blocking (from the safety notes, builder may fix in a follow-up): (1) the privacy clause should say
    "or turning reminders on" and be its own sentence (`privacy/page.tsx:122`); the marker fires on that too, so
    until fixed the policy is slightly narrower than the behaviour. (2) The Mon/Wed/Fri default shows as picked
    before anything is saved, with no "saved" message. (3) `reminder_set` means days saved, not a reminder that
    can arrive, and fires from any RemindersCard (profile, welcome, dashboard); read it that way.
- Result:

## E5 · Tracker "no shots detected" offers a by-hand log · idea

Report: [2026-11-09](reports/2026-11-09-activation.md)

- Hypothesis: barrier **can't**. `components/video/ShotTracker.tsx` (l.1849) shows only advice when a run finds
  0 shots, and Save errors; the player's only ways on are adding shots by hand or starting over. 2 players
  reached results and 1 saved.
- Change: below that text, a "Log this session by hand" link to `/basketball/new`.
- Signal: tracker saved plus first session, from 1 of 2 who reached results. Hint at best (2 players).
- Safety: <safety-reviewer verdict>
- Founder checklist: <from release-checker>
- Result:

## E6 · Markers for the dashboard and the Today card · idea

Report: [2026-11-09](reports/2026-11-09-activation.md)

- Hypothesis: the dashboard is where a stalled player returns, and nothing records arriving there or tapping
  "Log shots", so a stall before the logger looks like no activity.
- Change: add `dashboard_seen` (zero-session players) and `today_log_tapped` to `src/lib/events.ts`, list them
  on `/admin/funnel` and in `docs/funnel-counts.sql`. No migration.
- Signal: counts at the two steps in the next data file; not activation itself.
- Safety: <safety-reviewer verdict>
- Founder checklist: <from release-checker>
- Result:

## E0 · Ask 5 players why they stopped · founder

- Hypothesis: the players know why, and 5 answers beat a week of guessing at 17 players.
- Change: the founder messages 5 players who finished setup and logged nothing:
  what did you expect the app to do, what stopped you logging, what would
  make you open it after training.
- Signal: answers, paraphrased without names, in `data/YYYY-MM-DD-notes.md`.
- Result:

## C4 · Parents of 16 and 17 year olds can see coach posts · idea
- Hypothesis: a DSCO checks that coach contact with minors includes other adults (BI social media policy). Parents of under-16s see every coach post on their approval link; parents of 16 and 17 year olds have no link, so a club with U16 to U18 teams (the Wexford Blazers have U18) may stop at the DSCO.
- Change: let a 16 or 17 year old's parent receive the same read-only view of coach posts, by a parent email the player enters and the parent confirms. No messages, no new data shown to the coach. Founder decides the consent and data-protection wording first (parent emails are personal data; deadeye.ie and Resend already exist).
- Signal: not a funnel step. It unblocks a trial team with players aged 16 and 17; read as "a club with U16+ teams starts a trial" and "no DSCO objection on this point".
- Safety: pending (safety-reviewer: minors, parent emails, privacy text).
- Founder checklist: pending.
- Result:

## D1 · "Watch it back" on the tracker review · review (exp/D1-watch-it-back)
- Hypothesis: since #118 an uploaded clip is checked frame by frame without playing (`clipDecoder.ts`), which is quicker and more accurate, but the player never sees the tracking. The founder (20 Nov): a player "can't see the video tracking the makes and misses and it can't see if the tracker is making a mistake because it's not watching playback". Review today has a per-shot replay (`ShotReplay`), Make/Miss toggles, Unclear buttons, and "Add make / Add miss" with no time; shots the tracker never saw can only be found by watching the clip somewhere else.
- Change: a "Watch it back" player on the review step (`src/components/video/ShotTracker.tsx`) that plays the whole clip with the same MAKE/MISS and count drawn from the run's `OverlayTimeline` (`overlayTimeline.ts`, `overlayArt.ts`, as `TrackerVideoExport` does). Tap pauses; paused on a called shot, one tap flips it; paused elsewhere, "Add a make here" / "Add a miss here" adds a shot at that time (so it can be replayed and charted). Decode mode stays as it is. Mockup first: `docs/agent-os/design/` (designer, 2026-11-20); founder approves before build.
- Signal: share of uploaded-clip sessions where the player corrects or adds a shot, and "Tracker got this wrong?" reports per upload; trust is the aim, not a funnel step.
- Safety: pending (no new data expected: the clip stays on the phone).
- Founder checklist: pending.
- Result:

## Screen review items (designer, 2026-11-20)

From `design/2026-11-20-screen-review.md` (every screen seen at 390 px on deadeye.ie, player and coach as far as an under-18 tester goes). Each is `idea` until the founder approves the mockup; the ranked list in that doc has the files and full spec. Safety: pending on each. Founder checklist: pending.

## D2 · Show the result after the first save · review (exp/D10-D2-D7-chart-result-cards)
- Hypothesis: after a first log the player sees a green "First session logged! +20 XP" card that never shows their 6/10 or 60%, then a cyan invite card; the payoff of logging is hidden.
- Change: result screen with the score, one orange "Go again", an equal "Done for today", a quiet "Share this result" (review #1, mockup D).
- Signal: second session within 7 days of the first.

## D3 · Rewrite "Check your email" · review (exp/D8-D3-D5-quick-fixes)
- Hypothesis: every confirming sign-up lands on a page that says "verify with SMTP in production", with no resend and no "wrong email".
- Change: two plain steps, "Send it again" (`auth.resend`, 60 s cooldown), "Wrong email? Start again" (review #2, mockup B). `src/app/(auth)/verify-email/page.tsx`.
- Signal: sign-up to confirmed account.

## D4 · Setup for Irish players · review (exp/D4-setup)
- Built 2026-11-23 as drawn, age option A. Migrations 00068 (allow the new brackets, teach the DB rules) and 00069 (backfill) are written, not run: order 00068, deploy the code, then 00069, after safety-reviewer passes and the founder OKs. Signal marker `setup_started` added.
- Hypothesis: setup asks age again with brackets that skip 13 live, uses US words (High School, Varsity, NCAA, Defense), imperial units, small right-aligned Next, and keeps the tab bar.
- Change: review #3 (the doc names a mockup E; it was not drawn, so the designer draws it before this is approved). `src/app/(app)/onboarding/page.tsx`, `src/lib/focusAreas.ts`. Founder decision: shorten setup.
- Signal: started setup to finished setup.
- Mockup (drawn 2026-11-23): `docs/agent-os/design/2026-11-23-setup.md`, pictures `mockups/2026-11-23-setup-step1.png`, `-step2`, `-step3`, `-states`, `-360`. Slim header, no tab bar or search, sticky full-width Next and Finish, metric first, school/club/senior words, "defence", 14 px 44 px chips, no second age question for under-16s and a "16 or 17 / 18 or older" choice for the rest.
- Build note: `onboarding/page.tsx`, `Navbar.tsx` and `BottomNav.tsx` (hide on `/onboarding`), `focusAreas.ts` (`{ value, label }` lists; keep the stored strings), `profile/page.tsx` (same level and option labels), `ui/Alert.tsx` (14 px). Age brackets need a migration or the no-migration fallback in the doc: **safety-reviewer must read "For safety-reviewer" in the doc before this is `NEXT`.**

## D5 · Sign-up and sign-in form, control borders · review (exp/D8-D3-D5-quick-fixes)
- Hypothesis: the name placeholder is a real NBA player ("Jordan Clarkson", `signup/page.tsx:131`), labels are all-caps jargon, and input borders measure 1.55:1 (3:1 needed).
- Change: review #4 and #5 (mockup B): "e.g. Sam", plain labels, `border-zinc-500/70` in `Input.tsx` and `Select.tsx`.
- Signal: landing to account created.

## D6 · Today for a new player · review (exp/D6-today-new-player)
- Hypothesis: a new player's Today shows the founding Pro offer and a "Starting steps" row that repeats the Today card before any log; the main button is 32 px; "1 days", "1 zones".
- Change: review #6 (mockup C). Founder decision: Pro offer timing (recommend none before the first log).
- Signal: finished setup to first session (read with S42).

## D7 · Share cards to the brand · review (exp/D10-D2-D7-chart-result-cards)
- Change: review #7 (mockup D): 1080 x 1920 plus 1080 x 1350, Geist Black numbers, name off by default, drop "AI BASKETBALL TRAINER". `src/app/api/share/[kind]/route.tsx`.
- Signal: shares per session saved.

## D8 · Fix the sideways scroll on six hubs · review (exp/D8-D3-D5-quick-fixes)
- Change: Hoops, Gym, Train, Plays, Film and IQ scroll sideways by about 52 px from the `PageHeader` glow; `overflow-x-clip` on its wrapper (review #8). `src/components/layout/PageHeader.tsx`. Bug fix, can skip the mockup step.
- Signal: none; polish.

## Approved designs, 2026-11-22/23 (founder signed off; ready to build when marked NEXT)

The polish round replaced the first review mockups for D2 to D7 and D1: build from `design/2026-11-22-polish.md` and its `mockups/2026-11-22-polish-*` and `2026-11-22-shotchart-*` files, not the 2026-11-20 ones. Safety and founder checklist: pending on each.

## D9 · Logo C · review (exp/D9-logo-c)
- Change: replace the app icon and logo files with logo improved C (`design/logo/README.md` lists the `public/` files and how to regenerate them). Sharper at small sizes; works on light backgrounds.

## D10 · Shot chart v2 · review (exp/D10-D2-D7-chart-result-cards)
- Change: hardwood court, the 13 real zones soft-filled on the classic blue-cold to red-hot scale, one small chip per zone (`design/2026-11-22-polish.md`, Shot chart redesign). `src/components/**/ShotHeatMap.tsx`, `CourtMarkings.tsx`, the share card route.

## D11 · Opening animation, slogans and loaders · review (exp/D11-loading-landing)
- Built 2026-11-23 with the landing polish: openings, slogans (`src/lib/slogans.ts`), page loader. Not in this branch: the tracker decode screen (its file, `ShotTracker.tsx`, belongs to another builder; `DecodeProgress` still to build).
- Change: openings A, B2 and C rotating per cold open (0.8 s minimum, tap to skip, never on page changes, reduced-motion still); a new slogan each visit from the founder's picks (`marketing/2026-11-22-slogans.md`); page loader pill after 400 ms; tracker decode screen with tips rotating three times then holding. Spec: `design/2026-11-22-loading.md`.
- Build: the tracker decode screen is built with D1 on `exp/D1-watch-it-back` (both live in `ShotTracker.tsx`); status review. Openings, slogans and the page loader are separate.

## D12 · Today: where, who with, start, and animated drill cards · shipped 2026-12-07
- Hypothesis: a new player has to find the Workout Builder, answer eight chips, then open drills on separate pages and log shots in a third screen; a rival's reel does it in two questions and one Start (`knowledge/competitors.md`).
- Change: Today asks "Where are you training?" (At a hoop / No hoop / Weights room) and "Who is training with you?" (Just me / With a friend / With my team), shows the session with one Start; a session runner shows each drill as a card (animated court diagram, cues, makes and shots boxes, "Ask the coach about this drill"); friends and teammates already connected can be invited (in-app, no text, each player logs their own shots). Spec and open questions: `design/2026-12-07-today-session.md`. Mockups: `design/mockups/2026-12-07-today-session-*.html` and `.png`, `diagram.mp4`.
- Build note: ship in four parts. (1) `src/lib/generator.ts` `group` option, picker and preview on `dashboard/page.tsx`, Start to `basketball/new`. (2) `train/session` runner, shared effort sheet from `basketball/new`, `saveBasketballSession` with zone `all-around`. (3) `src/components/drills/DrillCourt.tsx` + `src/lib/drillRoutes.ts` (reuses `CourtMarkings`, `plays/animation.ts` maths; no database change). (4) invites: new tables and functions, a migration, a privacy-page and DPIA line.
- Signal: finished setup to first session saved (compare `today_log_tapped` with a new `today_session_start_tapped`), then second session within 7 days. Under about 30 players this is a hint.
- Safety: **PASS** (2026-12-07 re-review, safety-reviewer, branch at e4c0a03). Skills: all 5 loaded. Every finding below
  is fixed in bb0d0be ("D12: safety fixes") and e4c0a03 ("D12: team invites same side of 18"), checked in the SQL and the UI:
  B1 `00070:332-357` (others who joined only; user ids for the host and yourself only; cancelled never shown) and
  `TogetherButton.tsx` keyed by position; F1 card line (`InviteCard.tsx`) and Settings hint; F2 cancel now sets
  `cancelled` (still counted in the 30 a day; cap counts invited/joined only) and a 24-hour pause per host after Not now or
  Cancel (`00070:123-130`); F3 `session_parent_ok()` in `can_invite_to_session` for host and invitee and in
  `respond_session_invite`, service_role only; F4 clean-up failures logged and returned (`sharedCleanupError`, 42P01
  quiet); F5 privacy wording; F6 parents page bullet; F7 DPIA basis Contract (solicitor to confirm), R15 rewritten. The
  team-path fix the founder chose is in (`00070:143-145`, `is_minor` of host and invitee must match; the friend path is
  unchanged, and the list runs the same rule). Nothing new broke: 9 functions with 18 `$$` (each `AS $$` closed by `$$;`),
  no apostrophes in the SQL comments; `npx tsc --noEmit` clean; shared-sessions, rls-rules and today-session tests pass
  (45). Notes N1 to N4 stand, all non-blocking. One founder decision still stands as recorded: invites on by default for
  under-18s. After B1 its risk is low. Not checked: 00070 is still not run (SQL read only); no signed-in screens.
  Earlier verdict, kept for the record:
- Safety (first pass): **BLOCK** (2026-12-07, safety-reviewer, branch at 04367a8). Skills: all 5 loaded. One block, in the migration. Fix it
  before 00070 is run: once it has run, a fix needs a new migration. Parts 1 to 3 (picker, runner, diagrams) would pass alone.
  Not checked: 00070 is not run, so RLS and the functions were read from the SQL only; the Supabase security advisors (live
  project) show nothing from this branch for that reason; no signed-in screen seen; accessibility read from code only.
  - **B1 (block)** `supabase/migrations/00070_shared_sessions.sql:301-312` (and `:291`), shown by
    `src/components/today/TogetherButton.tsx:67-81`. Every member who joined sees every other member, including people
    who were only invited or said Not now, with name, status and user id. In a friend session those people are often not
    friends with each other (a friend of the host, who can be an adult, as there is no same-side-of-18 rule). So a
    13-year-old who did nothing, with invites on by default, has their name and "Not joined" shown to people outside their
    own network. The spec (line 90) and the part 4 commit say only the host sees Not joined. Standard: GDPR Art 25(2) and
    Art 5(1)(c); DPC Fundamentals s.7.3 (small audience by default, no contacts outside the child's network). Fix: in
    `shared_session_view` add `AND (m.status = 'joined' OR m.user_id = auth.uid() OR s.host_id = auth.uid())`, and return
    `CASE WHEN m.user_id = auth.uid() OR s.host_id = auth.uid() THEN m.user_id END` as `user_id`. The host needs the ids
    for Cancel; nobody else does, and an id is all `send_friend_request_to` needs. Make `Member.user_id` `string | null`
    (`src/lib/sharedSessions.ts:40`), key the TogetherButton list by position (`:68`), and add a test in
    `__tests__/shared-sessions.test.tsx` that reads the SQL for the new filter.
  - **F1 (fix soon, before 00070 runs)** `src/components/today/InviteCard.tsx:85-91` and
    `src/app/(app)/settings/SettingsClient.tsx:392-393`. Neither says what joining shares. Add to the card: "If you join,
    the others who join see your name and how many drills you have done. Never your makes." Put the same in the Settings
    hint. Standard: GDPR Art 12-13; DPC Fundamentals (tell children where it happens).
  - **F2 (fix soon)** `00070:195-198` and `:240-243`. Cancel deletes the row, so cancelling resets the 30-a-day count.
    And a player who said Not now can be invited again straight away in a new session, which is pressure on a child who
    already said no. Fix: keep a cancelled invite as status `cancelled` (counted in the day's 30, hidden from the invitee
    and from the view). In `can_invite_to_session`, skip anyone who said Not now to this host, or whose invite this host
    cancelled, in the last 24 hours. Standard: ICO standard 13; EU DSA Art 28 guidelines 2025 (easy mute, benchmark).
  - **F3 (fix soon)** `00070:85-96`, `:223`. The parent gate is only the `(app)` layout; the functions do not check it.
    An under-16 whose parent has not approved, or withdrew approval (account locked), is still listed by name in friends'
    invite lists, can still be invited, and can call the functions directly. Fix: in `can_invite_to_session`, for both
    `p_host` and `p_user`, require `NOT EXISTS (SELECT 1 FROM public.age_checks a WHERE a.user_id = <id> AND NOT
    a.is_16_plus AND a.consent_status <> 'approved')`, and add the same check for `auth.uid()` in
    `respond_session_invite`. Standard: DPA 2018 s31, GDPR Art 7(3) and Art 8. The friends functions have the same gap
    already; that is outside this branch.
  - **F4 (fix soon)** `src/app/api/cron/reminders/route.ts:64-73`. The 7-day delete swallows its errors, and supabase-js
    returns errors instead of throwing, so if the delete fails nobody finds out and "Kept 7 days" quietly stops being true.
    Fix: `const { error } = await admin.from('shared_sessions').delete()...;` then, if `error && error.code !== '42P01'`,
    `console.error('Shared session clean-up failed', error.message)`, and add it to the run result. Standard: GDPR
    Art 5(1)(e); knowledge checklist ("Retention jobs report their failures").
  - **F5 (fix soon)** `src/app/privacy/page.tsx:259-268`. (a) "never coaches of a player under 18" is not the rule.
    Write: "If you are under 18, an adult who coaches can never invite you or be shown to you in a session." (b) After B1,
    write: "People who join see the names of the others who joined (a friend's friend may be one of them) and how many
    drills each has done, never makes. The person who started it also sees who was invited and who did not join."
    Standard: GDPR Art 12-13.
  - **F6 (fix soon)** `src/app/parents/WhatParentsAgreeTo.tsx:30-45` (not in this diff). "Who else can see it" says
    nothing about training together. An under-16's consent covers only what the parent was told, and this is on by default.
    Add: "Training together: friends and teammates can invite {child} to the same session (a card in the app, no
    messages). If {child} joins, the others who join see their display name and drills done. {child} can turn invites off
    in Settings." Standard: GDPR Art 8, DPA s31.
  - **F7 (fix soon)** `docs/legal/dpia.md:44` and `:100`. Lawful basis "Legitimate interest (to confirm...)": use Contract,
    as the friends and teams row does (`:34`), and mark it **(legal advice)** because the DPC calls contract for under-18s
    "complex". R15: the residual risk is Low only after B1, F2 and the team-path fix below; until then it is Low-medium.
    Write in the two founder decisions as below.
  - **N1** `InviteCard.tsx:73-77`: Join is filled orange and Not now is outlined. They are the same size, as the spec
    asks, which is acceptable; equal weight (both outlined) is better (ICO standard 13).
  - **N2** `src/app/api/account/export/route.ts:114`: the host's export has the session but not who they invited; an
    invitee's has session ids but not the host's name or plan. Fine for Art 20; answer an Art 15 request by hand.
  - **N3** `search_path = public` with fully qualified names is safe and matches the other migrations. All seven player
    functions are granted to `authenticated` only; `can_invite_to_session` is service_role only. RLS is on both tables,
    with a SELECT policy for own rows and no write grants or policies. Players cannot read others' rows or invite anyone
    who is not an accepted friend or teammate.
  - **N4** AI coach `?q=` (`src/lib/sessionRunner.ts:124-127`, `src/app/(app)/ai-coach/chat/page.tsx`): built from the
    drill name and reps only; it fills the box but is never sent for the player; hidden when the coach is off; no change
    to `src/lib/ai/`. `?shared=` is a session id and `?name=` is a session name (`train/session/done/page.tsx:26` lets
    through letters only). No personal data in URLs.
  - **Founder decisions** (not counted as blocks, as asked; recorded at line 305 and in the spec at lines 85-91 and
    119-121). (1) Invites on by default for under-18s: by my own rules this is a block (the default must be the most
    private for a 13-year-old; DPC s.7.3, ICO standard 7). I have not counted it because the founder chose it knowingly.
    After B1 the risk is low: being invitable shows nothing new until the child taps Join. What is left is cards from
    people the child would rather not hear from, which F2 limits. Smallest fix if the founder changes his mind: off by
    default for under-16s, or one question the first time Today shows ("Let friends and teammates invite you?", Yes and
    No the same size). (2) No same-side-of-18 rule: fine on the friend path, where crossing 18 needs a friend code swapped
    in person. The team path is looser than the friends rules, though. Anyone with a team code joins as a player with no
    coach approval (`join_team`, `00022:213-231`), so an adult with a youth team's code could send invite cards to 15
    under-18s a day without being friends with any of them. I think this is a real risk (Children First Act and Basketball
    Ireland: no adult-to-child channel; the card shows the adult's own display name). Smallest fix that keeps "follow the
    friends rules": on the team path only, add `AND public.is_minor(p_host) = public.is_minor(p_user)` at `00070:104-108`.
    That is the same rule as a friend request from a profile (`send_friend_request_to`, 00068, which returns `use_code`).
    A teammate across 18 who is a real friend can still be invited through With a friend. (3) Up to 9 friends or 15
    teammates: no risk.
  - **Data map.** (a) `shared_sessions` (host_id, place, who, plan of drill slugs, expires_at, created_at): about the
    host, 13+; needed to run the shared session; basis Contract (F7); readable by the host (RLS), by invitees as host name,
    place and plan (`my_session_invites`), and by joined members through the view; no processor beyond Supabase; in the
    export (`export/route.ts:114`); deleted with the host (cascade) and after 7 days (daily job, F4). (b)
    `shared_session_members` (user_id, status, drills_done, invited_at, responded_at): about each invitee, 13+; needed for
    who is in; basis Contract; readable by the player (RLS), and through `shared_session_view` by the host and by members
    who joined (too wide until B1); in the export (`USER_TABLES`); deleted with the player, with the session, and after
    7 days. (c) `profiles.allow_session_invites` (boolean, default true): about the player; readable by the player; in the
    export (profile row); kept for the account's life. (d) `app_events` `today_session_start_tapped`: no free text; in the
    privacy page (`:149`) and the export; deleted after 90 days. (e) Where / who with and the runner draft: on the phone
    only, never sent. (f) No makes, attempts, notes or free text are shared: `set_session_progress` takes a count only, and
    the finish sheet's notes go to the player's own `training_sessions`, as before.
  - **Per file.** `00070_shared_sessions.sql` (access, data, surface): access good (N3); new data in privacy, export and
    deletion; B1, F2, F3, team path. `src/lib/sharedSessions.ts` (data): B1 type change; messages neutral. `InviteCard.tsx`
    (surface, message): display name only; no urgency ("closes at midnight", no countdown); silent Not now; F1, N1.
    `InviteSheet.tsx`, `TodayInvites.tsx` (surface, message): names only, no ages or reasons, no search, "Optional"; copy
    fine for 13. `TogetherButton.tsx` (surface): B1; no makes. `BottomSheet.tsx` (none; named dialog, Escape, focus
    returns). `TodaySession.tsx`, `src/lib/todaySession.ts`, `src/lib/generator.ts`, `train/generate/page.tsx` (data
    read only): where/who stay on the phone; one event; nothing sent. `dashboard/page.tsx` (surface): invite card sits
    behind the `(app)` age gate. `settings/SettingsClient.tsx`, `settings/page.tsx` (data, message): switch shown only
    after 00070 runs; F1. `api/account/export/route.ts` (access, data): `requireUser`-style check kept, both tables in;
    N2. `api/cron/reminders/route.ts` (access, data): CRON_SECRET kept; F4. `privacy/page.tsx` (policy): new paragraph and
    event; F5. `docs/legal/dpia.md`: F7. `events.ts`, `funnel.ts`, `docs/funnel-counts.sql` (data): fixed names, no
    user value, so the under-5 rule is unaffected. `ai-coach/chat/CoachChat.tsx`, `ai-coach/chat/page.tsx`,
    `src/lib/sessionRunner.ts`, `train/session/SessionRunner.tsx`, `train/session/page.tsx` (data, AI): N4;
    `requireUser` on the page; shared id checked as a UUID, and membership decided by the database.
    `train/session/done/page.tsx`, `SessionDoneActions.tsx` (surface): "Trained with" on the player's own screen only;
    the share card (`/api/share/session`) carries no names; Done for today and Go again the same weight.
    `basketball/new/page.tsx`, `components/basketball/FinishSheet.tsx`, `FirstSessionResult.tsx`, `LevelProgress.tsx`
    (refactor): same data saved as before. `drills/[slug]/page.tsx`, `components/drills/DrillCourt.tsx`,
    `src/lib/drillRoutes.ts` (none; motion plays once, Pause and Replay, reduced motion steps). `src/lib/supabase/types.ts`,
    `StarterSteps.tsx`, `TodayFirstStep.tsx` (deleted), `BottomNav.tsx`, `QuickLog.tsx` (none). Tests (none):
    `drill-court`, `generator`, `rls-rules`, `session-runner`, `settingsHeardFrom`, `shared-sessions`, `today-first-step`
    (deleted), `today-session`. Docs (none): `backlog.md`, the design spec, 23 mockup files
    (`docs/agent-os/design/mockups/2026-12-07-today-session-*`: made-up names, no photos of people),
    `knowledge/builder.md`, `knowledge/competitors.md`, `trends/visual.md`, `docs/check-migrations.sql`.
- Founder (2026-12-07): mockups approved for build. Picker replaces the D6 first-run card; invites on by default for under-18s (Settings switch to turn off); no same-side-of-18 rule on the friend path, follow friends rules; team invites same side of 18 (decided after safety review, 2026-12-07); up to 9 friends per session; rank names kept.
- Built: 2026-12-07 on `exp/D12-today-session` (not pushed), four commits. (1) generator `group`, `TodaySession` picker on Today replacing `TodayFirstStep`, marker `today_session_start_tapped` (events, /admin/funnel, funnel-counts.sql, privacy). (2) `/train/session` runner + `/train/session/done`, `FinishSheet` and `LevelProgress` extracted, Ask the coach prefill (`?q=`). (3) `DrillCourt` + `src/lib/drillRoutes.ts`, 12 routes, also on `drills/[slug]`. (4) invites: `supabase/migrations/00070_shared_sessions.sql` (**not run**; founder runs it), sheet, invitee card, host statuses, Training together, Settings switch, export, 7-day clean-up, privacy page, DPIA data row + R15. Invite screens and the switch stay hidden until 00070 runs. Not checked: signed-in screens in Chrome (local cannot reach Supabase; screenshots timed out), light theme and reduced motion by eye.
- Release check: **PASS with one named risk** (2026-12-07, release-checker, branch `exp/D12-today-session` at 3b846a3, 0 commits behind `origin/main` 790949e, checked in the `d12` worktree; no pull request yet, so no GitHub checks and no Vercel preview exist). Skills: all 3 loaded.
  - Gates: `npx next typegen` then `npx tsc --noEmit` **pass** (no output). `npx eslint` on the 44 changed .ts/.tsx files **pass**. `npm test` **pass** (179 files passed, 2 skipped; 2020 tests passed, 2 skipped). `npx next build` **pass** (`/train/session` and `/train/session/done` in the route list). GitHub `checks` workflow: **not run yet** (needs the pull request; founder step 3 waits for it).
  - Old names: `TodayFirstStep` and its test `__tests__/today-first-step.test.tsx` are deleted; the only remaining mention in `src` or `__tests__` is a comment in `TodaySession.tsx:4`. `withPartner` appears nowhere in `src` or `__tests__`. Nothing imports either. **Pass.**
  - Outside the code: one new migration (below). No new variable in `.env.example`, no `process.env.` read added in `src`, no change to `package.json`, `package-lock.json` or `vercel.json`, no new cron entry (the existing daily reminders job gains a 7-day clean-up). New routes: `/train/session`, `/train/session/done`. `docs/funnel-counts.sql` gains the marker `today_session_start_tapped` (plain text file, no setup).
  - **Migration `00070_shared_sessions.sql`** (numbering: `origin/main` ends at 00069, so 00070 is next, no clash). Additive only: one column `profiles.allow_session_invites boolean NOT NULL DEFAULT true` (a constant default, no table rewrite), two new tables, three indexes, nine new functions. No drop, rename or type change, so it is not a "contract" step. Re-runnable: `ADD COLUMN IF NOT EXISTS`, `CREATE TABLE/INDEX IF NOT EXISTS`, policies dropped then recreated, `CREATE OR REPLACE FUNCTION`, `REVOKE`/`GRANT` repeat harmlessly; needs 00013, 00021, 00022, 00036, 00047 (all on main). RLS is on both new tables, own-rows SELECT only, no INSERT/UPDATE/DELETE grants. House style held: 18 `$$` (9 functions, each closed), no apostrophes in comments. `docs/check-migrations.sql` **matches**: rebuilt (324 to 339 things, "00001 to 00070, 70 files"), 15 new `00070` lines = 1 column + 2 tables + 3 indexes + 9 functions, the same 15 objects the file creates. **Safe with old code:** yes. Old code never reads the new column or tables, and the column defaults to true, so running 00070 before the merge changes nothing for live players. Down step (only if ever needed; a code rollback does not need it): `DROP FUNCTION IF EXISTS public.shared_session_view(uuid), public.my_session_invites(), public.set_session_progress(uuid, integer), public.cancel_session_invite(uuid, uuid), public.respond_session_invite(uuid, boolean), public.invite_to_session(uuid, text, text, jsonb, timestamptz, uuid[]), public.session_invite_candidates(text), public.can_invite_to_session(uuid, uuid, text), public.session_parent_ok(uuid); DROP TABLE IF EXISTS public.shared_session_members, public.shared_sessions; ALTER TABLE public.profiles DROP COLUMN IF EXISTS allow_session_invites;` (it drops any invites sent; run it only after the code that reads them is rolled back).
  - **Types vs SQL:** `src/lib/supabase/types.ts` matches the tables, the column and all seven player functions (args, returns, `user_id` nullable in `shared_session_view`). One small mismatch, **not blocking**: `shared_session_members.Row.status` is typed `'invited' | 'joined' | 'declined'` but the table also allows `'cancelled'`. No code reads that table's status directly (reads go through the functions), so nothing breaks; fix in a later change.
  - **App with 00070 not yet run (read from the code, not seen live):** the app still works and the invite UI stays hidden. `TodayInvites.tsx` returns nothing when its `shared_sessions` read errors; the dashboard invite card is null when `my_session_invites` errors; the Settings switch only shows when `allow_session_invites` is a boolean (the column is missing); the data export marks the two tables `unavailable` instead of failing; the daily clean-up ignores only error 42P01 (table missing). The Today picker, session runner, drill diagrams and finish screen need no database change.
  - Not checked, and why: **no preview screenshots** (nothing is pushed, so no Vercel preview; the builder also could not reach Supabase locally). **The SQL has never been executed**: no Postgres on this machine; the safety reviewer and I read it only. **No signed-in screen has been seen in a browser by anyone**; the light theme and reduced motion were not checked by eye. The invite flow has never run between two real accounts.
  - **Top risk:** the 00070 SQL running for the first time on the live database. If a statement fails, the SQL editor shows a red error and the friend and team invite flow will not work, while the rest of the release still works (the invite UI stays hidden). Second: untested signed-in screens on the live site, mainly the session runner and drill diagram on a real phone. You would notice either at once: a red error in step 1, or a blank or broken Today at step 5. Nothing here sends a message or push, so a bad invite cannot reach a player outside the app.
- Founder checklist (in order; one action per line; do not skip the first):
  1. **Run 00070 in Supabase BEFORE the merge.** Supabase dashboard, SQL editor, new query. Open `supabase/migrations/00070_shared_sessions.sql` from the repo (on GitHub: branch `exp/D12-today-session`, or ask the agent to paste it), copy all of it, paste, Run. You should see "Success. No rows returned". It is safe to run twice. If you see a red error, stop, copy the message to the agent, do not merge.
  2. **Confirm it ran.** New query, paste all of `docs/check-migrations.sql`, Run. It must list nothing missing. Specifically none of the `00070` rows may appear as missing: column `allow_session_invites`, tables `shared_sessions` and `shared_session_members`, three indexes, nine functions. If any is listed, stop and tell the agent.
  3. **Wait for the pull request.** The agent opens it from `exp/D12-today-session` (this check does not push). Its GitHub `checks` must be green. No environment variable to set, nothing to do in Vercel before the merge.
  4. **Merge.** Reply `merge <PR number>` once the checks are green. The agent merges through the pull request (main is protected) and Vercel builds production by itself. Wait for the deployment to show Ready in Vercel (a few minutes).
  5. **Check it live: deadeye.ie, tester account, phone size (390 px wide, or a real phone).** The tester must have no programme on the go, or Today shows the programme and not the picker. In this order, with what working looks like:
     a. **Today picker:** Today shows "Where are you training?" (At a hoop / No hoop / Weights room), "Who is training with you?" (Just me / With a friend / With my team), the session below and a "Start session" button. The old first-run card is gone. No console error.
     b. **Start a session:** pick At a hoop and Just me, tap Start session. A drill card opens; each drill shows its steps, makes and shots boxes (or "I did this drill") and "Ask the coach about this drill".
     c. **Drill diagram:** the animated court diagram plays once and stops; Pause and Replay work. Also open one drill from the library (`/drills/<name>`): the same diagram shows.
     d. **Finish screen:** finish the drills, the effort sheet opens, save. The finish screen shows the level card, Share, and two equal buttons "Done for today" and "Go again". The session appears in the history.
     e. **Invite a friend, only if a second test account exists** that is an accepted friend of the tester: on Today pick With a friend; the sheet "Invite a friend" lists that friend by name only; tick them, "Send invite". On the second account's Today an invite card appears with Join and Not now (the same size). Tap Join there; on the tester's Today the friend shows "In". Do not use real players' accounts. If there is no second account, skip this and say so: the invite flow has then never run live.
     f. **Settings switch:** Settings shows "Let friends and teammates invite me", on by default, with the hint about names and drills done. Switch it off and refresh: it stays off. Switch it back on.
  6. **If something is broken:** Vercel, Deadeye project, Deployments, find the deployment that was live before the merge, menu, "Instant Rollback" (never "Redeploy" an old deployment: it rebuilds the old commit). Once fixed, "Undo Rollback" or new merges will not go live. A rollback does not undo 00070, and it does not need to: the old code works with 00070 in place (down step above only if ever wanted). Never test with `/api/cron/reminders`: it sends reminders.
  7. **After the deploy,** ask the agent to run `get_runtime_errors` for production (Hobby keeps logs about an hour, so soon). The daily clean-up's first run at `/admin/cron-runs` should show Worked, with no "Shared session clean-up failed" in its result.

## D13 · Live session bar · review (exp/D13-live-session-bar)
- Hypothesis: a player who leaves a running session for another tab has no sign it is still going, so they start again or lose their place; a bar that stays on screen with the title, a timer and the next thing to do brings them back to the exact drill or set (founder, 2026-12-07).
- Change: a slim bar above the bottom tabs on every app page while a drill session (`train/session`) or a gym workout (`workouts/new`) is live on the phone: drill rail, live dot, title, "Now"/"Next" line, the timer; an orange countdown ring for rest and timed drills; a "3 in" chip when training together; "Still training? Keep going / Finish / Discard" after 3 h. No close button; hidden on the session screens, forms, `/video` (camera tracker), `/ai-coach/chat`. Spec, ideas kept and cut, and checks: `design/2026-12-07-live-session-bar.md`. Mockups: `design/mockups/2026-12-07-live-session-bar-*.html` and `.png` (directions, pages, gym, states, light, 360).
- Build note: new `src/components/layout/LiveSessionBar.tsx` rendered inside the `nav` in `BottomNav.tsx` (above the tab grid) and `src/lib/liveSession.ts` (pure, tested: the two drafts to one live session). It reads the drafts already on the phone (`deadeye-today-session-draft-v1`, `hoopiq-workout-draft-v1`); add to them `title`, step names, planned shots, `updatedAt` and the countdown end (`DrillTimer`, gym `restEndsAt`, which must now survive leaving the page). No database change, no new personal data. The bar sets `--live-bar-h` on `<html>`; `(app)/layout.tsx` `main` `pb-20` becomes `pb-[calc(5rem+var(--live-bar-h,0px))]`, and `QuickLog`'s button and menu offsets add the same variable. Export `QuickLog`'s `HIDDEN_ON` and reuse it; also hide while an input has focus. Reuse the D12 runner's rail classes. Today shows "Continue session" while live. Needs the `docs/design.md` text proposed in the doc (Motion, "Live session bar") once the founder approves.
- Founder (2026-12-07): direction B approved for build; "Still training?" after 3 h; keep the "3 in" chip and "Cian joined"; Continue session on Today; desktop skipped for now; the proposed `docs/design.md` text approved.
- Signal: second session started within 7 days of the first (a returning player finds the way back). Under about 30 players this is a hint.
- Built: 2026-12-07, branch `exp/D13-live-session-bar`, not pushed by builder. `src/lib/liveSession.ts` (pure: both drafts to one live session, every line, idle, `together()` for the chip), `src/components/layout/LiveSessionBar.tsx` + `useLiveSession.ts` inside `BottomNav`'s nav (playing mode), `--live-bar-h` on `main` and `QuickLog` (its `HIDDEN_ON` exported and reused, plus hidden while a text field has focus), `live-pulse`/`live-flash` in `globals.css` (still under reduced motion). Runner draft gains `title`, `steps`, `sharedId`, `updatedAt`, `timer` (`DrillTimer` reports runs and resumes them); gym draft gains `restEndsAt`, `restSeconds`, `updatedAt` (the rest now survives leaving the page). "Finish" opens each session's finish sheet via `?finish=1`. Today shows "Continue session" while live. `docs/design.md` Motion text added. No migration, no new event marker, no new personal data (device only). Tests: `__tests__/live-session.test.ts` (17), `__tests__/live-session-bar.test.tsx` (12), one in `today-session.test.tsx`. Checked at 390 and 360 px on localhost in a same-origin iframe (signed-out temp page, deleted), dark and light; not checked signed in or on a phone.
- Safety: **PASS** (2026-12-07 re-review, safety-reviewer, branch at 1e6e9d6). Skills: all 5 loaded. Every finding below is fixed in
  1e6e9d6 ("D13: safety fixes"), checked in the code:
  - B1: `SessionRunner.tsx:386-393` adds "Discard session" on every step, at any time, above the sticky bar (`pb-28`, `:282`).
    It uses the shared `src/components/layout/DiscardConfirm.tsx` ("Discard this session? Nothing will be saved.", Keep session
    focused first). Discard runs `clearDraft()`, which removes the draft and tells the bar, then goes to the dashboard. The
    bar's "Still training?" uses the same confirm.
  - F1: `LIVE_DRAFT_KEYS` (`src/lib/liveSession.ts:14`) is cleared in `src/lib/signOut.ts:42-43` (Settings sign-out) and on
    account deletion (`ProfileSettings.tsx:62`). The tester reset already clears every `hoopiq-` and `deadeye-` key.
  - F2: the link label now includes "N in, training together" (`LiveSessionBar.tsx:192-193`). "X joined" is read once through
    a `role="status"` `sr-only` span outside the link (`:197-199`).
  - Nothing new broke: no new data, URL, call or route. The confirm wording is calm, and Keep is the default.
  - N1 stands (discard does not leave the train-together session on the server).
  - N2 (note, from before D13): `src/app/parent-approval/WaitingForParent.tsx:55` and `:69` sign out and delete without
    `signOutOfThisPhone()`, so a player locked after a parent withdraws keeps their drafts and saved rims on the phone. Fix
    later: use `signOutOfThisPhone()` there, and clear `LIVE_DRAFT_KEYS` and `SAVED_RIMS_KEY` after delete.
  - Not checked: tests not run by me (builder reports 2053 passed); no signed-in screen or screen reader.
  Earlier verdict, kept for the record:
- Safety (first pass): **BLOCK** (2026-12-07, safety-reviewer, branch at fd06e9b). Skills: all 5 loaded. One block, in the drill runner, and a
  small fix. Everything the brief asked about passes: the chip and joined line, nothing leaving the phone, the drafts, Discard's
  confirm, no pressure items on the bar, and the check page is gone. Not checked: no migration, so the Supabase advisors were
  not run (nothing to check); no signed-in screen, phone or screen reader (code read only); tests not run by me (builder
  reports 2050 passed). The security review was done inline (no sub-agent tool) and found nothing at high confidence.
  - **B1 (block)** `src/app/(app)/train/session/SessionRunner.tsx:173-176` and `:381` (no exit), shown by
    `src/components/layout/LiveSessionBar.tsx:7-8` and `src/components/today/TodaySession.tsx:164-177`. A drill session can't be
    ended for 3 hours. Finish needs a drill done, the runner has no Discard (the gym logger does: `workouts/new/page.tsx:911`),
    and the bar's Discard appears only after 3 h. So a 13-year-old who opens a session to look, then taps away, gets a pulsing
    bar on every page. Today's picker is also replaced by "Continue session" for 3 hours. The only way out sooner is to tick
    "I did this drill" falsely and save made-up training. The bar's comment (`LiveSessionBar.tsx:7-8`) and the approved
    `docs/design.md` text say "finish or discard happen inside the session"; for drills that is not true. Standard: agent rule
    "messages to people (in-app nudges) free of dark patterns" (this one is obstruction); ICO Children's Code standard 13
    (nudge techniques); DPC Fundamentals s.7.3 (no nudge layouts); EU DSA Art 28 guidelines 2025 (persuasive design aimed at
    engagement, benchmark); GDPR Art 5(1)(d) (it pushes false records). Fix: add a plain "Discard session" text button to the
    runner, under the drill card or beside the sticky bar at `:381`, styled like `workouts/new/page.tsx:911`. Use the same
    confirm as the bar (`LiveSessionBar.tsx:166-180`: "Discard this session? Nothing will be saved." with Keep session focused
    first, then Discard). On Discard, call `clearDraft()` (`:182`, already sends `LIVE_SESSION_EVENT`) and
    `router.push('/dashboard')`. Add a test in `__tests__/live-session-bar.test.tsx`: Discard needs the confirm, and the bar
    is gone afterwards.
  - **F1 (fix soon)** `src/lib/signOut.ts:39-43` and `src/app/(app)/profile/ProfileSettings.tsx:57-61`. Signing out and
    deleting the account don't clear the two drafts (`deadeye-today-session-draft-v1`, `hoopiq-workout-draft-v1`). The drafts
    were on main before, but D13 shows them on every page and on Today, and the runner draft now holds the train-together
    session id. On a shared family phone, the next person to sign in sees the last player's session and progress, and can
    save it into their own account. The privacy page (`src/app/privacy/page.tsx:193`) says deleting the account deletes
    everything straight away. Not a block: nothing leaves the phone, and `shared_session_view` returns nothing to a
    non-member (`00070:352-355`). Standard: GDPR Art 5(1)(f), Art 25; checklist precedent (saved rims cleared at sign-out).
    Fix: in both places add `localStorage.removeItem(SESSION_DRAFT_KEY)` and `localStorage.removeItem(WORKOUT_DRAFT_KEY)`
    (import from `@/lib/liveSession`). The basketball and games drafts could be cleared in the same step.
  - **F2 (fix soon, accessibility)** `src/components/layout/LiveSessionBar.tsx:208`. The link's `aria-label` replaces the
    card's text, so screen reader users never hear "3 in" or "Cian joined". Standard: WCAG 2.1 2.5.3 Label in Name and
    4.1.3 Status Messages. Fix: add `${team?.count ? ` ${team.count} in.` : ''}` to the label. Read the joined line in a
    `sr-only` `role="status"` span outside the link, so it is announced once.
  - **N1 (note)** Discarding a train-together session (from the bar now, and from the runner after B1) does not tell the
    server, so the others keep seeing the player as "in" until the session expires. They joined, so this is not a privacy
    issue. Leaving the session properly could come later.
  - **Checked and passing.** Chip and joined line: only status `in` is counted or named (`src/lib/liveSession.ts:273-277`).
    The server also returns rows only to a member who joined (`00070:348-355`, the D12 view, coach and under-18 rule kept).
    Nobody is named on the first read; the line shows for 5 s. A failed or rejected call shows nothing
    (`LiveSessionBar.tsx:54`, `:63-65`). It only reads while the bar is shown, not idle, the page visible and the phone
    online. A draft edited by hand can't widen this: the id must be a UUID (`liveSession.ts:22`) and the server checks
    membership; the plan is re-checked with `parseSlugs` (`:96`); names are shown as React text. Nothing new leaves the
    phone: no event, log or AI call. The only call is the existing RPC with the session id, and the URL adds only
    `finish=1` (drill slugs and `shared=` were already in D12's URLs). `finish` is only compared to `'1'`
    (`train/session/page.tsx:44`), and Finish opens the sheet; it never saves on its own. Drafts are stored on the phone only,
    and the privacy page already names "unsent drafts" kept on the device (`privacy/page.tsx:340`), so no new line is
    needed. They count as strictly necessary under ePrivacy Reg. 5(3) (a feature the player asked for). Discard confirms with
    Keep session focused and says "Nothing will be saved" (`LiveSessionBar.tsx:142-180`). No %, XP, streak or friends'
    progress anywhere on the bar. The timers are the drill's own; the pulse and flash are still under reduced motion.
    "Still training?" informs and doesn't nag. Parent gate: no new feature; train-together stays behind D12's
    `session_parent_ok`. Access: no new route, table or migration; `requireUser()` is kept. Mockups use a made-up name
    ("Cian") and no photos. `src/app/parents/zz-live-bar-check` is gone from the tree and the index. DPIA: no new data
    type, recipient or processing, so no update is needed.
  - **Data map.** Runner draft, new fields `title`, `steps` (drill names and planned shots from the public library),
    `sharedId`, `updatedAt`, `timer`. Gym draft, new fields `restEndsAt`, `restSeconds`, `updatedAt`. About: the player
    (their training in progress). Why: to show the session and get back to it. Basis: Contract (the feature asked for);
    ePrivacy strictly necessary. Stored: `localStorage` on the phone only, no table. Read by: the app on that phone. Sent: none
    (`sharedId` already goes as the RPC parameter since D12). Export: not applicable (Deadeye does not hold it). Deletion:
    cleared on Finish or Discard; not on sign-out or account deletion (F1). Kept: until Finish or Discard. The
    `shared_session_view` rows (`display_name`, `status`, `is_me`) are held in memory only, never stored, and gone when the
    bar closes.
- Release check: **PASS with one named risk** (2026-12-07, release-checker, branch `exp/D13-live-session-bar` at 00a998a, 0 commits behind `origin/main` 04cb232, checked in the `d13` worktree; no pull request yet, so no GitHub checks and no Vercel preview exist). Skills: all 3 loaded.
  - Gates: `npx tsc --noEmit` **pass** (exit 0). `npx eslint` on the 16 changed `src` files and 3 changed tests **pass** (no output, exit 0). `npm test` **pass**: 181 files passed, 2 skipped; 2053 tests passed, 2 skipped. `npx next build` **pass** (exit 0, all routes listed). Not run: GitHub `checks` (no pull request yet).
  - Outside the code: **no migration** (nothing under `supabase/migrations/`), **no new variable** (`.env.example` unchanged, no `process.env.` added in the diff), no new route, no `vercel.json` or cron change, no new dependency (`package.json` and lockfile unchanged). Nothing for the founder to run in Supabase or set in Vercel. A rollback is safe on every count: the new code only reads and writes phone storage.
  - Temporary page: `src/app/parents/zz-live-bar-check` is not in git (`git ls-files` finds nothing) and not on disk (`src/app/parents/` lists only the real pages); nothing in `src` or `__tests__` refers to `zz-live`.
  - Removed names: no file deleted. Lines removed from exports or constants are `TodaySessionPage` (same name, new `finish` search param), `DrillTimer` (same name, new props; its two importers `drills/[slug]/page.tsx` and `SessionRunner.tsx` still compile), `HIDDEN_ON` (now exported from `QuickLog.tsx`, used by `LiveSessionBar.tsx`) and the gym page's `DRAFT_KEY` literal (now `const DRAFT_KEY = WORKOUT_DRAFT_KEY` from `liveSession.ts`; the other `DRAFT_KEY`s belong to the basketball and games pages). `tsc` passing confirms nothing else imports a removed name.
  - `--live-bar-h`: the padding is `pb-[calc(5rem+var(--live-bar-h,0px))]` on `main`, and the same variable is added to `QuickLog`'s button and menu offsets. The compiled CSS has the spaces, `calc(5rem + var(--live-bar-h,0px))`, so it is valid. With no live session the bar sets nothing (and removes the variable on cleanup), the fallback is `0px`, and the padding is the old 5rem. Desktop: `md:pb-0` still applies and the bar is inside the phone-only nav. Coach mode: the bar renders only for `mode === 'playing'`.
  - Safety lines: the D13 "Safety:" verdict is PASS (re-review at 1e6e9d6). The one later commit, 00a998a, is the N2 fix: `WaitingForParent.tsx` signs out through `signOutOfThisPhone()` in both places (sign out, and after a delete request). It stops reminders, signs out, and clears saved rims and `LIVE_DRAFT_KEYS`; errors are still caught and the screen still goes to `/login` or `/`.
  - After the D12 deploy: `get_runtime_errors` for production, last 24 h: one group, a Node `url.parse()` deprecation warning on `/api/cron/reminders` (count 1, first seen 2026-11-25). Not from D12 or D13; nothing on D12's routes.
  - Not checked, and why: **no preview screenshots** (nothing is pushed, so no Vercel preview). **No signed-in screen has been seen on a real phone by anyone**; the builder looked at 390 and 360 px on localhost in a signed-out iframe. Behaviour across phone lock, a discarded browser tab and notifications is untested. Knowledge file last researched 2026-11-07 (30 days): no new research, because this release has no migration, env var or cron.
  - **Top risk:** the bar and its padding on the signed-in app on a real phone, the one thing nobody has seen. It sits inside the fixed bottom nav on every app page, so a wrong measurement would cover the bottom of a page or the Log button, or the bar would stay on screen when no session is running. You would notice a bar that is still there after you finish or discard (a leftover draft), or content cut off above the tabs. Second, a small surprise: a player who already has an unfinished gym workout draft on their phone from before this release will see the bar (as "Still training?" if it is over 3 hours old); Discard works there, with its confirm. Old drill-session drafts are ignored.
- Founder checklist (in order; one action per line):
  1. **Nothing to run in Supabase and nothing to set in Vercel.** This release has no migration and no new variable.
  2. **Wait for the pull request.** The agent opens it from `exp/D13-live-session-bar` (this check does not push). Its GitHub `checks` must be green. Vercel also makes a preview link on it; you may open it signed in as the tester only (previews use the live database; save nothing you would not want live), but the real test is step 4.
  3. **Merge.** Reply `merge <PR number>` once the checks are green. The agent merges through the pull request (main is protected) and Vercel builds production by itself. Wait for the deployment to show Ready in Vercel (a few minutes).
  4. **Check it live at deadeye.ie, signed in as the tester, on your phone or at phone size (390 px wide).** In order:
     a. Open Today and start a drill session. On the session screen itself there is **no** bar (it hides there). "Working": the session opens as before.
     b. Tap another tab (Dashboard, or Progress). A bar sits just above the tabs: live dot, the session title, a "Now" line and a running timer. Wait 10 seconds: the timer counts up. Nothing is cut off behind the bar and the round Log button sits above it. Open two or three more tabs: the bar stays on each.
     c. Tap the bar. It returns you to the same drill you left, with your ticks and notes still there.
     d. Open Today: it shows "Continue session" instead of a new picker.
     e. Back in the session, tap "Discard session" (a plain text button on every drill). A confirm asks "Discard this session? Nothing will be saved." with "Keep session" highlighted first. Tap "Keep session": you stay in the session. Tap Discard session again, then Discard: you land on the dashboard and the bar is gone. Today shows the normal picker again. Nothing was saved to your history.
     f. Gym workout: Workouts, new workout, add one exercise, log a set so the rest timer starts. Leave to another page: the bar shows the workout with an orange ring counting the rest down, and the edge flashes once when the rest ends. Tap it to return to the workout. Then tap "Discard workout" in the logger and confirm, so the tester is clean.
     g. Sign out: start a drill session, leave to another tab (bar shows), then Settings, Sign out, and sign in as the tester again. "Working": no bar, and Today shows the normal picker.
     h. Open a page with a text field and tap into the field: the bar hides while you type and comes back when you leave the field.
  5. **If it is broken** (the bar will not go away, covers content, or a page errors): Vercel, Deadeye project, Deployments, find the deployment that was live before the merge, menu, "Instant Rollback" (never "Redeploy" an old deployment: it rebuilds the old commit). Once fixed, "Undo Rollback" or new merges will not go live. There is no migration to undo. A leftover draft on a phone after a rollback is harmless: the old code ignores it.
  6. **After the deploy,** ask the agent to run `get_runtime_errors` for production (Hobby keeps logs about an hour, so soon). Never test with `/api/cron/reminders`: it sends reminders.
