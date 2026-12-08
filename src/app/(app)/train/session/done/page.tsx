// src/app/(app)/train/session/done/page.tsx
// The Today session's finished screen (D12, mockup ...-finished.png): one big
// number, "18 of 25 shots went in", drills, minutes and XP, the drill list, the
// level card, Share, and Done for today / Go again the same size. Reads the
// saved session back with the player's own client, so RLS decides access.
import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Check, Users, X } from 'lucide-react';
import { trainedWith, type Member } from '@/lib/sharedSessions';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { loadAchievements } from '@/lib/achievements-server';
import { XP_VALUES } from '@/lib/achievements';
import { parseSlugs } from '@/lib/sessionRunner';
import { CountUp } from '@/components/CountUp';
import { ShareCardButton } from '@/components/ShareCardButton';
import { LevelProgress } from '@/components/basketball/LevelProgress';
import { SessionDoneActions } from './SessionDoneActions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Session complete - Deadeye' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** The name is ours (built from skill words), but it arrives in the address: only letters, spaces and commas */
const NAME = /^[A-Za-z ,]{1,60}$/;

interface DrillRow {
  name: string;
  minutes: number | null;
  shooting_entries: Array<{ makes: number; attempts: number }> | null;
}

export default async function SessionDonePage({ searchParams }: { searchParams: Promise<{ id?: string; drills?: string; name?: string; shared?: string }> }) {
  const user = await requireUser();
  const { id, drills: rawDrills, name, shared } = await searchParams;
  if (!id || !UUID.test(id)) redirect('/dashboard');
  const title = name && NAME.test(name) ? name : 'Today’s session';
  const slugs = parseSlugs(rawDrills);

  const supabase = await createClient();
  const [{ data: session }, { data: drillRows }, { count: sessionCount }, achievements, together] = await Promise.all([
    supabase.from('training_sessions').select('id, duration_minutes').eq('id', id).eq('user_id', user.id).maybeSingle(),
    supabase.from('session_drills').select('name, minutes, shooting_entries(makes, attempts)').eq('session_id', id).eq('user_id', user.id),
    supabase.from('training_sessions').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    loadAchievements(user.id),
    // Names of who trained with you, on your own screen only (share cards never carry them)
    shared && UUID.test(shared) ? supabase.rpc('shared_session_view', { p_session: shared }) : Promise.resolve({ data: null, error: null }),
  ]);
  const withLine = !together.error && together.data ? trainedWith(together.data as Member[]) : null;
  if (!session) redirect('/dashboard');

  // The hand-written types do not describe this relation (as in AfterSession)
  const rows = (drillRows ?? []) as unknown as DrillRow[];
  const drills = rows.map((d) => {
    const entries = d.shooting_entries ?? [];
    const attempts = entries.reduce((n, e) => n + e.attempts, 0);
    return { name: d.name, makes: entries.reduce((n, e) => n + e.makes, 0), attempts };
  });
  const makes = drills.reduce((n, d) => n + d.makes, 0);
  const attempts = drills.reduce((n, d) => n + d.attempts, 0);
  const percent = attempts > 0 ? Math.round((makes / attempts) * 100) : null;
  const minutes = (session as { duration_minutes: number }).duration_minutes;
  const level = achievements.level;

  return (
    <div className="flex-1 overflow-auto">
      <div className="mx-auto max-w-xl pb-10">
        <header className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3">
          <Link href="/dashboard" aria-label="Close" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-zinc-700 text-zinc-300 hover:text-white">
            <X className="h-5 w-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <p className="font-bold text-white">Session complete</p>
            <p className="truncate text-sm text-zinc-400">{title}</p>
          </div>
        </header>

        <div className="space-y-5 px-4 pt-6">
          <section aria-label="Your result" className="text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15">
              <Check className="h-7 w-7 text-emerald-400" aria-hidden="true" />
            </span>
            {percent !== null ? (
              <>
                <h1 className="sr-only">
                  {makes} of {attempts} shots went in, {percent}%
                </h1>
                <p aria-hidden="true" className="mt-3 text-[72px] font-black leading-none tracking-tight text-white tabular-nums">
                  <CountUp value={percent} suffix="%" />
                </p>
                <p aria-hidden="true" className="mt-2 text-base font-semibold text-zinc-200">
                  {makes} of {attempts} shots went in
                </p>
              </>
            ) : (
              <>
                <h1 className="mt-3 text-[72px] font-black leading-none tracking-tight text-white tabular-nums">{drills.length}</h1>
                <p className="mt-2 text-base font-semibold text-zinc-200">{drills.length === 1 ? 'drill done' : 'drills done'}</p>
              </>
            )}
            {withLine && (
              <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-zinc-800 px-4 py-2 text-sm font-semibold text-zinc-100">
                <Users className="h-4 w-4" aria-hidden="true" /> {withLine}
              </p>
            )}
          </section>

          <dl className="grid grid-cols-3 divide-x divide-zinc-800 border-y border-zinc-800 py-3 text-center">
            <div>
              <dd className="text-2xl font-black text-white tabular-nums">{drills.length}</dd>
              <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Drills</dt>
            </div>
            <div>
              <dd className="text-2xl font-black text-white tabular-nums">{minutes}</dd>
              <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Minutes</dt>
            </div>
            <div>
              <dd className="text-2xl font-black text-white tabular-nums">+{XP_VALUES.session}</dd>
              <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-400">XP</dt>
            </div>
          </dl>

          <section aria-labelledby="your-drills">
            <h2 id="your-drills" className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Your drills
            </h2>
            <ul className="mt-2">
              {drills.map((d, i) => (
                <li key={`${d.name}-${i}`} className="flex min-h-11 items-center gap-3 border-b border-zinc-800 py-2 text-sm last:border-b-0">
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 font-semibold text-white">{d.name}</span>
                  <span className="font-black text-white tabular-nums">{d.attempts > 0 ? `${d.makes}/${d.attempts}` : 'Done'}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Your level" className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <LevelProgress level={level.level} tier={level.tier} progress={level.progress} toNext={level.toNext} xp={achievements.xp} />
            <p className="mt-3 text-sm text-zinc-400">
              {XP_VALUES.session} XP for the session. Makes add 1 XP for every {XP_VALUES.makesPer}.
            </p>
          </section>

          {attempts > 0 && (
            <ShareCardButton path={`/api/share/session?id=${id}`} text={`${makes}/${attempts} shots on Deadeye`} label="Share your result" variant="quiet" />
          )}

          <SessionDoneActions againHref={slugs.length ? `/train/session?drills=${slugs.join(',')}` : '/dashboard'} first={sessionCount === 1} />
        </div>
      </div>
    </div>
  );
}
