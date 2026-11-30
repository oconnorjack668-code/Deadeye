// src/lib/agentCounts.ts
// The weekly counts file the Agent OS reads (docs/agent-os/data/), written by
// api/cron/agent-counts every Monday so the founder no longer pastes it.
// Counts only: no names, emails, ids or report text ever go in it.
import type { Funnel, RouteRow } from '@/lib/funnel';
import { heardFromLabel } from '@/lib/heardFrom';
import { clubById } from '@/lib/clubs';
import { LEAGUE_NOT_LISTED } from '@/lib/leagues';

/** A club is named in counts only with this many players or more, so no child can be picked out */
export const CLUB_COUNT_MIN = 5;

export interface ReportCounts {
  /** Problem reports players sent in the last 7 days */
  reportsNew: number;
  /** Problem reports not marked resolved */
  reportsOpen: number;
  /** Crash reports not marked resolved */
  crashesOpen: number;
}

/** How clubs use Deadeye, for club-growth. Owner and test accounts are left out. */
export interface ClubCounts {
  coaches: number;
  teams: number;
  playersOnTeams: number;
  assignmentsThisWeek: number;
  /** Players who picked a home club (00051) */
  playersWithClub: number;
  /** Home clubs with CLUB_COUNT_MIN players or more, biggest first */
  bigClubs: Array<{ name: string; players: number }>;
  /** "My club is not listed" suggestions waiting for the founder */
  suggestionsOpen: number;
  /** Teams whose coach picked a league from the list (00052) */
  teamsWithLeague: number;
  /** Teams whose coach said their league is not in the list */
  teamsLeagueNotListed: number;
  /** Clubs with a live board (00053): at least one approved team */
  clubBoards: number;
  /** Teams on a club board */
  teamsOnBoards: number;
  /** Teams waiting for the founder to approve them onto a board */
  boardRequests: number;
  /** Club board notices posted in the last 7 days */
  noticesThisWeek: number;
}

export interface ClubRows {
  coachProfiles: Array<{ user_id: string }>;
  teams: Array<{ id: string; created_by: string | null }>;
  members: Array<{ team_id: string; user_id: string; role: string }>;
  assignmentsThisWeek: Array<{ team_id: string; created_by: string | null }>;
  playerClubs?: Array<{ user_id: string; club_id: string }>;
  suggestionsOpen?: number;
  teamLeagues?: Array<{ id: string; league_id: string | null }>;
  boardLinks?: Array<{ team_id: string; club_id: string; status: string }>;
  noticesThisWeek?: number;
}

export function clubCounts(rows: ClubRows, excluded: Set<string>): ClubCounts {
  const realTeams = new Set(rows.teams.filter((t) => !t.created_by || !excluded.has(t.created_by)).map((t) => t.id));
  const players = new Set(
    rows.members.filter((m) => m.role === 'player' && realTeams.has(m.team_id) && !excluded.has(m.user_id)).map((m) => m.user_id)
  );
  return {
    coaches: rows.coachProfiles.filter((c) => !excluded.has(c.user_id)).length,
    teams: realTeams.size,
    playersOnTeams: players.size,
    assignmentsThisWeek: rows.assignmentsThisWeek.filter((a) => realTeams.has(a.team_id) && !(a.created_by && excluded.has(a.created_by))).length,
    ...homeClubCounts(rows.playerClubs ?? [], excluded),
    suggestionsOpen: rows.suggestionsOpen ?? 0,
    ...leagueCounts((rows.teamLeagues ?? []).filter((t) => realTeams.has(t.id))),
    ...boardCounts((rows.boardLinks ?? []).filter((l) => realTeams.has(l.team_id))),
    noticesThisWeek: rows.noticesThisWeek ?? 0,
  };
}

function boardCounts(links: Array<{ club_id: string; status: string }>) {
  const live = links.filter((l) => l.status === 'approved');
  return {
    clubBoards: new Set(live.map((l) => l.club_id)).size,
    teamsOnBoards: live.length,
    boardRequests: links.filter((l) => l.status === 'pending').length,
  };
}

function leagueCounts(teams: Array<{ league_id: string | null }>) {
  return {
    teamsWithLeague: teams.filter((t) => t.league_id && t.league_id !== LEAGUE_NOT_LISTED).length,
    teamsLeagueNotListed: teams.filter((t) => t.league_id === LEAGUE_NOT_LISTED).length,
  };
}

function homeClubCounts(rows: Array<{ user_id: string; club_id: string }>, excluded: Set<string>) {
  const real = rows.filter((r) => !excluded.has(r.user_id));
  const perClub = new Map<string, number>();
  for (const r of real) perClub.set(r.club_id, (perClub.get(r.club_id) ?? 0) + 1);
  const bigClubs = [...perClub]
    .filter(([, n]) => n >= CLUB_COUNT_MIN)
    .map(([id, players]) => ({ name: clubById(id)?.name ?? id, players }))
    .sort((a, b) => b.players - a.players || a.name.localeCompare(b.name, 'en'));
  return { playersWithClub: real.length, bigClubs };
}

/**
 * The counts file sits in a public repo: an answer only a few players gave
 * could point to who they are (five friends get the E0 message), so smaller
 * answers are added together (safety review, 2026-11-13). All-time numbers
 * only: a 7-day column would show 1 to 4 new players for an answer, so the
 * weekly split stays on /admin/funnel (re-review N1).
 */
export const ROUTE_GROUP_MIN = 5;

interface PublicRouteRow {
  label: string;
  joined: number;
  firstSession: number;
}

export function publicRoutes(everyone: RouteRow[]): PublicRouteRow[] {
  const rows: PublicRouteRow[] = [];
  const small: PublicRouteRow = { label: `Other answers (under ${ROUTE_GROUP_MIN} each)`, joined: 0, firstSession: 0 };
  let none: PublicRouteRow | null = null;
  for (const r of everyone) {
    const row = { label: heardFromLabel(r.route), joined: r.joined, firstSession: r.firstSession };
    if (r.route === null) none = row;
    else if (r.joined >= ROUTE_GROUP_MIN) rows.push(row);
    else {
      small.joined += row.joined;
      small.firstSession += row.firstSession;
    }
  }
  if (small.joined > 0) rows.push(small);
  if (none) rows.push(none);
  return rows;
}

function pct(count: number, of: number): string {
  return of > 0 ? ` (${Math.round((count / of) * 100)}%)` : '';
}

/**
 * The funnel tables follow the same rule as the answers (safety review of E6,
 * 2026-11-16): a step reached by 1 to 4 players reads "under 5", with no
 * percentage that would give the number back, and when fewer than 5 joined in
 * the 7 days that column has no split at all. The player counts under Clubs
 * follow it too. Exact numbers stay on /admin/funnel.
 */
const isSmall = (n: number) => n > 0 && n < ROUTE_GROUP_MIN;

/** A count for the public file: 1 to 4 reads "under 5"; 0 stays 0, as nobody can be picked out of it */
function publicCount(n: number): string {
  return isSmall(n) ? `under ${ROUTE_GROUP_MIN}` : String(n);
}

function funnelCell(count: number, joined: number): string {
  return isSmall(count) ? publicCount(count) : `${count}${pct(count, joined)}`;
}

/** The Before setup row (src/lib/funnel.ts) that only the 7-day column shows */
const WAITING_FOR_PARENT = 'waiting_for_parent';

/** The step count on the main line with this label, to tell if the biggest drop would give a small one away */
function mainCount(f: Funnel, label: string): number {
  return f.groups[0]?.steps.find((s) => s.label === label)?.count ?? 0;
}

export function countsFile(date: string, everyone: Funnel, week: Funnel, reports: ReportCounts, clubs?: ClubCounts): string {
  const lines = [
    `# Funnel, ${date}`,
    '',
    'Written by the weekly counts job (`api/cron/agent-counts`) from the same',
    'numbers as `/admin/funnel`, owner and test accounts left out. Percentages',
    'are of players who joined in the window. Counts only. This file is public,',
    `so a step reached by 1 to ${ROUTE_GROUP_MIN - 1} players shows as "under ${ROUTE_GROUP_MIN}", and when fewer than`,
    `${ROUTE_GROUP_MIN} joined in the 7 days that column is not split by step;`,
    '`/admin/funnel` has the exact numbers.',
  ];
  // Fewer than 5 new players: any 7-day step count could point to one of them
  const weekHidden = isSmall(week.joined);
  everyone.groups.forEach((group, g) => {
    lines.push('', `## ${group.title}`, '', '| Step | Everyone | Joined in 7 days |', '| --- | --- | --- |');
    group.steps.forEach((step, i) => {
      const w = week.groups[g]?.steps[i]?.count ?? 0;
      const weekCell = !weekHidden ? funnelCell(w, week.joined) : step.key === 'joined' ? `under ${ROUTE_GROUP_MIN}` : '-';
      // Everyone minus the 7 days would give back a small count of older under-16s with no approval (safety review of S58)
      const everyoneCell = step.key === WAITING_FOR_PARENT ? '-' : funnelCell(step.count, everyone.joined);
      lines.push(`| ${step.label} | ${everyoneCell} | ${weekCell} |`);
    });
    if (group.steps.some((s) => s.key === WAITING_FOR_PARENT)) {
      lines.push('', 'Waiting for a parent is shown for the 7 days only; `/admin/funnel` has the rest.');
    }
  });
  lines.push(
    '',
    '## Where they heard about Deadeye',
    '',
    'The optional question at sign-up (asked from 2026-11-13; older players',
    'show as "Didn\'t say"). Judge a route on 1st sessions; under about 30',
    'players it is a hint. This file is public, so answers with fewer than',
    `${ROUTE_GROUP_MIN} players joined are added together, any count of 1 to ${ROUTE_GROUP_MIN - 1} reads`,
    `"under ${ROUTE_GROUP_MIN}", and only all-time numbers are shown; \`/admin/funnel\` has every`,
    'answer and the 7-day split.',
    '',
    '| Answer | Joined | 1st session |',
    '| --- | --- | --- |'
  );
  for (const r of publicRoutes(everyone.routes)) {
    lines.push(`| ${r.label} | ${publicCount(r.joined)} | ${publicCount(r.firstSession)} |`);
  }
  lines.push('');
  if (everyone.biggestDrop) {
    const { from, to, lost } = everyone.biggestDrop;
    // "27 to 3, 24 lost" would give back a step shown as under 5
    const hideLost = [mainCount(everyone, from), mainCount(everyone, to), lost].some(isSmall);
    lines.push(`Biggest drop (everyone): ${from} to ${to}${hideLost ? '' : `, ${lost} lost`}.`, '');
  }
  if (clubs) {
    lines.push(
      '## Clubs',
      '',
      `- Coaches set up: ${clubs.coaches}`,
      `- Teams: ${clubs.teams}`,
      `- Players on a team: ${publicCount(clubs.playersOnTeams)}`,
      `- Assignments posted in the last 7 days: ${clubs.assignmentsThisWeek}`,
      `- Players who picked a home club: ${publicCount(clubs.playersWithClub)}`,
      `- Clubs with ${CLUB_COUNT_MIN} or more players: ${
        clubs.bigClubs.length ? clubs.bigClubs.map((c) => `${c.name} (${c.players})`).join(', ') : 'none yet'
      }`,
      `- "Club not listed" suggestions waiting: ${clubs.suggestionsOpen}`,
      `- Teams with a league picked: ${clubs.teamsWithLeague}`,
      `- Teams whose league is not in the list: ${clubs.teamsLeagueNotListed}`,
      `- Club boards: ${clubs.clubBoards} (${clubs.teamsOnBoards} teams on them, ${clubs.boardRequests} waiting for approval)`,
      `- Club board notices posted in the last 7 days: ${clubs.noticesThisWeek}`,
      ''
    );
  }
  lines.push(
    '## Problems',
    '',
    `- Problem reports in the last 7 days: ${reports.reportsNew}`,
    `- Problem reports open: ${reports.reportsOpen}`,
    `- Crash reports open: ${reports.crashesOpen}`,
    '',
    'Report text is not in this file. For support-triage, the founder copies',
    'it from Owner tools → Player reports → "Copy for the agents", which takes',
    'out names and contact details.',
    ''
  );
  return lines.join('\n');
}

/**
 * Vercel Cron runs in UTC, so the job is scheduled at 07:30 and 08:30 UTC on
 * Mondays and only works on the run that is 08:30 in Ireland: 07:30 UTC in
 * summer time, 08:30 UTC in winter. The other run does nothing.
 */
export function isIrishRunHour(now: Date): boolean {
  const hour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Dublin', hour: '2-digit', hourCycle: 'h23' }).format(now);
  return hour === '08';
}

/** The file's date and path: the Monday it runs, in Irish time */
export function countsPath(now: Date): { date: string; path: string } {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Dublin' }).format(now);
  return { date, path: `docs/agent-os/data/${date}-funnel.md` };
}
