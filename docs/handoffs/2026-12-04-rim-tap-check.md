# Rim tap check live; height and tilt tried (2026-12-04)

Agent: Claude Code, Opus 5.5 · Commits: `34b35ea` (#194), docs #195, #196, #197 · PR: #194 · Status: shipped

## Outcome
Rim taps that are clearly off are now moved onto the ring by the hoop finder (#194, merged on the founder's word 3 Dec), checked on the preview and then live on deadeye.ie in Chrome (tester, 4 Dec): taps about 8% inside the ring moved onto its ends, with the green note. S60 closed. Snapping the rim line's height and tilt to the ring from the picture was tried and dropped.

## Decisions
- Only when the finder model is already on the phone: no 36 MB download nobody asked for. Players who never press "Find the hoop for me" are not checked.
- Threshold 0.06 rim widths (about twice the finder's worst bench error), x only; height and tilt stay the player's. Careful taps are never moved. Bench: 126 -> 136 right across 6 off-tap cases; clip5 with narrow taps 23 -> 21 is the one loss.
- Height/tilt snap (midpoint of the two darkest lines in vertical strips of a still image) dropped: of 20 bench tests 12 rejected, 5 better, 3 worse, including a careful tap moved 0.08 off. Same cause as the 1 Nov attempt: net, backboard frame and bracket look like the ring. Height off 0.15 rim widths costs about 3 shots of 25 on clip6, tilt 1-3, so it matters; the real fix is the rim model retrained to mark the ring's ends and front edge, from hand-marked frames of new clips.

## Where things are
- Bench runs and scratch scripts (not in the repo): `$CLAUDE_JOB_DIR/tmp/st/` (rim and perturbation runs, `tmpRimClips.test.ts` that runs the model on whole clips), `$CLAUDE_JOB_DIR/tmp/snap/snap.mjs` (the dropped height/tilt snap), `$CLAUDE_JOB_DIR/tmp/pose/extract.mjs` (pose from clips in headless Chrome)
- Pose files kept: `~/Documents/deadeye-bench/clip*.pose.json`
- Worktrees left from this run, safe to remove: `.claude/worktrees/bench-main`, `bench-pr185`, `rec-length`, `status-1202`, `status-1202b`, `status-1203`, `status-1203b`, `status-1203c`, `status-1203d`, `status-1204`, `handoff-1204`

## Status changes
- Closed: S60
- Opened: none (open from this work: S58, S59)

## Gotchas
- On the live site the check took about 15 s on this laptop (a few seconds on the preview); it runs while the adjuster is open, and Start before it finishes keeps the taps.
- GitHub Actions was degraded on 4 Dec: the required `checks` job did not start on #197 until an empty commit, then took 10 min.
- Chrome (tester) keeps disconnecting; its deviceId stays `c1a63fda-...` but the name shown changes ("Browser 1", "Chrome").
