// src/lib/todaySession.ts
// The session the Today card offers (D12, docs/agent-os/design/2026-12-07-today-session.md):
// two answers from the player (where, who with) and everything else from what
// the app already knows, so a new player gets a session and one Start without
// meeting the Workout Builder's eight chips.
import { recommendedProgramGoal } from '@/lib/recommend';
import {
  generateWorkout,
  type Focus,
  type GenDrill,
  type GenExercise,
  type GeneratedWorkout,
  type Group,
  type Level,
  type Location,
} from '@/lib/generator';

export const TODAY_MINUTES = 20;
/** At most this many drills after the warm-up: a first session should look doable. */
export const TODAY_MAX_DRILLS = 3;
/** Where and Who with, kept on this device only (never sent anywhere). */
export const TODAY_CHOICE_KEY = 'deadeye-today-choice-v1';

export interface TodayChoice {
  where: Location;
  who: Group;
}

export const DEFAULT_CHOICE: TodayChoice = { where: 'court_hoop', who: 'solo' };

const LOCATIONS: readonly Location[] = ['court_hoop', 'court_no_hoop', 'gym'];
const GROUPS: readonly Group[] = ['solo', 'friend', 'team'];

/** A stored choice, or the default when it is missing or not one of ours. */
export function parseChoice(raw: string | null): TodayChoice {
  try {
    const v = raw ? (JSON.parse(raw) as Partial<TodayChoice>) : null;
    return {
      where: LOCATIONS.includes(v?.where as Location) ? (v!.where as Location) : DEFAULT_CHOICE.where,
      who: GROUPS.includes(v?.who as Group) ? (v!.who as Group) : DEFAULT_CHOICE.who,
    };
  } catch {
    return DEFAULT_CHOICE;
  }
}

/** Program goal (from onboarding, via recommendedProgramGoal) to two court skills. */
const GOAL_FOCUS: Record<string, [Focus, Focus]> = {
  shooting: ['shooting', 'finishing'],
  finishing: ['finishing', 'shooting'],
  ball_handling: ['ball_handling', 'footwork'],
  athleticism: ['footwork', 'defense'],
  vertical: ['finishing', 'footwork'],
};
export const DEFAULT_FOCUS: [Focus, Focus] = ['shooting', 'ball_handling'];

/** The two skills today's session works on, from what the player said in setup. */
export function focusFor(goals: string[] | null | undefined, focusAreas: string[] | null | undefined): Focus[] {
  const goal = recommendedProgramGoal(goals, focusAreas);
  return [...((goal && GOAL_FOCUS[goal]) || DEFAULT_FOCUS)];
}

/** Profile playing_level to the generator's level, as the Workout Builder reads it. */
export function levelFor(playingLevel: string | null | undefined): Level {
  if (playingLevel === 'beginner') return 'beginner';
  if (playingLevel === 'advanced' || playingLevel === 'elite' || playingLevel === 'college_pro') return 'advanced';
  return 'intermediate';
}

const SKILL_WORDS: Partial<Record<Focus, string>> = {
  shooting: 'shooting',
  finishing: 'finishing',
  ball_handling: 'handles',
  footwork: 'footwork',
  defense: 'defense',
  conditioning: 'conditioning',
  strength: 'strength',
  athleticism: 'explosiveness',
};

function sentence(words: string[]): string {
  const text = words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : words[0] || 'Training';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** A session's name from its first two skills: "Shooting and finishing". */
export function sessionName(skills: string[]): string {
  const unique = skills.filter((s, i) => skills.indexOf(s) === i).slice(0, 2);
  return sentence(unique.map((f) => SKILL_WORDS[f as Focus] || f.replace(/_/g, ' ')));
}

/** Skills a court with no hoop cannot train: every drill for them needs a rim. */
const NEEDS_A_HOOP: readonly Focus[] = ['shooting', 'finishing'];

export interface TodaySession {
  kind: 'court' | 'gym';
  /** "Shooting and finishing" */
  name: string;
  focus: Focus[];
  warmupMinutes: number;
  drills: GenDrill[];
  exercises: GeneratedWorkout['exercises'];
  totalMinutes: number;
  /** Shown under the count when No hoop took shooting out */
  note: string | null;
}

export interface TodayInput {
  drills: GenDrill[];
  exercises: GenExercise[];
  focus: Focus[];
  level: Level;
  choice: TodayChoice;
  seed: number;
}

/**
 * Builds today's session. Court: the player's two skills at their level, for
 * their group, 20 minutes, at most three drills. No hoop drops the skills that
 * need a rim and tops up with handles and footwork. Weights room: a strength
 * session for the gym logger.
 */
export function buildTodaySession({ drills, exercises, focus, level, choice, seed }: TodayInput): TodaySession {
  const base = { minutes: TODAY_MINUTES, level, group: choice.who, seed, location: choice.where };

  if (choice.where === 'gym') {
    const w = generateWorkout([], exercises, { ...base, focus: ['strength'] });
    return { kind: 'gym', name: 'Strength', focus: ['strength'], warmupMinutes: w.warmupMinutes, drills: [], exercises: w.exercises, totalMinutes: w.totalMinutes, note: null };
  }

  let court: Focus[] = focus.filter((f) => f !== 'strength' && f !== 'athleticism');
  if (court.length === 0) court = [...DEFAULT_FOCUS];
  let note: string | null = null;
  if (choice.where === 'court_no_hoop') {
    const kept = court.filter((f) => !NEEDS_A_HOOP.includes(f));
    if (kept.length < court.length) note = 'No hoop, so shooting is left out today.';
    court = kept;
  }

  const run = (f: Focus[]) => {
    const w = generateWorkout(drills, [], { ...base, focus: f });
    return { ...w, drills: w.drills.slice(0, TODAY_MAX_DRILLS) };
  };
  let w = run(court);
  if (w.drills.length < 2) {
    for (const extra of ['ball_handling', 'footwork'] as const) if (!court.includes(extra)) court.push(extra);
    w = run(court);
  }
  // The name follows the drills actually picked, so it never promises a skill that is not there
  const skills = court.filter((f) => w.drills.some((d) => d.skill === f));
  const totalMinutes = w.warmupMinutes + w.drills.reduce((n, d) => n + d.duration_minutes, 0);
  return {
    kind: 'court',
    name: sessionName(skills.length ? skills : court),
    focus: court,
    warmupMinutes: w.warmupMinutes,
    drills: w.drills,
    exercises: [],
    totalMinutes,
    note,
  };
}

/**
 * The session an invite fixed (part 4): once invites are out, the host trains
 * the plan the invitees got, not whatever Swap drills shows next.
 */
export function sessionFromPlan(base: TodaySession, slugs: string[], library: GenDrill[]): TodaySession {
  const drills = slugs.map((s) => library.find((d) => d.slug === s)).filter((d): d is GenDrill => !!d);
  if (!drills.length) return base;
  return {
    ...base,
    name: sessionName(drills.map((d) => d.skill)),
    drills,
    totalMinutes: base.warmupMinutes + drills.reduce((n, d) => n + d.duration_minutes, 0),
    note: null,
  };
}

/** Where Start goes: the session runner (train/session) for court drills, the gym logger for the weights room. */
export function startHref(s: TodaySession): string | null {
  if (s.kind === 'gym') {
    if (!s.exercises.length) return null;
    return `/workouts/new?exercises=${encodeURIComponent(s.exercises.map((e) => `${e.name}~${e.sets}`).join('|'))}`;
  }
  if (!s.drills.length) return null;
  return `/train/session?drills=${s.drills.map((d) => d.slug).join(',')}`;
}

/** "Change focus or time": the Workout Builder, opened on the same choices. */
export function builderHref(s: TodaySession, choice: TodayChoice): string {
  const q = new URLSearchParams({ where: choice.where, who: choice.who, focus: s.focus.join(',') });
  return `/train/generate?${q.toString()}`;
}
