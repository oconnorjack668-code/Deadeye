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

## S58 · 33 new sign-ups, none got into setup · review (exp/S58-before-setup-counts, PR #177) (P1, provisional, found by support-triage 2026-11-30)

Report: [support 2026-11-30](reports/2026-11-30-support.md) · for builder to check the cause first, after the founder's check

- Hypothesis: 33 accounts joined 23-30 Nov (35 to 68). In the 7-day column finished setup, welcome and every later step are 0, and all 33
  gave the same sign-up answer ("A friend or teammate"). Either they are not people (`signup/page.tsx:59` calls `auth.signUp` from the
  browser with no bot check, so a script can skip the form) or real players are stuck at the email step (hourly email limit, spam, a bad
  link). Not confirmed: no report text, no Supabase or Vercel access from the cloud. No code fault found in sign-up, verify-email, the
  callback or D4 setup (migrations 00068/00069 applied 24 Nov).
- Change: founder check first (Supabase Users: how many of the 33 confirmed; Auth logs: any `over_email_send_rate_limit`; Resend bounces).
  Then by result: bots, turn on Supabase CAPTCHA (Turnstile) and pass `captchaToken` in `signup/page.tsx:59` and `verify-email/page.tsx:42`;
  email limit, raise it and check Resend; confirmed but stuck, builder reproduces on the live site. In all cases add a "Started setup" row
  (`setup_started`) to `src/lib/funnel.ts` and a test that every name in `events.ts` is a funnel row.
- Signal: no new report of this; next Monday's file shows how many new accounts started setup, and "joined" no longer jumps with 0 activity.
- Activation analyst (2026-11-30, [report](reports/2026-11-30-activation.md)): kept as the one NEXT (it is the new biggest drop, Joined to setup, 40 of 68 lost;
  0 of 33 new against 27 of 35 before, Fisher p below 0.0001). Setup broken by D4 is not ruled out (never tried on a phone, S56).
  **Step 1, builder, now (E13 in the report; no screen change, no migration, no approval to wait for):**
  (a) `src/lib/funnel-server.ts`: keep `email_confirmed_at` from `listUsers` and load `age_checks` (`is_16_plus`, `consent_status`)
  for the cohort; (b) `src/lib/funnel.ts`: a first group "Before setup": Confirmed their email, Under 16 and waiting for a parent
  (`is_16_plus` false and not `approved`), Opened setup (`setup_started`); (c) `src/lib/agentCounts.ts`: print 1 to 4 as "under 5"
  in every step row and in the heard-from 1st-session column, and no 7-day split when fewer than 5 joined in 7 days (E6 safety
  finding 2, 16 Nov; the 11-30 file printed raw 1-4 counts again); (d) tests in `__tests__/funnel.test.ts` and the agentCounts
  test, plus support-triage's check that every name in `events.ts` is a funnel row (or listed as not one). Safety-reviewer
  confirms the privacy page needs nothing new (`setup_started` named since D4 F1; email status and age answer already held;
  counts only). Builder fallback if "too big": (c) as its own PR first, then (a), (b), (d).
  **Step 2, by the founder's check:** CAPTCHA (safety first: third party sees under-18s) or E14 honeypot if not players; email
  settings if real players get no email; builder reproduces on the live site if they confirmed and stalled in setup (P1).
- Founder SQL, counts only, Supabase SQL editor (works before step 1 ships; owner and test accounts made since 23 Nov are included):
  `select count(*) joined, count(*) filter (where u.email_confirmed_at is not null) confirmed, count(*) filter (where exists
  (select 1 from public.app_events e where e.user_id = u.id and e.name = 'setup_started')) opened_setup, count(*) filter (where
  a.is_16_plus = false and a.consent_status <> 'approved') waiting_parent, count(*) filter (where p.onboarding_completed)
  finished_setup, count(distinct u.created_at::date) signup_days, (select max(c) from (select count(*) c from auth.users where
  created_at >= '2026-11-23' group by date_trunc('hour', created_at)) h) most_in_one_hour from auth.users u left join
  public.age_checks a on a.user_id = u.id left join public.profiles p on p.id = u.id where u.created_at >= '2026-11-23';`
- Decision line (set 2026-11-30, before any data; joined since 23 Nov, read on `/admin/funnel` or the SQL): confirmed under 5:
  the problem is before the app (not players, or email not sent); step 2 by the founder's test email. 5 or more confirmed and
  5 or more waiting for a parent: the parent gate; next is a parent-approval item, safety first. 5 or more opened setup and
  under 5 finished: setup is broken or too hard; fix it before every other item. None of these: read the 12-07 file.
  Guardrail: nothing players see changes; existing `/admin/funnel` rows unchanged; the public file prints no count from 1 to 4.
  Reach: all 33 at once (the data is already stored), no new sign-ups needed. Read: the day step 1 is live, then 2026-12-07.
- Built (2026-11-30, builder, step 1): `exp/S58-before-setup-counts` head 657d9bd, PR #177. `funnel-server.ts` reads `email_confirmed_at` and `age_checks` (`is_16_plus`, `consent_status` only); `funnel.ts` adds the "Before setup" group second (main line stays `groups[0]`): Confirmed their email, Under 16 not approved by a parent, Opened setup; `NOT_FUNNEL_ROWS` lists events deliberately not shown. `agentCounts.ts`: the under-5 rule ported from E6 (7d4ab59) plus the two club player lines; the under-16 row prints `-` under Everyone. Tests: 1952 pass; 8+ new tests fail on main. No migration, no env var, nothing players see.
- Safety: step 1 `exp/S58-before-setup-counts` (head 7ce47ce, base e041f4f): PASS WITH NOTES (2026-11-30), no BLOCK. Nothing a player
  sees changes. No new data is collected or stored: the branch reads two things already held (email confirmed, the age answer with
  its approval status) and turns them into counts. Findings, most urgent first:
  (1) FIX SOON, best done in this branch before the 7 Dec 08:30 run (2 lines and a test): `src/lib/agentCounts.ts:182-183` prints
  "Under 16 and waiting for a parent" in the Everyone column of the public file. Everyone minus 7 days is then the number of
  under-16s who joined 8 to 30 days ago (unapproved accounts are deleted at 30 days, `parentApproval.ts:21`) and still have no parent
  approval. Comparing two weeks' Everyone cells also shows how many of them were approved. Those numbers are often 1 to 4, and the
  fact they give away is a child's age band plus their family's consent. That is more sensitive than the activity steps I accepted on
  16 Nov, and the agents do not need it (the decision line reads `/admin/funnel` or the SQL). Standards: GDPR Art 5(1)(c) and
  Art 25(1); ICO anonymisation guidance 2025 (the "motivated intruder" test); Government Analysis Function SDC 2026 and Eurostat
  SDC 2024 (disclosure by differencing). Fix: in `countsFile`, the Everyone cell for `step.key === 'waiting_for_parent'` reads `-`.
  Keep the 7-day cell: weekly windows do not overlap, so differencing them gives nothing back. Add a line under the table, "Waiting
  for a parent is shown for the 7 days only; `/admin/funnel` has the rest", plus a test that the Everyone cell is `-` and the 7-day
  cell follows the under-5 rule. Accepted leftover: if all of 5 or more new players are waiting, anyone who knows one of them joined
  learns they are under 16. Record it in R8 (below).
  (2) NOTE: `src/lib/funnel-server.ts:67` counts `withdrawn` (a parent took approval back and the account is locked) as "waiting for
  a parent". For the public file, merging the two is the more private choice: keep it that way. Make the label true instead:
  "Under 16, not approved by a parent" (`funnel.ts:158`, both tests). The founder SQL in this item counts the same way.
  (3) NOTE, already on main, not this branch: `agentCounts.ts:222` prints "Club not listed" suggestions as a raw number. It counts
  suggestions, not named players, and shows no club name, so no change is needed.
  The builder's leftover (Everyone minus 7-day): accepted for the activity and email rows, as on 16 Nov, with the 23 Nov conditions
  (agents write "under 5", never a worked-out 1 to 4). The waiting row is the exception: see (1).
  Privacy page: I agree that no change is needed. `privacy/page.tsx:72` names the age answer, `:71` names the email address, and
  `:147` names "opening setup before you finish it". Counting them serves the purpose the page already gives ("see where new players
  get stuck so we can fix it", `:153`) on the same legitimate interest (`:184`). What gets published is counts with 1 to 4 hidden.
  DPIA R8: yes, still needed. My 23 Nov condition is not met (`docs/legal/dpia.md:93` covers only the sign-up answers). It is outside
  my write area, so here is the exact text to append to R8's mitigations: "Funnel step counts are in the public file too, including
  the Before setup counts (email confirmed, under 16 and waiting for a parent, opened setup) and the players on a team or with a
  home club: 1 to 4 read 'under 5', and the 7-day column has no split when fewer than 5 joined. The waiting-for-a-parent count is
  printed for the 7 days only, never for everyone. Accepted leftover: the difference between two rows, between a total and its
  answers, or between two weeks' files can give back a number under 5, and if every new player in a week is waiting, each of them
  is shown to be under 16; agents write 'under 5', never a worked-out 1 to 4." Also change line 12 to "Updated 2026-11-30 (S58):
  public counts (R8)." If fix (1) is not made, leave out the sentence "The waiting-for-a-parent count ... never for everyone."
  Data map. (a) `email_confirmed_at`: what = whether and when the address was confirmed; about = every player; why = to tell the
  email step apart from setup (S58); basis = legitimate interest (`privacy/page.tsx:184`); stored = `auth.users`, unchanged; who
  reads = service role, only through `/admin/funnel` (`checkIsOwner`, `admin/funnel/page.tsx:28`) and the counts job (`CRON_SECRET`,
  `cron/agent-counts/route.ts:34-35`); sent = nowhere new, a count in the public file under the under-5 rule; export = the email is
  in it (`export/route.ts:145`) but the confirmed time is not (already so on main; NOTE, low); deletion = removed with the auth user
  (`accountDeletion.ts:74`); kept = for the life of the account, and the published counts stay in git history. (b)
  `age_checks.is_16_plus` and `consent_status` (two columns, never parent name, email or tokens): about = every player, saying who
  is under 16 and whether a parent approved; why = to see whether new players stop at the parent gate; basis = legitimate interest
  for the count (the gate itself is consent and legal obligation); stored = `public.age_checks` (00036), unchanged; who reads = RLS
  on, read-own policy only, REVOKE from anon and authenticated (00036:61-67), and here the service role with the same two callers;
  sent = a count in the public file (see 1); export = included (`export/route.ts:61`, tokens stripped); deletion = ON DELETE
  CASCADE (00036:36); kept = for the life of the account, and unapproved accounts are deleted at 30 days.
  Per file: `src/lib/funnel-server.ts` (data, access): server only, not imported by any client file, and selects only the two
  columns; see (2). `src/lib/funnel.ts` (data, owner page and public file): adds a "Before setup" group that sits outside the main
  line, so the biggest drop is unchanged; `NOT_FUNNEL_ROWS` adds no event (`events.ts` is unchanged, so no clause change).
  `src/lib/agentCounts.ts` (data, public file): every funnel cell, the answers table, the biggest-drop line and the two club player
  counts now follow the under-5 rule (`:149-157, 177-183, 201, 207-208, 216, 218`). This meets my E6 findings of 16 and 23 Nov. See
  (1). `docs/agent-os/data/README.md` (copy): accurate. `docs/agent-os/knowledge/builder.md` (none): notes only.
  `__tests__/funnel.test.ts` and `__tests__/agentCounts.test.ts` (none): hold no personal data, and they pin the under-5 rule and
  the event-row check. Parent gate, messages, nudges, AI provider: not applicable, because no player-facing change, no message and
  no AI. Public surfaces: only the counts file, see (1). Security review: no new route, table, policy or secret; the admin client
  is reached only behind the owner check and `CRON_SECRET`. Accessibility: nothing a player taps or reads changes.
  Not checked: I did not run the tests, tsc or the build (the scratch worktree has no `node_modules`; release-checker runs them). I
  read the logic by hand against the tests. No migration, so no Supabase advisors. The live `/admin/funnel` was not opened.
  Step 2 (CAPTCHA) still needs its own review: privacy page, DPIA, and Cloudflare as a processor.
- Release check (2026-11-30, release-checker, step 1 `exp/S58-before-setup-counts`, head 657d9bd, base e041f4f = `origin/main`, 0 commits
  behind; branch is on origin): PASS, nothing to send back. `npx next typegen` ran first (fresh worktree). `npx tsc --noEmit` pass.
  `npx eslint` on the 5 changed code and test files pass, no warnings. `npm test` pass: 175 files passed, 2 skipped; 1952 tests passed,
  2 skipped. New migrations: none (`supabase/migrations/` untouched, so `docs/check-migrations.sql` needs no rebuild). New `.env.example`
  variables: none, and the diff has no `process.env`. No change to `vercel.json`, `package.json`, `src/app` or any route; the cron
  `agent-counts` already existed and has the same schedule. Safety fixes 1 and 2 (commit 657d9bd) match the reviewer's asks: the Everyone
  cell for `waiting_for_parent` prints `-` (`agentCounts.ts`, `WAITING_FOR_PARENT`), the 7-day cell keeps the under-5 rule, the line
  "Waiting for a parent is shown for the 7 days only; `/admin/funnel` has the rest." sits under the table, a test pins all three, and the
  label is "Under 16, not approved by a parent" in `funnel.ts` and `funnel.test.ts`. The safety verdict has a line for all 7 changed files
  (`funnel-server.ts`, `funnel.ts`, `agentCounts.ts`, `data/README.md`, `builder.md`, both test files). Not checked: the GitHub `checks`
  workflow (no pull request yet; the founder waits for green before replying `merge`); Vercel build status, preview and
  `get_runtime_errors` (Vercel tools not connected in this cloud session); no preview screenshot (no Chrome, and the only changed screen is
  the owner page `/admin/funnel`, which needs the owner account, so it is checked live in step 4). The reviewer read 7ce47ce; 657d9bd only adds the two
  fixes above (4 files, 26 lines), which I read. Two small notes, no action: (a) when fewer than 5 joined in 7 days both cells of the
  under-16 row print `-` while the note still says it is shown for 7 days; harmless. (b) The new `age_checks` query runs inside the same
  `Promise.all` as the others, so if it ever errors, `/admin/funnel` and the Monday counts job fail together (the table exists since 00036
  and the service role reads it; no migration involved).
  Top risk: `/admin/funnel` shows an error page, or the 08:30 Monday run of `agent-counts` fails on the new `age_checks` read. Nothing a
  player sees can break. You would notice an error on `/admin/funnel` straight after the deploy, or "Failed" at `/admin/cron-runs` on
  7 Dec. Migrations: none, so nothing to undo in Supabase, and rollback is safe with the old code.
- Founder checklist (no migration, no env var; follow in order):
  1. Supabase SQL editor: nothing to run for this branch. (Step 3 below is a read-only count you can run now, before the merge.)
  2. Vercel environment variables: none to set, so no redeploy step. Do not press "Redeploy" on any old deployment; the merge builds the new one.
  3. Your S58 diagnostic checks (counts only, these work before the merge and are what decide step 2; do not wait for the code):
     a. Supabase SQL editor: paste the "Founder SQL, counts only" query above (joined, confirmed, opened_setup, waiting_parent,
        finished_setup, signup_days, most_in_one_hour). "Working" = one row comes back. Note `confirmed`, `waiting_parent`, `opened_setup`.
     b. Supabase -> Authentication -> Users: look at the 23-30 Nov sign-ups. Do they have real-looking emails? How many show a confirmed
        time? Supabase -> Logs -> Auth: search for `over_email_send_rate_limit` and any sign-up errors from 23 Nov on. Resend dashboard:
        any bounces or blocked sends? Write the three answers in this item.
     c. Phone sign-up test: on your own phone, in a private tab on deadeyeapp.vercel.app, sign up with a fresh test email address you can
        open (for example a plus address). Time it: does the confirmation email arrive within
        2 minutes (check spam too)? Open the link on the phone: does it land in setup (name, then the steps) and can you finish it?
        Write down where it stops, if it does, with a screenshot. This also covers "setup never tried on a phone" (S56). Delete the test
        account afterwards (Settings, delete account) so it does not count in the funnel.
     d. Read against the decision line above: confirmed under 5 = the problem is before the app (step 2: your test email in 3c, then
        CAPTCHA or honeypot after safety); 5 or more confirmed and 5 or more waiting for a parent = the parent gate; 5 or more opened
        setup and under 5 finished = setup is broken, fix first.
  4. DPIA (legal text is yours; the agents do not write it). Open `docs/legal/dpia.md`, find R8 (around line 93), and append this to R8's mitigations:
     "Funnel step counts are in the public file too, including the Before setup counts (email confirmed, under 16 and waiting for a parent,
     opened setup) and the players on a team or with a home club: 1 to 4 read 'under 5', and the 7-day column has no split when fewer than
     5 joined. The waiting-for-a-parent count is printed for the 7 days only, never for everyone. Accepted leftover: the difference between
     two rows, between a total and its answers, or between two weeks' files can give back a number under 5, and if every new player in a
     week is waiting, each of them is shown to be under 16; agents write 'under 5', never a worked-out 1 to 4."
     Also change line 12 of the DPIA to: "Updated 2026-11-30 (S58): public counts (R8)." Do this in the same pull request or a docs
     pull request, before the 7 Dec 08:30 run. (Fix 1 was made, so the sentence about the 7 days only stays in.)
  5. Merge: wait for the pull request to be opened (the next message names its number) and for its `checks` to be green, then reply in
     the conversation `merge <PR number>`. `main` is protected, so the merge goes through the pull request, never a direct push. The
     merge uses the head commit 657d9bd; if the branch gets another commit first, ask for a new release check.
  6. Live check after Vercel deploys (about 2 minutes), deadeyeapp.vercel.app, signed in as the owner account (`/admin/funnel` is owner-only, `checkIsOwner`): open `/admin/funnel`. Working = the page loads with no error, a new first group
     called "Before setup" shows three rows (Confirmed their email, Under 16, not approved by a parent, Opened setup) with real numbers,
     the "Joined" to "Finished setup" rows and the biggest-drop line look the same as before, and the Confirmed their email number
     matches `confirmed` from 3a (it may differ by owner and test accounts or by new sign-ups). Then open the tester account on a phone:
     Home and Log shots load as usual (nothing a player sees changed).
  7. Public file: it is written on Mondays at 08:30 Irish time (next 7 Dec). Open `docs/agent-os/data/` on main then: the file has a
     "Before setup" table, the under-16 row shows `-` under Everyone, no step shows a raw 1, 2, 3 or 4 (it says "under 5"), and
     `/admin/cron-runs` shows `agent-counts` as Worked. Do not run `/api/cron/reminders` to test anything: it sends real reminders.
  8. If it is broken (an error on `/admin/funnel` or `agent-counts` failing): Vercel -> project -> Deployments -> the one before this merge ->
     Instant Rollback (never "Redeploy" an old deployment), then "Undo Rollback" once a fix is merged, or new merges will not go live.
     No migration ran, so there is nothing to undo in Supabase.
- Support-triage 7 Dec ([report](reports/2026-12-07-support.md)): P1 stands, narrowed; diagnostics still not reported. The new week (35 joined, under 5
  finished setup, none logged) shows sign-up, email and setup work end to end on unchanged code, so "the code blocks everyone" is unlikely and
  "setup is broken" is last. 34 of 35 picked "A friend or teammate" although nothing is picked by default (`heardFrom.ts`), which fits a
  form-filling script (A) better than real people, but a class with a school email filter (B) fits too. Why it is still P1: if A, the
  sender deadeye.ie that parent approval emails use takes the bounces and the hourly limit can run out. #177 merges into `main` with no
  conflicts (`git merge-tree`, 7 Dec). Extra founder counts (add to the SELECT in the SQL above, counts only): `count(distinct
  split_part(u.email,'@',2)) email_domains` and `(select max(c) from (select count(*) c from auth.users where created_at >= '2026-11-23'
  group by split_part(email,'@',2)) d) most_from_one_domain`. Many one-off or one odd domain = A; one school domain = B. Do not write any
  address in the answer.
- Activation analyst 7 Dec ([report](reports/2026-12-07-activation.md)): decision line read as set, not moved. Its counts (confirmed, opened
  setup) are on neither the public file nor a founder answer, so the branch is "None of these: read the 12-07 file": setup works end to end
  for a few (under 5 of 35), the first-answer pattern repeats; not decided, leaning "not players". Stays `review`; merging #177 and the SQL
  are the founder's first job. Read again the day #177 is live. Meanwhile E14 is NEXT (no founder wait; read from the Joined row).
- Result:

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
- Result (2026-11-09, [report](reports/2026-11-09-activation.md)): 3 of 24 (12%, range 4% to 32%) against 2 of 18 (2% to 34%); a hint only, and the one new session marker is a tracker save. No signups since 2026-10-24, so almost no new player has met it. **kept** by default, not confirmed; re-read after two weeks of new signups. 2026-11-16 ([report](reports/2026-11-16-activation.md)): 3 of 27 (11%, 3% to 29%); `log_opened` is 0 all-time, so no player has met the change yet: not enough players yet, stays **kept**. 2026-11-23 ([report](reports/2026-11-23-activation.md)): unchanged (under 5 of 27), 0 joined in 7 days, `log_opened` still 0: not enough players yet, stays **kept**. 2026-11-30 ([report](reports/2026-11-30-activation.md)): first sessions still under 5 of 28; the first logger opens ever (under 5, older joiners), no Finish; 0 of 33 new joiners reached setup, so none could meet it: not enough players yet, stays **kept**.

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
- Result: read after two weeks live, from `/admin/funnel` "Everyone", against 2 of 18 (11%). Merged and live 2026-10-25 (PR #45). As of 2026-11-01 no player has signed up since 2026-10-24, so nobody has reached it yet: the two weeks start from the first new signup. 2026-11-09: still none (33 joined, unchanged), welcome answers 0 and logger opens 0. **kept** by default, not confirmed. 2026-11-16 ([report](reports/2026-11-16-activation.md)): 0 of 1 who answered "Not right now" and 0 of 2 who finished the sample opened the logger (logger opens 0 all-time). Hint only (3 players); stays **kept**. 2026-11-23 ([report](reports/2026-11-23-activation.md)): no new answers, logger opens 0; not enough players yet, stays **kept**. 2026-11-30 ([report](reports/2026-11-30-activation.md)): "Not right now" and logger opens each up by under 5 (older joiners; which link led to the logger is unknown), no Finish: not enough players yet, stays **kept**.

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
- Result: read in the next data file, then after two weeks. As of 2026-11-01: 0 rows for all four steps, as expected with no signups since 2026-10-24 (not a fault). 2026-11-09: still 0 for real players, so the markers are unverified in production (test accounts are left out of the counts). **kept**; confirm on the first real signup. 2026-11-16: `welcome_court` 1 and `welcome_later` 1 from real players, so `track()` records live and the logger's 0 is a real 0. **kept**, confirmed. 2026-11-23 ([report](reports/2026-11-23-activation.md)): unchanged, **kept**. 2026-11-30 ([report](reports/2026-11-30-activation.md)): `log_opened` recorded live for the first time; **kept**.

## E4 · Training-days reminder on the dashboard for a player with no session · dropped (shipped 2026-11-09)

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
- Result (2026-11-16, week 1 of 2, [report](reports/2026-11-16-activation.md)): `reminder_set` 0 (everyone and
  7-day); first sessions 3 of 27, unchanged. How many no-session players saw the card is unknown (no dashboard
  marker, so E6). The Signal set no number, so it cannot be called a win or a loss: not enough players yet.
  Final read 2026-11-23 with E6's count if live; keep only if at least 1 player turns reminders on from it.
  Final read 2026-11-23 ([report](reports/2026-11-23-activation.md)): `reminder_set` 0 (everyone and 7-day), 0 joined in the week, E6 not live, so reach
  is still unknown. Against its line (at least 1): **dropped**. This judges the card, not reminders in general.
  The card can stay until D6 or a clean-up removes it; no build needed to drop it now.
  2026-11-30 ([report](reports/2026-11-30-activation.md)): reminders on went from 0 to under 5 after the final read; which card or page did it is unknown.
  The line is not moved: stays **dropped**.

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

## E6 · Marker for a no-session player reaching the dashboard · idea (paused behind S58 on 2026-11-30, support-triage P1; can be picked again once S58 needs no code)

Report: [2026-11-23](reports/2026-11-23-activation.md), [2026-11-16](reports/2026-11-16-activation.md) (first proposed [2026-11-09](reports/2026-11-09-activation.md))

- 2026-11-30 (activation, [report](reports/2026-11-30-activation.md)): agreed it waits behind S58. Branch `exp/E6-dashboard-seen` (head 7d4ab59) is 47 commits
  behind main and never got a PR; rebuild the marker from main rather than merge the branch. Its `agentCounts.ts` under-5 fix
  moves to S58 step 1 (safety item, not to wait for E6). Read date stays "14 days after merge"; decision line unchanged.
- Was NEXT (2026-11-23): bring `exp/E6-dashboard-seen` (head dbad62f, 124 commits behind main) up to date with main
  and open the PR. Main has since changed 5 of its 12 files: `privacy/page.tsx` (#137 added the Today card, Video AI
  page and tracker steps to the clause, so the safety-approved wording must be merged with main's, then re-checked
  by safety-reviewer and approved by the founder), `funnel.ts` (Today card group), `events.ts`, `dashboard/page.tsx`
  (#126; PR #162 edits it too: keep E6's change to the `totalSessions === 0` block) and `docs/funnel-counts.sql`.
  Why it is NEXT: no screen changes; it is the one denominator for E4, the Today card (S42) and D6, and it carries
  the small-count fix main's counts job still lacks (11-23 file prints a raw 1). Builder fallback if "too big" or
  the founder's clause approval waits: the `agentCounts.ts` under-5 fix (with its tests) as its own PR first, the
  marker second. Reach: every older stalled player who opens Home; 0 new signups needed.

- Hypothesis: barrier **forgot**. At least 23 of 27 who finished setup never opened the logger or tracker, and
  nothing shows whether they ever come back. Every dashboard bet (E4, E7) assumes they do; if they don't, only
  messages from outside the app (E0) and new signups can move the number.
- Change: fire `dashboard_seen` (one row per player a day, as every step) when a player with no saved session
  opens the dashboard: a small client component rendered only in the `metrics.totalSessions === 0` branch of
  `dashboard/page.tsx`. Add the name to `src/lib/events.ts`, `/admin/funnel` (`funnel.ts`), `docs/funnel-counts.sql`
  and the events clause of `privacy/page.tsx`. No migration (the name rule is a regex); nothing on screen changes.
  `today_log_tapped` is dropped: `log_opened` and `tracker_opened` already count the next step.
- Built: `dashboard_seen` fires once a day (the server keeps one row per player a day) when a player with no saved
  hoops session opens the dashboard: `DashboardSeen.tsx`, a client component that renders nothing, in the
  `metrics.totalSessions === 0` block of `dashboard/page.tsx`. Fired from the browser, so a link prefetch is never
  counted. Shows on `/admin/funnel` and in the weekly counts as a new last group, "Coming back", and in
  `docs/funnel-counts.sql`. The privacy clause names it ("opening the dashboard before you have logged any shots",
  last updated 16 Nov). No migration, nothing on screen. Branch `exp/E6-dashboard-seen` (code 0e35d1f; docs moved
  to `agent-os`, ab80f98). 1702 tests pass; the new tests fail on main.
- Signal: `dashboard_seen`, Everyone minus Joined in 7 days = older stalled players coming back. Decision line,
  set 2026-11-16 (unchanged). Read date moved 2026-11-23 because E6 is not live (no data, nothing read): 2026-12-14
  (files 12-07 and 12-14) if merged by 2026-11-30, otherwise 14 days after merge; the founder reads it on
  `/admin/funnel` since the public file shows "under 5". Was: read 2026-11-30 (files 11-23 and 11-30): 2 or fewer: stop dashboard bets, next is E8 plus E0.
  5 or more, with at most 1 of them opening the logger or tracker: E7 next. 3 or 4: read one more week. Hint:
  under 30 players. Guardrail: no change players can see; first sessions not lower than 3.
- Safety: PASS WITH NOTES (2026-11-16, head ab80f98; no BLOCK). Findings, most urgent first, all FIX SOON:
  (1) S45, already on main, not this branch: `src/app/privacy/page.tsx:135-141` presents the recorded steps as
  a complete list but leaves out the five Plays and Film steps (`play_opened`, `play_quiz_done`, `play_drawn`,
  `film_opened`, `film_done`, live since F2 and F3, 13-14 Nov). Its purpose, "where new players get stuck", also does
  not cover them. This breaks GDPR Art 5(1)(a) and Art 12(1) and DPC Fundamental 6 (transparency for children);
  E3 was blocked for the same gap. Fix: the founder approves one clause covering E6 and S45 together (suggested
  text below); merge it in this branch or the same day.
  (2) Pre-existing, made slightly worse by E6: `src/lib/agentCounts.ts:150-156` prints every funnel step count,
  including 1 to 4 in the "Joined in 7 days" column, into a file in a public repo (GitHub visibility checked
  16 Nov: public). The file's "This file is public" is right. E3's note that "the repo must stay private" was a
  condition that was never met, so it no longer holds. Grouping counts under 5 (PR #97) was done only for the
  where-you-heard table. E6 adds one more small-count row, and it says something negative about a player
  ("came Home, still saved nothing"). Its decision line also asks the analyst to compare small numbers across
  columns and weeks. Standards: ICO anonymisation guidance 2025 (someone who knows the two players who joined
  could work out which one it was), Revenue statistical disclosure guidance (cells under 10), and our own checklist
  rule for counts under 5. Fix before the counts job runs on 23 Nov: if fewer than 5 joined in the 7 days, print
  "under 5" and no 7-day split for any step; otherwise print 1 to 4 as "under 5". Exact numbers stay on
  `/admin/funnel`. Update DPIA R8 (`docs/legal/dpia.md:92`) to cover step rows. If the analyst needs exact small
  numbers, the founder moves the weekly data to a private place. Making the repo private now would not hide
  what is already public in git history.
  (3) `privacy/page.tsx:140` "No page tracking" now sits in the same sentence as "opening the dashboard"
  (`:136`). E6 records a visit to one page, so this contradicts itself (Art 12(1), DPC F6). Also, the app calls this
  screen "Home" (`BottomNav.tsx:20`), not "dashboard". The marker fires while no hoops session is saved
  (`dashboard/page.tsx:298`), even for a player who logged shots in a game box score, so "saved a shooting session"
  is more accurate than "logged any shots". Suggested clause for the founder (the privacy-page test regex
  changes with it): "A few steps you reach in the app, at most once a day each: seeing the welcome screen and
  which answer you gave there (at a court, or not right now), opening the Home screen before you have saved a
  shooting session, playing the sample clip, opening the shot logger and pressing Finish in it, and opening,
  starting and finishing the shot tracker. On the IQ tab, opening a play, finishing its quiz, opening a film clip
  and answering all its questions, and, for coaches, saving a play you drew. We also note when you turn training
  reminders on, or change your reminder days while they are on. Kept for 90 days, with your account id, only to
  see where players get stuck so we can fix it. We record only the steps named here, not the other pages you
  open; no device details, nothing shared with anyone. Deleting your account deletes them straight away."
  NOTE (needs a solicitor, not for this branch): `DashboardSeen.tsx:16` sends the step from the browser. EDPB 2/2023
  para 33 puts JavaScript that tells the browser to send information inside ePrivacy Art 5(3), and every
  `track()` step works this way. Open question in findings. NOTE: `cron/reminders/route.ts:50-58` swallows
  delete errors, so a failed 90-day clean-up goes unseen (checklist: retention jobs report failures); this
  is pre-existing.
  Data map, `dashboard_seen`: what = a row (`user_id`, `name`, `day`, `created_at`), at most one per player a
  day, with no free text and no device details. About = players in player mode with no saved hoops session.
  Coaching mode is redirected first (`page.tsx:102`) and under-16s waiting for a parent never reach it
  (`(app)/layout.tsx:36`). Why = to see whether players who stalled come back (E6 decision). Lawful basis =
  legitimate interest, covered by "the app steps above" (`privacy/page.tsx:172`). Low impact, so it does not
  work against the child's interests (DPC F3). Stored = `public.app_events` (00045). Who reads = service_role
  only (RLS on, no policies, REVOKE from anon and authenticated), the owner at `/admin/funnel`, and the weekly
  counts as a number (see 2). Sent to = no AI or other processor beyond the hosting. Export = yes
  (`api/account/export/route.ts:69`). Deletion = ON DELETE CASCADE (00045:24) when the account is deleted.
  Kept = 90 days, deleted by the daily job (`cron/reminders/route.ts:50`). No DPIA change needed: same table,
  purpose and basis as E3. The update in (2) is for R8.
  Per file: `DashboardSeen.tsx` (data): only a client event, renders nothing, no message. Gate, nudges, AI
  and public surfaces: not applicable. `dashboard/page.tsx` (data): mounted only when `totalSessions === 0`;
  nothing a player sees changes. `events.ts` (data): adds a name to the allow-list; the server route is unchanged
  and checks the user server-side (`api/events/route.ts:12`). `funnel.ts` (data, surface): a new group on the
  owner-only page and in the public counts file (see 2). `docs/funnel-counts.sql` (data): read in the SQL editor,
  counts only, no ids. `privacy/page.tsx` (copy): names the step correctly; see (1) and (3). Tests
  (`dashboard-seen`, `funnel`, `privacy-page`): none, no data. Security review: no issues (no new route,
  table or secret; a player can only fake their own marker).
  Not checked: tests and the build were not run by me (the branch was read with `git show`, not checked out). No
  migration, so the Supabase advisors were not needed. Whether Next 16 prefetch would have triggered a
  server-side record was not checked; I took the builder's word.
  Follow-up (2026-11-16, head b93c10c): PASS WITH NOTES. Fixes (1)-(3) are done: the clause matches my text word
  for word, steps reached by 1 to 4 players read "under 5" in both columns with the 7-day split hidden when fewer
  than 5 joined, the biggest-drop line hides its number, and the label says Home. The founder still approves the
  clause before merging. Builder's gap (b) must change before 23 Nov: `agentCounts.ts:194` prints the
  where-you-heard "1st session" column raw (as does the grouped "Other answers" row), so "A friend | 6 | 1" points
  at one child among friends who know each other. That breaks our under-5 rule for every column (PR #97 N1). Fix:
  print `funnelCell`-style "under 5" for 1 to 4 in the Joined and 1st session columns, plus a test. Gap (a)
  (Everyone minus 7-day, and differences between rows or weeks) is accepted as a leftover risk: no code change.
  Two conditions: the analyst never writes a worked-out number from 1 to 4 into a public report (write "under 5";
  the founder reads E6's 2-or-fewer / 3-4 / 5-or-more decision on `/admin/funnel`), and DPIA R8 records it.
  Follow-up (2026-11-23, head 7d4ab59, after the merge of main): PASS WITH NOTES, no BLOCK. The merged clause
  (`privacy/page.tsx:147-156`) keeps my three sentences word for word. It names 22 of the 23 `EVENT_NAMES` in plain
  words (`play_drawn` only in part), and its purpose and "only the steps named here" fit every step. "Where new
  players hear about us" (`:188`) is about the sign-up answer, so it does not clash. The under-5 rule holds cell by cell
  (`agentCounts.ts:148,176,200,206`): every funnel group including Coming back, the 7-day column (no split when 1 to 4
  joined), the biggest-drop line, and both columns of the answers table, "Other answers" and "Didn't say" included.
  The 4 changed test files pass (32 tests, run on an exported copy of 7d4ab59). Findings, all FIX SOON:
  (1) `privacy/page.tsx:149` "playing the sample clip" does not name `sample_finished` (`SampleClient.tsx:27`), and
  `:153` "saving a play you drew" leaves out a copied-in play (`PlayEditor.tsx:295` fires for any new play). GDPR
  Art 5(1)(a), Art 12(1), DPC F6. Both wordings were on main before E6, and I approved the same words on 16 Nov. Fix,
  folded into the one founder approval: "playing the sample clip and whether you watched it to the end" and "saving a
  new play you drew or copied in". The privacy-page test regexes still match.
  (2) `docs/legal/dpia.md:93` R8 still covers only the sign-up answers, so my 16 Nov condition is not met (GDPR Art
  35(7)). Fix: add to R8: "Funnel step counts are in the public file too: 1 to 4 read 'under 5', and the 7-day column
  has no split when fewer than 5 joined. Accepted leftover: the difference between two rows, between a total and its
  answers, or between two weeks' files can give back a number under 5; agents write 'under 5', never a worked-out
  1 to 4."
  (3) Already on main, not in this diff: `agentCounts.ts:215,217` print "Players on a team" and "Players who picked a
  home club" as raw numbers (the 11-23 file says "1"). This breaks our under-5 rule for every public table. Fix:
  `publicCount()` on those two lines, plus a test. Coach, team and board counts can stay exact.
  NOTE: main's 11-23 counts file printed raw 1 to 4 step counts (`data/2026-11-23-funnel.md:13-43`). Merging before
  the 30 Nov 08:30 run stops that; what is already in git history stays public. The accepted leftover also covers the
  answers table: Joined minus the exact rows gives back a lone "under 5" row (24 - 21 = 3). That only tells you
  "some other answer", so no code change is needed.
  Per file: `privacy/page.tsx` (copy): see (1); LAST_UPDATED 23 Nov (`:12`) is right. `agentCounts.ts` (data,
  public file): the rule holds; see (3). `events.ts` (data): adds one name; the route is unchanged and checks the user
  server-side. `funnel.ts` (data, owner page and public file): adds "Coming back" as the last group. `DashboardSeen.tsx`
  (data): renders nothing; the parent gate (`(app)/layout.tsx:34-36`) and the coach redirect (`dashboard/page.tsx:104`)
  still apply. `dashboard/page.tsx` (data): the marker sits only in the `totalSessions === 0` block (`:285-287`), and
  nothing a player sees changes. `docs/funnel-counts.sql` (data): adds the name, counts only.
  `docs/agent-os/data/README.md` (copy): accurate. Tests (`agentCounts`, `dashboard-seen`, `funnel`, `privacy-page`):
  no data; they pin down the under-5 rule and the three kept sentences. The 16 Nov data map is still true (export
  `:69`, cascade delete, 90-day job). Security review: no new route, table or secret. Accessibility: nothing a player
  taps or sees changes. NOTE: the clause is one long paragraph, and a bullet list would be easier for a 13-year-old
  (DPC F6). The founder still needs to approve the merged clause, with fix (1), before merging, because it is not the
  text approved on 16 Nov.
  Not checked: the build, lint and the full test suite; the Supabase advisors (no migration); the live preview.
- Founder checklist: <from release-checker>
- Result:

## E7 · Today card leads with the camera for a player with no session · idea

Report: [2026-11-16](reports/2026-11-16-activation.md)

- Hypothesis: barrier **no reason yet**. Players come for the camera (the TikTok promise): 4 tracker opens vs 0
  logger opens all-time, 3 of them from the dashboard's secondary button or the menu. The Today card's primary
  button is the by-hand logger nobody opens.
- Change: in the `metrics.totalSessions === 0` branch of `dashboard/page.tsx` (l.241-247), swap the two buttons'
  variants: "Track with the camera" primary, "Log shots" outline. Copy unchanged.
- Signal: tracker opens from no-session players, then first sessions. Success: 3 of the next 10 no-session players
  seen on the dashboard (E6) open the tracker, and at least 1 saves. Guardrail: logger opens do not fall (they are 0)
  and tracker saves per open not below 1 of 4. Hint: under 30. Read 2 weeks after it ships. Needs E6 first.
  2026-11-23: #126 (live 11-17) went the other way (one "Log shots" button, quiet camera link) and D6 (PR #162)
  changes the same card. Wait for E6 and the S42 read before building; compare with E11.
- Safety: <safety-reviewer verdict>
- Founder checklist: <from release-checker>
- Result:

## E8 · "Got a clip of you shooting? Track it now" on Not right now · idea

Report: [2026-11-16](reports/2026-11-16-activation.md)

- Hypothesis: barrier **can't** (no court now). Most new players answer "Not right now" (1 of the 2 answers this
  week); the tracker takes a video from the phone, so a player with a clip can save a first session from the sofa,
  and nothing on that branch says so.
- Change: one link in `welcome/WelcomeClient.tsx`'s later branch, beside E2's, to `/video`, labelled "Got a clip of
  you shooting? Track it now", with the line "Pick a video from your phone. No court needed."
- Signal: `tracker_opened` from players who said "Not right now", then `tracker_saved`. Success: 2 of the next 10
  who answer "Not right now" open the tracker. Guardrail: E2's by-hand link and the sample still get taps. Hint.
- Safety: <safety-reviewer verdict> (check where an uploaded clip goes, and that it may show other people)
- Founder checklist: <from release-checker>
- Result:

## E9 · "Add to my calendar" when push is off · idea

Report: [2026-11-16](reports/2026-11-16-activation.md)

- Hypothesis: barrier **forgot**. 0 of 27 turned reminders on: it takes days, "Remind me" and push permission, and
  on iPhone a Home Screen install first. A calendar entry needs none of that.
- Change: in `profile/RemindersCard.tsx`, when this device has no push, an "Add to my calendar" button that builds
  an .ics on the phone for the next picked day at the reminder time ("Deadeye: track your shots", link to `/video`).
  Nothing stored on the server. One marker, `calendar_added`.
- Signal: `reminder_set` + `calendar_added` from no-session players. Success: 3 of the next 15 who see the card
  (E6). Guardrail: `reminder_set` not lower. Hint.
- Safety: <safety-reviewer verdict> (neutral wording; nothing stored)
- Founder checklist: <from release-checker>
- Result:

## E10 · Send a no-session player who never saw the welcome there once · idea

Report: [2026-11-23](reports/2026-11-23-activation.md)

- Hypothesis: barrier **can't** (unsure what to do). 17 of 27 who finished setup did it before the welcome screen
  existed (10-21); it is the only screen that asks "at a court?" and gives a next step for each answer. They never saw it.
- Change: on Home, a player with no saved session and no `welcome_seen` row goes to `/welcome` once (a flag on the
  phone or the profile stops a loop). No new screen.
- Signal: `welcome_seen` then `welcome_court` / `welcome_later` from players set up before 10-21. Success: at least 5
  of the next 15 sent there pick an answer, and at least 1 saves a first session within 7 days. Guardrail: Home not
  skipped twice (no loop); first sessions not lower. Read 14 days after it ships. Reach: needs E6 to show they return.
- ICE 3/2/4. Safety: <safety-reviewer verdict> · Founder checklist: <from release-checker> · Result:

## E11 · Today's camera link reads "Track a clip from your phone" · idea

Report: [2026-11-23](reports/2026-11-23-activation.md)

- Hypothesis: barrier **can't** (no court now). The quiet camera link reads as "go to a court"; the tracker also takes a
  video already on the phone. Camera beats logger all-time (under 5 tracker opens vs 0 logger opens).
- Change: copy only, on `TodayFirstStep.tsx`'s camera link, after D6 (PR #162) merges.
- Signal: `today_track_tapped` per no-session player seen on Home (E6). Success: 3 of the next 15 seen tap it.
  Guardrail: `today_log_tapped` not lower. Hint. Read 14 days after it ships. Needs E6.
- ICE 2/2/5. Safety: <safety-reviewer verdict> (a clip may show other people) · Founder checklist: <from release-checker> · Result:

## E12 · One picture for the rim taps in tracker setup · idea

Report: [2026-11-23](reports/2026-11-23-activation.md)

- Hypothesis: barrier **can't**. About half who open the tracker never start tracking (all-time, under 5 players);
  the rim taps are the unguided step between `tracker_setup` and `tracker_started`.
- Change: one still picture above the rim step in `ShotTracker.tsx` ("Tap the left and right edge of the rim").
- Signal: `tracker_started` per `tracker_setup`. Success: 4 of the next 6 who pick a source start. Guardrail:
  `tracker_saved` not lower. Hint, tiny reach. Read 14 days after it ships.
- ICE 2/2/3. Safety: <safety-reviewer verdict> · Founder checklist: <from release-checker> · Result:
- 2026-12-07: #194 (live 3-4 Dec) moves clearly-off rim taps onto the ring, part of this idea; read `tracker_started` per
  `tracker_setup` before building the picture.

Safety question first, not scored (2026-11-23): one email to players who set up and saved nothing, pointing back to
Home. It messages under-18s; safety-reviewer before it is ranked.

## E14 · Honeypot field on sign-up · review (exp/E14-signup-honeypot)

Report: [2026-12-07](reports/2026-12-07-activation.md) (first proposed [2026-11-30](reports/2026-11-30-activation.md))

- NEXT (activation, 2026-12-07): the one item a builder can build and read this week without the founder. S58 step 1 (#177)
  is built and waits on the founder's merge and SQL (their first job); E6 needs a founder clause approval; S61 needs safety and
  S58's answer. Why now: two weeks running, at least 30 of 35 and at least 31 of 33 new accounts picked the first listed answer,
  with nothing picked by default (`heardFrom.ts`), and under 5 a week reached any later step; setup works for the few who do.
  **Build (one file and its test):** in `src/app/(auth)/signup/page.tsx`, one extra text input with a plain name (not
  "honeypot"), moved off screen with CSS (not `display:none`), `aria-hidden="true"`, `tabIndex={-1}`, `autoComplete="off"`,
  and the password-manager ignore attributes (`data-lpignore="true"`, `data-1p-ignore`, `data-bwignore`). In `handleSignUp`,
  if it has any value: do not call `auth.signUp`, go to the usual Check your email screen. A test: filled = no `signUp` call and
  the usual screen; empty = `signUp` called as now. No route, no table, no marker, no stored data, nothing players see
  (no designer). Safety-reviewer and release-checker as usual.
  Decision line (set 2026-12-07, before the build; replaces the 11-30 line, which was never used), first Monday file with 7
  full days live, "Joined in 7 days": 10 or fewer (from 33 and 35) = a form-filling script; keep E14, S61 next after safety,
  CAPTCHA not needed yet. 25 or more with the same first-answer pattern = not a browser form-filler (a direct-API script or real
  people); CAPTCHA (safety first) or E15, by #177's Confirmed row. 11 to 24: read one more week. Guardrail: the founder's own
  phone sign-up with the phone's password manager on reaches Check your email and the email arrives (autofill can fill hidden
  fields); a screen-reader sign-up still works. Limit: the script could stop by itself, so read it with #177's Confirmed row once
  live. Reach: every sign-up, about 35 a week. Read: the first full live week's file, then the next. ICE 3/3/5.

- Hypothesis: the 33 sign-ups of 23-30 Nov are a script, not players (OWASP OAT-019 signs: a jump from 0, at least 31 of 33 on
  the first answer, nothing used). Only if S58's check or step 1 shows that.
- Change: one hidden field in `(auth)/signup/page.tsx` that people never see (hidden from screen readers too, `aria-hidden`,
  `tabIndex={-1}`, `autoComplete="off"`); a filled field skips `signUp` and shows the normal Check your email screen. No third
  party, no new data. Does not stop a script calling the Supabase API directly; CAPTCHA (S58 step 2) does.
- Signal: Joined in 7 days against confirmed and finished setup. Success: of the next 15 accounts, at least 8 finish setup
  (27 of 35 did before 23 Nov). Guardrail: the founder's test sign-up and a screen-reader sign-up still work. Read 14 days live.
- Built (2026-12-07, builder): `exp/E14-signup-honeypot` head e17e92b (safety fixes on 909190a), base 790949e (origin/main). `(auth)/signup/page.tsx`: one
  off-screen input `favourite_team` (absolute -left-[9999px] in an `aria-hidden` box, `tabIndex={-1}`, `autoComplete="dd-trap"`,
  `data-lpignore`, `data-1p-ignore`, `data-bwignore`, `data-form-type="other"`; the name matches no autofill type). Read from the
  form at submit (a value set without events counts); after the usual validation, a value skips `auth.signUp` and pushes the
  same `/verify-email?email=` as a real sign-up. 3 new tests in `__tests__/auth-forms.test.tsx`, all fail on main. Checks: tsc,
  eslint, `npm test` 1965 pass. Not checked: phone width and a password-manager sign-up (cloud run, no Chrome): the founder's
  guardrail sign-up covers it. Other entry points: none create accounts (`verify-email` only resends to an existing address).
  Safety notes applied: `verify-email` adds "Still nothing after 10 minutes? Contact us" (link to `/privacy`, test added);
  the address there shows only when `SUPPORT_EMAIL` or `OWNER_EMAIL` is set in Vercel. Checks again: tsc, eslint, 1965 pass.
- ICE 3/2/5 (11-30; 3/3/5 on 12-07). Safety: `exp/E14-signup-honeypot` (head 909190a, base 790949e): PASS WITH NOTES
  (2026-12-07), no BLOCK. Skills: all 5 loaded.
  Files: `src/app/(auth)/signup/page.tsx` (data, message): parent gate: unchanged, the age question and validation run before
  the trap (line 44-61), and a trapped submit creates no account or `age_checks` row, so nothing about a child is held. New
  personal data: none (the trap value is read in the browser at line 40 and thrown away; the email in `/verify-email?email=` is
  the same as a real sign-up). Messages: no new words, but the existing "We sent a link" and the resend "Sent." become untrue for a
  real player the trap catches (finding 1). AI provider, public surfaces: not touched. Access: no route, table or RLS; the check
  runs only in the browser and does not stop a script calling Supabase directly (already in the item). security-review: no
  finding. `__tests__/auth-forms.test.tsx` (none): test only, fake data (`sam@example.ie`); no rules apply.
  Findings: (1) FIX SOON, weighing builder's note 1, the risk is real but not a legal breach. `signup/page.tsx:65-68` with
  `verify-email/page.tsx:67-117`: if autofill fills `favourite_team`, a player (maybe 13) is told an email was sent, "Send it
  again" says "Sent" (Supabase gives no error for an unknown address), "Start again" usually trips the trap again, sign-in
  fails, and there is no support route and no record. Chrome for Android has been reported to ignore `autocomplete="off"`, and
  Android autofill apps fill Chrome forms natively since Chrome 135 (findings file, "Bot traps on sign-up"). Likelihood
  unlikely, harm moderate (a locked-out child who is told something false). Standards: WCAG 2.1 3.3.1 (the failure is not shown);
  ICO AADC standard 1 (best interests). Before merge (no code): the founder's guardrail sign-up covers three phones or settings:
  Android Chrome with Google autofill on (saved name and address), an Android autofill app if one is to hand (Samsung Pass or
  Bitwarden), and iPhone Safari with Passwords. Each must reach Check your email and the email must arrive; if any one trips the
  trap, it waits. Code, in this branch or next week: (a) `signup/page.tsx:177` `autoComplete="off"` to a made-up token, e.g.
  `autoComplete="dd-trap"` (the reported workaround when Chrome ignores off), and update the test at
  `auth-forms.test.tsx:97`; (b) in `verify-email/page.tsx`, under line 89, add "Still nothing after 10 minutes? <Link
  href="/privacy">Contact us</Link>" (the privacy page shows the contact address, `privacy/page.tsx:43`). This helps every
  player whose email never comes (hourly limit, spam), not only someone the trap catches. (2) NOTE, builder's note 2: screen
  readers are fine. The box and field are `aria-hidden`, `tabIndex={-1}` keeps it out of Tab order, and axe's aria-hidden-focus
  rule accepts that pairing; the "Favourite team" label is never read. Keep the founder's screen-reader sign-up in the guardrail.
  (3) NOTE: the decision line reads "Joined 10 or fewer" as "a script". Real players caught by the trap would also lower Joined,
  so read it only after the guardrail sign-ups pass.
  Data map: no new personal data (no field, event, table, processor or log). Export, deletion and privacy page: no change needed.
  DPIA: no new processing. A honeypot is the more private first step: a CAPTCHA would show under-18s to a third party.
  Not checked: no phone or browser run (cloud, no Chrome), so the autofill risk is from research and code only; tests not re-run
  (builder reports 1965 pass); no Supabase advisors (no migration).
  Re-review, head e17e92b (diff 909190a..e17e92b, 2026-12-07): PASS WITH NOTES, no BLOCK. Fixes (a) and (b) are in. The
  guardrail sign-ups on three phones before merge still stand. Files across the branch (790949e..e17e92b):
  `src/app/(auth)/signup/page.tsx` (data, message): line 178 `autoComplete="dd-trap"`, fix (a); nothing else changed since
  909190a; the lines above still apply. `src/app/(auth)/verify-email/page.tsx` (message): lines 110-116 add "Still nothing after
  10 minutes? Contact us" linking to `/privacy`, shown with or without an address. Parent gate, new personal data, AI provider,
  public surfaces, access: none (a plain link; nothing collected or sent). Messages: plain, calm, no urgency or blame, fine for a
  13-year-old; the link uses `LINK` (`min-h-11`, 44px tap target). NOTE: `privacy/page.tsx:40` shows the address only if
  `SUPPORT_EMAIL` or `OWNER_EMAIL` is set. Release-checker: confirm one is set in Vercel production, or the link leads nowhere.
  `__tests__/auth-forms.test.tsx` (none): line 97 now expects `dd-trap`; test only, fake data. `__tests__/verify-email.test.tsx`
  (none): checks the Contact us link goes to `/privacy`, with and without an address; test only, no personal data. Data map:
  still no new personal data. Not checked: tests not re-run by me; no browser run.
  · Result:
- Release check (2026-12-07, release-checker; Skills: all 3 loaded): `exp/E14-signup-honeypot` head e17e92b on base 790949e
  (= current origin/main, so the branch is up to date). Gates: `npx tsc --noEmit` PASS; `npx eslint` on the 4 changed files PASS;
  `npm test` PASS (176 files, 1965 passed, 2 skipped). New tests exist and run: auth-forms + verify-email files 20 on main, 23 on
  the branch (+3: "is out of reach" incl. `autocomplete` = `dd-trap` at `auth-forms.test.tsx:97`, "filled: creates no account",
  "empty: signs up as before"); the verify-email test now also checks the "Contact us" link goes to `/privacy`. (1965 is the
  total after the 3 new tests, so main alone would be 1962.) GitHub `checks` workflow: NOT run yet, no pull request exists for
  this branch (branch is pushed); it needs one before the founder can merge. Outside the code: migrations none, `.env.example`
  unchanged, `vercel.json` and `package.json` unchanged, no new route, no new `process.env` use, no `check-migrations.sql` change.
  Safety fixes in: (a) `autoComplete="dd-trap"` PASS (`signup/page.tsx`); (b) "Still nothing after 10 minutes? Contact us" linking to
  `/privacy` on verify-email PASS (`verify-email/page.tsx`). GAP: safety's verdict (reviewed head 909190a) has lines for 2 of the 4
  changed files (`signup/page.tsx`, `auth-forms.test.tsx`); `verify-email/page.tsx` and `verify-email.test.tsx` have none because
  they came after it. The change is one link to an existing page with no data, so it is low risk, but safety should add the lines.
  Preview check: skipped (cloud run, no Chrome, no PR so no preview); the founder's phone sign-ups below replace it.
  Top risk: a real player's phone autofills the hidden `favourite_team` field, so the sign-up is silently dropped (no account, no
  email) and the player is told "We sent a link". You would notice it on the phones below: no email arrives. In production it shows
  as a low "Joined in 7 days" with no errors anywhere (nothing is logged for a trapped submit). Migrations: none, nothing to undo
  in Supabase, and Instant Rollback is safe with the old code.
- Founder checklist (no migration, no new env var; follow in order):
  1. Supabase SQL editor: nothing to run for this branch.
  2. Vercel -> Settings -> Environment Variables (names only; never copy a value): none to set for the code. Confirm `SUPPORT_EMAIL`
     or `OWNER_EMAIL` is listed under Production (either one is enough; `SUPPORT_EMAIL` wins). That is what makes the new "Contact us"
     link useful: the privacy page shows the contact address only when one of them is set (`privacy/page.tsx:15`). Neither listed =
     set `SUPPORT_EMAIL` (Config, Production), then merge, which builds with it; do not press "Redeploy" on an old deployment. These are
     read when the page is served, so no rebuild is needed beyond the merge.
  3. Guardrail sign-ups BEFORE merge (safety's condition), on the preview of the pull request (previews use the live database: use
     fresh plus-address emails you can open, and delete each test account afterwards in Settings -> Delete account). Ask for the pull
     request to be opened first if there is no preview link. Each must reach "Check your email" AND the email must arrive within 2
     minutes (check spam):
     a. Android Chrome with Google autofill on (saved name and address).
     b. An Android autofill app, if one is to hand (Samsung Pass or Bitwarden).
     c. iPhone Safari with Passwords on.
     d. A screen-reader sign-up (VoiceOver or TalkBack): the hidden field is not announced and sign-up works.
     If any one reaches the screen but no email arrives, the trap caught a real person: the merge waits, tell the builder which phone.
     Also on one phone, open "Check your email": "Still nothing after 10 minutes? Contact us" is there and opens the privacy page with
     the contact address shown (if the address is missing, step 2).
  4. Merge: when the pull request's `checks` are green, reply `merge <PR number>`. The agent merges through the pull request
     (`main` is protected: never push to it).
  5. Live check at deadeyeapp.vercel.app, tester account, after the deploy shows Ready: (a) sign in as the tester: still works;
     (b) open /signup at phone width: no extra field or gap shows, the page does not scroll sideways; (c) one more real sign-up with a
     plus address reaches Check your email and the email arrives; (d) /verify-email shows the Contact us line.
  6. If broken: Vercel -> project -> Deployments -> the previous Production deployment -> Instant Rollback (never "Redeploy" an old
     deployment: that rebuilds the old commit). Then "Undo Rollback" once fixed, or new merges will not go live. No migration to undo.
  7. Reading it later: do not read "Joined in 7 days" as "a script" until steps 3a-3c pass (safety note 3).
  · Result:

## E15 · "Check your email" says where to look, and offers a code · idea

Report: [report](reports/2026-11-30-activation.md)

- Hypothesis: barrier **can't**: real players (often on school email or a parent's inbox) never get or never find the link.
  Only if S58 shows real players who did not confirm.
- Change: on `(auth)/verify-email/page.tsx`, one line on spam, junk and school filters, and a box for the 6-digit code from the
  same email (`verifyOtp` with type `signup`; the Supabase template adds `{{ .Token }}`). The link still works.
- Signal: Confirmed their email (S58 step 1) per joined. Success: at least 10 of the next 15 confirm. Guardrail: no rise in
  callback errors (`/login?error`). Hint under 30. Read 14 days live.
- ICE 3/2/3. Safety: <safety-reviewer verdict> · Founder checklist: <from release-checker> · Result:

## E16 · Email-domain spread as two counts in the funnel · idea

Report: [2026-12-07](reports/2026-12-07-activation.md)

- Hypothesis: support-triage's test for S58, A (script: many one-off domains or one odd one) or B (a class: one school domain),
  can be read every Monday without the founder's SQL.
- Change: after #177 merges (same file), `funnel-server.ts` works out for the 7-day cohort "different email domains" and "most
  accounts on one domain"; `/admin/funnel` and the counts file print the two numbers only, never a domain, under the under-5 rule.
  Nothing stored.
- Signal: the two counts in the next Monday file. Success: the A-or-B call made from the file alone in its first week live.
  Guardrail: no domain or address in any file. Safety-reviewer reads it first (email addresses handled for counts).
- ICE 3/3/3. Safety: <safety-reviewer verdict> · Founder checklist: <from release-checker> · Result:

## S41 · Landing demo stuck on "Starting…" when the clip download fails · idea (P2, found by qa-tester)

Report: [qa 2026-11-16](qa/2026-11-16-qa.md) B3 · for support-triage to check before the builder takes it

- Hypothesis: a visitor on weak signal taps "Play the sample" on `/`; the 3.6 MB clip download fails and the
  demo shows "Starting…" for ever (6 of 6 on live `0454f77`: offline, connection reset, and offline then back
  online). No message, no retry; only a reload recovers. Likely `downloadSample()` (`src/lib/video/sampleClip.ts`)
  keeps the plain URL after a failed fetch and nothing handles the video's load error. Likely the same on
  `/welcome/sample` (setup step 2), not yet confirmed signed in.
- Change: on a failed download or a video load error, show "Couldn't load the clip. Check your connection" with
  a "Try again" that fetches afresh (clear the cached promise). No data, no new markers.
- Signal: the journey passes on the next run (qa B3 steps: offline, then reset, then back online, each ends in a
  message or the verdict, never a spinner past 15 s).
- Support-triage check (2026-11-16): real, P2 confirmed (a reload gets round it; no data lost; the
  sample is optional at setup). Cause from the code: `src/lib/video/sampleClip.ts:39` turns a failed
  fetch into the plain `SAMPLE_URL`, and `:36` (`download ??=`) keeps that answer for the page's life,
  so a retry never fetches again. `ShotTracker.tsx:1281-1283` then sets `video.src` with no `error`
  listener; `calibrating` stays true, so `:1686` shows "Starting…" for ever (`videoReady` never fires).
  Same path on `/welcome/sample` (`SampleClient.tsx:19`), so setup step 2 has it too. Not known before:
  not in STATUS.md; the 13 Nov QA's "slow sample-clip load" P3 is a different bug. Fix also needs: clear
  `download` on failure. Check that would have caught it: a test with `fetch` rejecting that expects a
  message, not "Starting…". Signal also: no new report of this.
- Safety: <safety-reviewer verdict> (signed-out page; nothing stored)
- Founder checklist: <from release-checker>
- Result:

## S61 · Accounts that never confirm their email are never deleted · idea (P2, found by support-triage 2026-12-07; depends on S58)

Report: [support 2026-12-07](reports/2026-12-07-support.md) group 2 · for builder to check, safety-reviewer first

- Hypothesis: no job removes an account whose email was never confirmed (only the player's own deletion, `accountDeletion.ts:74`, and the
  30-day sweep of under-16s without a parent, `parentApproval.ts:21`; `email_confirmed_at` is read nowhere on main). If S58 shows bots,
  about 70 accounts hold addresses of people who never asked, with no end date (GDPR Art 5(1)(c), (e)). Likely, not confirmed live.
- Change: a daily job step deleting accounts still unconfirmed after 7 days (service role, same pattern as the reminders job; window
  longer if S58 shows real players finding their email late), a test that a confirmed account and a 6-day-old unconfirmed one stay, a
  retention line in the privacy page and the DPIA. Not before S58's founder check.
- Signal: no new report of this; "Joined" in the counts stops carrying accounts that never confirmed after 7 days.
- Safety: <safety-reviewer verdict> · Founder checklist: <from release-checker> · Result:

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

## C5 · Self-counting team assignment · idea
- Hypothesis: a coach who can set "make 100 shots by Sunday" and see who reached it (the tracker counts, not the player) posts weekly; players with a set target log a first session sooner. Named in the 22 Oct pricing handoff as the first paid coach feature; a stronger week 2 for any shooting-focused club trial.
- Change: a target type on a team assignment (shots tracked or made by the due date); done when the player's own tracked sessions reach it. Coach sees done / not yet per player and the team total, as today. No new data to the coach beyond done and the team total. Full text and safety conditions: `docs/agent-os/clubs/2026-11-16-clubs.md` (C5 box).
- Signal: assignments posted per coach per week; players on a team logging a first session within 7 days.
- Safety: idea PASS WITH CONDITIONS (safety-reviewer, 16 Nov): teammates already see weekly shots on the team page, so C5 adds no target progress there; no overdue nudge or list of who has not finished to anyone but the coach; team total to players only at 3 or more; capped target, no streak or badge tied to it; store only done and the team total, with RLS, export and deletion. Review the branch when built.
- Founder checklist: pending.
- Result:

## D1 · "Watch it back" on the tracker review · review (exp/D1-watch-it-back)
- Hypothesis: since #118 an uploaded clip is checked frame by frame without playing (`clipDecoder.ts`), which is quicker and more accurate, but the player never sees the tracking. The founder (20 Nov): a player "can't see the video tracking the makes and misses and it can't see if the tracker is making a mistake because it's not watching playback". Review today has a per-shot replay (`ShotReplay`), Make/Miss toggles, Unclear buttons, and "Add make / Add miss" with no time; shots the tracker never saw can only be found by watching the clip somewhere else.
- Change: a "Watch it back" player on the review step (`src/components/video/ShotTracker.tsx`) that plays the whole clip with the same MAKE/MISS and count drawn from the run's `OverlayTimeline` (`overlayTimeline.ts`, `overlayArt.ts`, as `TrackerVideoExport` does). Tap pauses; paused on a called shot, one tap flips it; paused elsewhere, "Add a make here" / "Add a miss here" adds a shot at that time (so it can be replayed and charted). Decode mode stays as it is. Mockup first: `docs/agent-os/design/` (designer, 2026-11-20); founder approves before build.
- Signal: share of uploaded-clip sessions where the player corrects or adds a shot, and "Tracker got this wrong?" reports per upload; trust is the aim, not a funnel step.
- Safety: pending (no new data expected: the clip stays on the phone).
- Founder checklist: pending.
- Result:

## S62 · Sign-up error message is above the screen on small phones · idea (P2, found by qa-tester 2026-12-07)

Report: [qa 2026-12-07](qa/2026-12-07-run.md) B11 · for support-triage to check before the builder takes it

- Hypothesis: barrier **can't**. A player who taps "Create account" and gets a server error (the hourly email limit,
  a weak password, no signal) sees nothing change: the red "Sign up failed" box is the first item in the form, 190 to
  250 px above the screen when the button is in view at 360x740 and 375x667 (3 of 3 and 1 of 1; just visible at 390x844).
  Seen with local stubs of the server answer, not a real server error; how many real sign-ups met one is not known.
- Change: on a server error, scroll the alert into view and move focus to it (or show the message by the button). Also
  swap the raw "Failed to fetch" for "No connection. Check your signal and try again." (qa B12). Same pattern check on
  `/login`.
- Signal: the journey passes on the next run (qa 1e: each server error is in view after the tap at 360x740). Success:
  fewer sign-ups that stop at the sign-up call, read from Supabase auth logs over 14 days.
- Support-triage check (2026-12-07): real, P2 right (a scroll up gets round it; no data lost). `(auth)/signup/page.tsx:112` renders `serverError` first in the form; the catch at :61-65 only sets it, with no scroll or focus. Not known before (S41 is another bug). It cannot explain the 35 sign-ups not reaching setup: a failed `signUp` makes no account, so those never count as Joined; at most it hides failures of real players who never appear in the counts (Supabase auth logs would show how many). Fix as written; add a test that the alert is focused on error.
- Safety: <safety-reviewer verdict> (copy and scroll only) · Founder checklist: <from release-checker> · Result:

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

## G1 · "Beat my number" share card after a session · idea

Report: [2026-11-30 outreach](outreach/2026-11-30-outreach.md)

- Hypothesis: a player who has logged a session has the best reason to pass Deadeye on, and a friend who gets a number to beat has a reason to log one. Word of mouth already brings sign-ups (35 all-time answered "A friend or teammate", 0 first sessions) but nothing hands the friend a first task.
- Change: after a saved session, a share card ("made 7 in one minute, beat it") the player sends in their own chat; link is the plain address, no code, no name or photo by default, no reward, no count of invites. Designer makes the card (D7 share cards are the base).
- Signal: first sessions from "A friend or teammate" sign-ups. Hint only under 30.
- Safety: idea PASS WITH CONDITIONS (safety-reviewer, 30 Nov; [report](reports/2026-11-30-safety-drafts.md) section 5): D7 base, name off by default, no photo, age group, club, county or school; plain link with no code, id, UTM or QR id; no record of who opened, joined or beat it, no message to the sender, no share count; no reward, badge, streak or Pro time for sharing; friendly words only, no Pro, price, "free", competition or prize, footer "for players 13+"; a quiet option, never auto-opened, not re-asked; any new event named in the privacy clause; one line on share cards added to the parent page. Review the branch when built.
- Founder checklist: <from release-checker>
- Result:

## D12 · Today: where, who with, start, and animated drill cards · NEXT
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
