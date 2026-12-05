Skills: all 5 loaded (2026-11-30 S58 step 1 review)

# Safety reviewer knowledge

Last researched: 2026-11-30 (disclosure by differencing, for S58 counts; content made to be shared, CAP 5.2.1; Instagram poll voters); 2026-11-23 (Google Play Families policy and target audience, for the S47 listing); 2026-11-18 (competitions and prizes for children, Play review rule, Art 14 notices); 2026-11-16 (EDPB 2/2023 on browser-sent events; press and children, ASAI free offers); 2026-11-13 (attribution links, ePrivacy, small numbers)

Read `README.md` in this folder for how this file works. This is research,
not legal advice: lines marked **(legal advice)** need a solicitor before the
founder relies on them. Strength: `law`, `regulator` (decision or official
guidance from the body that enforces it), `benchmark` (official but not
binding on Deadeye), `study`, `practitioner`.

## Lessons from the founder

None yet.

## Lessons from results

What the outcome of earlier work taught (see "Results review" in the agent
file). Newest first, each with the date, what happened, and the rule.

- 2026-11-30 · S58 review. My E6 under-5 fix (passed 16 and 23 Nov) rode on
  a branch that never merged, so main's 23 and 30 Nov public files printed raw
  1 to 4 again (`data/2026-11-30-funnel.md:13-14`), and my DPIA R8 condition is
  still undone. Rule: a safety fix on an experiment branch is not done until
  it is on main; when the branch stalls or is paused, ask for the fix as its
  own PR that week, and check the next public file.
- 2026-11-30 · Drafts review. My own 23 Nov listing fix ("video is uploaded
  only if you choose to send a clip to your coach") missed the Saved clips
  tab, which uploads to `videos` (`ClipUploader.tsx`): it writes
  `supabase.storage` and `.from('videos')` on two lines, so a one-line grep
  for `storage.from(` never finds it. Rule: search uploads with
  `.from('videos')`, `.from('avatars')` and `.upload(`, and list the tables
  that hold paths (`video_assets`), before writing any "uploaded only" line.
- 2026-11-23 · E6 re-review. My 16 Nov clause missed `sample_finished` and
  copied-in plays (`play_drawn`); my DPIA R8 condition was still undone. Rule:
  pair every `EVENT_NAMES` entry with its clause words, read from the code
  that fires it; on a re-review, check each condition I set earlier.
- 2026-11-23 · Drafts review. My 18 Nov competition pass checked the rules
  against the code but not who opens the owner page: `/admin/competition`
  shows every entry's feedback (names on request) to the owner account the
  founder uses, while the rules and privacy page say the two judges read it
  with names hidden. The friends draft then said "tell me" what you liked.
  Rule: for any "read only by X" line, list every screen and account that
  shows the data (owner pages included) and who signs in to it.
- 2026-11-16 · E6 review. I passed F2 and F3 though they added five
  `EVENT_NAMES` the privacy clause never named, and my "repo must stay
  private" condition (25 Oct) was false: the repo is public. Rule: every
  `EVENT_NAMES` change is checked name by name; a condition I set is checked
  as a fact today, and if false it becomes a finding with a fix.
- 2026-11-16 · Focus Finder and FDYS. "Send to team" could put a Pro IQ
  lesson in front of a Free child; my "videos stay on the phone" fix left out
  uploads kept to watch back (missed again on 23 Nov, see 30 Nov). Rule: open
  coach-set work as a Free player on that team; list every upload path first.
- 2026-11-16 · Clubs draft said teammates see nothing; `team_roster` (00034)
  shows weekly totals, and film questions get a written answer to one player.
  Rule: club and DSCO wording is checked against the RPCs and RLS per role.
- 2026-11-11 · Routine import: count rows deleted only on the player's next
  import. Rule: a retention I ask for runs on a schedule (daily housekeeping,
  `src/app/api/cron/reminders/route.ts`), not on the player's next use.

## Checklist (every branch, beside the rules in the agent file)

- [ ] **Private by default.** Anything new another person can see (profile,
      photo, stats, clip, share card, leaderboard row) starts hidden or
      friends-only; the player switches it on. Nothing new is public by default.
- [ ] **No new way for strangers to reach a player.** No suggestions of people
      outside the player's network, no search by name, no open comments, no
      adult-to-child one-to-one messages. Coach to player stays one-to-team.
- [ ] **Contact details never shown.** Email, phone, school, town, date of
      birth never reach another user's screen or a share card, even as the
      price of unlocking a feature.
- [ ] **Location.** No geolocation; region or country only if the player chose
      it, never next to a name on a public surface.
- [ ] **Minimal data.** Each new field or event is needed ("would it work
      without this?"); events carry no free text, names or device details.
- [ ] **Video and photos.** Raw video stays on the device unless the feature
      needs it uploaded; no face recognition or anything that singles a
      person out (biometric data). Photos moderated, friends-only by default.
- [ ] **Parent gate.** Under-16s reach the feature only after parent approval.
- [ ] **No profiling for marketing.** A child's data never targets offers or
      upsells. Marketing email or push to an under-16 needs parent consent.
- [ ] **No engagement pressure.** No new streak-loss warnings, countdowns,
      guilt or reward loops fed by the child's data; push is opt-in and easy
      to turn off. Nudges toward privacy are fine; a big "share" button over a
      small "keep private" fails.
- [ ] **AI coach.** Clearly an AI; can be switched off; sends only what the
      privacy policy names (`src/lib/ai/context.ts`); keeps `COACH_SAFETY` in
      every prompt (`src/lib/ai/persona.ts`); AI text shown outside the AI
      Coach screen says it is AI.
- [ ] **Push and prompts.** Permission is asked only after a tap, never on
      load; the card says what will be sent and when; what a tap saves is
      shown to the player ("Saved"); a marker counts what really happened,
      and the privacy clause names every action that fires it.
- [ ] **Plain words.** New data use is explained where it happens, for a
      13-year-old, including why a setting is off for them.
- [ ] **Promo and upsell copy** (ASAI): no pester power, no "only/just" on a
      price, no "left behind", no results an ordinary player cannot reach.
- [ ] **Parent page in step.** Any new data sent to a processor (AI, email,
      storage) is named in `src/app/parents/WhatParentsAgreeTo.tsx` as well
      as the privacy policy, and every switch that page promises (AI off in
      Settings) still stops the new feature. Under-16 consent covers only what
      the parent was told.
- [ ] **"Not kept" is true at the processor too**, and every short notice
      (parent page, screen line) carries the policy's exceptions ("deleted by
      <processor> within 30 days, longer only if flagged"); re-check if an env
      var can switch the model or provider.
- [ ] **Uploads that can show other people** get a line at the point of
      upload (crop out names, faces, numbers); the AI is told not to copy them;
      the player can remove anything read before it is saved.
- [ ] **AI that reads player content** (prompt injection, OWASP LLM01): no
      tools, nothing else in the context, output validated and shown only to
      the same player, who checks it before it is saved. AI input is not
      stored without a reader; if stored, the policy names it (PR #103).
- [ ] **Counters and logs have a retention, run by a schedule.** A row kept
      only to count a monthly limit is deleted when it no longer counts by the
      daily housekeeping job (not only on the player's next use, which never
      comes for players who leave), and the policy's "kept for up to X" is true
      for a player who never comes back. The job logs what it could not do.
- [ ] **The repo is public.** Anything a cron or agent commits (weekly counts,
      data notes, reports) is world-readable and stays in git history after an
      account is deleted. A value that came from a user (URL parameter,
      user_metadata, form text) reaches a committed file only if it matches a
      fixed list in code; any count under 5 is grouped ("smaller routes").
      The under-5 rule covers every column and every table
      `src/lib/agentCounts.ts` writes, weekly columns included, and the change
      between two published files; check visibility with `gh api
      repos/<owner>/<repo>`, never a note (PR #97, E6).
- [ ] **Sensitive counts in the public file** (age band, parent approval,
      anything a child would not tell friends): printed for the 7-day window
      only, never an all-time column that can be differenced against it or
      last week's file; record the all-in-one-group leftover in DPIA R8 (S58).
- [ ] **A safety fix is on main.** A fix I asked for on a branch is checked
      on main's next output, not on the branch (E6 fix unmerged, 30 Nov).
- [ ] **Outreach drafts tell the truth about the app.** What a draft says
      (video stays on the phone, nothing collected, parent approval) is checked
      against the code and the privacy page before it passes, including fix
      wording I write myself; every upload path listed first (O1, PR #97;
      Saved clips, 30 Nov).
- [ ] **Every app step is named.** A branch that adds to `EVENT_NAMES`
      (`src/lib/events.ts`) names each new step in plain words in the privacy
      clause "A few steps you reach in the app", and the clause still matches
      its own "no page tracking" style promises (E6, S45). On every clause
      change, write one line per name with the clause words that cover it,
      read from the place in the code that fires it (E6 re-review:
      `sample_finished`, copied-in plays).
- [ ] **user_metadata is the player's to write** (sign-up, `auth.updateUser`):
      never trusted for access, publishing or where a player came from.
- [ ] **Tracking links are in ePrivacy too** (EDPB 2/2023 paras 49-51: a
      source code in a URL is Art 5(3), like a cookie). Ask the player on the
      form rather than reading a code from the link.
- [ ] **Auth metadata in the export.** Anything saved in user_metadata or
      app_metadata is added to the `account` block of the export route.
- [ ] **Coach-set work opens for every player on the team.** Anything a
      coach can set (assignment, Focus list, play, film, IQ lesson) opens for a
      Free player on that team, or the coach cannot set it. A child never meets
      "part of Pro" on homework their coach set (ASAI children, pester power).
- [ ] **Who sees what, per role.** Any text for a club, DSCO, parent or
      player saying who can see a child's data names all five: head coach,
      assistant, teammate, parent of an under-16, parent of a 16-17 year old,
      checked against `team_roster`, `film_questions` and the plays RLS.
- [ ] **13 and over, everywhere we pitch.** No club email, trial plan or post
      aimed at a team or group mostly under 13 (U13 and younger); an U14 team
      gets the "anyone still 12 waits" line.
- [ ] **Screens that play video show people.** A recording of the review
      screen, form check or tracker shows the shooter and the hall: crop to
      the numbers or meet the photos rule below. Platform polls name voters:
      totals only (30 Nov).
- [ ] **Photos and recordings for posts.** Location off or stripped; no
      distinctive court, school or club kit, and no name or number on clothing
      (the 18 Nov clip had the founder's surname); posted after leaving; Do Not
      Disturb on; Free, non-owner account. Anyone else in frame is cropped out
      or gives written consent (a parent's if under 18) before the clip is cut,
      since cutting sends stills to the AI provider (2026-11-23).
- [ ] **DPIA.** A new kind of processing (new data type, recipient, upload,
      AI use, public surface) is named in the verdict as needing the DPIA
      updated.
- [ ] **The support line never depends on the AI succeeding**: shown from
      the player's text in the browser (`needsSupportLine`, `src/lib/ai/safety.ts`)
      or on the error path too (Focus Finder, PR #103).
- [ ] **Merge is launch.** Main deploys to production. A feature whose own
      notes list checks "before launch" (solicitor, promoter named, DPIA,
      billing) has a switch that is off by default, or the merge waits. Look
      for in-app links to it (dashboard, Settings) as well as the page.
- [ ] **Emails to someone a child named.** A parent or other adult whose
      address came from a child gets, in the first email: who we are, that
      the child gave us the address, how long it is kept, a privacy link, and
      what to do if they are not the parent (GDPR Art 14).
- [ ] **Rules a child agrees to match who reads the data.** Competition or
      offer terms are read line by line against the code and the process
      (a second judge is a recipient; "read by the promoter only" is then false).
- [ ] **Offers and prizes for under-18s go through a parent.** Discount or
      prize emails and winner contact go to the approving parent; posts aimed
      at players carry no discount line (ASAI 7.5(c), 7.7).
- [ ] **Prize promos a child can see** (homepage, posts, cards): prizes may
      be shown, but the closing date and the parent rule sit in the main text,
      not small print (ASAI 7.7(c), (f)); the entry steps are stated; a
      headline says how many win ("10 players win"), not "Win"; "for life" or
      similar is qualified as the rules define it (7.7(g)); shown only while
      `entriesOpen()` (homepage card review, 2026-11-18). Posts also carry who
      can enter (13+, Republic of Ireland; TikTok reaches NI and Britain) in
      the first caption lines or end card, never after "more" (2026-11-23).
- [ ] **The founder is under 18.** Any draft where he writes to an
      organisation or meets a club copies in a parent, and an adult goes with
      him; his name never appears without a parent's yes (2026-11-23).

## Research

Findings with their sources are in `findings/safety-reviewer.md`. Search it when a
task needs evidence; add new findings there, not here.
