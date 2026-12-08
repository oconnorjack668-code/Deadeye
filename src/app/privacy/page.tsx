// src/app/privacy/page.tsx
import React from 'react';
import Link from 'next/link';
import { aiProviderCompany } from '@/lib/ai/config';
import { emailConfigured } from '@/lib/email';
import { operator } from '@/lib/legal';
import { UNAPPROVED_ACCOUNT_DAYS } from '@/lib/parentApproval';
import { OFFER_ENDS_TEXT as OFFER_END } from '@/lib/competition';

export const metadata = { title: 'Privacy Policy - Deadeye' };

const LAST_UPDATED = 'November 23, 2026';

export default function PrivacyPage() {
  const contactEmail = process.env.SUPPORT_EMAIL || process.env.OWNER_EMAIL;
  const runBy = operator();
  // Named from the settings that route the requests, so this cannot drift from where data actually goes
  const ai = aiProviderCompany() || 'Our AI provider';

  return (
    <div className="flex-1 bg-zinc-950 px-6 py-12">
      <main className="mx-auto max-w-2xl space-y-6 text-sm leading-6 text-zinc-300">
        <Link href="/" className="text-xs text-zinc-500 hover:text-zinc-300">← Deadeye</Link>
        <h1 className="text-3xl font-black text-white">Privacy Policy</h1>
        <p className="text-sm text-zinc-500">Last updated: {LAST_UPDATED}</p>
        <p>This policy covers Deadeye Basketball Training (&ldquo;Deadeye&rdquo;), the app and website.</p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">Who runs Deadeye</h2>
          <p>
            {runBy ? (
              <>
                Deadeye is run by {runBy.name}
                {runBy.address ? `, ${runBy.address}` : ''}, who is responsible for your data (the &ldquo;controller&rdquo;
                under the GDPR).
              </>
            ) : (
              <>Deadeye is run from Ireland.</>
            )}
            {contactEmail && (
              <>
                {' '}
                Contact us about your data at{' '}
                <a className="text-orange-400 underline" href={`mailto:${contactEmail}`}>
                  {contactEmail}
                </a>
                .
              </>
            )}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">Who Deadeye is for</h2>
          <p>
            Deadeye is for players aged 13 and over. We do not knowingly collect information from children under 13.
            If you believe a child under 13 has created an account, contact us and we will delete it.
          </p>
          <p>
            Players aged 13 to 15 need a parent or guardian to approve their account before they can use it. Until a
            parent approves, the account holds only the email address, display name and age answer, and is deleted after{' '}
            {UNAPPROVED_ACCOUNT_DAYS} days if nobody approves. A parent can withdraw their approval at any time from the
            link they approved with; the account is then locked, and deleted after {UNAPPROVED_ACCOUNT_DAYS} days unless
            they approve it again.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">What we collect</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Account details: your email address and display name.</li>
            <li>Whether you are 16 or over, which you tell us when you sign up.</li>
            <li>
              If you are under 16: your parent or guardian&apos;s name and email address, and when they approved or
              withdrew approval.
            </li>
            <li>Player profile: age bracket, height, position, dominant hand, playing level, goals and focus areas.</li>
            <li>
              Your avatar: the emoji and colour you pick and, only if you choose to add one, a profile photo with who you
              chose to show it to. The photo is shrunk on your phone before it is sent, which removes its location and
              other hidden data. If you are under 16, we also keep when your parent or guardian approved it.
            </li>
            <li>Your level and XP, worked out from your training, so friends can see your level.</li>
            <li>Training data you log: basketball sessions, drills, shots by zone, workouts, sets and performance tests, and the routines and programs you save or import (with their reps targets and notes).</li>
            <li>Study activity: quiz scores and lesson progress.</li>
            <li>
              Plays: the plays you save, and for each play quiz you finish, your score and the spots you picked. If you
              coach, the plays you draw or copy and the plays you add to a team&apos;s playbook. Plays show players by
              number only, never by name.
            </li>
            <li>
              Film: the clips you save, your notes on clips (only you can ever see them), and for each clip whose
              questions you answer, your score and the answers you picked. If you coach, the packs of clips you build.
            </li>
            <li>Videos you choose to upload, with the camera angle and drill type you select.</li>
            <li>
              Video analysis results: shot counts, form measurements (angles and timings) and film tags. The analysis
              itself runs on your phone, so videos you analyse without uploading never leave your device. So does the
              shot tracker&apos;s &ldquo;Find the hoop for me&rdquo;: the picture it looks at is not uploaded.
            </li>
            <li>
              Hoops you save in the shot tracker: the name you give each one and where the ring sits in the picture, so
              you do not have to mark it again. Only you can see them.
            </li>
            <li>
              For each shot tracker session you save: the tracker&apos;s own call on each shot next to yours, how smoothly
              it ran, and your phone type (iPhone, Android or other). Used only to measure and improve the tracker, and
              only ever added up across sessions, never shown per player.
            </li>
            <li>AI coaching reports generated from your session data.</li>
            <li>
              Focus Finder week plans you ask the AI for: the weaknesses picked, the numbers behind them and the plan, kept
              until you delete your account. What you wrote to get the plan is not kept.
            </li>
            <li>Programs, goals, challenges, badges and NBA style match results.</li>
            <li>Game stats you log (box scores, opponent name, score) and teams you create or join.</li>
            <li>Settings you choose: country, county/region, time zone, whether you use Deadeye as a player or coach, and your privacy choices.</li>
            <li>Reminder settings (time, days, time zone) and, if you turn reminders on, your browser&apos;s push address.</li>
            <li>
              Your plan: Free or Pro, how many AI reports you have used this month, how many routines you have imported
              with the AI this month (the date, and whether it was text or a picture, kept for up to two months), and if
              you claim the founding member
              offer, when you claimed it and when it ends. If you buy Pro, your billing status. Card details are handled by
              Stripe and never reach us.
            </li>
            <li>
              Crash reports when something breaks: the error, the page, your device type and your account id, kept for
              90 days and used only to fix bugs.
            </li>
            <li>
              Feedback, ideas and problem reports, if you send one from Settings or the crash screen: what you write,
              which of the three it is, the page, your device type and your account id, kept for 90 days and used only to
              improve the app and fix problems. Deleting your account deletes them straight away.
            </li>
            <li>
              If you enter the <Link href="/competition" className="text-orange-400 underline">founding competition</Link>:
              your entry, the feedback you write for it and, for players under 18, the parent or guardian&apos;s email
              (and name, if you give it) so we can ask their permission. For a club entry, the club name and team. We use
              it to judge the competition, contact winners (through a parent for under-18s) and send the 25% offer. Two
              adults judge, the promoter and one other adult who is not entering, and they read entries with names
              hidden. For players under 18 the offer is emailed to their parent or guardian, not to them. Parent links
              stop working when the competition closes, parent names and emails are deleted after the offer closes on{' '}
              {OFFER_END}, and the entry list is deleted 6 months after that (by 30 September 2027), or straight away if
              you delete your account.
            </li>
            <li>
              A few steps you reach in the app, at most once a day each: opening setup before you finish it, seeing the welcome screen and which answer you
              gave there (at a court, or not right now), playing the sample clip, and, before your first session, which
              link you tap on the Today card (log shots, track with the camera, or your program), and tapping Start session on the Today card (not where you train or who with: those stay on your phone). Opening the Video AI
              page, opening the shot tracker, setting it up, starting and finishing it, pressing play on Watch it back, changing, removing or adding a call while watching it back, and saving its result. Opening the shot logger and
              pressing Finish in it. Seeing your result after your first session, tapping Go again there, and sharing or saving a share card (a session, workout, game or your level). Opening a play or a film clip on the IQ tab, finishing a play quiz or a film clip,
              and, if you coach, saving a play you drew. We also note when you turn training reminders on, or change your
              reminder days while they are on. Kept for 90 days, with your account id, only to see where new players get
              stuck so we can fix it. Only these steps are noted, not every page you visit; no device details, nothing
              shared with anyone. Deleting your account deletes them straight away.
            </li>
            <li>
              If you answer the optional &quot;Where did you hear about Deadeye?&quot; question when you sign up, your answer (for
              example &quot;A friend or teammate&quot;), saved with your account so we know which places bring players who stick with
              it. We only use it as counts by answer; in anything we publish, answers from fewer than 5 players are added
              together. It is cleared 12 months after you join, you can clear it yourself in Settings → Privacy, and
              deleting your account deletes it.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">How we use it, and why we are allowed to</h2>
          <p>
            To run the app: show your progress, calculate streaks and leaderboard points, and generate coaching
            feedback when you ask for it. We do not sell your data or show ads.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              Running your account and the features you use is needed to provide the service you signed up for (the
              GDPR calls this &ldquo;contract&rdquo;).
            </li>
            <li>
              For players under 16, we also rely on their parent or guardian&apos;s consent, given on the approval page.
            </li>
            <li>
              Things you switch on yourself, such as the public leaderboard, sharing training details with a coach and
              reminders, rely on your choice, and you can switch them off at any time in Settings.
            </li>
            <li>
              Crash reports, feedback and problem reports you send, running the founding competition you enter, the app steps above, your answer on where you heard about us, measuring and improving the shot tracker,
              and keeping the service secure rely on our legitimate interest in Deadeye working properly and knowing where new
              players hear about us.
            </li>
            <li>Payment records are kept because tax law requires it.</li>
          </ul>
          <p>
            We keep your data for as long as you have an account. When you delete your account, everything is deleted
            straight away, apart from crash reports (deleted within 90 days) and the payment records Stripe must keep.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">Who processes it</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Supabase stores your account, training data, videos and profile photo.</li>
            <li>Vercel hosts the app.</li>
            <li>
              {ai} receives the details of a session (type, duration, intensity, shooting numbers, drills and your
              notes), the video numbers you choose to share, or your style match results, only when you ask for AI
              feedback, to write the report. Videos are never sent to {ai === 'Our AI provider' ? 'them' : ai}.
            </li>
            <li>
              When you import a routine by pasting it or adding a screenshot, {ai === 'Our AI provider' ? 'it' : ai} receives
              only that text or picture, to read the exercises out of it. Your name, email and account are not sent with it,
              but anything shown in the picture or written in the text is, so crop out names, faces and other people&apos;s
              details first. Deadeye does not keep the text or picture; {ai === 'Our AI provider' ? 'our AI provider' : ai}{' '}
              deletes it within 30 days (longer only if its safety systems flag it for misuse). A CSV file is read on your
              phone and is not uploaded. If you switch AI coaching off, routines can only be imported from a CSV file.
            </li>
            <li>
              When you use AI Coach chat or an AI report, {ai === 'Our AI provider' ? 'it' : ai} also receives your age
              range, height, position, strong hand, playing level, goals and recent training numbers, so the advice fits
              you. It never receives your name, email address or photo.
            </li>
            <li>
              When you ask Focus Finder for an AI week plan, {ai === 'Our AI provider' ? 'it' : ai} receives what you wrote
              about the weaknesses, the ones you picked, your position and playing level, the goals you picked when you
              set up, and the numbers behind any suggestion (your make rates by area of the court, how many daily IQ
              questions you got right in a section, how many of your film reads your coach saw a better option on). For a
              coach planning for a team, it receives the team&apos;s age group, level and number of players. We ask you not
              to write names; anything you write is sent as written. Deadeye does not keep what you wrote;{' '}
              {ai === 'Our AI provider' ? 'our AI provider' : ai} deletes it within 30 days (longer only if its safety
              systems flag it for misuse). The free Focus Finder list sends nothing anywhere.
            </li>
            <li>Stripe processes Pro payments.</li>
            {emailConfigured() && (
              <li>Resend sends our emails to parents and payment receipts, so it receives the address and the message.</li>
            )}
            <li>Your browser&apos;s push service (for example Google or Apple) delivers training reminders you turn on.</li>
            <li>
              YouTube, which is owned by Google, plays the lesson, drill and exercise videos and the film clips, and only
              when you tap play.
              What it receives is under <a className="text-orange-400 underline" href="#cookies-and-videos">Cookies and videos</a>.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">Who can see it</h2>
          <p>
            Your data is private to your account, and your profile is private by default. If you turn on &ldquo;Show me
            on the public leaderboard&rdquo; in Settings, other players can see your display name, avatar, level,
            season points, training days, streak and badges. Your position, height and county/country are only shown if you switch
            them on in Settings → Privacy. Your age is never shown to anyone; it only puts you in the right age group
            on the leaderboard.
          </p>
          <p>
            Friends you accept (by friend code) can see your display name, your last 7 days of training totals
            (sessions, minutes, shots made), your streak, and your sessions, workouts and badges from the last 14 days
            as totals. They never see your notes, videos, profile details or AI reports. You can remove a friend at any
            time. Share cards are only created when you tap Share, and you choose where to post them.
          </p>
          <p>
            Training together: when you pick &quot;With a friend&quot; or &quot;With my team&quot; on Today, you can invite
            friends you have accepted (up to 9) or players on a team you are on (up to 15). Team invites stay on your side of
            18: under-18s can invite under-18s on their team, adults can invite adults. If you are under 18, an adult who
            coaches can never invite you or be shown to you in a session. We keep who started the session, the place
            (at a hoop, no hoop or weights room), the drills, who was invited, whether they joined, and how many drills
            each person has done. The invite is a card in the app only (no email, text or notification), there is no free
            text and no messages, and saying &quot;Not now&quot; is silent (the same person cannot invite you again for 24
            hours). People who join see the names of the others who joined (a friend&apos;s friend may be one of them) and
            how many drills each has done, never makes. The person who started it also sees who was invited and who did
            not join. Kept 7 days, and deleted straight away if you delete your account. Turn invites off in Settings →
            Privacy (&quot;Let friends and teammates invite me&quot;).
          </p>
          <p>
            If you join a team, its members (including coaches) can see your display name, last 7 days of training
            totals, streak and your game averages (points, rebounds, assists, FG%). Coaches can post assignments and
            see who completed them. When a head coach sets a play for the team, they see whether you took its quiz
            and whether you passed, and how the team answered each question as totals once 3 or more players have
            answered, never which spots you picked, until 90 days after the due date. They only see results from after
            the play was set. The same goes for a film clip or pack a head coach sets: they see whether you answered its
            questions and your score, and how the team answered each question as totals once 3 or more have answered,
            never which answers you picked. Assistant coaches and teammates do not see quiz or film results, and nobody but you sees
            your notes on clips. Only if you choose &ldquo;Share my training details with coaches&rdquo; (per team,
            off by default) can that team&apos;s coaches also see your sessions, shooting zones, workouts, tests and
            game box scores from recent weeks. Coaches never see your notes, videos or AI reports. Leave a team at any
            time from its page.
          </p>
          <p>
            A profile photo is optional, and you choose who sees it: only you, your friends and teammates, or anyone who
            can open your player card. Everyone else sees your emoji. If you are under 16, nobody else sees your photo
            until a parent or guardian approves it and who can see it, and showing it to more people later needs their
            approval again. They can remove it at any time from the link they were sent. Photos are never shown on the
            website, in search engines or to anyone not signed in, and are only sent through links that expire within
            an hour.
          </p>
          <p>
            You can pick your home club from our list of Irish clubs, or tell us about one that is missing. Your club
            is private: only you see it, unless you choose to show it as a badge on your player card. If you are under
            16, that badge is only ever shown to your friends and teammates. We use clubs to bring Deadeye to clubs,
            and only ever count players per club, never name them, and only for clubs with 5 or more players. Change
            or remove your club at any time in Settings; it is deleted with your account.
          </p>
          <p>
            A team can join its club board once we have checked with the club. The board is for that club&apos;s
            teams only: their players and coaches. It shows notices from head coaches and each team&apos;s training
            totals for the week, only for teams of 3 or more players, and never a single player&apos;s name or
            numbers. Nobody can reply to a notice or message anyone through it, and notices cannot hold emails,
            phone numbers or links. A coach&apos;s notices are in their data download and are deleted with their
            account.
          </p>
          <p>
            You can follow the founder of Deadeye to see their posts (challenges, tips and app updates) on your
            dashboard. We store that you follow them. The founder sees how many players follow, never who, and you
            cannot message each other through it. Unfollow at any time from their player card; following is deleted
            with your account.
          </p>
          <p>
            AI Coach chat messages are stored in your account so the conversation continues; you can clear them at any
            time. Weekly AI reports are created from your own training data and can be turned off in Settings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">Your rights</h2>
          <p>
            You can download a copy of your data at any time from Profile → Download my data, and permanently delete
            your account and all of its data, including uploaded videos, from Profile → Delete account. Under the GDPR
            you can also ask us to correct your data or restrict how we use it, object to how we use it, and withdraw
            any choice or consent at any time (this does not undo what was done before). You can complain to the Irish
            Data Protection Commission (dataprotection.ie).
          </p>
          <p>
            Data is stored on servers that may be outside the EU; our providers use the EU&apos;s standard contractual
            clauses to protect it.
          </p>
        </section>

        <section id="cookies-and-videos" className="space-y-2">
          <h2 className="text-lg font-bold text-white">Cookies and videos</h2>
          <p>
            Deadeye&apos;s own cookies are only there to keep you logged in. The app also keeps a few things on your
            device so it works for you (for example unsent drafts, offline saves, your settings, invite links you
            followed, and which opening animation and slogan come next, so they change each time); nothing on your
            device is used to track you or count visits.
          </p>
          <p>
            Lesson, drill and exercise videos and film clips play from YouTube, which is owned by Google. Nothing loads
            from YouTube until you tap play on a video. (On a film clip, the tap also loads YouTube&apos;s player
            controls, so the clip can stop at each question.) When you do, YouTube receives your IP address (the number that identifies
            your internet connection) and details about your phone or computer and its browser, and it may store data
            on your device. If you are signed in to YouTube or Google on the same browser, YouTube can link what you
            watch to that account. What YouTube does with that is covered by{' '}
            <a
              className="text-orange-400 underline"
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google&apos;s privacy policy
            </a>
            . If you would rather YouTube did not get this, do not tap play: the rest of the lesson or drill still
            works.
          </p>
        </section>

        <section id="credits" className="space-y-2">
          <h2 className="text-lg font-bold text-white">Credits</h2>
          <p>
            The shot tracker&apos;s hoop finder is an RF-DETR model by Roboflow (Apache 2.0), trained by Deadeye on these
            public datasets from Roboflow Universe: &ldquo;ballllls&rdquo; (CC BY 4.0), &ldquo;X-Basket&rdquo; (CC BY
            4.0), &ldquo;Basketball Hoop&rdquo; by rishaan-mehta (CC BY 4.0) and &ldquo;basketball-computer-vision&rdquo;
            (public domain). Thank you to their authors.
          </p>
          <p>
            Uploaded clips are read on your phone with MP4Box.js (BSD 3-Clause, copyright 2012 Telecom ParisTech/TSI/MM/GPAC
            Cyril Concolato).
          </p>
        </section>

        {contactEmail && (
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">Contact</h2>
            <p>
              Questions about your data: <a className="text-orange-400 underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
