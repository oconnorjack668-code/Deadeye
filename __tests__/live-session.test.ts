// D13: the live session bar's rules (src/lib/liveSession.ts): the runner's and
// the gym logger's drafts to one live session, and every line the bar can say.
import { describe, it, expect } from 'vitest';
import {
  ENDED_SHOWS_MS,
  IDLE_AFTER_MS,
  elapsedClock,
  gymLive,
  liveSession,
  openFor,
  runnerLive,
  startedAgo,
  together,
} from '@/lib/liveSession';

const NOW = 1_800_000_000_000;
const SHARED = '11111111-2222-4333-8444-555555555555';

const STEPS = [
  { slug: 'court-warm-up', name: 'Court Warm-Up', makes: false, planned: null, warmUp: true },
  { slug: 'five-spot-midrange', name: '5-Spot Midrange', makes: true, planned: 25 },
  { slug: 'partner-minute', name: 'Partner Minute Shooting', makes: true, planned: null },
  { slug: 'cone-weave', name: 'Cone Weave Dribble', makes: false, planned: null },
];

function runner(over: Record<string, unknown> = {}) {
  return JSON.stringify({
    plan: 'five-spot-midrange,partner-minute,cone-weave',
    startedAt: NOW - 12 * 60_000,
    updatedAt: NOW - 60_000,
    index: 1,
    counts: { 'five-spot-midrange': { makes: 8, shots: 12, done: false } },
    title: 'Shooting and finishing',
    steps: STEPS,
    ...over,
  });
}

function gym(over: Record<string, unknown> = {}) {
  const set = (done: boolean) => ({ weight: '60', reps: '5', done, isPR: false });
  return JSON.stringify({
    startedAt: NOW - 25 * 60_000,
    updatedAt: NOW - 30_000,
    workoutDate: '2026-12-07',
    workoutType: 'strength',
    exercises: [
      { key: 'a', name: 'Bench Press', sets: [set(true), set(true), set(true)] },
      { key: 'b', name: 'Squat', sets: [set(true), set(true), set(false), set(false)] },
      { key: 'c', name: 'Row', sets: [set(false)] },
    ],
    ...over,
  });
}

describe('runner draft', () => {
  it('says what to do now, with shots so far against the plan and never a percentage', () => {
    const s = runnerLive(runner(), NOW)!;
    expect(s.title).toBe('Shooting and finishing');
    expect(s.position).toBe('Drill 1 of 3');
    expect(s.line).toEqual({ label: 'Now:', text: '5-Spot Midrange', count: '12/25 shots' });
    expect(s.steps.map((x) => x.state)).toEqual(['done', 'current', 'todo', 'todo']);
    expect(s.steps[1].fill).toBeCloseTo(12 / 25);
    expect(s.href).toBe('/train/session?drills=five-spot-midrange,partner-minute,cone-weave');
    expect(s.idle).toBe(false);
  });

  it('points at the next drill once the current one is done', () => {
    const s = runnerLive(runner({ counts: { 'five-spot-midrange': { shots: 25 } } }), NOW)!;
    expect(s.line).toEqual({ label: 'Next:', text: 'Drill 2 · Partner Minute Shooting' });
    const ticked = runnerLive(runner({ index: 3, counts: { 'cone-weave': { done: true } } }), NOW)!;
    expect(ticked.line.label).toBe('Now:');
  });

  it('says Finish when every drill is done', () => {
    const steps = STEPS.map((x) => (x.slug === 'partner-minute' ? { ...x, planned: 10 } : x));
    const counts = { 'five-spot-midrange': { shots: 25 }, 'partner-minute': { shots: 10 }, 'cone-weave': { done: true } };
    expect(runnerLive(runner({ steps, counts, index: 3 }), NOW)!.line).toEqual({ label: 'All drills done', text: 'Finish' });
  });

  it('counts a timed drill down from when it started, so it is right after the phone sleeps', () => {
    const timer = { slug: 'cone-weave', startedAt: NOW - 42_000, work: 30, rest: 30, rounds: 3 };
    const s = runnerLive(runner({ index: 3, timer }), NOW)!;
    // 42 s in: round 1's 30 s done, 12 s into its 30 s rest
    expect(s.countdown).toEqual({ remaining: 18, total: 30 });
    expect(s.line.text).toBe('Rest · Round 1 of 3 · Cone Weave Dribble');
    const later = runnerLive(runner({ index: 3, timer }), NOW + 30_000)!;
    expect(later.line.text).toBe('Round 2 of 3 · Cone Weave Dribble');
  });

  it('says the time is up for a few minutes after a timer ends while away, then what is next', () => {
    const timer = { slug: 'cone-weave', startedAt: NOW - 60_000, work: 50, rest: 0, rounds: 1 };
    const s = runnerLive(runner({ index: 3, timer }), NOW)!;
    expect(s.countdown).toBeNull();
    expect(s.endedAt).toBe(NOW - 10_000);
    expect(s.line).toEqual({ label: 'Time’s up', text: 'Cone Weave Dribble' });
    const gone = runnerLive(runner({ index: 3, timer }), NOW + ENDED_SHOWS_MS)!;
    expect(gone.endedAt).toBeNull();
    expect(gone.line.label).toBe('Now:');
  });

  it('ignores a timer left from another drill', () => {
    const timer = { slug: 'cone-weave', startedAt: NOW - 5_000, work: 30, rest: 0, rounds: 1 };
    expect(runnerLive(runner({ timer }), NOW)!.countdown).toBeNull();
  });

  it('keeps the train-together link only when it is a real session id', () => {
    expect(runnerLive(runner({ sharedId: SHARED }), NOW)!.href).toContain(`&shared=${SHARED}`);
    const bad = runnerLive(runner({ sharedId: 'x&drills=evil' }), NOW)!;
    expect(bad.sharedId).toBeNull();
    expect(bad.href).not.toContain('evil');
  });

  it('shows no bar for a draft it cannot read, or one from before the bar existed', () => {
    expect(runnerLive(null, NOW)).toBeNull();
    expect(runnerLive('{not json', NOW)).toBeNull();
    expect(runnerLive(runner({ steps: undefined, title: undefined }), NOW)).toBeNull();
    expect(runnerLive(runner({ plan: '<script>' }), NOW)).toBeNull();
  });

  it('asks "Still training?" after 3 hours without a change', () => {
    expect(runnerLive(runner({ updatedAt: NOW - IDLE_AFTER_MS + 1 }), NOW)!.idle).toBe(false);
    expect(runnerLive(runner({ updatedAt: NOW - IDLE_AFTER_MS }), NOW)!.idle).toBe(true);
    // A draft without updatedAt counts from its start
    expect(runnerLive(runner({ updatedAt: undefined, startedAt: NOW - IDLE_AFTER_MS }), NOW)!.idle).toBe(true);
  });
});

describe('gym draft', () => {
  it('names the next set, titled by the workout type', () => {
    const s = gymLive(gym(), NOW)!;
    expect(s.title).toBe('Strength workout');
    expect(s.href).toBe('/workouts/new');
    expect(s.position).toBe('Exercise 2 of 3');
    expect(s.line).toEqual({ label: 'Next:', text: 'Squat · set 3 of 4' });
    expect(s.steps.map((x) => x.state)).toEqual(['done', 'current', 'todo']);
    expect(s.steps[1].fill).toBe(0.5);
  });

  it('counts the rest down after the player leaves the page, then says it is over', () => {
    const resting = gymLive(gym({ restEndsAt: NOW + 45_000, restSeconds: 90 }), NOW)!;
    expect(resting.countdown).toEqual({ remaining: 45, total: 90 });
    expect(resting.line).toEqual({ text: 'Squat, set 3 of 4' });
    const over = gymLive(gym({ restEndsAt: NOW - 1_000 }), NOW)!;
    expect(over.countdown).toBeNull();
    expect(over.line).toEqual({ label: 'Rest over', text: 'Squat, set 3 of 4' });
  });

  it('says Finish when every set is ticked', () => {
    const exercises = [{ name: 'Squat', sets: [{ done: true }] }];
    expect(gymLive(gym({ exercises }), NOW)!.line).toEqual({ label: 'All sets done', text: 'Finish' });
  });

  it('shows no bar for an empty or broken draft', () => {
    expect(gymLive(gym({ exercises: [] }), NOW)).toBeNull();
    expect(gymLive(gym({ exercises: [{ sets: [] }] }), NOW)).toBeNull();
    expect(gymLive('[]', NOW)).toBeNull();
  });
});

describe('one live session', () => {
  it('picks the draft touched last when both are on the phone', () => {
    expect(liveSession(runner({ updatedAt: NOW - 1000 }), gym({ updatedAt: NOW - 5000 }), NOW)!.kind).toBe('drills');
    expect(liveSession(runner({ updatedAt: NOW - 9000 }), gym({ updatedAt: NOW - 5000 }), NOW)!.kind).toBe('gym');
    expect(liveSession(null, null, NOW)).toBeNull();
  });

  it('writes times the way the bar shows them', () => {
    expect(elapsedClock(761_000)).toBe('12:41');
    expect(elapsedClock(4_361_000)).toBe('1:12:41');
    expect(elapsedClock(-5)).toBe('0:00');
    expect(openFor(3 * 3600_000 + 5)).toBe('3 h');
    expect(openFor(26 * 3600_000)).toBe('1 day');
    expect(startedAgo(13 * 60_000 + 10)).toBe('started 13 min ago');
  });
});

describe('training together', () => {
  const me = { display_name: 'Sam', status: 'in', is_me: true };
  const cian = { display_name: 'Cian', status: 'in', is_me: false };
  const aoife = { display_name: 'Aoife', status: 'in', is_me: false };
  const invited = { display_name: 'Rory', status: 'invited', is_me: false };

  it('counts everyone in, and shows no chip when the player is in alone', () => {
    expect(together([me, cian, aoife, invited], null).count).toBe(3);
    expect(together([me, invited], null).count).toBeNull();
  });

  it('names only someone who joined since the last read, never the invited', () => {
    expect(together([me, cian], null).joined).toBeNull();
    expect(together([me, cian, aoife], ['Cian']).joined).toBe('Aoife');
    expect(together([me, cian, invited], ['Cian']).joined).toBeNull();
  });
});
