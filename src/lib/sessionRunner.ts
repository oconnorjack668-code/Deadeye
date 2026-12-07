// src/lib/sessionRunner.ts
// The rules of the Today session runner (train/session, D12), kept pure so they
// are tested without a page: which drills a link may open, the makes and shots
// boxes, the shots a drill plans for, the draft kept on the phone, and the save
// the runner hands to saveBasketballSession (zone all-around: the runner does
// not know the spot; the per-spot logger stays for the shot chart).
import { sessionCategoryForSkill } from '@/lib/drills';
import type { BasketballSavePayload } from '@/lib/offline';
import type { RunnerTimer } from '@/lib/liveSession';

/** Drills a session link may name, after the warm-up. */
export const MAX_SESSION_DRILLS = 6;
export const SESSION_DRAFT_KEY = 'deadeye-today-session-draft-v1';
const SLUG = /^[a-z0-9-]{1,60}$/;

/** The slugs in `?drills=`, in order, without repeats or anything that is not a slug. */
export function parseSlugs(raw: string | null | undefined): string[] {
  const out: string[] = [];
  for (const s of (raw || '').split(',')) {
    const slug = s.trim();
    if (SLUG.test(slug) && !out.includes(slug)) out.push(slug);
  }
  return out.slice(0, MAX_SESSION_DRILLS);
}

export interface RunnerDrill {
  slug: string;
  name: string;
  skill: string;
  level: string;
  players: string;
  reps: string;
  duration_minutes: number;
  coaching_cues: string[];
  tracks_makes: boolean;
}

export interface StepCount {
  makes: number;
  shots: number;
  /** "I did this drill", for drills without makes */
  done: boolean;
}

export const EMPTY_COUNT: StepCount = { makes: 0, shots: 0, done: false };
const MAX_SHOTS = 500;

/**
 * One tap on a minus or plus. A make is also a shot, so adding a make past the
 * shots adds a shot; taking shots below the makes takes the makes down too.
 * Makes are never above shots, and nothing goes below 0.
 */
export function adjust(c: StepCount, field: 'makes' | 'shots', delta: number): StepCount {
  if (field === 'makes') {
    const makes = Math.min(MAX_SHOTS, Math.max(0, c.makes + delta));
    return { ...c, makes, shots: Math.max(c.shots, makes) };
  }
  const shots = Math.min(MAX_SHOTS, Math.max(0, c.shots + delta));
  return { ...c, shots, makes: Math.min(c.makes, shots) };
}

/**
 * Shots a drill plans for, when its reps count shots: "5 spots x 10 shots" is
 * 50, "3 x 25 shots" is 75. Null when reps count makes, time or points, where
 * a plan of shots would be a guess.
 */
export function plannedShots(reps: string): number | null {
  const text = reps.replace(/×/g, 'x');
  const product = text.match(/(\d+)\s*(?:[a-z ]*?)\s*x\s*(\d+)\s*shots?\b/i);
  if (product) return Number(product[1]) * Number(product[2]);
  const plain = text.match(/^\s*(\d+)\s*shots?\b/i);
  return plain ? Number(plain[1]) : null;
}

/** A drill counts as done when it has shots logged, or the player ticked it. */
export function isDone(d: RunnerDrill, c: StepCount | undefined): boolean {
  if (!c) return false;
  return d.tracks_makes ? c.shots > 0 : c.done;
}

export interface SessionDraft {
  /** The slugs this draft is for, joined: a draft for another session is ignored */
  plan: string;
  startedAt: number;
  index: number;
  counts: Record<string, StepCount>;
  /** A drill timer running on the current drill (D13), so it carries on after the player leaves */
  timer?: RunnerTimer;
}

/** A stored draft, if it is for this plan and well formed. */
export function readDraft(raw: string | null, plan: string): SessionDraft | null {
  try {
    const d = raw ? (JSON.parse(raw) as SessionDraft) : null;
    if (!d || d.plan !== plan || typeof d.startedAt !== 'number' || typeof d.index !== 'number' || typeof d.counts !== 'object') return null;
    const counts: Record<string, StepCount> = {};
    for (const [slug, c] of Object.entries(d.counts || {})) {
      const shots = Math.max(0, Math.min(MAX_SHOTS, Math.floor(Number(c?.shots) || 0)));
      counts[slug] = { shots, makes: Math.max(0, Math.min(shots, Math.floor(Number(c?.makes) || 0))), done: c?.done === true };
    }
    const t = d.timer;
    const timer =
      t && typeof t.slug === 'string' && [t.startedAt, t.work, t.rest, t.rounds].every((n) => typeof n === 'number' && Number.isFinite(n))
        ? { slug: t.slug, startedAt: t.startedAt, work: t.work, rest: t.rest, rounds: t.rounds }
        : undefined;
    return { plan, startedAt: d.startedAt, index: Math.max(0, Math.floor(d.index)), counts, ...(timer ? { timer } : {}) };
  } catch {
    return null;
  }
}

/** Shooting when every drill done is a shooting drill, otherwise skills. */
export function sessionTypeFor(drills: RunnerDrill[]): 'shooting' | 'skills' {
  return drills.length > 0 && drills.every((d) => sessionCategoryForSkill(d.skill) === 'shooting') ? 'shooting' : 'skills';
}

/** The drills to save: those done, makes drills with their totals at all-around. */
export function payloadDrills(drills: RunnerDrill[], counts: Record<string, StepCount>): BasketballSavePayload['drills'] {
  return drills
    .filter((d) => isDone(d, counts[d.slug]))
    .map((d) => {
      const c = counts[d.slug];
      return {
        name: d.name,
        category: sessionCategoryForSkill(d.skill) as BasketballSavePayload['drills'][number]['category'],
        minutes: d.tracks_makes ? null : d.duration_minutes,
        zones: d.tracks_makes ? [{ zone: 'all-around' as const, makes: c.makes, attempts: c.shots }] : [],
      };
    });
}

/** "Ask the coach about this drill": the question, ready in the box, never sent for the player. */
export function coachQuestionHref(d: Pick<RunnerDrill, 'name' | 'reps'>): string {
  const q = `How do I get better at the ${d.name} drill (${d.reps})? What should I focus on?`;
  return `/ai-coach/chat?q=${encodeURIComponent(q)}`;
}
