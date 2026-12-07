Skills: all 5 loaded (2026-12-07 review of exp/D13-live-session-bar)

# Safety reviewer knowledge

Last researched: 2026-12-07 (DSA Art 28 guidelines on persuasive design, for persistent surfaces; before that 2026-11-18, competitions and prizes, Play review rule, Art 14 notices)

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

- 2026-11-11 · Routine import re-review: I asked for import-count rows to be
  "deleted before last month" without saying when. The builder deleted them on
  the player's next import, so a player who stops importing keeps them for
  ever while the policy says "up to two months". Rule: when I ask for a
  retention, I say it must run on a schedule (the daily housekeeping in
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
- [ ] **"Not kept" is true at the processor too.** Before passing "not kept",
      "not stored" or "deleted", check the processor's retention (Anthropic
      API: deleted within 30 days, up to 2 years if flagged; see findings).
      Say "deleted by <processor> within 30 days" instead.
- [ ] **Uploads that can show other people.** Screenshots, pasted messages and
      photos sent anywhere get a line at the point of upload: crop out names,
      faces, numbers and anyone else's details. The AI is told not to copy
      them, and the player can remove anything read before it is saved.
- [ ] **AI that reads player content** (prompt injection, OWASP LLM01): no
      tools, nothing else in the context, output validated and shown only to
      the same player, who checks it before it is saved.
- [ ] **Counters and logs have a retention, run by a schedule.** A row kept
      only to count a monthly limit is deleted when it no longer counts by the
      daily housekeeping job (not only on the player's next use, which never
      comes for players who leave), and the policy's "kept for up to X" is true
      for a player who never comes back.
- [ ] **Short notices match the policy.** Every place that says how long a
      processor keeps something (parent page, screen line) carries the same
      exceptions as the privacy policy ("longer only if flagged"), and a model
      or provider can't be switched by an env var without re-checking that wording.
- [ ] **The repo is public.** Anything a cron or agent commits (weekly counts,
      data notes, reports) is world-readable and stays in git history after an
      account is deleted. A value that came from a user (URL parameter,
      user_metadata, form text) reaches a committed file only if it matches a
      fixed list in code; any count under 5 is grouped ("smaller routes").
      The under-5 rule covers every column of a public table, weekly columns
      included, not only the totals (PR #97 re-review, N1).
- [ ] **Outreach drafts tell the truth about the app.** What a draft says
      (video stays on the phone, nothing collected, parent approval) is checked
      against the code and the privacy page before it passes (PR #97 re-review,
      O1: the FDYS draft missed coach uploads).
- [ ] **A weekly public file leaks the weekly split by subtraction.** The
      under-5 rule applies to the change between two published files too, not
      only to each file. PR #97 accepted the residual for fixed answer labels
      (low risk, no identity); anything more sensitive is rounded or held
      back until it grows by 5.
- [ ] **Retention jobs report their failures.** A job that keeps a privacy
      page promise ("cleared after X") logs or returns what it could not do,
      so the promise cannot quietly stop being true (PR #97 follow-up).
- [ ] **user_metadata is the player's to write.** Anyone can set it at sign-up
      with the public key, and any signed-in player can change it later
      (`auth.updateUser`). Never trust it for access, for anything published,
      or as proof of where a player came from.
- [ ] **Tracking links are in ePrivacy too.** EDPB 2/2023 (paras 49-51) puts a
      code in a URL that says where a visitor came from inside Art 5(3), the
      same as a cookie. Moving a tracker from localStorage into the address does
      not remove the consent question. Prefer asking the player (a choice they
      make on the form) over reading a code from the link.
- [ ] **Auth metadata in the export.** A branch that saves something in
      user_metadata or app_metadata must add it to the `account` block of
      `src/app/api/account/export/route.ts`; the export does not copy metadata
      by itself.
- [ ] **DPIA.** A new kind of processing (new data type, recipient, upload,
      AI use, public surface) is named in the verdict as needing the DPIA
      updated.
- [ ] **The support line never depends on the AI succeeding.** Show it from
      the player's own text in the browser (`needsSupportLine` in
      `src/lib/ai/safety.ts` has no server imports), or return it on the error
      path too. Focus Finder (PR #103, 13 Nov 2026) lost it when the model
      followed COACH_SAFETY and the plan failed.
- [ ] **Stored AI input.** If nothing reads a field back (free text above
      all), don't store it; if it is stored, the policy's "what we collect"
      names it. Focus Finder stored the child's description for the life of
      the account with no reader (PR #103).
- [ ] **Group views.** In anything a group sees together (session members,
      squads, invites), people outside the inviter see a person only after
      that person's own action (Join). Invited and declined are seen by the
      inviter only. A function never returns other users' ids to the group
      (an id is enough for a friend request). Read the view's WHERE clause in
      the SQL, not the screen (D12, 2026-12-07, B1).
- [ ] **A surface that stays on screen has a way out now.** A bar, banner or card that
      follows the player across pages, or replaces a screen such as Today's picker, must
      let them end or discard the thing behind it at once, with a confirm. Not only after a
      timeout, and not only by saving, which pushes false records. Check the claim "you can
      discard it in the session" against each session type's code (D13, 2026-12-07, B1:
      the drill runner had no Discard; the gym logger did).
- [ ] **Sign-out and delete clear what the phone keeps.** Every localStorage key a branch
      adds or widens is removed in `src/lib/signOut.ts` and the account-deletion step in
      `ProfileSettings.tsx`, so the next person on a shared phone does not see it (D13, F1).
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
      `entriesOpen()` (homepage card review, 2026-11-18).

## Research

Findings with their sources are in `findings/safety-reviewer.md`. Search it when a
task needs evidence; add new findings there, not here.
