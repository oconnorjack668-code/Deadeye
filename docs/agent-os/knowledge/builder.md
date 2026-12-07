# Builder knowledge

Last researched: 2026-11-23 (Supabase auth email rate limits and resend; overflow-x clip)

Read `README.md` in this folder for how this file works. Stack then: Next.js
16.4.2, React 19.2.8, eslint-plugin-react-hooks 7.1.1, Vitest 5 + jsdom.

## Lessons from the founder

Newest first. Seeded 2026-11-07 from the Gotchas in `docs/handoffs/` (file
in brackets).

- 2026-12-07 · (D13, self-caught) `resize_window` to 390 left the page at 1707 px (desktop, so `md:hidden` chrome vanished) and a full screenshot timed out, but a 390 px same-origin iframe plus the `zoom` action with `save_to_disk` did give images. D12 counts a makes drill done after one shot, so a bar reading "done" from it said "Next" at 1 of 25. **Rule:** check phone widths in an iframe and capture with `zoom`; when reusing another screen's "done" rule, ask whether it means "saveable" or "finished" before showing it to the player.

- 2026-12-07 · (D12, self-caught) `npx prettier --write` on one file rewrote
  all of it to double quotes: the repo has no Prettier config, so its defaults
  are not the house style. A render-function prop from a server page to a
  client component cannot cross the boundary, and an async loader called from
  an effect trips `react-hooks/set-state-in-effect` even when the setState is
  after an await. Chrome screenshots timed out on every try; JS in the page
  still ran. **Rule:** never run Prettier here; pass data, not functions, to
  client components; fetch in a plain async function and set state in its
  `.then` with a cancelled flag; when screenshots fail, measure 390 and 360 px
  in a same-origin iframe (scrollWidth, tap heights) and say no image was taken.

- 2026-11-03 · A Turbopack-bundled worker (hoop finder) was created on the
  live site but never ran: no message, no error. Local `next build --webpack`
  hid it. **Rule:** build locally with Turbopack (plain `next build`), never
  `--webpack`; run any worker on the live site before calling it done. A worker
  that pulls a CDN runtime is a plain file in `public/workers/`; the tracker's
  bundled `new URL(...)` module worker does work. (2026-11-03-rim-finder)
- 2026-11-03 · Signed-in features cannot be checked locally: they cannot
  reach Supabase. (Previews can since 2 Nov: they sign in and use the live
  database, so check there as the tester, looking only, saving nothing.)
  **Rule:** check them on the preview, then the live site, in the
  founder's Chrome with the tester session (memory `test-live-in-chrome`);
  the founder types passwords, never Claude. Signed-out checks can use a temp
  page under `/parents/`; delete it and `.next/dev` after, or `next build`
  fails on stale types. (2026-11-03-rim-finder, 2026-10-21-app-review-fixes,
  2026-10-23-sample-rim-fix)
- 2026-11-03 · Windows: PowerShell `Set-Content` wrote a BOM that broke
  `JSON.parse`; Bash heredocs drop backslashes; the space in "Vivobook S16"
  splits unquoted paths; Git Bash rewrites `/route` args; a script's
  run-directly check compared mismatched paths. **Rule:** write files with
  Write/Edit or Node, quote paths, `MSYS_NO_PATHCONV=1`, import a script's
  function rather than run it. (2026-11-23: worktree files check out with
  CRLF, so a Node find-and-replace must normalise `\r\n` first or it misses.) (2026-11-03-rim-finder,
  2026-11-01-tracker-upgrades, 2026-10-21-app-review-fixes)
- 2026-11-03 · Editing tracker source during a bench run corrupted it. **Rule:**
  no edits in `src/lib/video/` while a bench runs. (2026-11-03-tracker-accuracy-bench)
- 2026-11-02 · Turbopack refuses a `node_modules` junction to the main
  checkout; tsc reports `LayoutProps` missing in a fresh tree. **Rule:** `npm
  ci` in the worktree, then `npx next typegen`, then tsc.
  (2026-11-02-tracker-video-export, 2026-10-22-agent-os-first-loop)
- 2026-11-02 · `requestVideoFrameCallback` never fired on an off-page video;
  the export stalled. **Rule:** off-page video uses `requestAnimationFrame`;
  every frame loop has a time limit that names the stalled stage.
  (2026-11-02-tracker-video-export)
- 2026-11-02 · `NEXT_PUBLIC_*` values are fixed at build time. **Rule:** after
  one changes in Vercel, rebuild before testing. (2026-11-02-preview-signin)
- 2026-11-01 · The React Compiler lint bailed out of all of ShotTracker over
  one `setFraming(null)` in an effect cleanup, reported as "Cannot call impure
  function" in unrelated functions. On 10-21 a caller declared above
  `startTracking` did the same. **Rule:** when compiler errors appear in code
  you did not touch, bisect by stubbing or cutting your change; move effect
  logic into a small hook; declare helpers below the functions they call.
  (2026-11-01-tracker-upgrades, 2026-10-21-first-run-tutorial)
- 2026-11-01 · A plain `:root` later in `globals.css` won a specificity tie and
  kept light mode dark; Chrome throttled a covered window to ~2 fps. **Rule:**
  theme overrides are `:root[data-theme=…]`, check both themes; bring the
  window to the front before judging speed. (2026-11-01-ui-polish-desktop)
- 2026-10-25 · The pricing PDF downloaded the login page: `src/proxy.ts`
  skipped images and video but not `.pdf`. `.mp4` (10-21) and `.onnx` and
  `/workers/` (11-03) needed the same fix. **Rule:** every new file type or
  folder in `public/` goes on the proxy matcher's skip list with a case in
  `__tests__/proxy-matcher.test.ts`. (2026-10-25-e2-e3-migration-check)
- 2026-10-23 · Playwright's Chromium cannot play H.264; polling pages never go
  network-idle. **Rule:** serve a VP9 WebM copy via `page.route`; wait for a
  button or `load`. (2026-10-23-sample-rim-fix, 2026-10-25-e2-e3-migration-check)
- 2026-10-22 · A logged error was chased that a commit had already fixed;
  (10-20) other agents leave uncommitted files in shared folders. **Rule:**
  compare error and commit times first; stage your own paths by name.
  (2026-10-22-signup-email-limit, 2026-10-20-tracker-streaks-gym-avatars)
- 2026-10-19 · Route files may only export handlers and config; jsdom lacks
  `scrollIntoView`. **Rule:** keep route constants unexported; stub missing
  DOM APIs. (2026-10-19-activation-logging-reports)


## Lessons from results

- 2026-12-07 · D13 BLOCKED by safety-reviewer (B1): a persistent bar over a session the runner gave no way to leave: Finish needed a drill done and the bar's Discard came only after 3 h. Also sign-out and account deletion left both session drafts on a shared phone (F1), and the bar's link label never said "3 in" nor announced who joined (F2). **Rule:** anything that keeps a session on screen needs a way out from the session itself at any time; every new `localStorage` key that holds a player's data is added to `src/lib/signOut.ts` and the account-deletion clean-up in the same branch; a changing count or name on a link is in its label, and a one-off change goes in a `role="status"` region outside it.

What the outcome of earlier work taught (see "Results review" in the agent
file). Newest first, each with the date, what happened, and the rule.

- 2026-12-07 · D12 BLOCKED by safety-reviewer (B1): `shared_session_view`
  showed every member, including people only invited or who said Not now, with
  user ids, to everyone who joined; members need not be friends with each other.
  Also: Cancel deleted the row (reset the daily cap), no pause after Not now, no
  parent-approval check inside the functions, a retention delete that swallowed
  errors. While fixing, a Node `String.replace` turned SQL `$$` into `$` in the
  inserted text; a test counting functions caught it. **Rule:** a view of a group
  shows each viewer only what they would see without the feature (joined people
  to joined people; the rest to the host; ids only where an action needs them);
  limits are kept by rows that stay (status, not delete); every definer function
  checks the parent gate itself; never pass SQL containing `$` as a replace string
  (use a function replacer, or the Edit tool).

- 2026-11-23 · D11's opening B: a plain script (`public/opening/swish.js`)
  added nodes beside React's server-rendered splash before hydration, and the
  production build threw React error #418 (hydration mismatch) on every B
  open; jsdom tests passed. Seen only in a headless capture's console.
  **Rule:** a script that runs before hydration only changes attributes or
  fills the `innerHTML` of an empty element React rendered with
  `dangerouslySetInnerHTML={{ __html: '' }}` and `suppressHydrationWarning`;
  read the production console on every variant before pushing.
- 2026-11-23 · Share cards (D7): Satori (next/og) does not stretch an
  absolute box between `left` and `right` (the card collapsed to the left
  edge), draws no CSS border triangles, and cannot draw SVG `<text>` in an
  inline image. Passing `fonts` replaces the bundled Geist Regular. In the
  browser check, a local dev server plus four iframes froze Chrome's renderer
  on a low-memory laptop. **Rule:** in cards give absolute boxes a `width`,
  draw text as divs over an SVG image, pass all weights or none; render cards
  with `SHARE_CARD_OUT=<dir> npx vitest run __tests__/share-cards.test.tsx`
  and look at the PNGs; check phone widths with one page at a time and stop
  the dev server straight after.

- 2026-11-14 · Plays (00061) and Film (00062) marked quiz answers on the
  server, but still granted players INSERT on `play_quiz_attempts` and
  `film_attempts`, so anyone could post any score straight to the Supabase API
  and a head coach would read it. The founder asked for it closed (00065); the
  same week safety review sent both back for what coaches could see
  (`63e71b3`). **Rule:** a score, result or anything another person reads as
  true is written by the server only: no INSERT/UPDATE for `authenticated`, the
  action reads the item with the user's client (RLS decides access), grades it,
  then inserts with `createAdminClient()` and the verified user id. List the
  table in `SERVER_WRITTEN` in `__tests__/rls-rules.test.ts`. Ship the code
  before the migration runs, or attempts fail in between.

- 2026-11-13 · The privacy page fell behind the code three times: catch-up
  commits after review for the funnel steps (`3207e06`, 25 Oct) and the
  tracker (`4f104e6`, 1 Nov), then S27, where lesson videos had loaded
  YouTube's player with no mention of it. **Rule:** a change that sends data
  to another company, or keeps something new, updates `src/app/privacy/page.tsx`
  in the same branch, and says in the reply whether the parents' page and
  DPIA need the founder. (Checklist: the "another company" line.)

## Checklist before pushing

- [ ] `npm ci` (no junction), `npx next typegen`, `npx tsc --noEmit`.
- [ ] `npx eslint <changed files>`: `next build` no longer lints, so this is
      the only place compiler and hooks errors show.
- [ ] No `npx prettier --write` (no repo config: it restyles whole files).
- [ ] `npm test`; new tests query by role or label, not test id. jest-dom
      matchers (`toHaveAttribute`, `toHaveFocus`) pass in Vitest but fail
      `tsc`: use `getAttribute`, `textContent`, `document.activeElement`.
- [ ] `npx next build` (Turbopack) when routes, workers, `public/` or config
      changed; a new `public/` file type is on the proxy skip list and test.
- [ ] Server access checks use `getClaims()` (or `getUser()`), never
      `getSession()`; no secret key in client code.
- [ ] New table: RLS on, one policy per operation `to authenticated`,
      `(select auth.uid())`, policy columns indexed, migration runs twice.
- [ ] People who meet through a feature but are not friends with each other
      (session members, team lists): `coach_and_minor()` checked between every
      pair that can see each other, not only between inviter and invitee.
- [ ] A function that lists people: who is in each row, who can call it, and
      would they see that person anyway? Non-joined people and user ids only to
      whoever needs them; the parent gate (`age_checks`) checked inside it.
- [ ] A score or result someone else reads: players get no INSERT/UPDATE on
      it; the server action grades and inserts with the admin client; the
      table is in `SERVER_WRITTEN` (rls-rules test).
- [ ] 390px wide, both themes, no sideways scroll, taps 44px (`h-11`),
      colours from `docs/design.md`.
- [ ] Slow network and low-end phone: the screen tried with Chrome's
      network throttling (Slow 4G) and CPU slowdown (4x); a loading state
      shows, nothing jumps, and a save that times out says so. Most players
      are teenagers on older phones and mobile data at a court. (Exam,
      2026-11-17: the phone check left this out.)
- [ ] Data a player owns is read with the user's server client
      (`createClient()` from `@/lib/supabase/server`) so RLS applies, with
      the user taken from the session, never from a query parameter; the
      admin (service-role) client only for what the server itself writes.
      Say which client in the plan. (Exam, 2026-11-17: a new-table plan did
      not say.)
- [ ] Nothing loads from another company (iframe, image, font, script) before
      the player asks for it; a YouTube video goes through `TapToLoadYouTube`
      (or `FilmClipPlayer`, which shares its tap card); the privacy page names
      whoever receives data.
- [ ] A `'use server'` file exports only async functions: constants and
      helpers live in `src/lib/` (caught on F3 before it shipped).
- [ ] Camera/video: `playsInline` + `muted`, tracks stopped on unmount, each
      `getUserMedia` error named, each stage has a time limit.
- [ ] A head or async script that touches the page before hydration: no new
      nodes in React's tree (attributes, or an empty innerHTML host only), and
      the `next build` console read for each variant (no React #418).
- [ ] Heavy work (model, decode, export) in a worker or chunked; no tap
      handler blocks the main thread.
- [ ] A share card change: the PNGs rendered with `SHARE_CARD_OUT` (and
      `SHARE_CARD_FONTS=1`) and looked at, story and feed, with the name off.
- [ ] A migration that changes stored values: ask what the code still live reads during the gap. If old code would misread new values, split it: one file allows them and teaches the DB rules (safe with old code), then deploy, then the backfill. Readers accept old and new values until the backfill has run (D4, 00068/00069).
- [ ] A page test that mocks `useRouter` returns one object, as Next does; a new object each render re-runs effects that depend on it and wipes state (D4).
- [ ] A new `localStorage` key with a player's data: removed in `src/lib/signOut.ts` and on account deletion (`ProfileSettings.tsx`), with a test (D13).
- [ ] A screen that keeps a session going: the player can discard it from that screen at any time, after a confirm (D13).
- [ ] Signed-in or worker behaviour checked live with the tester session, or
      listed as unchecked in the handoff. Own paths staged; handoff written.

## Research

Findings with their sources are in `findings/builder.md`. Search it when a
task needs evidence; add new findings there, not here.
