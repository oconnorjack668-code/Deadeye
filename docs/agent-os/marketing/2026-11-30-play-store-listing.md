Skills MISSING: humanizer - not installed. Other 9 loaded.

# S47: Play Store listing, final draft (30 Nov 2026)

Draft for the founder. Not applied: marketing may write only in `docs/agent-os/marketing/`, so `docs/play-store/README.md` section 1 is **unchanged**. Whoever applies it pastes the text below over section 1, after safety-reviewer reads it (it has a parent-approval line, a Pro line and a video-upload line). Replaces the draft in `2026-11-23-week.md`; two things changed since (marked NEW).

Rules followed: no emoji, no "every shot", no accuracy words, no "go pro", no price (Pro checkout is hidden in the Play app), plain words, Irish spelling.

**NEW 1: free programmes are 4, not 3.** `src/lib/plans.ts` line 50 ("4 complete training programs, including Basketball Strength Foundations") and the landing page (`src/app/page.tsx` lines 78 and 132) agree. The 23 Nov draft said "shooting foundations plan"; the free one is **Basketball Strength Foundations**, so the line below names it.
**NEW 2: the website, privacy and account-deletion URLs move to `deadeye.ie`** (domain and email are done, STATUS S3). Check the three pages open before submitting.

**Short description** (max 80; 69 characters):

```
Log your shots, track them with your phone, and train. Free to start.
```

**Full description** (max 4000):

```
Aim is earned. Deadeye is a basketball training app for players from 13 up, built in Ireland.

TRACK YOUR SHOTS
- Log makes and misses by hand, from each spot on the court
- Or set your phone down and track a session with the camera. It tracks makes and misses, and you can fix any call it gets wrong
- Timed shooting challenges, streaks and your shot chart for the last 30 days

CHECK YOUR FORM
- Film your jumper and see a skeleton overlay of your shot
- See your knee bend, release angle and release time
- Shot tracking and form check run on your phone. Video is uploaded only if you choose to: to keep a clip in Saved clips, or to send one to your coach

TRAIN WITH A PLAN
- 168 drills with instructions
- 4 free training programmes, including Basketball Strength Foundations
- Gym logger by muscle group, and athletic tests like the vertical jump

BUILD YOUR BASKETBALL IQ
- A question of the day and study sections with quizzes
- Film clips that stop and ask you the right read

AI COACH
- Feedback on your sessions: what went well, what to fix, what to do next
- Free players get a monthly allowance of AI reports

STAY WITH IT
- Streaks, goals, badges and ranks from Rookie to GOAT
- Friends and a leaderboard. There is no chat or messaging between players
- Log sessions without signal and they save to your phone, then upload later

Deadeye is free to start. For players aged 13+; players under 16 need a parent or guardian to approve their account. Deadeye Pro adds AI coaching with no monthly allowance (a daily fair-use limit applies), every training programme and Basketball IQ section, your all-time shot chart and how your form changes over time, and coaching for up to 10 teams. Under 18? Talk to a parent or guardian before buying Pro.
```

**Claims checked**

| Claim | Source |
| --- | --- |
| 168 drills | `DRILL_COUNT = 168`, `src/lib/plans.ts` line 33 |
| 4 free programmes, Basketball Strength Foundations | `plans.ts` line 50 |
| Shot chart for the last 30 days (free); all-time and form trends (Pro) | `plans.ts` lines 49 and 79 |
| Monthly AI allowance for Free; none for Pro, daily cap | `FREE_MONTHLY_AI_REPORTS = 3` (`entitlements.ts` line 22), `plans.ts` line 70 |
| Up to 10 teams with Pro | `plans.ts` line 80 |
| Film clips stop and ask | `plans.ts` line 54 |
| Not checked here, test on a phone first | skeleton overlay, release angle and time (`FormCheck.tsx`, `formTrend.ts`, read 23 Nov); offline save (`src/lib/offline.ts`); the form-check screenshot must match |

**Dropped from the old copy, and why:** "TRACK EVERY SHOT" and "counts your %" (reads as an accuracy promise; the review screen exists to fix calls), "hot and cold zones" and "adjusted for your height" (not in code), "160+ exercises" (count not checkable), "150 drills" (it is 168), "your videos never leave your device" (optional clip upload exists), "unlimited AI coaching" (daily cap), every emoji.

**Screenshots** (README order, adult with written consent, or the founder faceless with a parent's yes; no leaderboard or friends screens; no minor, no other player's name): dashboard, shot tracker, form check, AI coach report, programmes, IQ quiz, badges. The NBA Style Match shot is optional: the listing no longer mentions it.

**Not for this listing yet:** any "Android" line in posts waits until the Play listing is live (STATUS S3; Play build needs a 14-day closed test with 12 testers).
