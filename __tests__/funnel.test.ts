// __tests__/funnel.test.ts
import { describe, it, expect } from 'vitest';
import { buildFunnel, NOT_FUNNEL_ROWS } from '@/lib/funnel';
import { EVENT_NAMES } from '@/lib/events';

const players = [
  { id: 'a', setupDone: true },
  { id: 'b', setupDone: true },
  { id: 'c', setupDone: true },
  { id: 'd', setupDone: false },
];

const count = (f: ReturnType<typeof buildFunnel>, key: string) =>
  f.groups.flatMap((g) => g.steps).find((s) => s.key === key)?.count;

describe('buildFunnel', () => {
  it('counts players, not rows, and only players in the window', () => {
    const f = buildFunnel(
      players,
      [
        { user_id: 'a', name: 'tracker_opened' },
        { user_id: 'a', name: 'tracker_opened' }, // a second day
        { user_id: 'b', name: 'tracker_opened' },
        { user_id: 'zz', name: 'tracker_opened' }, // joined before the window
      ],
      []
    );
    expect(f.joined).toBe(4);
    expect(count(f, 'setup')).toBe(3);
    expect(count(f, 'tracker_opened')).toBe(2);
  });

  it('counts 1st, 2nd and 3rd sessions, and a tracked save from either source', () => {
    const f = buildFunnel(
      players,
      [{ user_id: 'c', name: 'tracker_saved' }],
      [
        { user_id: 'a', verified_by_video: false },
        { user_id: 'a', verified_by_video: true },
        { user_id: 'a', verified_by_video: false },
        { user_id: 'b', verified_by_video: false },
        { user_id: 'zz', verified_by_video: true },
      ]
    );
    expect(count(f, 'session_1')).toBe(2);
    expect(count(f, 'session_2')).toBe(1);
    expect(count(f, 'session_3')).toBe(1);
    expect(count(f, 'tracker_saved')).toBe(2); // a from the session, c from the event
  });

  it('counts the welcome answers and the by-hand logger steps by player, not by row (E3)', () => {
    const f = buildFunnel(
      players,
      [
        { user_id: 'a', name: 'welcome_later' },
        { user_id: 'b', name: 'welcome_court' },
        { user_id: 'c', name: 'welcome_later' },
        { user_id: 'a', name: 'log_opened' },
        { user_id: 'a', name: 'log_opened' }, // a second day
        { user_id: 'b', name: 'log_opened' },
        { user_id: 'a', name: 'log_finish_opened' },
        { user_id: 'zz', name: 'log_opened' }, // joined before the window
      ],
      []
    );
    expect(count(f, 'welcome_court')).toBe(1);
    expect(count(f, 'welcome_later')).toBe(2);
    expect(count(f, 'log_opened')).toBe(2);
    expect(count(f, 'log_finish_opened')).toBe(1);
    // The tracker group still carries tracker_saved, whatever groups come before or after it
    expect(f.groups.find((g) => g.title === 'Shot tracker')?.steps.map((s) => s.key)).toContain('tracker_saved');
    expect(f.groups.map((g) => g.title)).toEqual([
      'Joining and logging',
      'Before setup',
      'Welcome',
      'Today card',
      'Shot tracker',
      'Logging shots',
      'Reminders',
    ]);
  });

  it('names the step on the main line that loses the most players', () => {
    const f = buildFunnel(players, [], [{ user_id: 'a', verified_by_video: false }]);
    // 4 joined, 3 set up, 1 logged: setup to 1st session loses 2
    expect(f.biggestDrop).toEqual({ from: 'Finished setup', to: 'Logged a 1st hoops session', lost: 2 });
    expect(buildFunnel([], [], []).biggestDrop).toBeNull();
  });

  it('counts players by where they heard about Deadeye, judged on 1st sessions, no answer last', () => {
    const f = buildFunnel(
      [
        { id: 'a', setupDone: true, heardFrom: 'friend' },
        { id: 'b', setupDone: false, heardFrom: 'friend' },
        { id: 'c', setupDone: true, heardFrom: null },
        { id: 'd', setupDone: true, heardFrom: 'tiktok' },
        { id: 'e', setupDone: true },
      ],
      [],
      [
        { user_id: 'a', verified_by_video: false },
        { user_id: 'a', verified_by_video: false },
        { user_id: 'c', verified_by_video: false },
      ]
    );
    expect(f.routes).toEqual([
      { route: 'friend', joined: 2, setup: 1, firstSession: 1 },
      { route: 'tiktok', joined: 1, setup: 1, firstSession: 0 },
      { route: null, joined: 2, setup: 2, firstSession: 1 },
    ]);
  });

  // S58: 33 joined and none finished setup. These three tell the email step, the parent gate and setup apart
  it('counts who confirmed their email, who waits for a parent and who opened setup, before Finished setup', () => {
    const f = buildFunnel(
      [
        { id: 'a', setupDone: true, emailConfirmed: true },
        { id: 'b', setupDone: false, emailConfirmed: true, waitingForParent: true },
        { id: 'c', setupDone: false, emailConfirmed: false },
        { id: 'd', setupDone: false },
      ],
      [
        { user_id: 'a', name: 'setup_started' },
        { user_id: 'b', name: 'setup_started' },
        { user_id: 'b', name: 'setup_started' }, // a second day
        { user_id: 'zz', name: 'setup_started' }, // joined before the window
      ],
      []
    );
    const before = f.groups.find((g) => g.title === 'Before setup');
    expect(before?.steps.map((s) => [s.label, s.count])).toEqual([
      ['Confirmed their email', 2],
      ['Under 16, not approved by a parent', 1],
      ['Opened setup', 2],
    ]);
    // The main line, and so the biggest drop, is unchanged
    expect(f.groups[0].steps.map((s) => s.key)).toEqual(['joined', 'setup', 'session_1', 'session_2', 'session_3']);
  });

  // An event nobody lists is recorded but never read (setup_started was, from D4 to S58)
  it('shows every recorded event as a funnel row, or lists it in NOT_FUNNEL_ROWS', () => {
    const rows = new Set(buildFunnel(players, [], []).groups.flatMap((g) => g.steps.map((s) => s.key)));
    const unread = EVENT_NAMES.filter((name) => !rows.has(name) && !NOT_FUNNEL_ROWS.includes(name));
    expect(unread).toEqual([]);
    // A name is one or the other, not both
    expect(NOT_FUNNEL_ROWS.filter((name) => rows.has(name))).toEqual([]);
  });
});
