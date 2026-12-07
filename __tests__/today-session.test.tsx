// D12 part 1: the Today picker (src/components/today/TodaySession.tsx) and the
// session it builds (src/lib/todaySession.ts).
import React from 'react';
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';

const tracked = vi.hoisted(() => [] as string[]);
vi.mock('@/lib/events', async (importActual) => ({
  ...(await importActual<typeof import('@/lib/events')>()),
  track: (name: string) => tracked.push(name),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, onClick, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
      }}
    >
      {children}
    </a>
  ),
}));

import { TodaySession } from '@/components/today/TodaySession';
import { EVENT_NAMES } from '@/lib/events';
import { buildTodaySession, focusFor, parseChoice, startHref, TODAY_CHOICE_KEY } from '@/lib/todaySession';
import type { GenDrill } from '@/lib/generator';

const d = (slug: string, skill: string, minutes = 5, equipment = ['ball', 'hoop'], players = 'solo'): GenDrill => ({
  slug,
  name: slug,
  skill,
  level: 'beginner',
  players,
  equipment,
  duration_minutes: minutes,
});

const DRILLS: GenDrill[] = [
  d('five-spot-midrange', 'shooting'),
  d('bank-shot-series', 'shooting'),
  d('speed-layups', 'finishing'),
  d('weak-hand-layups', 'finishing'),
  d('partner-minute-shooting', 'shooting', 5, ['ball', 'hoop'], 'partner'),
  d('knockout', 'shooting', 5, ['ball', 'hoop'], 'team'),
  d('cone-weave-dribble', 'ball_handling', 5, ['ball', 'cones']),
  d('spider-dribble', 'ball_handling', 5, ['ball']),
  d('pivot-series', 'footwork', 5, ['ball']),
];

beforeEach(() => {
  tracked.length = 0;
  localStorage.clear();
});

describe('buildTodaySession', () => {
  const base = { drills: DRILLS, exercises: [], focus: ['shooting', 'finishing'] as const, level: 'beginner' as const, seed: 7 };

  it('builds a short court session of at most three drills, named for its skills', () => {
    const s = buildTodaySession({ ...base, focus: [...base.focus], choice: { where: 'court_hoop', who: 'solo' } });
    expect(s.kind).toBe('court');
    expect(s.drills.length).toBeGreaterThanOrEqual(2);
    expect(s.drills.length).toBeLessThanOrEqual(3);
    expect(s.drills.every((x) => x.players === 'solo')).toBe(true);
    expect(s.name).toMatch(/^(Shooting|Finishing)/);
    expect(s.note).toBeNull();
    expect(startHref(s)).toBe(`/train/session?drills=${s.drills.map((x) => x.slug).join(',')}`);
  });

  it('with no hoop leaves shooting out, tops up with handles and footwork, and says so', () => {
    for (let seed = 1; seed < 20; seed++) {
      const s = buildTodaySession({ ...base, seed, focus: [...base.focus], choice: { where: 'court_no_hoop', who: 'solo' } });
      expect(s.drills.length).toBeGreaterThanOrEqual(2);
      expect(s.drills.some((x) => x.equipment.includes('hoop'))).toBe(false);
      expect(s.note).toBe('No hoop, so shooting is left out today.');
    }
  });

  it('never gives team drills to a friend, and does give them to a team', () => {
    const seen = { friend: new Set<string>(), team: new Set<string>() };
    for (let seed = 1; seed < 60; seed++) {
      for (const who of ['friend', 'team'] as const) {
        buildTodaySession({ ...base, seed, focus: ['shooting', 'finishing'], choice: { where: 'court_hoop', who } }).drills.forEach((x) => seen[who].add(x.slug));
      }
    }
    expect(seen.friend.has('knockout')).toBe(false);
    expect(seen.team.has('knockout')).toBe(true);
  });

  it('takes focus from setup answers, else shooting and handles', () => {
    expect(focusFor([], ['Shooting Arc & Dip'])).toEqual(['shooting', 'finishing']);
    expect(focusFor(null, null)).toEqual(['shooting', 'ball_handling']);
  });

  it('ignores a stored choice that is not one of the tiles', () => {
    expect(parseChoice('{"where":"moon","who":"team"}')).toEqual({ where: 'court_hoop', who: 'team' });
    expect(parseChoice('not json')).toEqual({ where: 'court_hoop', who: 'solo' });
  });
});

function renderCard() {
  render(<TodaySession drills={DRILLS} exercises={[]} focus={['shooting', 'finishing']} level="beginner" serverSeed={20261207} />);
}

describe('TodaySession card', () => {
  it('opens on At a hoop and Just me, as two named radio groups', () => {
    renderCard();
    const where = screen.getByRole('group', { name: 'Where are you training?' });
    const who = screen.getByRole('group', { name: 'Who is training with you?' });
    expect((within(where).getByRole('radio', { name: /At a hoop/ }) as HTMLInputElement).checked).toBe(true);
    expect((within(who).getByRole('radio', { name: /Just me/ }) as HTMLInputElement).checked).toBe(true);
  });

  it('Start session goes to the drills shown and records the marker', () => {
    renderCard();
    const start = screen.getByRole('link', { name: 'Start session' });
    const rows = within(screen.getByRole('list', { name: "Today's session" })).getAllByRole('listitem');
    // Warm-up plus the drills
    expect(rows[0].textContent).toContain('Warm-up');
    const slugs = new URL(start.getAttribute('href')!, 'http://x').searchParams.get('drills')!.split(',');
    slugs.forEach((slug, i) => expect(rows[i + 1].textContent).toContain(slug));
    fireEvent.click(start);
    expect(tracked).toEqual(['today_session_start_tapped']);
  });

  it('keeps Log shots by hand, with the D6 marker, for the comparison', () => {
    renderCard();
    const log = screen.getByRole('link', { name: 'Log shots by hand' });
    expect(log.getAttribute('href')).toBe('/basketball/new');
    fireEvent.click(log);
    expect(tracked).toEqual(['today_log_tapped']);
  });

  it('No hoop changes the session and is remembered on the device', () => {
    renderCard();
    fireEvent.click(screen.getByRole('radio', { name: /No hoop/ }));
    expect(screen.getByText('No hoop, so shooting is left out today.')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(TODAY_CHOICE_KEY)!)).toEqual({ where: 'court_no_hoop', who: 'solo' });
    expect(screen.getByRole('link', { name: 'Change focus or time' }).getAttribute('href')).toContain('where=court_no_hoop');
  });

  it('Weights room starts the gym logger, not the court', () => {
    render(
      <TodaySession
        drills={DRILLS}
        exercises={[{ name: 'Goblet Squat', primary_muscle: 'quads', equipment: ['kettlebell'] }, { name: 'Push-Up', primary_muscle: 'chest', equipment: ['bodyweight'] }]}
        focus={['shooting']}
        level="beginner"
        serverSeed={1}
      />
    );
    fireEvent.click(screen.getByRole('radio', { name: /Weights room/ }));
    expect(screen.getByRole('link', { name: 'Start session' }).getAttribute('href')).toMatch(/^\/workouts\/new\?exercises=/);
  });

  it('the new marker is in the owner funnel query', () => {
    const sql = readFileSync('docs/funnel-counts.sql', 'utf8');
    for (const name of ['today_session_start_tapped', 'today_log_tapped'] as const) {
      expect(EVENT_NAMES).toContain(name);
      expect(sql).toContain(`'${name}'`);
    }
  });
});

describe('TodaySession while a session is live (D13)', () => {
  it('says Continue session, with no picker and no second Start', () => {
    localStorage.setItem(
      'deadeye-today-session-draft-v1',
      JSON.stringify({
        plan: 'form-shooting',
        startedAt: Date.now() - 13 * 60_000,
        updatedAt: Date.now(),
        index: 0,
        counts: {},
        title: 'Shooting and finishing',
        steps: [{ slug: 'form-shooting', name: 'Form Shooting', makes: true, planned: 50 }],
      })
    );
    renderCard();
    const link = screen.getByRole('link', { name: /Continue session/ });
    expect(link.getAttribute('href')).toBe('/train/session?drills=form-shooting');
    expect(screen.getByText(/Drill 1 of 1 · started 13 min ago/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Start session/ })).toBeNull();
    expect(screen.queryByRole('group', { name: 'Where are you training?' })).toBeNull();
    localStorage.clear();
  });
});
