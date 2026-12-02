# Shot tracker early and double calls (2026-12-01)

Agent: Claude Code (claude.ai, Opus 5.5) · Commits: 70dec83 · PR: #185 · Status: in progress (bench run, then founder merges)

## Outcome
The founder reported misses called before the ball reached the rim or the moment it hit (balls that then dropped in were lost), and some shots called twice (miss, then make). PR #185 fixes three causes in `ShotDetector`. Not yet measured on the bench clips.

## Decisions
- Crossing 1.1-1.6 half-rims out (`RING_CONTACT` = `TOUCH_SIDE`) is a ball on the ring, judged after the crossing like one inside. A make then waits for the late net swing. Reason: a ball is about a half-rim across, so its centre there means it is touching the ring.
- Ball still at the ring 200 ms after reaching it (`ROLL_MS`) moves the confirm clock along, up to 2 s (`MAX_ROLL_MS`). A ball resting on the ring's outer edge no longer counts as dropping beside it.
- After a miss at or near the ring (crossing within `BOUNCE_SIDE`), no new shot starts for 2.5 s (`REBOUND_MS`) while the ball stays around the ring (3 rim widths above to 0.5 below, `BOUNCE_SIDE` across). A 400 ms absence ends it. Trade-off: when the tracker wrongly calls a miss and the ball then goes in, the result is one miss, not miss plus make. Changing a call after it is announced would touch sound, streaks and drills, so it was left out.

## Where things are
- `src/lib/video/shotDetector.ts`: the "EARLY CALLS" comment block explains all three.
- `__tests__/shotDetector.test.ts`: "ShotDetector, early and double calls", 7 cases. 3 fail on main and pass on #185.
- Bench run steps: STATUS S58.

## Status changes
- Closed: none
- Opened: S58

## Gotchas
- The first push attempt this session was refused. A retry with push access worked.
- `npx tsc --noEmit` shows two old errors (`RouteContext`, `LayoutProps`) from missing Next typegen. They are not from this change.
- Past-chat search could not find the social media video session (likely inside a claude.ai project).
