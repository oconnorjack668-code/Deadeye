// D13: the live session bar above the tabs (LiveSessionBar in BottomNav), the
// drafts the runner and the gym logger now keep for it, and Today's
// "Continue session".
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';

const path = vi.hoisted(() => ({ current: '/dashboard' }));
const rpc = vi.hoisted(() => ({ rows: [] as unknown[] | null, calls: 0 }));
const pushed = vi.hoisted(() => [] as string[]);
vi.mock('next/navigation', () => ({
  usePathname: () => path.current,
  useRouter: () => ({ push: (h: string) => pushed.push(h), refresh: () => undefined }),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: { signOut: async () => ({ error: null }) },
    rpc: async () => {
      rpc.calls++;
      return rpc.rows ? { data: rpc.rows, error: null } : { data: null, error: { message: 'function does not exist' } };
    },
  }),
}));

import { BottomNav } from '@/components/layout/BottomNav';
import { SessionRunner } from '@/app/(app)/train/session/SessionRunner';
import { ProfileSettings } from '@/app/(app)/profile/ProfileSettings';
import { signOutOfThisPhone } from '@/lib/signOut';
import { SESSION_DRAFT_KEY, WORKOUT_DRAFT_KEY } from '@/lib/liveSession';
import type { RunnerDrill } from '@/lib/sessionRunner';

const NOW = new Date('2026-12-07T18:00:00Z').getTime();
const SHARED = '11111111-2222-4333-8444-555555555555';

function runnerDraft(over: Record<string, unknown> = {}) {
  return JSON.stringify({
    plan: 'five-spot-midrange,cone-weave',
    startedAt: NOW - 761_000,
    updatedAt: NOW - 60_000,
    index: 1,
    counts: { 'five-spot-midrange': { makes: 8, shots: 12, done: false } },
    title: 'Shooting and finishing',
    steps: [
      { slug: 'court-warm-up', name: 'Court Warm-Up', makes: false, planned: null, warmUp: true },
      { slug: 'five-spot-midrange', name: '5-Spot Midrange', makes: true, planned: 25 },
      { slug: 'cone-weave', name: 'Cone Weave Dribble', makes: false, planned: null },
    ],
    ...over,
  });
}

const barLink = () => screen.queryByRole('link', { name: /^Back to your session/ });

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  path.current = '/dashboard';
  rpc.rows = [];
  rpc.calls = 0;
  pushed.length = 0;
  localStorage.clear();
  document.documentElement.style.removeProperty('--live-bar-h');
});
afterEach(() => {
  vi.useRealTimers();
});

describe('LiveSessionBar', () => {
  it('shows the session above the tabs: title, what to do now and the time since it started', () => {
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft());
    render(<BottomNav />);
    const link = barLink()!;
    expect(link.getAttribute('href')).toBe('/train/session?drills=five-spot-midrange,cone-weave');
    expect(link.textContent).toContain('Shooting and finishing');
    expect(link.textContent).toContain('Now:5-Spot Midrange· 12/25 shots');
    expect(link.textContent).toContain('12:41');
    expect(link.getAttribute('aria-label')).toBe('Back to your session: Shooting and finishing. Drill 1 of 2. Now: 5-Spot Midrange 12/25 shots. 12 min in.');
    // The tabs are still there under it
    expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy();
  });

  it('keeps time from the start, so it is right after the phone sleeps', () => {
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft());
    render(<BottomNav />);
    act(() => {
      vi.setSystemTime(NOW + 60 * 60_000);
      vi.advanceTimersByTime(1000);
    });
    expect(barLink()!.textContent).toContain('1:12:4');
  });

  it('shows nothing with no session, a broken draft, or in coaching mode', () => {
    const { unmount } = render(<BottomNav />);
    expect(barLink()).toBeNull();
    unmount();
    localStorage.setItem(SESSION_DRAFT_KEY, '{oops');
    render(<BottomNav />);
    expect(barLink()).toBeNull();
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft());
    render(<BottomNav mode="coaching" />);
    expect(barLink()).toBeNull();
  });

  it('hides on the camera, the coach chat and the logging forms', () => {
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft());
    for (const p of ['/video', '/video/abc', '/ai-coach/chat', '/basketball/new', '/workouts/new', '/welcome']) {
      path.current = p;
      const { unmount } = render(<BottomNav />);
      expect(barLink(), p).toBeNull();
      unmount();
    }
  });

  it('gets out of the way while a field has focus, and comes back after', () => {
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft());
    render(
      <>
        <input aria-label="Search drills" />
        <input type="checkbox" aria-label="A tick" />
        <BottomNav />
      </>
    );
    fireEvent.focusIn(screen.getByRole('checkbox', { name: 'A tick' }));
    expect(barLink()).toBeTruthy();
    fireEvent.focusIn(screen.getByRole('textbox', { name: 'Search drills' }));
    expect(barLink()).toBeNull();
    fireEvent.focusOut(screen.getByRole('textbox', { name: 'Search drills' }));
    expect(barLink()).toBeTruthy();
  });

  it('makes room for itself under the page and the Log button, and gives it back when gone', () => {
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft());
    const { unmount } = render(<BottomNav />);
    expect(document.documentElement.style.getPropertyValue('--live-bar-h')).toMatch(/^\d+px$/);
    unmount();
    expect(document.documentElement.style.getPropertyValue('--live-bar-h')).toBe('');
  });

  it('counts a gym rest down after the player left the logger, then says it is over', () => {
    const set = (done: boolean) => ({ weight: '60', reps: '5', done, isPR: false });
    localStorage.setItem(
      WORKOUT_DRAFT_KEY,
      JSON.stringify({ startedAt: NOW - 60_000, updatedAt: NOW, workoutType: 'strength', restEndsAt: NOW + 45_000, restSeconds: 90, exercises: [{ name: 'Squat', sets: [set(true), set(false)] }] })
    );
    path.current = '/workouts';
    render(<BottomNav />);
    expect(barLink()!.textContent).toContain('Strength workout');
    expect(barLink()!.textContent).toContain('0:45· Squat, set 2 of 2');
    act(() => {
      vi.advanceTimersByTime(46_000);
    });
    expect(barLink()!.textContent).toContain('Rest overSquat, set 2 of 2');
  });

  it('asks "Still training?" after 3 hours, and Discard asks before it clears the session', () => {
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft({ startedAt: NOW - 4 * 3600_000, updatedAt: NOW - 3 * 3600_000 }));
    render(<BottomNav />);
    expect(barLink()).toBeNull();
    const card = screen.getByRole('region', { name: 'Still training?' });
    expect(card.textContent).toContain('open for 4 h');
    expect(screen.getByRole('link', { name: 'Keep going' }).getAttribute('href')).toBe('/train/session?drills=five-spot-midrange,cone-weave');
    expect(screen.getByRole('link', { name: 'Finish' }).getAttribute('href')).toBe('/train/session?drills=five-spot-midrange,cone-weave&finish=1');

    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(screen.getByText('Discard this session?')).toBeTruthy();
    expect(document.activeElement?.textContent).toBe('Keep session');
    fireEvent.click(screen.getByRole('button', { name: 'Keep session' }));
    expect(localStorage.getItem(SESSION_DRAFT_KEY)).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(localStorage.getItem(SESSION_DRAFT_KEY)).toBeNull();
    expect(screen.queryByRole('region', { name: 'Still training?' })).toBeNull();
  });

  it('shows "3 in" when training together and names someone who joins for 5 seconds', async () => {
    rpc.rows = [
      { display_name: 'Sam', status: 'in', is_me: true, is_host: true, drills_done: 0, user_id: 'me' },
      { display_name: 'Cian', status: 'in', is_me: false, is_host: false, drills_done: 1, user_id: null },
      { display_name: 'Rory', status: 'invited', is_me: false, is_host: false, drills_done: 0, user_id: null },
    ];
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft({ sharedId: SHARED }));
    render(<BottomNav />);
    await act(async () => undefined);
    expect(barLink()!.textContent).toContain('2 in');
    expect(barLink()!.getAttribute('aria-label')).toContain('2 in, training together.');
    expect(screen.getByRole('status').textContent).toBe('');
    expect(barLink()!.textContent).not.toContain('joined');
    expect(barLink()!.textContent).not.toContain('Rory');

    rpc.rows = [...rpc.rows, { display_name: 'Aoife', status: 'in', is_me: false, is_host: false, drills_done: 0, user_id: null }];
    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });
    expect(barLink()!.textContent).toContain('3 in');
    expect(barLink()!.textContent).toContain('Aoife joined');
    // Said once to a screen reader, outside the link
    expect(screen.getByRole('status').textContent).toBe('Aoife joined');
    expect(barLink()!.contains(screen.getByRole('status'))).toBe(false);
    await act(async () => {
      vi.advanceTimersByTime(5_000);
    });
    expect(barLink()!.textContent).not.toContain('joined');
    expect(barLink()!.textContent).toContain('Now:');
  });

  it('hides the chip cleanly when the together read fails', async () => {
    rpc.rows = null;
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft({ sharedId: SHARED }));
    render(<BottomNav />);
    await act(async () => undefined);
    expect(rpc.calls).toBe(1);
    expect(barLink()!.textContent).not.toMatch(/\d in/);
  });
});

const drill = (slug: string, tracks: boolean, reps: string): RunnerDrill => ({
  slug,
  name: slug,
  skill: tracks ? 'shooting' : 'ball_handling',
  level: 'beginner',
  players: 'solo',
  reps,
  duration_minutes: 5,
  coaching_cues: [],
  tracks_makes: tracks,
});

describe('the runner keeps what the bar needs', () => {
  it('writes the title, step names, planned shots and when it last changed', () => {
    window.scrollTo = (() => undefined) as typeof window.scrollTo;
    render(<SessionRunner title="Shooting and handles" warmUp={null} drills={[drill('mid', true, '5 spots x 5 shots'), drill('weave', false, '3 x 30 seconds')]} coachOn={false} sharedId={SHARED} />);
    const saved = JSON.parse(localStorage.getItem(SESSION_DRAFT_KEY)!);
    expect(saved.title).toBe('Shooting and handles');
    expect(saved.steps).toEqual([
      { slug: 'mid', name: 'mid', makes: true, planned: 25 },
      { slug: 'weave', name: 'weave', makes: false, planned: null },
    ]);
    expect(saved.updatedAt).toBe(NOW);
    expect(saved.sharedId).toBe(SHARED);
  });

  it('keeps a running drill timer in the draft and picks it back up on return', () => {
    window.scrollTo = (() => undefined) as typeof window.scrollTo;
    const drills = [drill('weave', false, '3 x 30 seconds')];
    const { unmount } = render(<SessionRunner title="Handles" warmUp={null} drills={drills} coachOn={false} />);
    fireEvent.click(screen.getByRole('button', { name: /Start/ }));
    expect(JSON.parse(localStorage.getItem(SESSION_DRAFT_KEY)!).timer).toEqual({ slug: 'weave', startedAt: NOW, work: 30, rest: 30, rounds: 3 });
    unmount();

    act(() => {
      vi.setSystemTime(NOW + 10_000);
    });
    render(<SessionRunner title="Handles" warmUp={null} drills={drills} coachOn={false} />);
    // Running again from its start, not reset to idle
    expect(screen.getByRole('button', { name: /Pause/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Pause/ }));
    expect(JSON.parse(localStorage.getItem(SESSION_DRAFT_KEY)!).timer).toBeUndefined();
  });
});

describe('safety fixes', () => {
  it('lets the player discard a drill session at any time, after a confirm with Keep session first', () => {
    window.scrollTo = (() => undefined) as typeof window.scrollTo;
    render(<SessionRunner title="Handles" warmUp={null} drills={[drill('mid', true, '5 spots x 5 shots')]} coachOn={false} />);
    expect(localStorage.getItem(SESSION_DRAFT_KEY)).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Discard session' }));
    expect(screen.getByText('Discard this session?')).toBeTruthy();
    expect(document.activeElement?.textContent).toBe('Keep session');
    fireEvent.click(screen.getByRole('button', { name: 'Keep session' }));
    expect(localStorage.getItem(SESSION_DRAFT_KEY)).not.toBeNull();
    expect(pushed).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'Discard session' }));
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(localStorage.getItem(SESSION_DRAFT_KEY)).toBeNull();
    expect(pushed).toEqual(['/dashboard']);
  });

  it('removes both session drafts on sign-out, so the next person on the phone never sees them', async () => {
    vi.useRealTimers();
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft());
    localStorage.setItem(WORKOUT_DRAFT_KEY, '{}');
    await signOutOfThisPhone();
    expect(localStorage.getItem(SESSION_DRAFT_KEY)).toBeNull();
    expect(localStorage.getItem(WORKOUT_DRAFT_KEY)).toBeNull();
  });

  it('removes both session drafts when the account is deleted', async () => {
    vi.useRealTimers();
    localStorage.setItem(SESSION_DRAFT_KEY, runnerDraft());
    localStorage.setItem(WORKOUT_DRAFT_KEY, '{}');
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    render(<ProfileSettings initialIsPublic={false} />);
    fireEvent.change(screen.getByLabelText('Type DELETE to confirm'), { target: { value: 'DELETE' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete my account' }));
    await vi.waitFor(() => expect(pushed).toContain('/'));
    expect(localStorage.getItem(SESSION_DRAFT_KEY)).toBeNull();
    expect(localStorage.getItem(WORKOUT_DRAFT_KEY)).toBeNull();
    vi.unstubAllGlobals();
  });
});
