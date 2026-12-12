Skills: all 5 loaded (safety-reviewer-playbook, security-review, legal:compliance-check, legal:legal-risk-assessment, design:accessibility-review)

# Safety review of this week's drafts, 2026-11-30

Peer review of drafts on `agent-os` at `418eb90` (plus the activation commit
`1a324fb`, which touched none of these drafts). Nothing here is posted or
sent. This is research, not legal advice. Severity: `BLOCK` stops the send
or post; `FIX` must be made before it goes out; `NOTE` is good practice. The
drafts were not edited; the only change to a reviewed file is the G1 Safety
line in `backlog.md` (step 3 of my rules).

## Verdicts

| # | Draft | Verdict | Main fix |
| --- | --- | --- | --- |
| 1 | `marketing/2026-11-30-plan.md` | PASS WITH NOTES | Post 1 must say under-16s wait for a parent first; post 3's review screen shows the shooter, so crop it or meet the series rules; post 4's poll is not "counts only" on Instagram |
| 2 | `marketing/2026-11-30-play-store-listing.md` | PASS WITH NOTES | The video line is still not true: the Saved clips tab uploads too (my 23 Nov wording) |
| 3 | `clubs/2026-11-30-clubs.md` | PASS WITH NOTES | Both club emails say "no private messages" again; use the 23 Nov wording that names the clip question |
| 4 | `outreach/2026-11-30-outreach.md` | PASS WITH NOTES | The adult-contact message should not tell an adult "your players signed up"; ask instead |
| 5 | G1 "Beat my number" (`backlog.md`, idea) | PASS WITH CONDITIONS (idea level) | Nine conditions below; review the branch when built |

## Files and what kind they are

| File | Kind | Rules applied |
| --- | --- | --- |
| `docs/agent-os/marketing/2026-11-30-plan.md` | copy (public posts), message (founder posts in the app, read by under-16s), surface (screen recordings) | messages, public surfaces, parent gate (claims about setup), new personal data (recordings, poll votes) |
| `docs/agent-os/marketing/2026-11-30-play-store-listing.md` | copy (store listing, upsell) | messages, new personal data (claims about uploads against the code), ASAI children |
| `docs/agent-os/clubs/2026-11-30-clubs.md` | message to adults at clubs about children's data | access (who sees what, per role), safeguarding, parent gate, public repo counts |
| `docs/agent-os/outreach/2026-11-30-outreach.md` | message to an adult; message to friends 13+ (route 2) | messages, new personal data (use of sign-up answers), parent gate |
| `docs/agent-os/backlog.md` G1 (lines 631-640) | surface (share card), copy | public surfaces, messages, parent gate, ePrivacy |

AI provider and RLS rules: no draft adds a table, route or data sent to the AI.
The security-review skill found nothing: these are text drafts with no code.

## 1. Marketing plan: PASS WITH NOTES

Checked true: setup is three steps (`src/app/(app)/onboarding/page.tsx`);
"Log it by hand", "Two taps a spot" (`welcome/WelcomeClient.tsx` lines
115-118); "Hoops" and "New session" exist (`BottomNav.tsx` line 21,
`basketball/page.tsx` line 89); Settings has "Send feedback or report a
problem" (`settings/SettingsClient.tsx` lines 581-588). Founder posts A and B
have no price, no "free", no urgency and no guilt. No UTM or codes. The 18 Nov
clip stays blocked (line 22).

- FIX `marketing/2026-11-30-plan.md:28-31` (and founder post A, `:61`) - "Joined? 3 steps, then log it" is not true for a 13 to 15 year old: the app sends them to parent approval before setup (`src/app/(app)/layout.tsx` lines 35-37). This is the age group most likely to stall, and the post leaves them thinking something is broken - GDPR Art 12 (clear for a child), DPC Fundamentals (transparency to children), ASAI Code (misleading by leaving out a material fact) - add to the caption, and as one on-screen line before the end card: "Under 16? A parent or guardian approves your account first. Ask them to check their email." In founder post A, add after the first sentence: "Under 16? A parent approves your account first."
- FIX `:34` and `:80` - "show the '18 or older' choice only" cannot be done: step 1 shows both "16 or 17" and "18 or older" (`onboarding/page.tsx` lines 68-71), plus the name field and height. Showing both options is fine; what matters is what is typed and picked - GDPR Art 5(1)(c), knowledge checklist "Photos and recordings" - replace `:80` with: "Fresh tester account: sign up as 16 or older, pick '18 or older', name 'Tester' (not your name or nickname), height left blank. Start recording on the setup card, after the email step (the check-email screen shows the address). Do Not Disturb on, no notifications in frame. Mark it as a test account as for the existing tester, and delete it from Profile when done if it is not kept as a tester."
- FIX `:39-40` (post 3) - the review screen plays the session clip with the calls drawn on (Watch it back, `src/components/video/WatchItBack.tsx`), so the shooter, the hall and anyone else in it are on screen. Lines 13 and 87 ("No under-18 appears", "no person on camera in any post") are then not true - DPC Fundamentals (best interests), GDPR Art 6 and 8 for anyone else in frame, knowledge checklist "Photos and recordings" - either crop the recording to the call list and the count only (no video area), or use a clip that meets every series rule: faceless, plain top with no name or number, nobody else in frame, no club kit, crest or court signage, location stripped, tester account, posted after leaving.
- FIX `:42-43` (post 4) - "Poll answers are counts only": on Instagram the poster sees each voter's username and choice ([Instagram, 2017](https://about.instagram.com/blog/announcements/introducing-polls-in-instagram-stories); [Childnet](https://www.childnet.com/blog/polls-and-voting-in-instagram-stories)). Many voters will be under 18 - GDPR Art 5(1)(b) and (c) - replace with: "Instagram shows us who voted. Read and record the totals only: no screenshot of the voter list, no reply or message to any voter, nothing noted about anyone." The Hoops still shows no friend's or other player's name.
- NOTE `:61` - founder post A: "Questions? Tell me in Settings" works (the row exists), but name it so a 13-year-old finds it: "Questions? Settings, then 'Send feedback or report a problem'." The check on `:64` is then done.
- NOTE `:76` - "A girl player on camera needs an adult or written parent consent" reads as if a parent's yes is enough. Say: "an adult who agrees in writing, or, if she is under 18, her own yes and a parent's written yes" (GDPR Art 8, BI photo guidelines).
- NOTE `:36-37`, `:57` - series posts pass under the 23 Nov conditions; the competition line goes up only after S50, in the reviewer's wording, in the first two caption lines (already at `:73`). "Free to start" is fine on public posts and absent from the in-app posts (good).
- NOTE (not safety) - a fresh tester account adds one to "joined" while S58 is reading the 33-account jump; tell activation-analyst the date it was made.

## 2. Play Store listing: PASS WITH NOTES

Checked true in the code: 13+ and under-16 parent approval (`parentApproval.ts` `ageGate`, `layout.tsx` 35-37); 168 drills (`plans.ts` line 33); 4 free programmes with Basketball Strength Foundations (`plans.ts` line 50); 30-day shot chart free, all-time and form trends Pro (lines 54, 71); Free monthly AI allowance, Pro none with daily limit (line 66, `FREE_MONTHLY_AI_REPORTS`); 10 teams (line 73); film clips stop and ask (line 53); "challenges" (line 56). No chat between players is true: `coach_messages` (00021) is the AI coach, and the clip question goes to coaches, not players. My 23 Nov fixes on Pro (parent line, fair-use limit) are in.

- FIX `marketing/2026-11-30-play-store-listing.md:31` - "Video is uploaded only if you choose to send a clip to your coach" is still not true. The Saved clips tab on the video page (`src/app/(app)/video/VideoHub.tsx` lines 29 and 103) uploads a clip to storage and keeps it (`src/components/video/ClipUploader.tsx` lines 137-160, table `video_assets`); the privacy page says "Videos you choose to upload" (`src/app/privacy/page.tsx` line 95). This wording was mine on 23 Nov, and I missed this path (lesson added) - GDPR Art 12 and 13, Google Play Data safety must match, ASAI (misleading claims) - replace with: "Shot tracking and form check run on your phone. Video is uploaded only if you choose to: to keep a clip in Saved clips, or to send one to your coach."
- FIX `:68` - screenshots: form check and the shot tracker show a person shooting, so "tester account only, no minor" is not enough. Use an adult who agrees in writing, or the founder faceless under the series rules with a parent's yes; nobody else in frame, no court signage or kit; the leaderboard and friends screens are not used (other players' names, many under 18) - GDPR Art 6 and 8, DPC Fundamentals, BI photo guidelines.
- NOTE `:49` - "then upload later" sits under a line about video uploads; say "then sync later" so a parent does not read it as video.
- NOTE - Play Console: target audience 13-15, 16-17 and 18+, never under 13; the Data safety form lists uploaded videos (both paths) and the AI provider ([Google Play Families policy](https://support.google.com/googleplay/android-developer/answer/9893335), read 23 Nov).

## 3. Clubs plan: PASS WITH NOTES

Checked: "Ireland", not the town (marketing fix applied, lines 33 and 37); a parent copied on every email (lines 20, 68) and an adult with the founder at any training night (line 41); 13 and over, U15 or older; "Head coaches are 18+ and declare Garda vetting" is true and does not claim Deadeye checks it (`src/app/(app)/coach/setup/page.tsx` lines 229-259); under-16 parent approval true. No prices. Blazers holding note: PASS (no deadline, easy no).

- FIX `clubs/2026-11-30-clubs.md:33` ("nothing is private-messaged") and `:37` ("there are no private messages") - the same gap I flagged on 23 Nov for the Blazers message. A player can send the head coaches a clip with a question and gets a written answer as that player (`supabase/migrations/00035_film_questions.sql`). Line 39 knows this, but a Children's Officer reads the email, not line 39 - Basketball Ireland safeguarding policy, Children First Act 2015, knowledge checklist "Who sees what, per role" - in both, replace the phrase with: "There's no chat: coach posts go to the whole team. The one exception, a player asking the head coaches about a clip of themselves, is in the summary."
- NOTE `:33`, `:37` - a U15 team can hold a 12-year-old playing up. On the call, say anyone on the team under 13 waits until their birthday.
- NOTE `:35` - if the founding club offer is mentioned: to the adult only, no price, no closing date, and never passed on to players (ASAI 7.5).
- NOTE `:8` - "1 player picked a home club" in a public repo. No club is named, so nobody can be picked out, but for the under-5 rule write "under 5" here, and in `src/lib/agentCounts.ts` line 185 (FIX SOON, not this draft's to fix).

## 4. Outreach plan: PASS WITH NOTES

Checked: route 2 now waits for S50 (line 45), and the three 23 Nov fixes are in the E0 text (`outreach/2026-11-23-outreach.md` lines 31-44); "pick whatever is true" and cutting "30 seconds" are right. "Judged by two adults" stays true only once the second judge is named, which the gate covers. No draft messages a young person.

- FIX `outreach/2026-11-30-outreach.md:40` - "a good few of your players have signed up this week" tells an adult something drawn from children's accounts: that players on their team have Deadeye accounts. The founder would only know it from sign-up answers, which players gave to tell us how they heard of us, not so we tell their coach; and it may not even be true - GDPR Art 5(1)(b) and 13, DPC Fundamentals - replace the draft with:
  > Hi, did you pass Deadeye on to your players? Thanks if so. I'm checking the setup works. If anyone tried it and got stuck, would you tell me where? No names needed. If any are under 16, a parent or guardian approves their account first by email, so it's worth asking parents to check their inbox and spam. Thanks, [first name]
- NOTE `:35-37` - the founder is under 18 writing to an adult in a role: use a channel he already uses with them; if it is email, copy a parent; tell a parent either way. First name only (they know him).
- Answer to `:65` (is parent approval stopping the 33?): the code makes it possible but cannot say it is the cause. A 13 to 15 sign-up is sent to `/parent-approval` before setup (`layout.tsx` lines 35-37), so any under-16 among the 33 shows as joined but not set up. An account no parent approves is deleted after 30 days (`parentApproval.ts` line 21), so if many are waiting, "joined" will fall from about 24 Dec. The founder can count, in Supabase, how many of the 33 have an under-16 age check still pending (a count only, and kept out of the repo: it will be small). The other causes are in S58.

## 5. G1 "Beat my number" share card: PASS WITH CONDITIONS (idea level)

A player passing on their own result in their own chat, with nothing sent for them, is a low-risk way to grow, and the D7 share card it builds on already has "Show my name" off by default (`src/components/ShareCardButton.tsx` line 27). Because the card is made to be shared, it can reach anyone, including under-13s and strangers ([ASA, viral advertising, 2026](https://www.asa.org.uk/advice-online/remit-viral-advertising.html)), and the UK's CAP Code treats pressing children to tell friends about a product as undue pressure (rule 5.2.1, benchmark). Conditions for the build:

1. Built on D7: name off by default; no photo, avatar, age group, club, county, school or team; no still from the session video.
2. Plain `deadeye.ie` link: no code, user id, UTM or QR that carries an id (EDPB 2/2023, ePrivacy Art 5(3)).
3. No record of who opened it, signed up from it or beat it; no message to the sender when a friend beats it; no count of shares or invites.
4. No reward, badge, streak, rank or Pro time for sharing (ICO standard 13, DSA Art 28 guidelines, CAP 5.2.1).
5. Card words: a friendly challenge only ("Beat it?"), nothing mocking ("can't beat me"); no Pro, price, "free", competition or prize; footer "deadeye.ie, for players 13+".
6. Offered as a quiet option on the result screen, never opened by itself; closing it is as easy as sharing; not asked again that session.
7. Under-16s reach it only after parent approval (already true through the app layout gate).
8. Any new event is named in the privacy clause "A few steps you reach in the app"; if it reuses the share-card event, the clause at `privacy/page.tsx` line 151 already covers it.
9. The parent page (`src/app/parents/WhatParentsAgreeTo.tsx`) does not mention share cards at all today; add one line: "{child} can make a picture of a result to share in their own chats. Their name is off unless they switch it on." (FIX SOON for D7 too.)

Signal by sign-up answer only, as the backlog says. Safety line written in `backlog.md`.

## Data map (new or changed personal data in these drafts)

| Data | About | Why | Lawful basis | Stored | Who reads | Sent to | Export / deletion | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Setup and Hoops screen recordings | fictional tester (18+) | post 1, post 4 | none needed if no real person | founder's phone, then the platforms | public | TikTok, Instagram | delete the tester account after (finding 1) | until the post is removed |
| Review-screen recording, if it shows video | the shooter (founder, under 18) and anyone in frame | post 3 | parent's yes for the founder; written consent for anyone else | as above | public | TikTok, Instagram; AI provider if the video-editor cuts it | crop instead (finding 1) | as above |
| Instagram poll votes | voters, many under 18 | read the poll | legitimate interests, totals only | Instagram (24 h) | the account holder | none | none kept by Deadeye | totals only in `results.md` |
| "Your players signed up" | players on one team | none needed | none (finding 4 removes it) | n/a | n/a | n/a | n/a | n/a |
| Coach's reply about where players got stuck | players, no names | fix setup | legitimate interests | founder's chat | founder | none | paraphrase only to agents, no names (repo is public) | delete the chat note once acted on |
| G1 share card (idea) | the player | pass on a result | contract, player's choice | not stored (rendered on tap) | whoever the player sends it to | the chat app the player picks | n/a | n/a |

No new data in the listing, the club emails or the E0 text.

## Found while checking (outside these drafts)

- Results review: the 23 Nov listing wording missed the Saved clips upload (finding 2). Nothing else I passed came back: main since 23 Nov has the D4, D7, D11 fixes from my reviews and opening tweaks (#171-#176) that keep the same two device keys, with no new data.
- S58 (backlog, added today by activation-analyst) proposes Supabase CAPTCHA (Cloudflare Turnstile): a new recipient of the player's IP and a device token. Its Safety line is a placeholder; review the branch when built (privacy page, parent page, DPIA row).
- The funnel step rows in `data/2026-11-30-funnel.md` still publish counts of 1 to 4 in a public repo (E6 lesson, 16 Nov). They name no route or person, so not a block; it stays with agentCounts.

## What I did not check

- No recordings or screenshots exist yet; findings 1 and 2 are on what the drafts describe.
- I could not see the founder's display name on the founder posts' profile page (`/players/<id>`), or the database (no Supabase connection from the cloud), so I could not count the 33's age checks.
- Play Console target-audience and Data safety answers are not in the repo.
- Whether the series posts went up (S51): not confirmed by the founder.
- No migration in these drafts, so the Supabase security advisors were not run.
- Accessibility: no screen; post 1's on-screen lines should stay on screen long enough to read (about 1.5 s for six words) and the caption carries the same words for anyone watching muted. Nothing else to flag.

## Self-check (knowledge file checklist)

Ticked: private by default (G1 conditions 1, 3); no new way for strangers to reach a player; contact details never shown (finding 1, recording); location (no town); minimal data (findings 1, 4); video and photos (findings 1, 2); parent gate (findings 1, 4; G1 7); no profiling for marketing; no engagement pressure (G1 4, 6); promo and upsell copy (listing Pro line); parent page in step (G1 9); outreach drafts tell the truth, every upload path listed (finding 2, multi-line search); who sees what per role (finding 3); 13 and over everywhere (finding 3 note, G1 5); photos and recordings (findings 1, 2); the founder is under 18 (findings 3, 4); offers through a parent (finding 3 note); repo is public (finding 3 note, data map). Not applicable: RLS, AI coach, push, events, export, retention jobs (no code).
