// src/lib/funnel.ts
// How far the players who joined in a window got: their email and the parent
// gate, set up, the welcome steps, the tracker, and their first three hoops
// sessions. Read at /admin/funnel.
//
// Each step counts players who ever reached it, as a share of those who
// joined. The groups are not one straight line - a player can log shots by
// hand without touching the tracker - so only the main line (joined, set up,
// 1st, 2nd and 3rd session) is used to find where most players stop.
import type { EventName } from '@/lib/events';

export interface FunnelPlayer {
  id: string;
  setupDone: boolean;
  /** Their answer to "Where did you hear about Deadeye?" at sign-up (src/lib/heardFrom.ts), if any */
  heardFrom?: string | null;
  /** Confirmed their email address (auth.users.email_confirmed_at is set) */
  emailConfirmed?: boolean;
  /** Said they are under 16 and no parent has approved yet (age_checks, 00036) */
  waitingForParent?: boolean;
}

export interface FunnelSession {
  user_id: string;
  verified_by_video: boolean;
}

export interface FunnelStep {
  key: string;
  label: string;
  count: number;
}

export interface FunnelGroup {
  title: string;
  steps: FunnelStep[];
}

export interface Funnel {
  joined: number;
  groups: FunnelGroup[];
  /** The step on the main line that loses the most players, if any are lost */
  biggestDrop: { from: string; to: string; lost: number } | null;
  /** Players by where they heard about Deadeye, most joined first; no answer last */
  routes: RouteRow[];
}

export interface RouteRow {
  /** The sign-up answer's value (src/lib/heardFrom.ts), or null for no answer */
  route: string | null;
  joined: number;
  setup: number;
  /** Logged at least one hoops session: the number a route is judged on */
  firstSession: number;
}

/**
 * Events that are not a row here, on purpose: they come after the first
 * session or belong to one feature, and are read with docs/funnel-counts.sql.
 * Every other name in EVENT_NAMES must be a row (__tests__/funnel.test.ts).
 */
export const NOT_FUNNEL_ROWS: readonly EventName[] = [
  'watch_back_played',
  'watch_back_edited',
  'play_opened',
  'play_quiz_done',
  'play_drawn',
  'film_opened',
  'film_done',
  'share_card_shared',
  'first_result_seen',
  'first_result_go_again',
];

const EVENT_STEPS: Array<{ title: string; steps: Array<{ name: EventName; label: string }> }> = [
  {
    title: 'Welcome',
    steps: [
      { name: 'welcome_seen', label: 'Saw the welcome screen' },
      { name: 'welcome_court', label: 'Said they are at a court' },
      { name: 'welcome_later', label: 'Said not right now' },
      { name: 'sample_played', label: 'Played the sample clip' },
      { name: 'sample_finished', label: 'Watched the sample to the end' },
    ],
  },
  {
    // Players with no session yet: which way in they took from Today
    title: 'Today card',
    steps: [
      { name: 'today_log_tapped', label: 'Tapped Log shots' },
      { name: 'today_track_tapped', label: 'Tapped track with the camera' },
      { name: 'today_program_tapped', label: 'Tapped the program link' },
    ],
  },
  {
    title: 'Shot tracker',
    steps: [
      { name: 'video_opened', label: 'Opened the Video AI page' },
      { name: 'tracker_opened', label: 'Opened the tracker' },
      { name: 'tracker_setup', label: 'Picked camera or video, set the rim' },
      { name: 'tracker_started', label: 'Started tracking' },
      { name: 'tracker_finished', label: 'Reached the results' },
    ],
  },
  {
    // After the tracker group: tracker_saved is added to that group (by its title) below
    title: 'Logging shots',
    steps: [
      { name: 'log_opened', label: 'Opened the shot logger' },
      { name: 'log_finish_opened', label: 'Pressed Finish with shots logged' },
    ],
  },
  {
    title: 'Reminders',
    steps: [{ name: 'reminder_set', label: 'Turned reminders on (or changed days with them on)' }],
  },
];

export function buildFunnel(players: FunnelPlayer[], events: Array<{ user_id: string; name: string }>, sessions: FunnelSession[]): Funnel {
  const ids = new Set(players.map((p) => p.id));
  const reached = new Map<string, Set<string>>();
  for (const e of events) {
    if (!ids.has(e.user_id)) continue;
    if (!reached.has(e.name)) reached.set(e.name, new Set());
    reached.get(e.name)!.add(e.user_id);
  }

  const sessionCount = new Map<string, number>();
  const trackedSaved = new Set<string>(reached.get('tracker_saved') ?? []);
  for (const s of sessions) {
    if (!ids.has(s.user_id)) continue;
    sessionCount.set(s.user_id, (sessionCount.get(s.user_id) ?? 0) + 1);
    if (s.verified_by_video) trackedSaved.add(s.user_id);
  }
  const withSessions = (n: number) => [...sessionCount.values()].filter((c) => c >= n).length;

  const main: FunnelStep[] = [
    { key: 'joined', label: 'Joined', count: players.length },
    { key: 'setup', label: 'Finished setup', count: players.filter((p) => p.setupDone).length },
    { key: 'session_1', label: 'Logged a 1st hoops session', count: withSessions(1) },
    { key: 'session_2', label: 'Logged a 2nd', count: withSessions(2) },
    { key: 'session_3', label: 'Logged a 3rd', count: withSessions(3) },
  ];

  let biggestDrop: Funnel['biggestDrop'] = null;
  for (let i = 1; i < main.length; i++) {
    const lost = main[i - 1].count - main[i].count;
    if (lost > 0 && (!biggestDrop || lost > biggestDrop.lost)) {
      biggestDrop = { from: main[i - 1].label, to: main[i].label, lost };
    }
  }

  // Between joining and finishing setup: is the stop before the app (email), at the parent gate, or in setup (S58)
  const beforeSetup: FunnelGroup = {
    title: 'Before setup',
    steps: [
      { key: 'email_confirmed', label: 'Confirmed their email', count: players.filter((p) => p.emailConfirmed).length },
      { key: 'waiting_for_parent', label: 'Under 16, not approved by a parent', count: players.filter((p) => p.waitingForParent).length },
      { key: 'setup_started', label: 'Opened setup', count: reached.get('setup_started')?.size ?? 0 },
    ],
  };

  const eventGroups = EVENT_STEPS.map((g) => ({
    title: g.title,
    steps: g.steps.map((s) => ({ key: s.name, label: s.label, count: reached.get(s.name)?.size ?? 0 })),
  }));
  eventGroups
    .find((g) => g.title === 'Shot tracker')
    ?.steps.push({ key: 'tracker_saved', label: 'Saved a tracked session', count: trackedSaved.size });

  const byRoute = new Map<string | null, RouteRow>();
  for (const p of players) {
    const route = p.heardFrom ?? null;
    const row = byRoute.get(route) ?? { route, joined: 0, setup: 0, firstSession: 0 };
    row.joined += 1;
    if (p.setupDone) row.setup += 1;
    if ((sessionCount.get(p.id) ?? 0) > 0) row.firstSession += 1;
    byRoute.set(route, row);
  }
  const routes = [...byRoute.values()].sort(
    (a, b) => Number(a.route === null) - Number(b.route === null) || b.joined - a.joined || (a.route ?? '').localeCompare(b.route ?? '')
  );

  return {
    joined: players.length,
    routes,
    groups: [
      { title: 'Joining and logging', steps: main },
      beforeSetup,
      ...eventGroups,
    ],
    biggestDrop,
  };
}
