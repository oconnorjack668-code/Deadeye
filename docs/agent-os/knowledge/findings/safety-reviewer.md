Skills: all 5 loaded (2026-12-07 drafts review; E14 review)

# Safety reviewer findings

Research for the safety-reviewer agent: what the evidence says, each finding with its
source. The rules file (`../safety-reviewer.md`) holds the founder's lessons and the
checklist and is read before every task; this file is searched when a task
needs it (grep the `###` headings). No line cap: replace a weaker finding
when a better source arrives, rather than adding beside it.

## What the research says

### Irish DPC: the Fundamentals

- The 14 Fundamentals (final Dec 2021) apply to any service likely to be used
  by children, and a child is anyone under 18: all players 13 to 17, not only
  under-16s. In short: a floor of protection for all; clear consent; legitimate
  interests never against the child; know your audience; tell children even
  when a parent consented; child-friendly privacy notices; children can use
  their rights; consent doesn't make a child an adult; prove your checks work;
  don't shut children out or give them less; a minimum age is no excuse; no
  profiling for marketing; DPIA for all children's data; protection by design
  and default. [DPC Fundamentals](https://www.dataprotection.ie/sites/default/files/uploads/2021-12/Fundamentals%20for%20a%20Child-Oriented%20Approach%20to%20Data%20Processing_FINAL_EN.pdf), 2021, regulator.
- Its design list (s.7.3): public must not be the default; no contact
  suggestions outside the child's network; geolocation off; no nudge layouts;
  avoid autoplay and "reward loops" fed by the child's data; avoid children's
  biometric data; small audience by default; tell the child when a parent can
  see their activity. **For Deadeye:** this is the checklist's backbone. Same
  source, 2021, regulator.
- Parental controls do not replace safe defaults; the controller must set the
  protective option. **For Deadeye:** parent approval does not make a
  public-by-default feature acceptable. Same source, 2021, regulator.
- When a child account "matures", old data should not just carry over and
  parent links end by agreement. **For Deadeye:** decide what happens at 16.
  Same source, 2021, regulator.
- Contract as the legal basis for under-18s is "complex" in Irish law.
  **For Deadeye:** the basis for each kind of processing is a **(legal
  advice)** question. Same source, 2021, regulator.
- Marketing email or SMS needs opt-in consent, from a parent for under-16s,
  and a free opt-out in every message. **For Deadeye:** founder or promo
  emails to under-16s need parent consent; in-app posts the player chose to
  follow are safer. Same source s.6.1, 2021, regulator.

### DPC decisions: what the big apps got wrong

- **TikTok, €345m (2023):** child accounts, videos and comments public by
  default; "Family Pairing" let an unverified adult link to a child; unclear
  information; design nudging children to public settings ruled unfair (dark
  patterns). **For Deadeye:** the parent link needs some check (refusing the
  player's own email is the floor); never nudge toward public.
  [DPC press release](https://www.dataprotection.ie/en/news-media/press-releases/DPC-announces-345-million-euro-fine-of-TikTok), 2023, regulator.
- **Instagram, €405m (2022):** 13 to 17 year olds switching to business
  accounts had phone and email published; accounts public by default.
  **For Deadeye:** coach view, club board or share cards must never publish
  contact details. [Clifford Chance](https://www.cliffordchance.com/insights/resources/blogs/talking-tech/en/articles/2022/09/instagram-hit-with-historic-gdpr-fine.html), 2022, practitioner (of a regulator decision).

### GDPR and Irish law

- Art. 8 GDPR with s.31 Data Protection Act 2018: under 16, consent for an
  online service must come from a parent. [DPA 2018 s.31](https://revisedacts.lawreform.ie/eli/2018/act/7/section/31/revised/en/html), 2018, law.
- "Reasonable efforts" to verify a parent, proportionate to risk: email can
  do for low risk, stronger proof for high risk. **For Deadeye:** the emailed
  link likely suits training logs; video upload, public surfaces or AI chat
  raise the risk **(legal advice)**. [EDPB consent guidelines](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en), 2020, regulator; DPC Fundamentals s.5.2.
- The DPC's DPIA list includes profiling children to target marketing or
  online services, and biometrics used to identify someone. **For Deadeye:**
  a written DPIA should exist and be updated per feature. [DPC DPIA list](https://www.algoodbody.com/insights-publications/data-protection-commission-confirms-list-of-processing-operations-requiring), 2018, regulator (via practitioner).
- Video is not biometric (special category) data unless processed to identify
  someone uniquely, as face recognition does. **For Deadeye:** ball and rim
  tracking is ordinary personal data; "find me in the clip" would cross into
  Art. 9. [EDPB video guidelines 3/2019](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en.pdf), 2020, regulator.

### Push notifications and device consent

- ePrivacy Regulations 2011 (S.I. 336/2011) Reg. 5(3): storing or reading
  information on a user's device needs consent unless strictly necessary for a
  service the user asked for; consent can be given by technical means. **For
  Deadeye:** the browser's push prompt after the player taps "Turn on
  notifications" is the right shape; never prompt on load. Whether a push
  address counts under Reg. 5 is unsettled in what I found **(legal advice)**.
  [DPC cookie sweep report](https://www.dataprotection.ie/sites/default/files/uploads/2020-04/Report%20by%20the%20DPC%20on%20the%20use%20of%20cookies%20and%20other%20tracking%20technologies.pdf), 2020, regulator.
- ICO guidance for games (2023): avoid nudges that push children to weaken
  privacy, with care around time-limited offers; a stronger "yes" than "no".
  Nothing found that says notifications must be off by default; the DSA
  guidelines above are the closest. **For Deadeye:** a reminder the player
  opts into is fine; the streak warning stays off by default under 18.
  [Hill Dickinson summary](https://www.hilldickinson.com/insights/articles/privacy-protection-children-new-ico-guidance-game-developers), 2023, practitioner.

### Age-appropriate design (benchmarks)

- UK ICO Children's Code: high-privacy defaults, geolocation off, no nudges
  to weaken privacy, no data use that keeps children hooked, tell the child
  when a parent monitors. The DPC calls its Fundamentals "entirely
  consistent" with it. [ICO Code](https://ico.org.uk/media/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services-2-1.pdf), 2020, benchmark.
- ICO fined Reddit £14.47m and Imgur's owner £247k (Feb 2026): self-declared
  age was not enough where children were likely users, and neither had a
  DPIA. **For Deadeye:** the age answer is self-declared; the DPIA must say
  why that is proportionate. [Chambers](https://chambers.com/articles/children-s-privacy-enforcement-intensifies-lessons-from-ico-s-reddit-and-imgur-decisions), 2026, practitioner.
- EU Commission DSA Art. 28 guidelines (July 2025): minors private by
  default; streaks, read receipts, autoplay and push off by default; easy
  block and mute; AI chatbots say they are not human and can be turned off.
  Micro and small enterprises are exempt, so not binding on Deadeye today.
  **For Deadeye:** the "streak ends tonight" push (`src/lib/reminders.ts`) is
  what they want off by default for minors. [Commission](https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors), 2025, benchmark.
- Coimisiún na Meán's Online Safety Code binds designated video-sharing
  platforms, not Deadeye. Its first investigation (X, Sept 2026) was about
  weak age checks and parental controls hard to find at sign-up.
  [Online Safety Code](https://www.cnam.ie/online-safety-code/), 2024, benchmark;
  [Law Society Gazette](https://www.lawsociety.ie/gazette/top-stories/2026/september/cnams-first-probe-under-online-safety-code/), 2026.

### Safeguarding in youth sport

- Basketball Ireland (2025): coach-minor direct messages banned on every
  platform; talk in groups that include other adults; otherwise email with a
  parent copied; no images of minors shared without a parent's written
  consent; no tagging. **For Deadeye:** never add coach-to-player private
  chat. [BI policy for coaches of minors](https://ireland.basketball/uploads/ed/BI%20Social%20Media%20Use%20Policy%20for%20Coaches%20of%20Minors_2025.pdf), 2025, regulator (sport body).
- Basketball Ireland filming rules: coaching video needs prior parent and
  club consent, secure storage, deletion when no longer needed, never shared
  outside the coaching team or posted publicly; no full names on images; 16+
  can consent themselves. **For Deadeye:** any coach view of clips needs
  consent and a deletion rule. [BI video and photo guidelines](https://ireland.basketball/uploads/ed/BI%20Safeguarding%20Guidelines%20on%20Videoing%20and%20Photography%20Permission.pdf), undated (live 2026), regulator (sport body).
- Children First Act 2015: providers of "training, recreational ... or
  physical activities to children" must assess risk and publish a Child
  Safeguarding Statement within 3 months. Clubs are covered; whether an app
  is a provider is unclear **(legal advice)**. [Children First Act](https://revisedacts.lawreform.ie/eli/2015/act/36/revised/en/html), 2015, law.
- FDYS (Ferns Diocesan Youth Service, Co. Wexford) works with young people
  of every age up to 26+; separate projects use narrower bands (an Enniscorthy
  teen group is 13 to 17). Its own site gives no age range. **For Deadeye:**
  any FDYS email or poster says the app is for 13 and over and goes only to
  13+ projects. [SALTO partner listing](https://www.salto-youth.net/tools/otlas-partner-finding/organisation/fdys.12893), read 2026-12-07, practitioner (third-party listing).

### Marketing to children (ASAI)

- No exploiting credulity; no implying a child is inferior or unpopular
  without the product; no pester power; no exaggerated results; "only" or
  "just" must not shrink a price; no asking children for personal data
  without parental permission. **For Deadeye:** Pro upsells, founding offers
  and promos are covered. [ASAI Code: Children](https://adstandards.ie/code/children/), 2024, regulator (self-regulatory).
- Content made to be shared ("virals") can reach anyone, so "it was meant
  for a selected audience" does not excuse unsuitable content. The UK's CAP
  treats getting children to tell friends about a product as likely undue
  pressure (CAP Code rule 5.2.1); chats between children are outside the
  code, but what the marketer builds to start them is not. No ASAI rule found
  that says this directly (searched 30 Nov). **For Deadeye:** a share card
  ("Beat my number", G1) must suit an under-13 or a stranger who sees it, and
  carry no reward or count for passing it on. [ASA, Remit: viral advertising](https://www.asa.org.uk/advice-online/remit-viral-advertising.html), 2026, benchmark (UK regulator).

### Social posts that collect from viewers

- Instagram Story polls show the poster each voter's username and choice;
  other viewers see only the totals, and results go after 24 hours. Child
  safety charities warn young people that votes are not anonymous. **For
  Deadeye:** a poll on our account collects which named child voted what;
  read and record totals only, no screenshot of the voter list, no reply to
  voters. [Instagram announcement](https://about.instagram.com/blog/announcements/introducing-polls-in-instagram-stories), 2017, official (dated, still how polls work per [Childnet](https://www.childnet.com/blog/polls-and-voting-in-instagram-stories), practitioner).

### Competitions and prizes for children

- ASAI Children s.7.7, promotions "addressed to or likely to attract
  children": a prominent closing date (f); make clear that parental
  permission is required where expensive prizes or incentives might cause
  conflict between children and parents (c); never exaggerate the value of
  prizes or the chances of winning (g); allow enough time to take part (d).
  s.7.6(c): do not ask children for personal information about themselves or
  their families without a parent's permission. s.7.5(c): no appeal to
  children to persuade parents to buy. **For Deadeye:** every competition
  post or line a child can see says free entry, the parent rule and the close
  date; a discount ("25% off") is a buy-prompt, so it goes to parents and
  adults, not into posts aimed at players. Asking a 16/17 year old for a
  parent's email is a family detail: keep it to the one field the parent gate
  needs. [ASAI Code: Children](https://adstandards.ie/code/children/), read 2026-11-18, regulator (self-regulatory).
- Google Play, Ratings and reviews policy: "Don't offer rewards or incentives
  for ratings or reviews"; its example is a discount in return for a high
  rating. **For Deadeye:** a prize for private feedback is outside it, but
  only while nothing ties the prize or the 25% to a Play rating: no Play
  review prompt on or after `/competition`, and no "leave a review too" in any
  message. [Google Play policy](https://support.google.com/googleplay/android-developer/answer/9898684), read 2026-11-18, platform rule (benchmark).
- GDPR Art 14: when personal data comes from someone other than the person
  (a parent's email typed by a child), that person must be told, at the
  latest in the first message: who the controller is, why, how long it is
  kept, their rights and where the data came from (Art 14(2)(f), 14(3)(b)).
  **For Deadeye:** every email to a parent a child named says "X gave us your
  address", how long it is kept, links the privacy page, and says what to do
  if you are not their parent. [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj), 2016, law.
- Irish digital age of consent (s.31) covers consent as a lawful basis, not
  competition rules. A parent check for 16 and 17 year olds in a prize
  promotion is a safeguarding and fairness choice, so its strength can be
  proportionate to what is at stake (an entry and a free plan), with a
  stronger check before a prize is given. Reasoning from the DPA 2018 s.31
  finding above, 2026, practitioner judgement **(legal advice)** if a cash or
  high-value prize is ever offered.

### Google Play listing and target audience

- Google Play Families policy: its requirements apply when children are one
  of the app's target audiences (no fixed age; "children" varies by country).
  Listing imagery and words affect how Google judges the audience, whatever
  the Console answers say, and wrong answers can get the app removed. For
  child or unknown-age users: no personalised ads, only self-certified ad
  SDKs, disclose all data collected. The page says nothing specific about
  13-17. **For Deadeye:** declare 13-15, 16-17 and 18+, never under 13; keep
  the listing and screenshots free of anything aimed at younger children; the
  Data safety form says the same as the listing (uploaded clips, AI provider).
  Whether a 13-17 audience triggers any part of Families is open.
  [Google Play Families policy](https://support.google.com/googleplay/android-developer/answer/9893335), read 2026-11-23, platform rule (benchmark).

### AI with minors

- Anthropic: services with minor users must disclose the AI and follow
  child-privacy law; it recommends age checks, filtering, monitoring and its
  child-safety system prompt, audits, and can suspend. **For Deadeye:**
  `COACH_SAFETY` exists; check whether AI chat also has moderation.
  [Anthropic guidelines](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors), 2026, regulator (provider terms).
- EU AI Act Art. 50 (from 2 Aug 2026): people must be told they are dealing
  with an AI unless obvious. **For Deadeye:** "AI Coach" likely covers it;
  AI text in push, email or posts must say so. [Cooley](https://www.cooley.com/news/insight/2026/2026-08-03-eu-ai-act-transparency-obligations-take-effect-2-august-2026), 2026, practitioner.
- 72% of US 13 to 17 year olds have used AI companions; a third felt
  uncomfortable with something one said; a quarter shared personal details.
  **For Deadeye:** keep the coach on basketball; don't drift into companion
  talk. [Common Sense Media](https://commonsensemedia.org/press-releases/nearly-3-in-4-teens-have-used-ai-companions-new-national-survey-finds), 2025, study (n=1,060, US).

### Sending player content to an AI provider

- Anthropic API (commercial) inputs and outputs are deleted from its backend
  within 30 days; kept up to 2 years (classifier scores 7 years) if flagged
  for a Usage Policy breach; Files API files stay until deleted. From 9 June
  2026 "covered models" (Mythos-class) keep 30 days even for zero-retention
  customers; Haiku and Sonnet are not covered. Commercial terms: no training
  on customer content. **For Deadeye:** "not kept" is only true of Deadeye;
  the policy and screens must say the AI provider deletes it within 30 days.
  [Anthropic Privacy Center, retention](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data),
  updated 2026-07-01, provider terms;
  [covered models](https://privacy.claude.com/en/articles/15425996-data-retention-practices-for-covered-models), 2026, provider terms.
  Re-checked 2026-11-11: unchanged (30 days; up to 2 years if flagged; classifier scores 7 years).
- Anthropic and the EU-US Data Privacy Framework: sources conflict. A
  law-firm review says Anthropic holds no DPF certification; vendor sites say
  it does. Its DPA uses the EU SCCs (Modules 2 and 3) either way. **For
  Deadeye:** rely on the SCCs; record a check of dataprivacyframework.gov or a
  short transfer impact assessment in the DPIA **(legal advice)**.
  [Heuking](https://www.heuking.de/en/news-events/newsletter-articles/detail/anthropic-claude-in-the-enterprise-data-protection-and-compliance-requirements-for-the-use-of-generative-ai.html), 2026, practitioner;
  [companyscope](https://companyscope.io/vendors/anthropic), 2026, practitioner (says certified).
- OWASP LLM01:2025 (prompt injection) adds multimodal attacks: instructions
  hidden in an image can steer the model, and no current defence fully stops
  them. **For Deadeye:** any AI call that reads a pasted text or screenshot
  must have no tools and no other player's data in context, and its output
  must be validated and shown only to the player who sent it.
  [OWASP LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/), 2025, benchmark;
  [CSA research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-image-prompt-injection-multimodal-llm-2026/), 2026, practitioner.
- EDPB Opinion 28/2024 (asked for by the DPC): if the purpose can be met
  without the personal data, processing it is not necessary; deployers should
  use safeguards against storing or regurgitating personal data. **For
  Deadeye:** a routine screenshot needs only the exercises, so ask players to
  crop out names and faces and tell the model not to copy them.
  [EDPB Opinion 28/2024](https://edpb.europa.eu/system/files/2024-12/edpb_opinion_202428_ai-models_en.pdf), 2024, regulator.

### Attribution links, ePrivacy and published counts

- EDPB Guidelines 2/2023 on the technical scope of Art 5(3) ePrivacy
  (final v2.0, adopted 7 Oct 2024), s.3.1 "URL and pixel tracking", paras
  49-51: a tracking link is a URL with something added that is not needed to
  load the page, "very commonly used ... to identify the origin of their
  inbound source of traffic" (the affiliate example names a partner, not the
  visitor). Distributing the link counts as storage "at the very least
  through the caching mechanism", and collecting the code counts as gaining
  access, so Art 5(3) applies. Para 40: the guidelines do not cover the
  exemptions. **For Deadeye:** `?ref=` route codes are tracking links on the
  EDPB's reading. Carrying the code in the address instead of localStorage
  does not take it outside Reg. 5 of S.I. 336/2011. Counting where players
  come from is not "strictly necessary", so on this reading it needs consent,
  or the player should give the answer themselves (a choice on the sign-up
  form) **(legal advice)** on whether a non-unique, first-party code is a
  risk the founder can accept.
  [EDPB 2/2023 v2](https://edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf), 2024, regulator.
- Irish DPC cookie guidance (April 2020): analytics cookies are not strictly
  necessary and need GDPR-standard consent; no pre-ticked boxes; first-party
  analytics are "low risk" and unlikely to be an enforcement priority, but
  the consent rule still applies. **For Deadeye:** first-party route counts
  are low priority for the DPC but not exempt. The existing
  `markFromDemo` localStorage mark (`src/lib/events.ts`) is analytics
  storage with no consent. Law-firm summaries of the DPC note:
  [Hunton](https://www.hunton.com/privacy-and-cybersecurity-law-blog/irish-dpc-publishes-new-cookie-guidance), [Lewis Silkin](https://lewissilkin.com/en/insights/irish-dpc-new-guidance-on-cookies-and-similar-technologies), 2020, practitioner (of regulator guidance).
  Re-check the DPC's own page before quoting it.
- Supabase: `user_metadata` (`raw_user_meta_data`) can be written by the
  signed-in user from the client (`updateUser({ data })`), so it is not a
  safe place for anything trusted; `app_metadata` can only be set with the
  service key. Supabase's own linter flags RLS that reads user_metadata.
  **For Deadeye:** a value read from user_metadata may be anything the player
  (or a script using the public key at sign-up) chose. Check it against a
  fixed list before it is shown or published.
  [Supabase splinter 0015](https://supabase.github.io/splinter/0015_rls_references_user_metadata), current, provider docs.
- Small numbers: Revenue's Statistical Disclosure Control Protocol (Jan 2019,
  built on CSO and ONS practice) treats any table cell under 10 as unsafe to
  publish and prefers table redesign (grouping small categories) to
  suppression. The ICO's anonymisation guidance (March 2025) asks whether a
  "motivated intruder" with other knowledge could single someone out.
  **For Deadeye:** a public counts file showing "friends | 1 | 0" lets the
  five friends who got the message work out who joined and did not train.
  Group routes under 5 (Revenue uses 10) in anything committed; exact numbers
  stay on `/admin/funnel`, which only the owner can open.
  [Revenue SDC protocol](https://revenue.ie/en/corporate/documents/statistics/about/statistical-disclosure-control.pdf), 2019, regulator (Irish public body);
  [ICO anonymisation guidance summary](https://www.rpclegal.com/snapshots/data-protection/summer-2025/ico-publishes-new-guidance-on-anonymisation-and-pseudonymisation/), 2025, practitioner (of benchmark).

- Disclosure by differencing: the UK Government Analysis Function's
  introduction to statistical disclosure control (Aug 2026) warns that
  "disclosure by differencing one table from another can occur" when tables
  overlap, and says to keep the same breakdowns at every level; Eurostat's
  2024 SDC guidelines for census and demographic tables treat differencing as a
  core risk. Hiding cells of 1 to 4 does not stop it: a total minus an
  overlapping subtotal, or this week's total minus last week's, can still
  give one back. Neither does it stop group (attribute) disclosure, where
  everyone in a cell shares the trait.
  **For Deadeye:** in the public counts file, an all-time column next to a
  7-day column is a differencing pair. Accept that for activity steps (low
  harm), but print age or parent-approval counts for non-overlapping weekly
  windows only, and record the leftover in DPIA R8 (S58, 2026-11-30).
  [Government Analysis Function, An introduction to SDC](https://analysisfunction.civilservice.gov.uk/policy-store/an-introduction-to-sdc/), 2026, benchmark (UK official statistics);
  [Eurostat, SDC guidelines for census and demographics data](https://ec.europa.eu/eurostat/web/products-manuals-and-guidelines/w/ks-01-24-014), 2024, benchmark.

### Bot traps on sign-up (honeypots)

- Browsers and password managers do fill hidden trap fields, so a honeypot
  catches some real people. Chrome for Android was reported to ignore
  `autocomplete="off"` for autofill data; the reporter's workaround was a
  made-up token. [powermail issue #102](https://github.com/in2code-de/powermail/issues/102),
  practitioner (bug report). A Rails honeypot gem saw a jump in false
  positives "almost all from Chrome", and renaming the field did not help
  there. [invisible_captcha #97](https://www.github.com/markets/invisible_captcha/issues/97),
  practitioner. One forum put false positives at about 20% of 500 flagged.
  [Perch forum](https://community.perchcms.com/forum/thread/366-forms-honeypot-false-positives/),
  practitioner, weak.
- Google's own forms course says browsers may autofill a hidden field with
  the rest and recommends `autocomplete="off"` for honeypots.
  [web.dev Learn Forms: autofill](https://web.dev/learn/forms/autofill), benchmark.
- From Chrome 135, Android autofill apps (Bitwarden, Samsung Pass and others)
  fill Chrome forms natively, so ignore attributes meant for a browser
  extension may not apply. [Android Developers blog, Oct 2024](https://android-developers.googleblog.com/2024/10/chrome-3p-autofill-services.html),
  official.
- Screen readers: `aria-hidden` with `tabindex="-1"` on an off-screen field
  is the usual pairing, and axe's aria-hidden-focus rule accepts it.
  Sources are forums, not WCAG text. [W3C WAI-IG 2019](https://lists.w3.org/Archives/Public/w3c-wai-ig/2019AprJun/0098.html), practitioner.
- **For Deadeye (E14, 2026-12-07):** a honeypot sends no data to a third
  party, which a CAPTCHA does, so it is the more private first step. But a
  real child caught by it fails silently: they are told an email was sent and
  then "Sent" again on resend, with no record and no support route. Test it
  with Android Chrome autofill and an Android autofill app before merge, and
  give every "Check your email" screen a way to reach a person.

## Open questions

- Does a new AI use need fresh consent from parents who approved before it
  existed, or is an updated parent page and a notice enough? **(legal
  advice)** Not needed for routine import (Nov 2026): the founder confirmed no
  under-16 had signed up, so no earlier approval existed. Ask again the next
  time a new AI use ships once under-16s are on the app.
- Answered 2026-11-11 (DPIA action 7): Anthropic's DPA covers all submitted
  data including images; transfers use the EU SCCs; processing is in the US.
  Still open: is Anthropic on the DPF list, or do we need a short transfer
  impact assessment? **(legal advice)**

- Is there a written DPIA covering video, AI coach and public surfaces?
- Legal basis for each kind of processing, for 16-17s and approved under-16s?
  **(legal advice)**
- Is the emailed parent link enough for photos, AI chat, team membership?
  **(legal advice)**
- Does Children First apply to Deadeye, or only to clubs using it? **(legal advice)**
- What happens to parent approval and under-16 data at 16?
- Does Reg. 5 ePrivacy apply to a web push subscription? **(legal advice)**
- Can a first-party `?ref=` route code that names a place (not a visitor)
  be used without consent, given EDPB 2/2023 paras 49-51 and the DPC's "low
  priority" line on first-party analytics? Asked by PR #97 (2026-11-13).
  **(legal advice)**
- Next research: AI Act Art. 5 (exploiting age), a DPC or EDPB text on push
  notifications, Sport Ireland's online safeguarding text.
