// src/lib/liveSession.ts
// The live session bar (D13): the two drafts a session keeps on the phone, the
// Today runner's (train/session) and the gym logger's (workouts/new), turned
// into one live session to show above the tabs. Pure, so every line the bar
// can say is tested without a page. Nothing here leaves the phone.
// Spec: docs/agent-os/design/2026-12-07-live-session-bar.md.
import { SESSION_DRAFT_KEY, parseSlugs } from '@/lib/sessionRunner';
import { phaseAt, totalSeconds } from '@/lib/drillTimer';
import { WORKOUT_TYPES } from '@/lib/exercises';

export { SESSION_DRAFT_KEY };
export const WORKOUT_DRAFT_KEY = 'hoopiq-workout-draft-v1';
/** Both session drafts: removed on sign-out and account deletion, so the next person on a shared phone never sees them */
export const LIVE_DRAFT_KEYS = [SESSION_DRAFT_KEY, WORKOUT_DRAFT_KEY] as const;
/** Fired on this tab when a draft changes (the storage event only reaches other tabs) */
export const LIVE_SESSION_EVENT = 'deadeye-live-session';
/** "Still training?" after this long without a change in the session (founder, 2026-12-07) */
export const IDLE_AFTER_MS = 3 * 60 * 60 * 1000;
/** "Rest over" stays on the bar this long after a countdown ends, then the bar says what is next */
export const ENDED_SHOWS_MS = 5 * 60 * 1000;
/** The orange edge when a countdown ends: 1.3 s fade, or a steady 3 s edge for reduced motion */
export const FLASH_MS = 3000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One drill in the runner's draft, as the bar needs it (names from the public drill library) */
export interface RunnerStepMeta {
  slug: string;
  name: string;
  /** The drill counts makes and shots; otherwise it is ticked "I did this drill" */
  makes: boolean;
  /** Shots the drill plans for, when its reps count shots */
  planned: number | null;
  warmUp?: boolean;
}

/** A drill timer running in the runner, so the bar can count it down after the player leaves */
export interface RunnerTimer {
  slug: string;
  startedAt: number;
  work: number;
  rest: number;
  rounds: number;
}

export type StepState = 'done' | 'current' | 'todo';

export interface LiveSession {
  kind: 'drills' | 'gym';
  title: string;
  /** Back to the session screen */
  href: string;
  startedAt: number;
  /** The last change in the session; "Still training?" counts from here */
  updatedAt: number;
  /** "Drill 2 of 3", "Warm-up", "Exercise 1 of 4" */
  position: string;
  /** The rail: one segment per drill or exercise; fill 0 to 1 for the current one */
  steps: Array<{ state: StepState; fill: number }>;
  /** Line 2: a bold label, text that may be cut short, and a count that never is */
  line: { label?: string; text: string; count?: string };
  /** A rest or timed drill running now: the ring */
  countdown: { remaining: number; total: number } | null;
  /** When a countdown ended, if it ended in the last few minutes: "Rest over" and the flash */
  endedAt: number | null;
  /** A train-together session (00070), for the "3 in" chip */
  sharedId: string | null;
  idle: boolean;
}

type Json = Record<string, unknown>;

function parse(raw: string | null): Json | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : null;
  } catch {
    return null;
  }
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const str = (v: unknown, max = 120): string | null => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

function countdownFrom(endsAt: number, total: number, now: number) {
  if (now < endsAt) return { countdown: { remaining: Math.ceil((endsAt - now) / 1000), total }, endedAt: null };
  return { countdown: null, endedAt: now - endsAt < ENDED_SHOWS_MS ? endsAt : null };
}

/** The runner's draft (train/session) as a live session, or null when there is none or it cannot be read. */
export function runnerLive(raw: string | null, now: number): LiveSession | null {
  const d = parse(raw);
  if (!d) return null;
  const plan = typeof d.plan === 'string' ? d.plan : '';
  const startedAt = num(d.startedAt);
  const title = str(d.title);
  if (!plan || parseSlugs(plan).join(',') !== plan || startedAt === null || !title || !Array.isArray(d.steps)) return null;

  const steps: RunnerStepMeta[] = [];
  for (const s of d.steps as unknown[]) {
    const o = (s && typeof s === 'object' ? s : {}) as Json;
    const slug = str(o.slug, 60);
    const name = str(o.name);
    if (!slug || !name) return null;
    const planned = num(o.planned);
    steps.push({ slug, name, makes: o.makes === true, planned: planned && planned > 0 ? planned : null, warmUp: o.warmUp === true });
  }
  if (!steps.length || steps.length > 12) return null;

  const index = Math.max(0, Math.min(steps.length - 1, Math.floor(num(d.index) ?? 0)));
  const counts = (d.counts && typeof d.counts === 'object' ? d.counts : {}) as Record<string, Json | undefined>;
  const shotsOf = (slug: string) => Math.max(0, Math.floor(num(counts[slug]?.shots) ?? 0));
  // Finished for the bar: a makes drill once its planned shots are in (the runner saves it from the first
  // shot, but 12 of 25 is still "Now"); a makes drill with no plan stays "Now"; the rest once ticked
  const isDone = (s: RunnerStepMeta) =>
    !s.warmUp && (s.makes ? s.planned !== null && shotsOf(s.slug) >= s.planned : counts[s.slug]?.done === true);

  const drills = steps.filter((s) => !s.warmUp);
  const step = steps[index];
  const drillNo = (s: RunnerStepMeta) => drills.indexOf(s) + 1;
  const fillOf = (s: RunnerStepMeta) => (s.planned ? Math.min(1, shotsOf(s.slug) / s.planned) : isDone(s) ? 1 : 0);

  let line: LiveSession['line'];
  let countdown: LiveSession['countdown'] = null;
  let endedAt: number | null = null;

  const t = (d.timer && typeof d.timer === 'object' ? d.timer : null) as Json | null;
  const timer =
    t && t.slug === step.slug && num(t.startedAt) !== null && (num(t.work) ?? 0) >= 1 && (num(t.rounds) ?? 0) >= 1
      ? { startedAt: num(t.startedAt)!, work: num(t.work)!, rest: Math.max(0, num(t.rest) ?? 0), rounds: Math.min(50, num(t.rounds)!) }
      : null;
  if (timer) {
    const phase = phaseAt(timer, (now - timer.startedAt) / 1000);
    if (phase.phase !== 'done') {
      countdown = { remaining: phase.remaining, total: phase.phase === 'work' ? timer.work : timer.rest };
      const round = timer.rounds > 1 ? `${phase.phase === 'rest' ? 'Rest · ' : ''}Round ${phase.round} of ${timer.rounds} · ` : '';
      line = { text: `${round}${step.name}` };
    } else {
      endedAt = countdownFrom(timer.startedAt + totalSeconds(timer) * 1000, timer.work, now).endedAt;
    }
  }

  if (!countdown) {
    const next = steps[index + 1];
    if (endedAt !== null) line = { label: 'Time’s up', text: step.name };
    else if (drills.length && drills.every(isDone)) line = { label: 'All drills done', text: 'Finish' };
    else if (isDone(step) && next) line = { label: 'Next:', text: `Drill ${drillNo(next)} · ${next.name}` };
    else line = { label: 'Now:', text: step.name, count: step.planned ? `${shotsOf(step.slug)}/${step.planned} shots` : undefined };
  }

  const sharedId = typeof d.sharedId === 'string' && UUID.test(d.sharedId) ? d.sharedId : null;
  const updatedAt = num(d.updatedAt) ?? startedAt;
  return {
    kind: 'drills',
    title,
    href: `/train/session?drills=${plan}${sharedId ? `&shared=${sharedId}` : ''}`,
    startedAt,
    updatedAt,
    position: step.warmUp ? 'Warm-up' : `Drill ${drillNo(step)} of ${drills.length}`,
    steps: steps.map((s, i) => ({ state: i < index ? 'done' : i === index ? 'current' : 'todo', fill: i === index ? fillOf(s) : i < index ? 1 : 0 })),
    line: line!,
    countdown,
    endedAt,
    sharedId,
    idle: now - updatedAt >= IDLE_AFTER_MS,
  };
}

/** The gym logger's draft (workouts/new) as a live session, or null. */
export function gymLive(raw: string | null, now: number): LiveSession | null {
  const d = parse(raw);
  if (!d) return null;
  const startedAt = num(d.startedAt);
  if (startedAt === null || !Array.isArray(d.exercises)) return null;

  const exercises: Array<{ name: string; done: number; total: number }> = [];
  for (const e of d.exercises as unknown[]) {
    const o = (e && typeof e === 'object' ? e : {}) as Json;
    const name = str(o.name);
    if (!name || !Array.isArray(o.sets)) return null;
    const sets = o.sets as Array<Json | null>;
    // The first set not ticked is the next one; ticks after a gap still count as done
    const firstOpen = sets.findIndex((s) => s?.done !== true);
    exercises.push({ name, done: firstOpen === -1 ? sets.length : firstOpen, total: sets.length });
  }
  if (!exercises.length) return null;

  const currentIndex = exercises.findIndex((e) => e.done < e.total);
  const current = currentIndex === -1 ? null : exercises[currentIndex];
  const setText = current ? `${current.name}, set ${current.done + 1} of ${current.total}` : '';

  const restEndsAt = num(d.restEndsAt);
  const restTotal = Math.max(15, Math.min(600, num(d.restSeconds) ?? 90));
  const { countdown, endedAt } = restEndsAt !== null ? countdownFrom(restEndsAt, restTotal, now) : { countdown: null, endedAt: null };

  let line: LiveSession['line'];
  if (!current) line = { label: 'All sets done', text: 'Finish' };
  else if (countdown) line = { text: setText };
  else if (endedAt !== null) line = { label: 'Rest over', text: setText };
  else line = { label: 'Next:', text: `${current.name} · set ${current.done + 1} of ${current.total}` };

  const type = WORKOUT_TYPES.find((w) => w.value === d.workoutType)?.label ?? 'Gym';
  const updatedAt = num(d.updatedAt) ?? startedAt;
  return {
    kind: 'gym',
    title: `${type} workout`,
    href: '/workouts/new',
    startedAt,
    updatedAt,
    position: current ? `Exercise ${currentIndex + 1} of ${exercises.length}` : `${exercises.length} of ${exercises.length} exercises done`,
    steps: exercises.map((e, i) => ({
      state: i === currentIndex ? 'current' : e.done >= e.total ? 'done' : 'todo',
      fill: e.total ? e.done / e.total : 0,
    })),
    line,
    countdown,
    endedAt,
    sharedId: null,
    idle: now - updatedAt >= IDLE_AFTER_MS,
  };
}

/** Both drafts to one live session: the one touched last wins when both are on the phone. */
export function liveSession(runnerRaw: string | null, gymRaw: string | null, now: number): LiveSession | null {
  const a = runnerLive(runnerRaw, now);
  const b = gymLive(gymRaw, now);
  if (a && b) return a.updatedAt >= b.updatedAt ? a : b;
  return a ?? b;
}

/** The draft a live session lives in, for Discard. */
export function draftKeyFor(kind: LiveSession['kind']): string {
  return kind === 'drills' ? SESSION_DRAFT_KEY : WORKOUT_DRAFT_KEY;
}

/** Elapsed time from milliseconds: "12:41", or "1:12:41" past an hour. */
export function elapsedClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/** How long a session has been open, for "Still training?": "3 h", "1 day", "4 days". */
export function openFor(ms: number): string {
  const h = Math.max(1, Math.floor(ms / 3600000));
  if (h < 24) return `${h} h`;
  const days = Math.floor(h / 24);
  return `${days} day${days === 1 ? '' : 's'}`;
}

/** "started 13 min ago", for the Today card. */
export function startedAgo(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60000));
  if (min < 1) return 'started just now';
  if (min < 60) return `started ${min} min ago`;
  return `started ${openFor(ms)} ago`;
}

/** A row of shared_session_view (00070), only the fields the bar uses. */
export interface TogetherRow {
  display_name: string;
  status: string;
  is_me: boolean;
}

/**
 * The "3 in" chip and the "Cian joined" line from the joined members: the count
 * of everyone in (the player too), shown only when someone else is in, and the
 * first name in now that was not in at the last read. Nobody is named on the
 * first read, and nobody who is only invited or said Not now.
 */
export function together(rows: TogetherRow[], before: string[] | null): { count: number | null; names: string[]; joined: string | null } {
  const inRows = rows.filter((r) => r.status === 'in');
  const names = inRows.filter((r) => !r.is_me).map((r) => r.display_name);
  const joined = before ? (names.find((n) => !before.includes(n)) ?? null) : null;
  return { count: names.length ? inRows.length : null, names, joined };
}
