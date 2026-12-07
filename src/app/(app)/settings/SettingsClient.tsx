// src/app/(app)/settings/SettingsClient.tsx
'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { IRISH_COUNTIES, cleanRegion, countryOptions, regionLabel } from '@/lib/regions';
import type { MeasurementSystem } from '@/lib/units';
import { SoundPicker } from '@/components/video/SoundPicker';
import { ReportProblem } from '@/components/ReportProblem';
import { signOutOfThisPhone } from '@/lib/signOut';
import { Check, ChevronRight, Crown, Globe, Lock, LogOut, Ruler, User, Bell, Database, Info, Pencil, Sparkles, Volume2, SunMoon } from 'lucide-react';
import { AppearancePicker } from '@/components/AppearancePicker';
import { nameBlocked, NAME_BLOCKED_MESSAGE } from '@/lib/nameFilter';
import { buildLabel } from '@/lib/build';
import { heardFromLabel, type HeardFrom } from '@/lib/heardFrom';

type Role = 'player' | 'coach' | 'both';

const noSubscribe = () => () => undefined;

interface Initial {
  display_name: string;
  account_role: Role;
  is_public: boolean;
  show_position: boolean;
  show_height: boolean;
  show_location: boolean;
  allow_friend_requests: boolean;
  /** Null or missing before 00070 runs: the switch is hidden */
  allow_session_invites?: boolean | null;
  share_with_coaches: boolean;
  ai_coaching_enabled: boolean;
  country: string | null;
  region: string | null;
  timezone: string | null;
  measurement_system: MeasurementSystem;
}

type Patch = Partial<Omit<Initial, 'measurement_system' | 'allow_session_invites'>> & {
  measurement_system?: MeasurementSystem;
  allow_session_invites?: boolean;
};

function Section({ icon: Icon, title, id, children }: { icon: React.ElementType; title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 rounded-2xl border border-zinc-800 bg-zinc-900/70">
      <h2 className="flex items-center gap-2 px-4 pt-4 pb-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
        <Icon className="h-4 w-4" /> {title}
      </h2>
      <div className="divide-y divide-zinc-800">{children}</div>
    </section>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-4 px-4 py-3 cursor-pointer">
      <span>
        <span className="block text-sm text-zinc-100">{label}</span>
        {hint && <span className="block text-xs text-zinc-500">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 flex-shrink-0 accent-red-500" />
    </label>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="px-4 py-3">{children}</div>;
}

function timeZoneList(): string[] {
  try {
    return (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone') || [];
  } catch {
    return [];
  }
}

export function SettingsClient({
  email,
  plan,
  initial,
  avatar,
  notifications,
  dataControls,
  supportEmail,
  version,
  coachSetUp = false,
  homeClub = null,
  heardFrom = null,
  competitionOpen = false,
}: {
  email: string | null;
  plan: string;
  initial: Initial;
  /** The avatar and photo picker, built on the server with the player's own photo. */
  avatar: React.ReactNode;
  notifications: React.ReactNode;
  dataControls: React.ReactNode;
  supportEmail: string | null;
  version: string;
  /** Has a coach profile (00047): coach setup is done */
  coachSetUp?: boolean;
  /** The founding competition still takes entries (src/lib/competition.ts) */
  competitionOpen?: boolean;
  /** "Your club", built on the server; shown straight after Account */
  homeClub?: React.ReactNode;
  /** The optional sign-up answer (src/lib/heardFrom.ts), already checked against the list */
  heardFrom?: HeardFrom | null;
}) {
  const router = useRouter();
  const [s, setS] = useState<Initial>(initial);
  const [name, setName] = useState(initial.display_name);
  const [regionText, setRegionText] = useState(initial.region || '');
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [newEmail, setNewEmail] = useState<string | null>(null);
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [heardAnswer, setHeardAnswer] = useState<HeardFrom | null>(heardFrom);
  const [clearingHeard, setClearingHeard] = useState(false);
  // Country names and time zones come from the phone's own lists, so they're filled in after
  // the page loads (the server's lists and time zone differ from the phone's)
  const onPhone = useSyncExternalStore(noSubscribe, () => true, () => false);
  const countries = useMemo(() => (onPhone ? countryOptions() : []), [onPhone]);
  const zones = useMemo(() => (onPhone ? timeZoneList() : []), [onPhone]);
  const phoneZone = useMemo(() => {
    if (!onPhone) return null;
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return null;
    }
  }, [onPhone]);

  async function save(patch: Patch, okText = 'Saved') {
    const before = s;
    setS((cur) => ({ ...cur, ...patch }));
    setStatus(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return router.push('/login');
    const { error } = await supabase
      .from('profiles')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    if (error) {
      setS(before);
      setStatus({ tone: 'error', text: `Could not save: ${error.message}` });
      return false;
    }
    // Reminders are scheduled from the notification settings' time zone
    if ('timezone' in patch && patch.timezone) {
      await supabase.from('notification_preferences').update({ timezone: patch.timezone }).eq('user_id', user.id);
    }
    setStatus({ tone: 'ok', text: okText });
    setTimeout(() => setStatus(null), 1800);
    router.refresh();
    return true;
  }

  /** Removes the sign-up answer from the account (the player's right to object; re-review N2) */
  async function clearHeardFrom() {
    setClearingHeard(true);
    setStatus(null);
    const { error } = await createClient().auth.updateUser({ data: { heard_from: null } });
    setClearingHeard(false);
    if (error) {
      setStatus({ tone: 'error', text: 'Could not clear your answer. Please try again.' });
      return;
    }
    setHeardAnswer(null);
    setStatus({ tone: 'ok', text: 'Answer cleared' });
  }

  async function saveName() {
    const clean = name.replace(/\s+/g, ' ').trim().slice(0, 40);
    if (clean.length < 2) {
      setStatus({ tone: 'error', text: 'Your name needs at least 2 characters.' });
      return;
    }
    if (nameBlocked(clean)) {
      setStatus({ tone: 'error', text: NAME_BLOCKED_MESSAGE });
      return;
    }
    if (clean !== s.display_name) await save({ display_name: clean }, 'Name saved');
  }

  async function sendPasswordReset() {
    if (!email) return;
    // /reset-password is the form that ASKS for a reset email, so pointing the
    // emailed link back at it just showed that form again - an unbreakable loop
    // for anyone trying to change a password from here.
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
    });
    if (error) setStatus({ tone: 'error', text: error.message });
    else setResetSent(true);
  }

  async function changeEmail() {
    const next = (newEmail || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)) {
      setStatus({ tone: 'error', text: 'Enter a full email address.' });
      return;
    }
    if (next === email?.toLowerCase()) {
      setNewEmail(null);
      return;
    }
    // Nothing changes until the link in the email is opened, so a typo cannot
    // lock anyone out of their account
    const { error } = await createClient().auth.updateUser(
      { email: next },
      { emailRedirectTo: `${window.location.origin}/auth/callback?next=/settings` }
    );
    if (error) {
      setStatus({ tone: 'error', text: error.message });
      return;
    }
    setEmailSentTo(next);
    setNewEmail(null);
  }

  async function signOut() {
    setSigningOut(true);
    await signOutOfThisPhone();
    router.push('/login');
    router.refresh();
  }

  const zoneValue = s.timezone || '';

  return (
    <div className="space-y-5">
      {status && (
        <div
          role="status"
          className={`sticky top-2 z-10 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${
            status.tone === 'ok' ? 'bg-emerald-600/20 text-emerald-200' : 'bg-red-600/20 text-red-200'
          }`}
        >
          {status.tone === 'ok' && <Check className="h-4 w-4" />} {status.text}
        </div>
      )}

      <Section icon={User} title="Account" id="account">
        <Row>
          <label className="block text-xs text-zinc-400 mb-1" htmlFor="display-name">
            Display name (shown to friends, teammates and on the leaderboard)
          </label>
          <div className="flex gap-2">
            <input
              id="display-name"
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => void saveName()}
              // Enter saves too, by leaving the box
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              enterKeyHint="done"
              className="flex-1 min-w-0 rounded-lg bg-zinc-800 px-3 py-2 text-sm text-white"
            />
          </div>
        </Row>
        <Row>
          <div className="text-xs text-zinc-400 mb-2">I use Deadeye as a…</div>
          <div className="grid grid-cols-3 gap-2">
            {(['player', 'coach', 'both'] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={s.account_role === r}
                onClick={() => {
                  // Coaching starts with coach setup (age, vetting, first team)
                  if (r !== 'player' && !coachSetUp) router.push(`/coach/setup?role=${r}`);
                  else void save({ account_role: r });
                }}
                className={`rounded-lg py-2 text-sm font-semibold capitalize ${s.account_role === r ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}
              >
                {r === 'both' ? 'Player & coach' : r}
              </button>
            ))}
          </div>
          {s.account_role !== 'player' && (
            <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <Link href="/coach" className="inline-flex items-center gap-1 text-xs text-cyan-400 underline">
                Coach home <ChevronRight className="h-3 w-3" />
              </Link>
              {coachSetUp && (
                <Link href="/coach/setup?edit=1" className="inline-flex items-center gap-1 text-xs text-cyan-400 underline">
                  Coach details (club, age, vetting) <ChevronRight className="h-3 w-3" />
                </Link>
              )}
            </span>
          )}
        </Row>
        <Row>{avatar}</Row>
        <Link href="/onboarding?edit=1" className="flex items-center justify-between px-4 py-3 text-sm text-zinc-100 hover:bg-zinc-900">
          <span className="flex items-center gap-2">
            <Pencil className="h-4 w-4 text-zinc-500" /> Player info (height, position, hand, level, goals)
          </span>
          <ChevronRight className="h-4 w-4 text-zinc-500" />
        </Link>
        <Row>
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0">
              <span className="block text-sm text-zinc-100">Email</span>
              <span className="block truncate text-xs text-zinc-500">{email}</span>
            </span>
            {newEmail === null && (
              <Button size="sm" variant="secondary" onClick={() => setNewEmail('')}>
                Change
              </Button>
            )}
          </div>
          {newEmail !== null && (
            <div className="mt-2 flex gap-2">
              <input
                type="email"
                value={newEmail}
                autoFocus
                autoComplete="email"
                placeholder="New email address"
                aria-label="New email address"
                onChange={(e) => setNewEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void changeEmail();
                }}
                className="min-w-0 flex-1 rounded-lg bg-zinc-800 px-3 py-2 text-sm text-white"
              />
              <Button size="sm" variant="primary" onClick={() => void changeEmail()}>
                Send link
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setNewEmail(null)}>
                Cancel
              </Button>
            </div>
          )}
          {emailSentTo && (
            <p className="mt-2 text-sm text-emerald-300">
              Check {emailSentTo} for a link to confirm it. Your email changes once you open it, and until then you sign in with
              the old one.
            </p>
          )}
        </Row>
        <Row>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-zinc-100">Password</span>
            {resetSent ? (
              <span className="text-xs text-emerald-300">Check your email for a reset link</span>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => void sendPasswordReset()}>
                Email me a reset link
              </Button>
            )}
          </div>
        </Row>
      </Section>

      {homeClub && (
        <div id="club" className="scroll-mt-4">
          {homeClub}
        </div>
      )}

      <Section icon={Lock} title="Privacy" id="privacy">
        <Toggle
          label="Show me on the public leaderboard"
          hint="Everyone, country and county rankings. Friends and teammates can always see you."
          checked={s.is_public}
          onChange={(v) => void save({ is_public: v })}
        />
        <Toggle label="Show my position" checked={s.show_position} onChange={(v) => void save({ show_position: v })} />
        <Toggle label="Show my height" checked={s.show_height} onChange={(v) => void save({ show_height: v })} />
        <Toggle label="Show my county and country" checked={s.show_location} onChange={(v) => void save({ show_location: v })} />
        <Toggle
          label="Allow friend requests"
          hint="When off, nobody can add you with your code."
          checked={s.allow_friend_requests}
          onChange={(v) => void save({ allow_friend_requests: v })}
        />
        {typeof s.allow_session_invites === 'boolean' && (
          <Toggle
            label="Let friends and teammates invite me"
            hint="To train together on the same session. The invite is a card in Deadeye, nothing else. If you join, the others who join see your name and how many drills you have done. Never your makes."
            checked={s.allow_session_invites}
            onChange={(v) => void save({ allow_session_invites: v })}
          />
        )}
        <Toggle
          label="Share my training details with coaches"
          hint="Default for teams you join. Coaches then see your sessions, shooting zones, workouts, tests and games (never notes or videos). Change it per team on the team page."
          checked={s.share_with_coaches}
          onChange={(v) => void save({ share_with_coaches: v })}
        />
        <Row>
          <p className="text-sm text-zinc-500">
            Your age is never shown to other players. It&apos;s only used to put you in the right age group on the leaderboard.
          </p>
        </Row>
        {heardAnswer && (
          <Row>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-zinc-200">Where you heard about Deadeye: {heardFromLabel(heardAnswer)}</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Your answer at sign-up. Only used as counts, and cleared 12 months after you joined.
                </p>
              </div>
              <Button size="md" variant="secondary" className="shrink-0" onClick={() => void clearHeardFrom()} disabled={clearingHeard}>
                {clearingHeard ? 'Clearing…' : 'Clear my answer'}
              </Button>
            </div>
          </Row>
        )}
      </Section>

      <Section icon={Sparkles} title="AI coaching" id="ai-coaching">
        <Toggle
          label="AI coaching"
          hint="Off hides Coach everywhere and stops your weekly report being written. Your sessions, stats and video all keep working exactly as they do now - this only turns off the commentary on top of them. It also stops routines being read from pasted text or screenshots (CSV import still works)."
          checked={s.ai_coaching_enabled}
          onChange={(v) => void save({ ai_coaching_enabled: v })}
        />
      </Section>

      {/* The only section on this page that does not save to the account.
          A sound is judged through whichever speaker is in the gym, so it
          belongs to the device - and it is set here rather than in the tracker
          because it is chosen once and then wanted on every session. */}
      {/* Kept on this device, like the sounds: it is about this screen */}
      <Section icon={SunMoon} title="Appearance" id="appearance">
        <AppearancePicker />
      </Section>

      <Section icon={Volume2} title="Shot sounds" id="sounds">
        {/* One child, so the section draws no divider between the note and the picker */}
        <div>
          <p className="px-4 pt-1 text-sm text-zinc-400">
            Played when you tap make or miss in a hoops session, and when the video tracker calls a shot.
          </p>
          <SoundPicker />
        </div>
      </Section>

      <Section icon={Globe} title="Region" id="region">
        <Row>
          <label className="block text-xs text-zinc-400 mb-1" htmlFor="country">
            Country
          </label>
          <select
            id="country"
            value={s.country || ''}
            onChange={(e) => {
              const country = e.target.value || null;
              setRegionText('');
              void save({ country, region: null });
            }}
            className="w-full rounded-lg bg-zinc-800 px-3 py-2 text-sm text-white"
          >
            <option value="">Choose your country</option>
            {countries.map((c, i) => (
              <option key={`${c.code}-${i}`} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </Row>
        {s.country && (
          <Row>
            <label className="block text-xs text-zinc-400 mb-1" htmlFor="region">
              {regionLabel(s.country)}
            </label>
            {s.country === 'IE' ? (
              <select
                id="region"
                value={s.region || ''}
                onChange={(e) => void save({ region: e.target.value || null })}
                className="w-full rounded-lg bg-zinc-800 px-3 py-2 text-sm text-white"
              >
                <option value="">Choose your county</option>
                {IRISH_COUNTIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="region"
                value={regionText}
                maxLength={60}
                onChange={(e) => setRegionText(e.target.value)}
                onBlur={() => {
                  const v = cleanRegion(regionText);
                  if (v !== s.region) void save({ region: v });
                }}
                placeholder={regionLabel(s.country)}
                className="w-full rounded-lg bg-zinc-800 px-3 py-2 text-sm text-white"
              />
            )}
            <p className="mt-1 text-sm text-zinc-500">Used for the country and county leaderboards.</p>
          </Row>
        )}
        <Row>
          <label className="block text-xs text-zinc-400 mb-1" htmlFor="timezone">
            Time zone
          </label>
          <select
            id="timezone"
            value={zoneValue}
            onChange={(e) => void save({ timezone: e.target.value || null })}
            className="w-full rounded-lg bg-zinc-800 px-3 py-2 text-sm text-white"
          >
            <option value="">Ireland (Europe/Dublin), the default</option>
            {phoneZone && !zones.includes(phoneZone) && <option value={phoneZone}>{phoneZone}</option>}
            {zones.map((z) => (
              <option key={z} value={z}>
                {z.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
          {phoneZone && phoneZone !== s.timezone && (
            <button type="button" onClick={() => void save({ timezone: phoneZone })} className="mt-1 text-xs text-cyan-400 underline">
              Use my phone&apos;s time zone ({phoneZone.replace(/_/g, ' ')})
            </button>
          )}
          <p className="mt-1 text-sm text-zinc-500">Decides when your day starts for streaks, reminders, weekly reports and the leaderboard.</p>
        </Row>
      </Section>

      <Section icon={Ruler} title="Units" id="units">
        <Row>
          <div className="grid grid-cols-2 gap-2">
            {(['metric', 'imperial'] as MeasurementSystem[]).map((u) => (
              <button
                key={u}
                type="button"
                aria-pressed={s.measurement_system === u}
                onClick={() => void save({ measurement_system: u })}
                className={`rounded-lg py-2 text-sm font-semibold ${s.measurement_system === u ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}
              >
                {u === 'metric' ? 'Metric (cm, kg)' : 'Imperial (ft, lbs)'}
              </button>
            ))}
          </div>
        </Row>
      </Section>

      <Section icon={Bell} title="Notifications" id="notifications">
        <div className="p-2">{notifications}</div>
      </Section>

      <Section icon={Crown} title="Subscription" id="subscription">
        <Link href="/pro" className="flex items-center justify-between px-4 py-3 text-sm text-zinc-100 hover:bg-zinc-900">
          <span>
            Plan: <span className="font-semibold">{plan}</span>
          </span>
          <ChevronRight className="h-4 w-4 text-zinc-500" />
        </Link>
      </Section>

      <Section icon={Database} title="Your data" id="data">
        <div className="px-2 pb-2 -mt-4">{dataControls}</div>
      </Section>

      <Section icon={Info} title="About" id="about">
        {/* ?site=1: opened on purpose, so the installed app shows the website
            instead of bouncing back to the dashboard (StandaloneRedirect) */}
        <Link href="/?site=1" className="flex items-center justify-between px-4 py-3 text-sm text-zinc-100 hover:bg-zinc-900">
          Deadeye website <ChevronRight className="h-4 w-4 text-zinc-500" />
        </Link>
        <Link href="/install" className="flex items-center justify-between px-4 py-3 text-sm text-zinc-100 hover:bg-zinc-900">
          <span>
            How to get the app
            <span className="block text-xs text-zinc-500">A page to send to friends and teammates</span>
          </span>
          <ChevronRight className="h-4 w-4 text-zinc-500" />
        </Link>
        <Link href="/terms" className="flex items-center justify-between px-4 py-3 text-sm text-zinc-100 hover:bg-zinc-900">
          Terms of Use <ChevronRight className="h-4 w-4 text-zinc-500" />
        </Link>
        <Link href="/privacy" className="flex items-center justify-between px-4 py-3 text-sm text-zinc-100 hover:bg-zinc-900">
          Privacy Policy <ChevronRight className="h-4 w-4 text-zinc-500" />
        </Link>
        <ReportProblem
          chooseKind
          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-zinc-100 hover:bg-zinc-900"
          panelClassName="px-4 py-3"
          label={
            <>
              <span>
                Send feedback or report a problem
                <span className="block text-xs text-zinc-500">What you like, what you would change, an idea, or something that does not work</span>
              </span>
              <ChevronRight className="h-4 w-4 flex-shrink-0 text-zinc-500" />
            </>
          }
        />
        {/* The founding competition's entry is feedback too, so it sits beside it (00067) */}
        {competitionOpen && (
          <Link href="/competition" className="flex items-center justify-between px-4 py-3 text-sm text-zinc-100 hover:bg-zinc-900">
            <span>
              Founding competition
              <span className="block text-xs text-zinc-500">Tell us what you think: 10 players win Pro for life</span>
            </span>
            <ChevronRight className="h-4 w-4 flex-shrink-0 text-zinc-500" />
          </Link>
        )}
        {supportEmail && (
          <a href={`mailto:${supportEmail}?subject=Deadeye%20support`} className="flex items-center justify-between px-4 py-3 text-sm text-zinc-100 hover:bg-zinc-900">
            Contact support <ChevronRight className="h-4 w-4 text-zinc-500" />
          </a>
        )}
        <Row>
          <div>
            <p className="text-sm text-zinc-500">Deadeye Basketball Training · version {version}</p>
            {/* Which build is running, so a problem report or a test run can name it (src/lib/build.ts) */}
            <p className="mt-0.5 font-mono text-xs text-zinc-500" data-testid="build-id">Build {buildLabel()}</p>
          </div>
        </Row>
      </Section>

      <Button variant="outline" className="w-full gap-2" onClick={() => void signOut()} isLoading={signingOut}>
        <LogOut className="h-4 w-4" /> Sign out
      </Button>
    </div>
  );
}
