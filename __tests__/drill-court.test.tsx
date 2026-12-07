// D12 part 3: drill routes (src/lib/drillRoutes.ts) and the animated diagram
// (src/components/drills/DrillCourt.tsx).
import React from 'react';
import { readFileSync } from 'node:fs';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { DRILL_ROUTES, captionFor, routeFor, sceneAt, stillAt, timeline, totalMs } from '@/lib/drillRoutes';
import { DrillCourt } from '@/components/drills/DrillCourt';
import { HOOP } from '@/lib/court';

const SEEDED = readFileSync('supabase/migrations/00013_drill_library.sql', 'utf8') + readFileSync('supabase/migrations/00048_training_gaps.sql', 'utf8');

function mockReducedMotion(reduced: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: reduced && q.includes('reduce'),
    media: q,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  vi.useRealTimers();
});

describe('drill routes', () => {
  it('has about a dozen routes, each for a real drill, on the half court', () => {
    const slugs = Object.keys(DRILL_ROUTES);
    expect(slugs.length).toBeGreaterThanOrEqual(12);
    for (const slug of slugs) {
      expect(SEEDED).toContain(`('${slug}',`);
      for (const s of DRILL_ROUTES[slug].spots) {
        expect(s.at.x).toBeGreaterThanOrEqual(0);
        expect(s.at.x).toBeLessThanOrEqual(50);
        expect(s.at.y).toBeGreaterThanOrEqual(0);
        expect(s.at.y).toBeLessThanOrEqual(47);
      }
    }
    expect(routeFor('no-such-drill')).toBeNull();
  });

  it('times five spots at 1.1 s a shot and 0.5 s a move: 7.5 s', () => {
    expect(totalMs(DRILL_ROUTES['five-spot-midrange'])).toBe(7500);
  });

  it('sends the ball to the rim during a shot and back to the hands', () => {
    const r = DRILL_ROUTES['five-spot-midrange'];
    const shot = timeline(r).segments[0];
    const atRim = sceneAt(r, shot.start + (shot.end - shot.start) * 0.3);
    expect(Math.hypot(atRim.ball.x - HOOP.x, atRim.ball.y - HOOP.y)).toBeLessThan(0.5);
    expect(sceneAt(r, shot.start + (shot.end - shot.start) * 0.4).rim).toBeGreaterThan(0);
    expect(sceneAt(r, shot.end - 1).rim).toBe(0);
  });

  it('rests at the end with the whole route walked', () => {
    const r = DRILL_ROUTES['cone-weave-dribble'];
    const end = sceneAt(r, totalMs(r) + 1000);
    expect(end.finished).toBe(true);
    expect(end.walked).toHaveLength(r.spots.length);
    expect(end.player).toEqual(r.spots[r.spots.length - 1].at);
  });

  it('bounces the ball on a dribble move, carries it on a shooting move', () => {
    const weave = DRILL_ROUTES['cone-weave-dribble'];
    const mv = timeline(weave).segments[0];
    expect(sceneAt(weave, (mv.start + mv.end) / 2 - 40).bounce).toBeGreaterThan(0);
    const five = DRILL_ROUTES['five-spot-midrange'];
    const move = timeline(five).segments.find((s) => s.type === 'move')!;
    expect(sceneAt(five, (move.start + move.end) / 2).bounce).toBe(0);
  });

  it('says where the player is', () => {
    const r = DRILL_ROUTES['five-spot-midrange'];
    expect(captionFor(r, 2, false)).toBe('Spot 3 of 5: top of the key');
    expect(captionFor(r, 4, true)).toBe('All 5 spots done');
    expect(stillAt(r, 99).spot).toBe(4);
  });
});

describe('DrillCourt', () => {
  it('shows nothing for a drill without a route', () => {
    mockReducedMotion(false);
    const { container } = render(<DrillCourt slug="lane-slides" name="Lane Slides" />);
    expect(container.innerHTML).toBe('');
  });

  it('plays once, can be paused, and offers Replay at the end (never loops)', () => {
    mockReducedMotion(false);
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    render(<DrillCourt slug="five-spot-midrange" name="5-Spot Midrange" />);
    expect(screen.getByRole('img', { name: /5-Spot Midrange: diagram of the route, 5 shooting spots/ })).toBeTruthy();
    const pause = screen.getByRole('button', { name: 'Pause the diagram' });
    fireEvent.click(pause);
    expect(screen.getByRole('button', { name: 'Play the diagram' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Play the diagram' }));
    act(() => {
      vi.advanceTimersByTime(9000);
    });
    expect(screen.getByRole('button', { name: 'Replay the diagram' })).toBeTruthy();
    expect(screen.getByText('All 5 spots done')).toBeTruthy();
    // Resting: more time changes nothing
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole('button', { name: 'Replay the diagram' })).toBeTruthy();
  });

  it('with reduced motion never animates and steps spot by spot', () => {
    mockReducedMotion(true);
    render(<DrillCourt slug="five-spot-midrange" name="5-Spot Midrange" />);
    expect(screen.queryByRole('button', { name: /the diagram/ })).toBeNull();
    expect(screen.getByText('Spot 1 of 5: left short corner')).toBeTruthy();
    const prev = screen.getByRole('button', { name: 'Previous spot' }) as HTMLButtonElement;
    expect(prev.disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /Next spot/ }));
    fireEvent.click(screen.getByRole('button', { name: /Next spot/ }));
    expect(screen.getByText('Spot 3 of 5: top of the key')).toBeTruthy();
  });
});
