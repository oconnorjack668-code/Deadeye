# Shot tracker accuracy round (2026-12-03)

Agent: Claude Code, Opus 5.5 · Commits: #185, #189, #187 merged on the founder's word; `fix/tracker-slow-phones` (#192) · PR: #192 · Status: waiting for founder merge

## Outcome
Merged #185 (double calls), #189 (video length), #187 (S48 docs) on the founder's word; all live. Then tried every accuracy idea that can be measured on the 6 bench clips (the founder cannot film new ones). One helped and is in #192 (slow phones). Pose did not help and was dropped. Rim precision turned out to matter a lot, so rim refinement is next.

## Decisions
- #192: the takeover wait `SWITCH_MS` is a time, not a frame count; no longer stretched with pace. Bench 949 vs 941 of 1088.
- Pose (hand exclusion) not shipped: no bench gain, high phone cost. Tooling stays outside the repo (`$CLAUDE_JOB_DIR/tmp/pose/extract.mjs`, headless Chrome + tasks-vision); pose files `~/Documents/deadeye-bench/clip*.pose.json` are kept for a future try.
- No setup warning (from behind now scores like the other angles) and no 60 fps (nothing to test it on).
- Founder's ranked list and reasons are in this chat's 2-3 Dec replies; the next build is rim refinement (S60).

## Where things are
- Bench reports: `~/Documents/deadeye-bench/out/slow-*` (#192), `pose-c6` (pose try)
- Rim sensitivity runs: clip6 24 -> 22 (taps 10% wide), 18 (10% narrow); clip3 16 -> 15 either way

## Status changes
- Closed: none
- Opened: S60

## Gotchas
- A unit test for #192 passed without the fix twice: the first object has to come down to the ring and stay armed, and the ball's above-rim frames have to fall inside the old 600 ms window. Checked by stashing the fix.
- Run the bench in the foreground, 4 versions at a time; background runs get stopped for low memory.
