// src/components/today/TodaySession.tsx
// The Today card for a player with no programme on the go (D12): "Where are you
// training?" and "Who is training with you?" as two rows of tiles, the session
// they make, and one Start. Replaces the D6 first-run card (TodayFirstStep):
// "Log shots by hand" keeps its today_log_tapped marker, so the analyst can set
// it against today_session_start_tapped.
// Spec: docs/agent-os/design/2026-12-07-today-session.md, mockup ...-today.png.
'use client';

import React, { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, Clock, Dumbbell, Flame, Home, Play, Plus, Shield, Shuffle, SlidersHorizontal, Target, User, Users } from 'lucide-react';
import { track } from '@/lib/events';
import { daySeed, type GenDrill, type GenExercise, type Group, type Level, type Location, type Focus } from '@/lib/generator';
import {
  TODAY_CHOICE_KEY,
  buildTodaySession,
  builderHref,
  parseChoice,
  sessionFromPlan,
  startHref,
  type TodayChoice,
} from '@/lib/todaySession';
import { startedAgo } from '@/lib/liveSession';
import { useLiveSession } from '@/components/layout/useLiveSession';
import { TodayInvites, type Hosted } from './TodayInvites';

const WHERE: Array<{ id: Location; label: string; icon: ReactNode }> = [
  { id: 'court_hoop', label: 'At a hoop', icon: <Target className="h-5 w-5" aria-hidden="true" /> },
  { id: 'court_no_hoop', label: 'No hoop', icon: <Home className="h-5 w-5" aria-hidden="true" /> },
  { id: 'gym', label: 'Weights room', icon: <Dumbbell className="h-5 w-5" aria-hidden="true" /> },
];
const WHO: Array<{ id: Group; label: string; icon: ReactNode }> = [
  { id: 'solo', label: 'Just me', icon: <User className="h-5 w-5" aria-hidden="true" /> },
  { id: 'friend', label: 'With a friend', icon: <Users className="h-5 w-5" aria-hidden="true" /> },
  { id: 'team', label: 'With my team', icon: <Shield className="h-5 w-5" aria-hidden="true" /> },
];

// The primary Button's look on a link (one tap target, no button inside a link), 48px
const START =
  'inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-base font-semibold text-white shadow-md shadow-orange-950/20 transition-all duration-150 hover:brightness-110 active:scale-[0.98] active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]';
// One quiet link a line, 14px, 44px tall
const QUIET = 'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-zinc-300 underline underline-offset-2 hover:text-white';

const noSubscribe = () => () => {};
const CHOICE_EVENT = 'deadeye-today-choice';

function subscribeChoice(onChange: () => void) {
  window.addEventListener(CHOICE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHOICE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function readStored(): string | null {
  try {
    return localStorage.getItem(TODAY_CHOICE_KEY);
  } catch {
    return null;
  }
}

function Tiles<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: Array<{ id: T; label: string; icon: ReactNode }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="text-base font-bold text-white">{legend}</legend>
      <div className="mt-2 flex gap-2">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <label
              key={o.id}
              className={`relative flex min-h-[76px] flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-center text-sm font-semibold leading-tight transition-colors duration-150 focus-within:ring-2 focus-within:ring-orange-500 ${
                on ? 'border-orange-600 bg-orange-600/10 text-white ring-1 ring-orange-600' : 'border-zinc-500/70 text-zinc-200 hover:bg-zinc-800/60'
              }`}
            >
              <input type="radio" name={name} value={o.id} checked={on} onChange={() => onChange(o.id)} className="sr-only" />
              <span className={on ? 'text-orange-400' : 'text-zinc-400'}>{o.icon}</span>
              {o.label}
              {/* Never colour alone: the picked tile also has a tick */}
              {on && (
                <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-white" aria-hidden="true">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function Row({ n, name, minutes, badge }: { n: ReactNode; name: string; minutes: number | string; badge?: string }) {
  return (
    <li className="flex min-h-11 items-center gap-3 border-b border-zinc-800 py-2 text-sm last:border-b-0">
      <span className="w-5 flex-shrink-0 text-center font-bold text-zinc-400 tabular-nums">{n}</span>
      <span className="min-w-0 flex-1 font-semibold text-white">
        {name}
        {badge && <span className="ml-2 rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-300">{badge}</span>}
      </span>
      <span className="flex-shrink-0 text-zinc-400 tabular-nums">{typeof minutes === 'number' ? `${minutes} min` : minutes}</span>
    </li>
  );
}

const PLAYERS_BADGE: Record<string, string> = { partner: 'Pair', team: 'Team' };

export interface TodaySessionProps {
  drills: GenDrill[];
  exercises: GenExercise[];
  focus: Focus[];
  level: Level;
  /** The server's day, so the first render matches; the phone's own date takes over after hydration */
  serverSeed: number;
}

export function TodaySession({ drills, exercises, focus, level, serverSeed }: TodaySessionProps) {
  const stored = useSyncExternalStore(subscribeChoice, readStored, () => null);
  // A tap wins even when this phone will not store it
  const [picked, setPicked] = useState<TodayChoice | null>(null);
  const choice = picked ?? parseChoice(stored);
  const day = useSyncExternalStore(noSubscribe, () => daySeed(), () => serverSeed);
  const [swaps, setSwaps] = useState(0);
  // A train-together session this player started today (part 4): Start runs its plan
  const [hosted, setHosted] = useState<Hosted | null>(null);
  // A session still going on this phone (D13): Continue it, no picker and no second Start
  const { session: live, now } = useLiveSession(true, 60_000);

  const built = useMemo(
    () => buildTodaySession({ drills, exercises, focus, level, choice, seed: day + swaps }),
    [drills, exercises, focus, level, choice, day, swaps]
  );
  const sharing = choice.who !== 'solo' && built.kind === 'court';
  const shared = sharing && hosted?.plan.length ? hosted : null;
  const session = shared ? sessionFromPlan(built, shared.plan, drills) : built;
  const href = shared ? `/train/session?drills=${shared.plan.join(',')}&shared=${shared.id}` : startHref(session);

  function choose(next: Partial<TodayChoice>) {
    const value = { ...choice, ...next };
    setPicked(value);
    try {
      localStorage.setItem(TODAY_CHOICE_KEY, JSON.stringify(value));
      window.dispatchEvent(new Event(CHOICE_EVENT));
    } catch {
      // Storage blocked: the choice still holds for this visit
    }
  }

  if (live) {
    return (
      <div className="mt-3">
        <h2 className="text-xl font-black text-white">{live.title}</h2>
        <p className="mt-2 flex items-center gap-2 text-sm text-zinc-300">
          <Clock className="h-4 w-4 flex-shrink-0 text-zinc-400" aria-hidden="true" />
          {live.position} · {startedAgo(now - live.startedAt)}
        </p>
        <Link href={live.href} className={`${START} mt-4`}>
          <Play className="h-5 w-5 fill-current" aria-hidden="true" /> Continue session
        </Link>
      </div>
    );
  }

  const count =
    session.kind === 'gym'
      ? `${session.exercises.length} exercise${session.exercises.length === 1 ? '' : 's'}`
      : `${session.drills.length} drill${session.drills.length === 1 ? '' : 's'}`;

  return (
    <>
      <Tiles legend="Where are you training?" name="today-where" options={WHERE} value={choice.where} onChange={(where) => choose({ where })} />
      <Tiles legend="Who is training with you?" name="today-who" options={WHO} value={choice.who} onChange={(who) => choose({ who })} />
      {sharing && choice.who !== 'solo' && (
        <TodayInvites who={choice.who} place={choice.where} plan={built.drills.map((d) => d.slug)} onHosted={setHosted} />
      )}

      <div className="mt-5 border-t border-zinc-700/60 pt-4">
        <h2 className="text-xl font-black text-white">{session.name}</h2>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm text-zinc-300">
            <Clock className="h-4 w-4 flex-shrink-0 text-zinc-400" aria-hidden="true" />
            {count} · about {session.totalMinutes} min
          </p>
          {!shared && (
          <button
            type="button"
            onClick={() => setSwaps((s) => s + 1)}
            className="inline-flex h-11 flex-shrink-0 items-center gap-2 rounded-xl border border-zinc-500/70 px-3 text-sm font-semibold text-zinc-100 hover:bg-zinc-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" /> Swap drills
          </button>
          )}
        </div>
        {session.note && <p className="mt-2 text-sm text-zinc-300">{session.note}</p>}

        <ul className="mt-2" aria-label="Today's session">
          <Row n={<Flame className="mx-auto h-4 w-4 text-orange-400" aria-hidden="true" />} name="Warm-up" minutes={session.warmupMinutes} />
          {session.drills.map((d, i) => (
            <Row key={d.slug} n={i + 1} name={d.name} minutes={d.duration_minutes} badge={PLAYERS_BADGE[d.players]} />
          ))}
          {session.exercises.map((e, i) => (
            <Row key={e.name} n={i + 1} name={e.name} minutes={`${e.sets} × ${e.reps}`} />
          ))}
        </ul>
        {!href && <p className="mt-2 text-sm text-zinc-400">Nothing fits these choices today. Try another place, or change the focus.</p>}

        {href && (
          <Link href={href} className={`${START} mt-4`} onClick={() => track('today_session_start_tapped')}>
            <Play className="h-5 w-5 fill-current" aria-hidden="true" /> Start session
          </Link>
        )}
        <div className="mt-2 flex flex-col items-start">
          <Link href={builderHref(session, choice)} className={QUIET}>
            <SlidersHorizontal className="h-4 w-4 flex-shrink-0 text-zinc-400" aria-hidden="true" />
            Change focus or time
          </Link>
          <Link href="/basketball/new" className={QUIET} onClick={() => track('today_log_tapped')}>
            <Plus className="h-4 w-4 flex-shrink-0 text-zinc-400" aria-hidden="true" />
            Log shots by hand
          </Link>
        </div>
      </div>
    </>
  );
}
