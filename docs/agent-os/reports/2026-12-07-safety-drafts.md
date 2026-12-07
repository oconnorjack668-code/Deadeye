Skills: all 5 loaded (safety-reviewer-playbook, security-review, legal:compliance-check, legal:legal-risk-assessment, design:accessibility-review)

# Safety review of this week's drafts, 2026-12-07

Peer review of four drafts on `agent-os` at `e7cd4e0`. This branch already
contains `origin/main` (`790949e`), so the code I checked the drafts against
is what is live now. Nothing here has been posted or sent, and I edited none
of the drafts. This is research, not legal advice.

Severity: `BLOCK` means do not send or post. `FIX` must be made before it goes
out. `NOTE` is good practice.

## Verdicts

| # | Draft | Verdict | Main fix |
| --- | --- | --- | --- |
| 1 | `marketing/2026-12-07-plan.md` | PASS WITH NOTES | Post 1's parent line is wrong (my own 30 Nov wording): no email comes until the player sends a parent the link |
| 2 | `outreach/2026-12-07-outreach.md`, E0 message | PASS WITH NOTES | Same parent line; also add "13 and over" |
| 2b | FDYS email (`outreach/2026-11-16-outreach.md:81-95`, which points to the 13 Nov text) | BLOCK as filed; PASS with the clean text below | The 13 Nov text still says "free training app", leaves out the Saved clips upload, and has no 13+ line, though FDYS works with under-13s |
| 3 | `clubs/2026-12-01-monthly.md`, Waterford Vikings | PASS WITH NOTES | Add the "an adult goes with the founder" line and the under-13s note for an U16 team |
| 4 | `marketing/2026-11-30-play-store-listing.md` (S47) | PASS WITH NOTES, ready to apply | One word: "upload later" should be "sync later" |

**The most important fix:** two drafts (post 1 and E0) tell a 13 to 15 year old
that a parent "gets an email" or should "check their email". That is not how
the app works. The player is shown a link to send to a parent
(`src/app/parent-approval/page.tsx:35`, "Send them the link below";
`WaitingForParent.tsx:83-101`). Deadeye emails the parent only after the
parent opens that link and fills in the form (`src/app/api/parents/consent/route.ts:64`,
`confirm_sent_at`). A child who waits for an email will wait for nothing, and
the account is deleted after 30 days (`parentApproval.ts:21`). This is the age
group S58 already sees getting stuck. The wording came from my 30 Nov review
(lesson added). Use this everywhere:

> Under 16? The app gives you a link to send to a parent or guardian. They approve on their own phone, then you're in.

## Files and what kind they are

| File | Kind | Rules applied |
| --- | --- | --- |
| `docs/agent-os/marketing/2026-12-07-plan.md` | copy (public posts), message (founder post in the app), surface (screen and court recordings) | messages, public surfaces, parent gate (what the copy says about it), new personal data (recordings, poll) |
| `docs/agent-os/outreach/2026-12-07-outreach.md` | message to known players aged 13 to 17 | messages, parent gate, new personal data (replies) |
| `docs/agent-os/outreach/2026-11-16-outreach.md:81-95` and `2026-11-13-outreach.md:64-87` (FDYS) | message to an adult organisation that serves children | messages, 13+, claims about uploads, ASAI "free" |
| `docs/agent-os/clubs/2026-12-01-monthly.md` | message to adults at a club about children's data; public repo counts | access (who sees what, per role), safeguarding, parent gate |
| `docs/agent-os/marketing/2026-11-30-play-store-listing.md` | copy (store listing, upsell) | messages, new personal data (upload claims checked against code), ASAI children |

AI provider and access (RLS, auth): no draft adds a table, a route, or data
sent to the AI. The security-review skill found nothing, since these are text
drafts with no code.

## 1. Marketing plan: PASS WITH NOTES

What I confirmed is true: the three setup steps "About you", "Your level",
"Your focus" (`onboarding/page.tsx:49`); under-16s go to parent approval
before setup (`(app)/layout.tsx:36-37`); all posts are faceless and use a
tester account; no codes or UTM tags; no prices, prizes or growth claims; no
competition line (S50). My 30 Nov fixes on the tester account (`:32`) and the
under-16 caption line are in. Post 3 is honest: it posts the tracked version
only if every call matches. The founder post in the app (`:66`) passes: it
makes no email claim, and only approved players can see it.

- FIX `marketing/2026-12-07-plan.md:29` - "Ask them to check their email" is not what happens (see the most important fix above). Children will wait for an email that never arrives - GDPR Art 12 (clear for a child), DPC Fundamentals (transparency), ASAI (misleading by leaving out a material fact) - change the last two sentences of the caption to: "Under 16? The app gives you a link to send to a parent or guardian. They approve on their own phone, then you're in."
- FIX `:28` - my 30 Nov fix asked for the parent line on screen as well, not only in the caption. TikTok cuts captions after the first lines, and this sentence comes last. Add one on-screen beat before the end card (about 2s): "Under 16? Send a parent the link to approve you first." Same reasons as above.
- FIX `:79` (S10) - "a girl player on camera needs an adult or a parent's written consent" still reads as if a parent's yes alone is enough (my 30 Nov NOTE, not taken up). For an under-18 it is both - GDPR Art 8, BI photo guidelines - change to: "an adult who agrees in writing, or, if she is under 18, her own yes and a parent's written yes, before filming."
- NOTE `:61` - Story poll: "counts only, no voter list" is the right aim, but Instagram does show the poster who voted. Write it as in the 30 Nov review: "Instagram shows us who voted. Read and record the totals only: no screenshot of the voter list, no reply or message to any voter."
- NOTE `:37`, `:44` (posts 2 and 3) - the review screen replays the session video, so it shows whatever the court footage shows. The posts pass only if that footage meets every series rule (18 Nov file): plain top, nobody else in frame, no club kit, crest or court signage, location stripped, posted after leaving. If video-editor cuts it, stills go to the AI provider, so a parent's yes for the founder comes before the cut.
- NOTE `:38`, carousel `:48` - "What's yours?" invites replies from viewers, many under 18. Reply in public comments only, never by DM, and never move anyone to another app. Count "what app?" comments, do not quote them (already at `:38`).
- NOTE `:28` end card - add "For players 13+" under "Free to start". TikTok's minimum age is 13, but posts get passed on (ASA, viral advertising).
- NOTE `:10` - "2 finished setup", "3 first sessions all-time" come from the public funnel file, and this repo is public. They name nobody, so they are not a block, but under the under-5 rule write "under 5".
- NOTE (not safety) - the fresh tester account adds one to "joined" while S58 is reading the joiners. Tell activation-analyst the date it was made.

## 2. E0 message to up to 5 known players: PASS WITH NOTES

What I confirmed: known people only, one at a time on their usual chat, never
a group; no prize, no urgency, no "tell your friends"; "pick whatever is true";
one follow-up, only to someone who replied; replies go to agents paraphrased
with no names or screenshots. "Type in a session you did earlier" is true (Log
it by hand, `welcome/WelcomeClient.tsx`). The message is encouraging and has
no guilt in it.

- FIX `outreach/2026-12-07-outreach.md:41` - "a parent or guardian gets an email to approve your account first, so check spam too" is wrong (see above). Same standards - replace that sentence with: "If you're under 16, the app gives you a link to send to a parent or guardian. They approve on their own phone (their email can land in spam), then you're in."
- FIX `:34` - the instruction to the founder repeats it ("a parent approves their account by email first"). Change it to: "If any is under 16, tell a parent as well: the app gives the player a link to send them, and the parent approves on their own phone."
- NOTE `:37` - messages get forwarded. Add "It's for 13 and over." after the first sentence. That covers a younger brother or sister it is passed to (knowledge checklist "13 and over, everywhere").
- NOTE `:44` - the claim source should be the app, not the competition page: Log it by hand (`WelcomeClient.tsx`); age check at `src/app/age-check`; parent step at `src/app/parent-approval/page.tsx`.
- NOTE - after a no, or no reply to the follow-up, stop. Keep a note of a reply only until it has been passed on paraphrased, then delete it.

## 2b. FDYS email: BLOCK as filed; PASS with the clean text below

The only full text is the 13 Nov version (`outreach/2026-11-13-outreach.md:72-87`).
The 16 Nov file (`:83-91`) asks the founder to make two changes before sending,
and the 7 Dec plan says it will not be rewritten. That leaves a real risk that
the old text goes out. As filed it says "free training app" (Pro exists, ASAI
5.26) and "videos stay on the phone unless the player chooses to upload one to
ask a coach" (Saved clips also uploads: `ClipUploader.tsx:138-139`). FDYS works
with young people of every age up to 26+ ([SALTO listing](https://www.salto-youth.net/tools/otlas-partner-finding/organisation/fdys.12893);
its Enniscorthy teen group is 13 to 17), so a line about the app with no 13+
reaches under-13 projects (knowledge checklist "13 and over, everywhere";
GDPR Art 8; the app's own age gate).

Upload paths I listed before passing the video line (per my 30 Nov lesson):
`ClipUploader.tsx:138` (Saved clips, `videos`), `film-questions/AskClient.tsx:72`
and `api/film-questions/[id]/clip/route.ts:83` (clip to the coach, `videos`),
`api/profile/photo/route.ts:92` (profile photo, `avatars`, not video). Videos
are never sent to the AI (`privacy/page.tsx:206`). The only image the AI gets
is a routine screenshot (`lib/ai/routineImport.ts`).

Send only this text (parent copied):

```
Subject: A free shooting game for a youth night

Hi,

I'm a basketball player from County Wexford and I've built a training app called Deadeye that's free to start. Do any FDYS projects have a basketball hoop? If so, a youth night might like this shooting game. It needs no app or phones:

Two players play rock paper scissors before each shot. The loser takes their next shot one step further back. First to three makes wins.

The game suits any age. The app is for ages 13 and over, so if young people at a 13+ project want to keep practising at home, I could send a poster with the app's link. Players under 16 need a parent or guardian to approve their account, and videos stay on the phone unless the player chooses to upload one, to keep it in their account or to ask their coach about it. Nobody signs up, gets photographed or gives details at the night itself.

I'm under 18, so my parent is copied in. Happy to answer any questions.

Thanks,
<founder's first name>
```

- Changes from 13 Nov: "free to start" (my 16 Nov fix); the video line (my 16 Nov fix, still true today); the 13+ sentence (new); "County Wexford" in place of the town. A town is the location of a minor, the same rule I applied to the 30 Nov club email. The county still says why FDYS.
- NOTE - the poster (S33) goes through designer and then me, only if FDYS says yes. It needs "For ages 13 and over" in the main text, the plain `deadeye.ie` address with no code, and no founder invite link. It goes only to 13+ projects.
- NOTE - if FDYS invites the founder to a night, a parent or another adult goes with him, and nothing is filmed.

## 3. Waterford Vikings outreach: PASS WITH NOTES

What I confirmed: the text matches the checked 30 Nov wording. "Ireland", not
the town. "13 and over". "Head coaches are 18+ and declare Garda vetting"
does not claim Deadeye checks it. "There's no chat ... the one exception, a
player asking the head coaches about a clip of themselves" is the 23 Nov
fix. "Free coach side" is true for one team (`plans.ts:57`, Coach Free €0,
one team). "Who did it" is the coach seeing who finished the task, which is
true. Parent copied (`:39`). No prices, one ask, at most two follow-ups.
Line 41 is true: once an under-16's parent approves, they see the coach's
posts and film answers on their approval link (`src/app/parents/CoachPosts.tsx`).
Parents of 16 and 17 year olds do not (C4 is still `idea`), so do not say "all
parents".

- FIX `clubs/2026-12-01-monthly.md:41` - call-prep for Waterford says nothing about who goes with the founder. He is under 18 and would meet adults at a club - knowledge checklist "The founder is under 18", BI safeguarding - add: "A parent or another adult joins any call and goes with the founder to any training night."
- NOTE `:34`, `:41` - an U16 team can include a younger player playing up. On the call, say anyone on the team under 13 waits until their birthday. The club also runs U14 and an U10 academy. If asked, the app is for the U16 team only, not passed down to younger teams.
- NOTE `:37` - the one-page summary it offers must be the checked one in `2026-11-16-clubs.md`. It names what each of the five sees: head coach, assistant, teammate, parent of an under-16, parent of a 16 or 17 year old (`team_roster`, `film_questions`). Do not write a new one for Waterford without a review.
- NOTE `:17` - "1 player picked a home club" in a public repo: write "under 5" (same note as 30 Nov).

## 4. Play Store listing (S47): PASS WITH NOTES, ready to apply

Checked against today's code, and all true: 13+ and under-16 parent approval
(`parentApproval.ts` `ageGate`, `layout.tsx:36-37`); 168 drills (`plans.ts:33`);
4 free programmes with Basketball Strength Foundations (`:50`); 30-day chart
free, all-time chart and form trends Pro (`:54`, `:71`); 3 free AI reports a
month (`entitlements.ts:22`); Pro has no monthly allowance but a daily limit
(`ai/fairUse.ts`, 20 reports and 50 questions a day); up to 10 teams (`:73`);
film clips stop and ask (`:53`); Rookie to GOAT (`achievements.ts:149-156`);
no chat between players. The video line (`:31`) now has my corrected 30 Nov
wording, and it is true: the only video uploads are Saved clips and the coach
clip (paths listed in 2b), and videos never go to the AI. Screenshots (`:68`)
follow my 30 Nov fix. No price, no "only", no pester power. "Under 18? Talk to
a parent or guardian before buying Pro" is good practice (ASAI children).

- NOTE `marketing/2026-11-30-play-store-listing.md:49` - "then upload later" sits a few lines under the video line. A parent could read it as video. Use "then sync later" (my 30 Nov NOTE, not taken up).
- NOTE - Play Console: set target audience to 13-15, 16-17 and 18+, never under 13. The Data safety form lists uploaded videos (both paths), profile photos and the AI provider ([Google Play Families policy](https://support.google.com/googleplay/android-developer/answer/9893335)). These answers are not in the repo, so I could not check them.
- NOTE - whoever pastes it over `docs/play-store/README.md` section 1 copies the text exactly. If any line changes, it comes back to me.

## Data map (new or changed personal data in these drafts)

| Data | About | Why | Lawful basis | Stored | Who reads | Sent to | Export / deletion | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Setup screen recording (post 1) | fictional tester, 18+ | post 1 | none needed (no real person) | founder's phone, then the platforms | public | TikTok, Instagram | delete the tester account after | until the post is removed |
| Court footage and the review screen (posts 2, 3) | the founder (under 18), faceless; anyone else in frame | posts 2, 3 | parent's yes for the founder; nobody else in frame | founder's phone, the platforms | public | TikTok, Instagram; AI provider if video-editor cuts it | n/a (not in the app) | until the post is removed |
| Story poll votes | voters, many under 18 | read the poll | legitimate interests, totals only | Instagram (24h) | the account holder | none | none kept by Deadeye | totals only in `results.md` |
| Comments on posts | commenters, many under 18 | count "what app?" | legitimate interests | the platform | public | none | none kept | counts only |
| E0 replies | known players 13 to 17 | find where setup stops | legitimate interests | founder's chat | founder | none; paraphrased to agents, no names (public repo) | delete the note once passed on | until acted on |
| FDYS, Waterford contacts | adults at organisations (public addresses) | outreach | legitimate interests | founder's email | founder, parent copied | none | not in the repo | while the conversation lasts |

The listing adds no personal data.

## Found while checking (outside these drafts)

- **Results review.** My 30 Nov wording "a parent or guardian approves their account first by email, so it's worth asking parents to check their inbox and spam" (adult-contact message, `outreach/2026-11-30-outreach.md`) and "Ask them to check their email" (post 1) were wrong about the flow. Both came back in this week's drafts (lesson and checklist line added). If the 30 Nov adult message or post 1 has already gone out, a correction is worth sending: "Under 16s get a link in the app to send a parent."
- **The E6 under-5 fix is still not on main.** `data/2026-12-07-funnel.md:12-25` again prints counts of 1 to 4 ("Logged a 2nd: 1", "Said they are at a court: 1"). This is the third week. Per my 30 Nov lesson, it needs its own PR to `src/lib/agentCounts.ts` this week, not a branch. FIX SOON. It names no person and no age band, so it is not a block.
- **For S58 (not a safety finding).** The waiting screen tells under-16s to send a link, and that is clear. But an under-16 who expects an email (as our own drafts said) may stall there. Under-16s stuck on parent approval show up as "joined, not set up". The founder can count pending age checks in Supabase. Keep that as a count only, out of the repo.

## What I did not check

- No recordings, screenshots or posters exist yet. Findings on posts are on what the drafts describe.
- Whether post 1, the 30 Nov adult message or any E0 message has already gone out (S11 has not moved).
- The Play Console target audience and Data safety answers (not in the repo). No live preview (release-checker's tool).
- No migration in any draft, so Supabase security advisors were not run (no Supabase connection in this cloud run either).
- The FDYS age range is from a third-party listing and a news item, not FDYS itself (its site states none).
- Accessibility: there is no screen to check. The post 1 on-screen parent line needs about 2s on screen. The caption carries the same words for anyone watching muted, and the listing reads plainly.

## Self-check (knowledge file checklist)

Ticked: private by default; no new way for strangers to reach a player (comments and DM note); contact details never shown; location (county, not town, in FDYS); minimal data (data map); video and photos (every upload path listed by `.from('videos')`, `.from('avatars')`, `.upload(`); parent gate (most important fix); no profiling for marketing; no engagement pressure (no streak-loss, urgency or guilt in any draft); promo and upsell copy ("free to start", listing Pro line); outreach drafts tell the truth (parent flow and uploads checked in code, including my own wording); who sees what per role (Waterford summary note); 13 and over everywhere (E0, FDYS, Waterford, end card); photos and recordings (posts 2, 3; S10); the founder is under 18 (FDYS, Waterford); the repo is public (under-5 notes, E6 fix still off main); a safety fix is on main (checked: it is not). Not applicable: RLS, AI coach, push, events, export, retention jobs, competitions (no code; no prize copy).
