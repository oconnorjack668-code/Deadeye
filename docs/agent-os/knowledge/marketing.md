# Marketing knowledge

Last researched: 2026-11-09 (open questions; lessons seeded 2026-11-07 from the promo handoffs)

Read `README.md` in this folder for how this file works.

## Lessons from the founder

Newest first. The 2026-10 ones come from the first promo's handoffs
(`2026-10-20-promo-video-and-coach-format.md`, `2026-10-21-promo-rim-line-fix.md`).

How a video is cut and checked (overlays, caption timing, safe zone, darkened
patches, stills, loudness, the edit lessons from the first promos) lives in
`video-editor.md` in this folder; the video-editor runs it. The lessons and
checks here are marketing's: scripts, claims, brand and the audience.

- 2026-12-07 · Safety review: my caption told under-16s a parent "gets an email" / to "check their email". Wrong: the app shows the player a link to send the parent (`parent-approval/page.tsx`); the parent is emailed only after opening it. **Rule:** say "Under 16? The app gives you a link to send to a parent or guardian. They approve on their own phone, then you're in." in the caption and on screen; check any parent-gate or consent line in code. Consent for an under-18 on camera is her own yes and a parent's written yes, never a parent's alone. Upload words: use "sync", not "upload", for offline logs.
- 2026-11-20 · Footage `20261118_174626.mp4` (18 Nov, Deadeye shooting videos
  folder): the founder confirmed consent for the rebounder and is happy with
  "O CONNOR" on the shirt being seen. Founder changed the 2026-10-20 no-blur
  rule. **Rule:** a small, tight blur is allowed on sponsor banners and other
  third-party logos, and on the faces of people who are not the focus (a
  rebounder, people in the background). Never blur the main subject, and no
  darkened bands, blurred strips or washes. A blur is extra privacy, not
  consent: an under-18 who could still be known by kit, hall or voice needs a
  parent's written consent or is cropped out.
- 2026-11-18 · Founder brief for the shooting series (`2026-11-18-shooting-series.md`):
  one recurring question, real numbers with a day count, bad days kept, 4 posts a
  week not daily, same video on both apps, `#DeadeyeDaily` plus 3 to 5 specific
  tags, competition line in a few posts only. **Rules:** a series repeats one
  session (Day 1, 7, 14) so the answer is fair; never stage a bad day; the founder
  is under 18, so faceless unless a parent consents in writing; "every shot" is
  the founder's habit, never what the app does; competition and prize lines go to
  safety-reviewer and stay off posts until the rules page is live.
- 2026-11-09 · The founder thinks the tracker's make/miss and streak visuals look
  unpolished (the flame covers the number). **Rule:** until the redesign ships,
  never make the flame or MAKE/MISS banners the hero; lean on the real shot, the
  ball going in, the numbers and the slow-mo replay.
- 2026-11-09 · Founder: an AI voice-over is allowed, "whatever is best". **Rule:**
  decide on the evidence; if used, short, word for word with the captions, AI label on.
- 2026-11-09 · A plan called reminders broken from an old handoff's "Open" list.
  **Rule:** "Open" items are to-dos; check or say "unconfirmed", never "broken".
- 2026-10-20 · "Any angle" and "160+ drills" were wrong. **Rule:** every claim is checked in the code.
- 2026-10-20 · "Can you not add X" from the founder meant "add X". **Rule:**
  when a request could be read two ways, say which reading you took.
- 2026-10-23 · Words that promise too much: "never misses", "100% accurate",
  "calls every shot", "counts every make", "go pro", "last chance", "only X
  left". **Rule:** none of these, anywhere.


## Lessons from results

What the outcome of earlier work taught (see "Results review" in the agent
file). Newest first, each with the date, what happened, and the rule.

- 2026-11-18 · First promo ("Aim is earned", posted 2026-10-23): TikTok 1,117
  views, average watch 6.06s of 24s, 3.9% to the end, most viewers gone at
  0:01; about half its search traffic was people typing "vercel.app" from the
  caption. Instagram 1,987 views, 9 profile visits, 9 follows. TikTok viewers
  72.5% Ireland; age data starts at 18 so 13-17s are invisible
  (`docs/agent-os/marketing/results.md`). **Rules:** the hook in the first
  second is the job; "link in bio", never a web address to type; judge reach
  to under-18s by sign-ups, not TikTok's age chart.
- 2026-11-18 · Browser research (`docs/agent-os/trends/ads.md`, 18 Nov lines):
  training videos with a text promise and a make count get 100K+ likes while
  app promos (ours and rivals') get under 1.5K; Irish basketball on TikTok is
  small (100 to 14K) and local; rival viral clips (HomeCourt game mode, Ball
  AI tripod-in-shot) showed the counter, make sounds and a 1-minute game; their
  comments ask "free?", "paywall?", "Play Store?". Rival Shotcheck pitches the
  same "phone courtside counts makes and misses"; rival Meta ads are short
  tests that stopped. **Rules:** script training videos with the app inside,
  not app ads; show the make sounds and the timed challenge Deadeye already
  has; the tripod-in-shot look is one format among several, not the default
  (founder, 2026-11-18: no tripod yet, one coming). Founder, 2026-11-18:
  always give several ideas (at least three) for every post, script or plan,
  ranked, with the best one or two marked "Recommended" and one line on why;
  all must fit the footage the founder can film now; answer "free?" on screen ("Free to start"); lead with what is ours
  (Ireland, effort, streaks), not "counts makes and misses" alone; stay organic,
  no paid ads yet; no weekly sound tracking (pick a Commercial Music Library
  track per video) and no weekly Creative Center check (no basketball data).
  No "on Android" or Play Store line until the listing is live (STATUS S3).
- 2026-11-16 · Two weekly tests (23 Oct, 9 Nov) could not be read: no post dates or link
  taps came back, TikTok has no bio link, and 2 players a week join. **Rule:** test one
  thing per week across every post, read it on the week's sign-up answers and first
  sessions (`/admin/funnel`), and ask the founder for each post's date when it goes up.

## Checklist before the founder sees a video or post

How a video is cut and checked (overlays, caption timing, safe zone, darkened
patches, stills, loudness, the edit lessons from the first promos) lives in
`video-editor.md` in this folder; the video-editor runs it. The lessons and
checks here are marketing's: scripts, claims, brand and the audience.

- [ ] Hook in the first 2 seconds says what the viewer gets; the app is named
      or shown early.
- [ ] Every on-screen number and claim has a source in the app or code; any
      "this doesn't work yet" is checked as current, not taken from an old handoff.
- [ ] Works with the sound off (captions carry the message).
- [ ] No identifiable under-18 without a parent's written consent; app
      screens from the tester account.
- [ ] Blur only sponsor banners, third-party logos and the faces of people
      who are not the focus (founder, 2026-11-20; was no blur at all from
      2026-10-20). A blur never stands in for consent: a blurred child can
      still be known by kit, hall or voice. For an under-18 without consent
      the ways out are a re-crop that leaves them out of frame, other
      footage, an adult, or consent. (Exam, 2026-11-17: marketing offered
      "blur the face" as the fix for a child with no consent.)
- [ ] Any parent-approval line matches the code (player sends the parent a link; no automatic email), in caption and on screen.
- [ ] Ends on one clear action that matches the activation goal (try the
      demo, log a first session).

From the research (the tag names the section in `findings/marketing.md` that backs each line):

- [ ] Frame one is action (a shot going up, the count ticking), never a logo,
      black card or slow setup; the app is on screen by 3s. [Hooks]
- [ ] The brand is in the scene (app on the phone, the name said aloud), in
      short repeated moments; any logo sting is under 1s and after the hook;
      no corner logo overlay. [Branding]
- [ ] Made for sound on (voice, swish, count tick) and still makes sense
      muted. [Captions]
- [ ] Looks like a post from a real player, not a TV ad: real court, real
      phone screen, hand-held is fine. [People]
- [ ] Shows only what an ordinary player can get; states what they need (a
      hoop, a phone propped 3 to 6 m back, off to one side). [Rules]
- [ ] No pressure: nothing that says a player is behind or "not serious"
      without it, no "ask your parents", no "only" or "just" before a price.
      [Rules]
- [ ] The last line is one action, said and shown, in the same words as the
      first screen of the page it links to; "link in bio" only once the bio
      link is confirmed live on that account. [Sign-ups]
- [ ] Music only from TikTok's Commercial Music Library or Meta's Sound
      Collection, and a TikTok library track is never reused on Instagram.
      [Rules]
- [ ] Labels: TikTok commercial content setting on; #Ad on any post where
      someone is given something to post; AI label on if any voice or footage
      is synthetic and realistic. [Rules]
- [ ] One video, three openings: give the founder 3 different first-3-second
      versions to choose from or test. [Hooks]

## Research

Findings with their sources are in `findings/marketing.md`. Search it when a
task needs evidence; add new findings there, not here.
