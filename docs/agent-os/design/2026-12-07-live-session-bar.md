Skills: all 7 loaded

# D13 · Live session bar

Draft for the founder, 2026-12-07. Status `founder`: nothing built, `docs/design.md` unchanged. Branch `exp/D13-live-session-bar`, on D12.
Mockups (390 px, made-up data) in `mockups/2026-12-07-live-session-bar-` + `directions`, `pages`, `gym`, `states`, `light`, `360` (`.html`, `.png`).
Not checked: live signed-in screens as screenshots (Chrome timed out; Profile and Drills text was read as the tester) and a real build.

**Problem.** A player in a drill session or a gym workout who taps another tab has no sign the session is still running, so the next
tap is "start again" or a lost draft. For: players mid-session (activation step: first session saved, then a second). Constraint: the
runner and gym logger keep their drafts on the phone only; the bar reads those and adds no personal data and no database change.

## What exists (code read, 2026-12-07)
- Runner draft `deadeye-today-session-draft-v1` (`src/lib/sessionRunner.ts`): `plan` (slugs), `startedAt`, `index`, `counts`
  per slug. Drill names, the title, planned shots and a last-touched time are not in it.
- Gym draft `hoopiq-workout-draft-v1` (`workouts/new/page.tsx`): `startedAt`, `workoutType`, exercises with names and sets (`done`),
  `targetReps`. Only written when there is at least one exercise. The rest timer (`restEndsAt`) and the 90 s setting are page state
  only, so a rest does not survive leaving the page today. The drill timer (`DrillTimer`) is page state too.
- Chrome: `BottomNav` is `fixed bottom-0 md:hidden`, hidden on `/train/session`; `QuickLog` (orange Log) is `fixed bottom-[5.5rem]
  right-4`, hidden on forms, `/video` (the tracker), `/ai-coach/chat`, `/onboarding`; `main` has `pb-20`.

## Directions (`mockups/...-directions.png`)
- **A. Quiet strip.** One 44 px line attached to the tabs: dot, title, "Drill 2 of 3", timer. Calm and cheap, but it says nothing
  about what to do next, which is the reason to come back.
- **B. HUD bar (recommended).** A 68 px card inside the tab strip: segmented drill rail on its top edge, pulsing dot, title, "Now"
  or "Next" line, the timer as the one big number, a chevron. Rest and timed drills swap line 2 for an orange countdown ring.
- **C. Pill that opens into a full HUD.** A 40 px pill, tap for a dock with a ring, shots, makes, XP and a streak flame. It looks
  like a game, but it is two taps to get back and it shows four numbers that change every tap.

**Why B.** The founder wants it to look cool: the rail and the heavy timer give the broadcast-scoreboard feel in one glance, and line 2 answers
"what do I do next" (the whole job of the bar). It is the same card, border (`border-zinc-500/70`), orange and numbers as D12's runner, so it
reads as the session leaving a trail, not a new product. Against A it adds 24 px; against C it removes a tap and four numbers.

## Which ideas earn their place on 390 px
| Idea | Verdict |
| --- | --- |
| Segmented rail (one segment per step; the current one fills with shots or sets) | **In.** Tells position at a glance, costs 4 px. |
| Pulsing live dot | **In.** The only proof it is live; 8 px; still dot for reduced motion. |
| Count-up timer, heavy and tabular | **In.** The one big number. |
| "Now" / "Next" line, shots so far ("12/25 shots") | **In.** The reason to tap. Shots taken, never a percentage: a % on every page is pressure. |
| Orange countdown ring for rest and timed drills | **In, only while one runs.** Same slot, nothing added. |
| Flash when a countdown ends | **In, one use.** Fires while the player is elsewhere; that is the only time it is seen. |
| "3 in" chip when training together | **In, small.** Count only; "Cian joined" shows 5 s. No live progress of friends (it makes a race). |
| Glow when a drill finishes | **Out.** The drill ends on the session screen, where the bar is hidden. |
| Makes and % so far, XP so far | **Out.** Change each tap, belong to the session; live XP is an endless pull. The finish screen is the reward. |
| Streak flame that lights when the session counts | **Out.** The day only counts after Finish; a dim flame is a nag. |
| Mini pill and swipe to expand | **Out.** Two taps to return, a hidden gesture (WCAG 2.5.1), and the bar is only 68 px. |

## Spec for the builder (direction B)
**Where.** New `src/components/layout/LiveSessionBar.tsx`, rendered **inside** the `nav` in `BottomNav.tsx`, above the tab grid
(`px-3 pt-2`), so it stacks with the tabs whatever the phone's safe area is. Phones only (`md:hidden`, like the tabs); a desktop
version is not designed. Playing mode only. `src/lib/liveSession.ts` (pure, tested) turns the two drafts into one `LiveSession | null`:
`{ kind, title, startedAt, updatedAt, steps[{state, fill}], line2, countdown?, together? }`. The newer draft wins if both exist.

**Card.** `relative overflow-hidden rounded-2xl border border-zinc-500/70 bg-zinc-900 shadow-lg shadow-black/30`, `min-h-[68px]`,
the whole card one link (`aria-label` set once a minute, not every second). Rail `absolute inset-x-3 top-[7px] flex gap-[3px]`, each
segment `h-1 rounded-full`: done `bg-zinc-200`, current `bg-orange-600/30` with an `bg-orange-600` fill at the share done, to do
`bg-zinc-500`. Body `px-3 pb-2.5 pt-[17px]`. Line 1 `text-sm font-semibold text-white`, dot `bg-orange-600`. Line 2 `text-sm text-zinc-300`, label
("Now:", "Next:", "Rest over") `font-semibold text-white`; the drill name truncates, the count never does. Timer `text-xl font-black
tabular-nums text-white` (`text-base` past one hour), chevron `text-zinc-400`. Ring: 20 px SVG, arc `text-orange-400`, time
`font-black tabular-nums text-orange-400`. Chip: `rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-200`.

**Words.** Basketball: "Now: 5-Spot Midrange · 12/25 shots" (shots only when the drill plans them, else "Now: Cone Weave Dribble"); when
the current drill is done and another waits, "Next: Drill 2 · Partner Minute Shooting"; all done, "All drills done · Finish". Gym:
"Next: Squat · set 3 of 4" (first set not done); resting "0:45 · Squat, set 3 of 4"; ended "Rest over · Squat, set 3 of 4". Timed
drill: "0:18 · Round 2 of 3 · Cone Weave Dribble". Gym title: the workout type, "Strength workout".

**Drafts (the only data change; device only, no new personal data).** Runner draft gains `title`, `steps: [{name, planned}]`,
`updatedAt` and `countdownEndsAt`/`countdownRounds` (set by `DrillTimer` when it runs). Gym draft gains `updatedAt` and
`restEndsAt`. All plain strings and numbers from the public drill library and the player's own sets, cleared with the draft. The bar
listens to `storage` plus a small custom event, and ticks once a second only while shown and the tab is visible.

**Room.** The bar sets `--live-bar-h` on `<html>` (its height plus the 8 px above it, 76 px for the normal card, about 172 px for
"Still training?") and removes it when gone. Then: `main` `pb-20` becomes `pb-[calc(5rem+var(--live-bar-h,0px))]`; `QuickLog`'s button
`bottom-[5.5rem]` and menu `bottom-36` become `bottom-[calc(5.5rem+var(--live-bar-h,0px))]` and `bottom-[calc(9rem+var(--live-bar-h,0px))]`;
the Log button now rides above the bar. Pages with their own fixed bottom bar (only `onboarding`, where chrome is hidden) need nothing.
The Log button still floats over the last 64 px of a page, as it does today. `pages.png` (Profile) shows the end of a page clearing both.

**Hidden on** the session screens (`/train/session`, `/workouts/new`), the logging forms, `/video` (camera tracker and videos),
`/ai-coach/chat`, `/onboarding`, `/welcome`, coaching mode: reuse QuickLog's `HIDDEN_ON` (export it). Also while a field has focus
(`focusin` on input, textarea, select): sticky bars never cover a focused field.

**Today.** While live, D12's Today card shows "Continue session" (same orange button, no picker, no second Start); `pages.png`, column 1.

**Idle (state 7).** No draft change for 3 h: dot stops, the card grows to "Still training?" with **Keep going**, **Finish** and
**Discard**, equal size (`h-11`). Keep going and a tap on the card return to the session; Finish opens the session's finish sheet
(not a save); Discard asks "Discard this session? Nothing will be saved." with Keep session and Discard. No push, no sound, no
countdown. Copy for older ones reads "open for 1 day".

**Together.** The chip is the joined count from the existing `shared_session_view`, read every 60 s while visible and online. A name shows only in the 5 s "Cian joined" line.

## States and motion
States: `states.png` 1 to 8, `gym.png`, `light.png`, `360.png`. Empty, loading, unreadable draft: no bar (never a flash of an empty one). Offline: unchanged, all on device.
Motion is transform and opacity only: the dot's ring (`live-pulse`, 2.2 s, `var(--ease-deadeye)`-style curve), the ended flash (an
orange edge fades in and out once, 1.3 s). Reduced motion: still dot; the flash becomes a steady orange edge for 3 s, then gone;
the ring and rail update per second without easing. The HTML files run the live animations.

## Proposed `docs/design.md` text (founder to approve; today's file is unchanged)
Add under **Motion**: "**Live session bar.** While a session is on this phone, a bar above the tabs shows it: a rail (one segment per
drill or exercise), a live dot, the title, the next thing to do and the elapsed time. Orange is only the dot, the current segment and a running countdown. It never shows accuracy, XP or streaks, has no close button (finish or discard
happen inside the session) and is hidden on the session screens, forms and the camera." Rule stretched: one orange per screen (the page's own
button plus the bar's dot, segment and ring); the bar's orange is small and is "the way back to your session".

## Checks (`...-contrast-calc.mjs`, from `src/app/theme.css`)
| Check | Result |
| --- | --- |
| Text 4.5:1, dark | pass: zinc-300 on card 12.0, white 17.7, rest time orange-400 7.45, chip 11.7 |
| Text 4.5:1, light | pass: zinc-300 10.4, rest time (orange-700 shade) 5.22, white on Keep going 5.22 |
| Graphics and borders 3:1 | pass: border `zinc-500/70` 3.39 dark, 3.04 light; segments 3.39 to 14; to-do segment 5.25 dark, 6.32 light; dot 3.39 and 5.22; ring arc 7.45 and 5.22 |
| Targets, type | pass: the card is one 68 px target; Keep going, Finish, Discard `h-11`; nothing under 12 px (chip 12, sentences 14) |
| 390 px and 360 px | rendered both: worst case at 360 (drill name plus 1:12:41) truncates the name to about 9 letters, never the count or the timer |
| Doesn't cover content or the Log button | pass in the mockups: padding rule above; the Log button rides above the bar |
| Reduced motion | still version written; check in the build by eye |
| One orange, children's design | orange is dot, current segment, ring, Keep going; no MAKE/MISS colour; no accuracy, XP, streak or friend progress on a persistent surface; no countdown to a deadline (the timers are the drill's own); idle asks, never nags; Finish and Discard as plain as Keep going |
| Honest | built nothing; "3 in" and "Cian joined" depend on D12 invites, which exist only after 00070 runs |

## Open questions
Founder's answers (2026-12-07): direction B (HUD bar) approved for build. (1) Ask "Still training?" after 3 h. (2) Keep both the
"3 in" chip and the 5-second "Cian joined" line (safety-reviewer checks them). (3) "Continue session" on Today while live: yes,
part of the approved design. (4) Desktop: skip for now. (5) The `design.md` text above is approved with the design.
