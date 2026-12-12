# Player-outreach knowledge

Last researched: 2026-11-11 (53 sources: 24 official or peer-reviewed, 18 moderate, 11 practitioner)

Read `README.md` here for how this file works. Strength: `strong` (peer-reviewed with a
good sample, or the official rule itself), `moderate` (industry data, official body
summary), `weak`/`practitioner`; `dated` = over ~2 years.

## Lessons from the founder

- 2026-11-11 · Set up because no new players have signed up since 24 Oct. Rule: the job is
  players who log a first session; a route is kept or dropped on that, not on visits.

- 2026-11-18 · Founding Competition brief. Rules: never "second prize" or "came second" (banned
  practice under EU consumer law), say "everyone who entered gets 25% off"; under-18s enter only
  with a parent or guardian's permission and under-18 winners are reached through a parent; reach
  players through friends the founder knows, coaches, parents and the founder's own posts only.
  Checklist line: a competition message states free entry, the parent rule, the close date and the
  rules link, and has no countdown or "last chance". Draft: `outreach/2026-11-18-competition-outreach.md`.
  Same day, update: winners are judged on useful feedback by two adults, not a random draw (skill
  competition, prize-cap reasons); say "judged", never "draw". Read the rules file before drafting
  and never invent an entry step: I first wrote a "start with Feedback:" workaround that the real
  `/competition` page made unnecessary.

## Lessons from results

What the outcome of earlier work taught (see "Results review" in the agent file). Newest
first, each with the date, what happened, and the rule.

- 2026-12-07 · Safety review of the 7 Dec drafts: my E0 message said a parent "gets an email" (wrong: the app gives an
  under-16 a link to send a parent; Deadeye emails the parent only after they open it), and I wrote "not rewriting" the FDYS
  email, which left an old text ("free training app", no 13+ line, Saved clips upload left out) as the only full version.
  Rule: never point to an older draft as the one to send; put the full checked text in the current plan. Say the parent
  step as "Under 16? The app gives you a link to send to a parent or guardian. They approve on their own phone, then you're
  in." Add "It's for 13 and over." to any message that can be forwarded. Check parent flow wording in `parent-approval/page.tsx`.
- 2026-11-23 · Week 2: 0 joined in 7 days, still nothing sent (S11), so no route could be credited or dropped. Rule:
  when drafts have waited two weeks, the plan picks ONE route and the smallest send (one message to up to 5 known
  players), not three; prefer the route whose answer no other agent's posts share ("A friend or teammate"). Public
  files: write "under 5", never a count of 1 to 4, and do not repeat earlier small counts.
- 2026-11-16 · Week 1: 2 players answered the sign-up question (grouped, under 5), 0 first sessions, and nobody
  could say which drafts had been sent, so no route could be credited or dropped. Rule: each plan opens with a
  "sent? on what day?" check for the founder, and a route stays `drafted` until the founder confirms it went out.
- 2026-11-16 · The 13 Nov drafts said "the 60-second timed drill" as if it were a named feature; the code has
  one-minute drills in text and a drill timer, not a named timed drill. Rule: phrase challenges as something the
  player does ("makes in one minute"), and grep the code for any feature a draft names.

## Checklist

### Every draft

- [ ] Parent-step wording matches the app (player sends the parent a link; no email arrives first), "13 and over"
      is in any message that can be forwarded, and the full text to send is in this week's plan, not an older file.
- [ ] To an adult in a role (organiser, coach, parent group admin, adult creator) or a public
      community post; never a cold email, text or DM to a young person (S.I. 336/2011 reg. 13;
      DPC: only 16+ or a parent can consent to electronic marketing; under-18s' best interests).
- [ ] Community posts come from the founder's own named account and say plainly they built
      the app; weekly thread or moderators asked where required.
- [ ] Each community draft quotes that community's self-promotion rule word for word, with
      the link and the date it was read, next to the draft. Read it now (web search or the
      page), not from memory; if it cannot be read, the draft is marked "rule not checked"
      and is not handed over. Saying "I'd check the rules" is not checking them. (Exam,
      2026-11-17: five drafts, no rule quoted.)
- [ ] Gives something useful first; under 150 words; one ask; never the same text twice; at
      most one community a day; no DMs to members of a server or group.
- [ ] Names the sign-up answer per route; links and QR go to the plain address, no `?ref=`, UTM
      or other code (ePrivacy, safety review 13 Nov 2026); no per-person tracking.
- [ ] Only features that exist and prices on `/pro`; no "thousands of players", no results an
      ordinary child cannot reach, no pressure to recruit friends (ASAI section 7, CAP 5.2.2).
- [ ] The founder sends or posts; nothing published by the agent.
- [ ] Every feature a draft names is found in the code (grep it), not carried over from an earlier plan.

### Creators and partners

- [ ] Creator clearly an adult, contacted by their public business address; recorded by type.
- [ ] Any deal, free Pro included, labelled `#Ad` (or `#Fógra`) at the very start of the post
      (CCPC/ASAI, ASA/CAP/CMA influencer guidance); the decision is the founder's.
- [ ] Events and camps through organisers (Basketball Ireland 3x3, National Camps for ages 12
      to 17, local camps); permission asked; no data collected and no photos of children
      without parent consent.

### Referrals

- [ ] The player passes on a link or code themselves; no contact-book upload, no messages
      sent on their behalf; non-cash, in-app rewards only; referral totals never shown as a
      per-child league table; safety-reviewer before the founder.

### Reading results

- [ ] Judged on first sessions within 7 days; under about 30 players a hint, not a result.
- [ ] Which drafts the founder sent, and when, is confirmed before any route is credited or dropped.
- [ ] Zero from a small number is not proof of zero (rule of three: 0 of 30 could still be up
      to about 10%).
- [ ] One or two routes run for several weeks before adding more.
- [ ] The sign-up answer ("Where did you hear about Deadeye?") is counted (joined, set up, 1st
      session) at `/admin/funnel` and in the weekly counts file once PR #97 merges; check it is
      merged before reading numbers. It names a channel, not a route: two routes with the same
      answer cannot be told apart, so run one per answer at a time. Skipped shows as "Didn't say".
- [ ] Optional "how did you hear about us?" with fixed answers could still catch the "no
      route" players; suggest it to the lead, not as a ref-capture item.

### Before drafting

- [ ] Trend board (`trends/ads.md`) read; if over 7 days old or "never", say so in the plan.
- [ ] Clubs, schools and academies (and their adult or social teams) are club-growth's; check
      `clubs/pipeline.md` before adding a route.
- [ ] The founder is under 18 (`docs/launch-checklist.md`): any press, interview or email to an
      organisation copies in a parent, and a parent agrees before the founder's name or photo
      appears anywhere.

## Research

Findings with their sources are in `findings/player-outreach.md`. Search it when a task
needs evidence; add new findings there, not here.
