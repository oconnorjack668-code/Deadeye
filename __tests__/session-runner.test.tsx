// D12 part 2: the Today session runner (train/session) and its rules
// (src/lib/sessionRunner.ts), and the chrome it hides.
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const pushed = vi.hoisted(() => [] as string[]);
const saves = vi.hoisted(() => [] as unknown[]);
const router = vi.hoisted(() => ({ push: (h: string) => pushed.push(h), refresh: () => undefined }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({}) }));
vi.mock('@/lib/offline', async (importActual) => ({
  ...(await importActual<typeof import('@/lib/offline')>()),
  getUserIdForSave: async () => 'user-1',
  saveBasketballSession: async (_s: unknown, _u: string, payload: unknown) => {
    saves.push(payload);
    return {};
  },
}));

import { SessionRunner } from '@/app/(app)/train/session/SessionRunner';
import { hidesAppChrome } from '@/components/layout/BottomNav';
import {
  adjust,
  coachQuestionHref,
  parseSlugs,
  payloadDrills,
  plannedShots,
  readDraft,
  SESSION_DRAFT_KEY,
  type RunnerDrill,
} from '@/lib/sessionRunner';

const drill = (slug: string, skill: string, tracks: boolean, reps = '5 spots x 10 shots'): RunnerDrill => ({
  slug,
  name: slug.replace(/-/g, ' '),
  skill,
  level: 'beginner',
  players: 'solo',
  reps,
  duration_minutes: 5,
  coaching_cues: ['Cue one', 'Cue two', 'Cue three', 'Cue four'],
  tracks_makes: tracks,
});

const WARM = drill('court-warm-up', 'warm_up', false, 'Once through, easy to fast');
const MID = drill('five-spot-midrange', 'shooting', true);
const SPIDER = drill('spider-dribble', 'ball_handling', false, '3 x 30 seconds');

beforeEach(() => {
  // jsdom has no scrolling
  window.scrollTo = (() => undefined) as typeof window.scrollTo;
  pushed.length = 0;
  saves.length = 0;
  localStorage.clear();
});

describe('session rules', () => {
  it('keeps makes at or under shots, and nothing below 0', () => {
    const zero = { makes: 0, shots: 0, done: false };
    expect(adjust(zero, 'makes', 1)).toEqual({ makes: 1, shots: 1, done: false });
    expect(adjust({ makes: 3, shots: 3, done: false }, 'shots', -1)).toEqual({ makes: 2, shots: 2, done: false });
    expect(adjust(zero, 'shots', -1)).toEqual(zero);
  });

  it('reads planned shots only when the reps count shots', () => {
    expect(plannedShots('5 spots x 10 shots')).toBe(50);
    expect(plannedShots('3 x 25 shots')).toBe(75);
    expect(plannedShots('5 spots x 5 makes')).toBeNull();
    expect(plannedShots('3 x 30 seconds')).toBeNull();
  });

  it('takes only real slugs from the address, at most six', () => {
    expect(parseSlugs('a-b, a-b,<script>,c,d,e,f,g,h')).toEqual(['a-b', 'c', 'd', 'e', 'f', 'g']);
  });

  it('saves makes drills at all-around and ticked drills by minutes, skipping the rest', () => {
    const out = payloadDrills([MID, SPIDER, drill('bank-shot-series', 'shooting', true)], {
      'five-spot-midrange': { makes: 18, shots: 25, done: false },
      'spider-dribble': { makes: 0, shots: 0, done: true },
    });
    expect(out).toEqual([
      { name: 'five spot midrange', category: 'shooting', minutes: null, zones: [{ zone: 'all-around', makes: 18, attempts: 25 }] },
      { name: 'spider dribble', category: 'ball-handling', minutes: 5, zones: [] },
    ]);
  });

  it('ignores a draft for another plan, and repairs a bad one', () => {
    expect(readDraft(JSON.stringify({ plan: 'x', startedAt: 1, index: 0, counts: {} }), 'y')).toBeNull();
    const d = readDraft(JSON.stringify({ plan: 'y', startedAt: 1, index: 2, counts: { a: { makes: 9, shots: 4 } } }), 'y');
    expect(d?.counts.a).toEqual({ makes: 4, shots: 4, done: false });
  });

  it('puts the coach question in the box, never sends it', () => {
    const href = coachQuestionHref(MID);
    expect(href.startsWith('/ai-coach/chat?q=')).toBe(true);
    expect(decodeURIComponent(href.split('q=')[1])).toContain('five spot midrange');
  });

  it('hides the tab bar on the runner and its finished screen only', () => {
    expect(hidesAppChrome('/train/session')).toBe(true);
    expect(hidesAppChrome('/train/session/done')).toBe(true);
    expect(hidesAppChrome('/train/generate')).toBe(false);
  });
});

describe('SessionRunner', () => {
  function renderRunner(coachOn = true) {
    render(<SessionRunner title="Shooting and handles" warmUp={WARM} drills={[MID, SPIDER]} coachOn={coachOn} />);
  }

  it('starts on the warm-up, then counts makes and shots on a makes drill', () => {
    renderRunner();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('court warm up');
    fireEvent.click(screen.getByRole('button', { name: /Start drill 1/ }));
    expect(screen.getByText('Drill 1 of 2')).toBeTruthy();
    // Three cues, not four
    expect(screen.queryByText('Cue four')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'One more: makes' }));
    expect(screen.getByRole('status', { name: 'Makes' }).textContent).toBe('1');
    expect(screen.getByRole('status', { name: 'Shots taken' }).textContent).toBe('1');
    fireEvent.click(screen.getByRole('button', { name: 'Set shots to 50' }));
    expect(screen.getByRole('status', { name: 'Shots taken' }).textContent).toBe('50');
  });

  it('keeps the counts on the phone when the player leaves and comes back', () => {
    renderRunner();
    fireEvent.click(screen.getByRole('button', { name: /Start drill 1/ }));
    fireEvent.click(screen.getByRole('button', { name: 'One more: makes' }));
    const saved = JSON.parse(localStorage.getItem(SESSION_DRAFT_KEY)!);
    expect(saved.counts['five-spot-midrange']).toEqual({ makes: 1, shots: 1, done: false });
    expect(saved.index).toBe(1);
  });

  it('will not finish with nothing done, then saves and opens the finished screen', async () => {
    renderRunner();
    fireEvent.click(screen.getByRole('button', { name: /Start drill 1/ }));
    fireEvent.click(screen.getByRole('button', { name: /Next drill/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Finish session' }));
    expect(screen.getByRole('alert').textContent).toMatch(/at least one drill/);
    fireEvent.click(screen.getByRole('checkbox', { name: 'I did this drill' }));
    fireEvent.click(screen.getByRole('button', { name: 'Finish session' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save session' }));
    await waitFor(() => expect(pushed).toHaveLength(1));
    expect(pushed[0]).toMatch(/^\/train\/session\/done\?id=[0-9a-f-]{36}&drills=five-spot-midrange%2Cspider-dribble/);
    const payload = saves[0] as { session: { session_type: string }; drills: unknown[] };
    expect(payload.session.session_type).toBe('skills');
    expect(payload.drills).toHaveLength(1);
    expect(localStorage.getItem(SESSION_DRAFT_KEY)).toBeNull();
  });

  it('hides Ask the coach when the player turned the coach off', () => {
    renderRunner(false);
    expect(screen.queryByRole('link', { name: /Ask the coach/ })).toBeNull();
    renderRunner(true);
    expect(screen.getByRole('link', { name: /Ask the coach/ }).getAttribute('href')).toMatch(/^\/ai-coach\/chat\?q=/);
  });
});
