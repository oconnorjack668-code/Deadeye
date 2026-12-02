# Shot tracker from behind, and video length (2026-12-02)

Agent: Claude Code, Opus 5.5 · Commits: `19dbf47` (#185), `1d91eac` (#189) · PR: #185, #189 · Status: shipped to PRs, waiting for founder merge

## Outcome
Found why the app called a shot twice: filmed from behind, the shooter's hands over the hoop were followed as the ball. Fixed in #185 (held calls replaced by a later one, colour and size learning guarded). Bench up from 896 to 941 of 1088, calls with no shot 68 to 9. Separately, downloaded app videos now carry their real length (#189).

## Decisions
- First #185 version (ring contact, roll wait) dropped: worse on clip2. Rebuilt from main's detector on the same branch.
- Every call held (make 1.2 s, miss 2.5 s), replaced by a later call within 2.5 s; post-call cooldown removed. Reason: closest real attempts on the bench are 3.05 s apart. Cost: make sound about 1 s later.
- Colour learned only when red exceeds blue by 8: a blue ball loses colour help, not tracking (kept because clip6 is 24/25 with it, 23/25 without).
- Founder said reopen #185 only if the bench came back better: it did, so reopened.

## Where things are
- `~/Documents/deadeye-bench/clip6.mp4` and its labels in `scripts/bench-suite.json` (on #185's branch)
- Bench reports: `~/Documents/deadeye-bench/out/fix-2026-12-02*`, `main-2026-12-02*`, `fix-c5*`, `main-c5*`
- `Deadeye shooting videos/deadeye-tracker-2026-12-02-vertical-length-fixed.mp4`: founder's re-track with the length fixed

## Status changes
- Closed: none
- Opened: S59 (S58 updated)

## Gotchas
- A bare `clipBench` run needs `DEADEYE_BENCH_APP=1 DEADEYE_BENCH_3FRAME=1 DEADEYE_BENCH_LEARN=1`, or it scores very differently from the suite.
- Background bench runs were stopped twice for low memory; foreground runs of 4 versions at a time finished.
- The bench clips 1-5 are side-on or far; none showed the double call. Real from-behind footage was needed.
