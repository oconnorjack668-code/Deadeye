Skills: all 8 loaded

# D12 · Today: where, who with, start, and drill cards that move

Draft for the founder, 2026-12-07. Status `founder`: nothing built, `docs/design.md` unchanged. Mockups at 390 px,
dark and light, made-up names and numbers, in `mockups/2026-12-07-today-session-` + `today`, `today-light`, `drill`,
`drill-light`, `invite`, `finished`, `finished-light`, `directions` (`.html` and `.png`), and `diagram.mp4` (7.7 s).

**Problem.** To train today a new player finds the Workout Builder, answers eight focus chips, a time and a level,
opens each drill on its own page, and logs shots in a third screen. A rival's reel (`knowledge/competitors.md`) does it
with two questions and one Start. For: players with no programme. Moves: setup to first session saved, then a second.

## What exists today (code read and deadeye.ie checked, 2026-12-07)

- Today `dashboard/page.tsx`: no programme and no session shows `TodayFirstStep` (Log shots + quiet links); else two buttons.
- Generator `train/generate/page.tsx` + `src/lib/generator.ts`: where (`court_hoop`, `court_no_hoop`, `gym`), `withPartner`
  (partner drills only, never team), time, level, focus, daily seed, Shuffle. Start passes `?drills=` to `basketball/new`.
- Drills (`drills` table, 00013): steps, cues, `players` solo/partner/team, `tracks_makes`; page has `DrillTimer`, a video,
  text only, no diagram. Logger `basketball/new`: shooting drills only, tap a spot, MAKE/MISS, `saveBasketballSession`
  (zone `all-around` exists). Programme days list drills as links.
- Plays: `PlayPlayer`, `PlayCourt`, `lib/plays/animation.ts` (easeDeadeye, pointAlong, a reduced-motion step mode). Too heavy
  for one-player drills (5-v-5 validator), but the maths and court are reusable.
- XP and ranks exist (`achievements.ts`): 50 levels, tiers Rookie to Hall of Famer, 20 XP a session, 1 per 10 makes.
- Friends (`friendships`, `friends_overview`), teams (`team_members`), AI coach chat (3 free questions a day, no prefill).

## Directions (`mockups/...-directions.png`)

- **A. Picker on Today (recommended).** Two questions as tiles, the session appears, one Start. Nothing to find.
- **B. A button opens a session page.** Today stays light and D6 is untouched, but the questions sit behind a tap.
- **C. One question per screen.** Clearest, but three screens before the first drill.

**Why A.** The activation step is "first session saved". A puts "what do I do today" and Start on the first screen, and the
runner is the logging flow, so nobody gets lost between starting and logging. Log shots stays as a quiet link, so E1 and E2
are kept. Risk: it replaces the D6 first-run card; the activation-analyst compares `today_log_tapped` with a new
`today_session_start_tapped` for two weeks.

## Spec for the builder (direction A)

**1. Today card** (`today`, `today-light`). The existing card (`rounded-2xl border border-orange-600/40 bg-gradient-to-br
from-orange-600/15 to-transparent p-5`) when there is no active programme; programme players keep their card. Two
`radiogroup`s of three tiles (`min-h-[76px] flex-1 rounded-xl border border-zinc-500/70`; selected `border-orange-600
bg-orange-600/10 ring-1 ring-orange-600` plus a check, never colour alone). Where: At a hoop / No hoop / Weights room (the
generator's three). Who: Just me / With a friend / With my team. Defaults: last choice, kept on the device only, else
At a hoop + Just me. Below a divider: session name (`text-xl font-black`), "3 drills · about 19 min", Swap drills (the
generator's Shuffle), a warm-up row and up to three drills, **Start session** (`h-12`, the one orange), quiet links
"Change focus or time" (`/train/generate` prefilled) and "Log shots by hand" (`/basketball/new`).
Choice from existing data: focus from `profile.focus_areas` (as `recommendedProgramGoal` reads it), else shooting + handles;
20 minutes; level from `playing_level`; `daySeed()`. If under two drills fit (No hoop removes shooting) add handles and
footwork and say "No hoop, so shooting is left out today." **Generator change:** `withPartner` becomes
`group: 'solo' | 'friend' | 'team'` (friend adds `partner` drills, team adds `team` too). Weights room goes to `workouts/new`.

**2. Session runner** (`drill`, `drill-light`). New `train/session`: no tab bar, slim header (close, "Drill 1 of 3"),
segmented progress, sticky bar (Back, **Next drill** `h-12`; last: Finish session). Draft kept on the device like
`hoopiq-hoops-draft-v1`. Each card: title `text-2xl font-black`, diagram card, "Coaching cues" (first three
`coaching_cues`, no new copy), count boxes, "Ask the coach about this drill". Warm-up is card one (`court-warm-up`, Skip allowed).
- Count boxes only when `tracks_makes`: Makes and Shots taken, `text-5xl font-black tabular-nums`, 48 px minus and plus,
  makes never above shots, "Set shots to 25" fills the plan, shots start at 0. Saved per drill to zone `all-around` via
  `saveBasketballSession`; the per-spot logger stays for the shot chart. Other drills: timer and "I did this drill".
- Ask the coach links to `/ai-coach/chat?q=` with the question ready, never sent for the player (small prefill in
  `CoachChat`); hidden when `ai_coaching_enabled` is false; says free players get 3 questions a day.
- Finish opens the logger's effort and quality sheet (extract it), saves, then the D2 result.

**3. Animated diagram** (`...-diagram.js` has the maths, `...-diagram.mp4` shows it). New `components/drills/DrillCourt.tsx`
and `lib/drillRoutes.ts`: a route is plain data per drill slug (spots from `COURT_SPOTS`, kind `shoot` or `dribble`, cones).
Reuses `CourtMarkings`, `spot()`, `pointAlong`, `easeDeadeye`; no database change. Look: the app's zinc court and orange rim,
You = white dot with an orange ring, route dashed zinc with the done part solid orange, ball amber with seams, spots numbered,
the current one orange. Not green, no court-line theme. Five spots: shot 1.1 s, move 0.5 s, 7.5 s; the ball arcs to the rim, the
rim pulses once, the ball returns. **Honest scope:** only drills with a route show it (start with about 12); the rest keep
text. Motion: `transform` only, plays once on arrival then rests, **Pause / Play / Replay** always visible (WCAG 2.2.2),
no loop. Reduced motion: never moves, whole route drawn, **Previous / Next spot** step (column C, like `PlayPlayer`).

**4. Finished** (`finished`, `finished-light`): the D2 result with `<CountUp>`: one `text-[72px]` number, "18 of 25 shots went
in", Drills / Minutes / XP, drill list, the existing level card (no new XP rules), "Share your result" (existing card, name off),
and **Done for today** and **Go again** the same size and weight. Rank names already exist on 50 levels; renaming one
(say Rotation Player to "Sixth man") is a later one-line `TIERS` change if the founder wants it. Do not copy a rival's list.

## Invites (founder change, 2026-12-07; mockups `invite` 1 to 6)

With a friend / With my team shows an optional "Invite a friend / your team" opening a sheet.
- **Who:** accepted friends (`friendships.status = 'accepted'`) or teammates with role `player` on a shared team. No search,
  no link, no non-users. Up to 9 friends (10 players with the host, enough for a 5-on-5 pickup game), or the team (up to 15).
  Founder, 2026-12-07; the mockup's "Up to 3 friends" line reads "Up to 9 friends".
- **Rules reused, one added:** `coach_and_minor()` (00047) keeps an adult who coaches and an under-18 apart, so coaches and
  assistants are not listed. `is_minor()` (00068): the friend card only lets adult-adult or minor-minor, but a friend code
  has no age rule, so a code friendship can cross 18. Founder, 2026-12-07: **no extra age rule; invites follow the friends
  rules** (anyone who is an accepted friend or teammate can be invited). `coach_and_minor()` still applies.
  Under-16 parent approval (`ageGate`) already keeps an unapproved account out of the app, so every invitee is approved;
  safety-reviewer decides if a parent also needs a switch. Ineligible people are not listed and no reason or age is shown.
- **Invitee:** a card at the top of Today, in-app only (no email, SMS, push). **Join session** and **Not now** are the same
  size. Not now is silent: the host sees "Not joined" for declined or expired, "Invited" while waiting. Invites close at
  midnight, one plain line, no countdown. Settings gets "Let friends and teammates invite me", **on by default for every age** (founder, 2026-12-07).
- **No free text** anywhere: the plan is drill slugs and fixed choices; the place is one of three words.
- **Shared in a joined session:** names (what friends already see), In / Not joined, and drills done ("2 of 3"). Everyone logs
  their own shots; **nobody sees anyone else's makes or attempts.** "Trained with Cian" shows on your own finished screen only;
  share cards never carry names.
- **New data, flag:** `shared_sessions` (host, plan jsonb, expires) and `shared_session_members` (user, status, drills_done),
  written only by security-definer functions like the friends ones (`invite_to_session`, `respond_session_invite`), 30
  invites a day, deleted after 7 days and with the account. **Needs a migration, a safety-reviewer pass and a privacy-page
  and DPIA line** (`src/app/privacy/page.tsx`; R3 holds: no messages). Where and Who with stay on the device.

## Checks (`...-contrast-calc.mjs` measures the real theme values; the old pixel script misreads Chrome's oklch colours)

| Check | Result |
| --- | --- |
| Text 4.5:1, dark | pass: zinc-400 on the Today card 7.2, zinc-500 on zinc-900 5.25, white on orange-600 5.22 (thinnest) |
| Text 4.5:1, light | pass: zinc-500 on white 6.3, orange-300 label (700 shade) 5.2; orange-300 on `zinc-800` would fail (4.1), not used |
| Control borders 3:1 | pass: `zinc-500/70` 3.3, selected `orange-600` 3.4 |
| Diagram graphics 3:1 | pass: orange route 3.39, dashed route 5.25, white 17.7, amber ball 10.3 |
| Targets | pass: tiles 76, Start 48, steppers 48, Pause 44, links 44, close 44; floor 12 px labels only |
| 390 px, light, reduced motion | rendered dark and light; still version is `drill` column C |
| 360 px | by calculation only: tiles 90 px wide, labels wrap to two lines in the 76 px tile |
| One orange, no MAKE/MISS colours | Start, Next drill, Send invite only; makes are numbers |
| Children's design | no streak pressure or countdown, silent decline, no public rank, no names on share cards |

## Build order, and open questions

1. Generator `group`, Today picker, Start to the logger. 2. Runner and finished. 3. `DrillCourt` and about 12 routes (also on
`drills/[slug]`). 4. Invites. Reuse `Button`, `CountUp`, `DrillTimer`, `CourtMarkings`, `ShareCardButton`.
Founder's answers (2026-12-07): (1) the picker replaces the D6 first-run card for every player, compared against
`today_log_tapped`; (2) invites on by default for under-18s, with the Settings switch to turn them off; (3) no same-side-of-18
rule on the friend path, follow the friends rules; team invites stay on one side of 18 (decided after safety review,
2026-12-07, as `send_friend_request_to`); (4) up to 9 friends per session (10 players with the host); (5) keep the existing rank names.
