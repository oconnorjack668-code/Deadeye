// src/lib/drillRoutes.ts
// Routes for the animated drill diagram (D12 part 3, DrillCourt): where the
// player goes in a drill, as plain data in feet on the src/lib/court.ts half
// court (hoop at the top, x 0..50, y 0..47). No database change: a drill with
// a route here shows the diagram, the rest keep their text (honest scope).
//
// The maths is the plays animation's (easeDeadeye, pointAlong): a route is a
// timeline of moves between spots, with a shot at the spots marked `shoot`.
// sceneAt(route, t) is pure, so the component can pause, replay and step, and
// the tests can check any instant.
import { HOOP } from '@/lib/court';
import { easeDeadeye, pointAlong } from '@/lib/plays/animation';
import { spot, COURT_SPOTS, type Point } from '@/lib/plays/spots';

export interface RouteSpot {
  at: Point;
  /** Said under the diagram: "top of the key" */
  label: string;
  /** A shot from here: the ball arcs to the rim and comes back */
  shoot?: boolean;
}

export interface DrillRoute {
  spots: RouteSpot[];
  /** The ball bounces beside the player on the moves, rather than being carried */
  dribble?: boolean;
  cones?: Point[];
  /** Milliseconds for one shot and for one move (defaults 1100 and 500, or 750 on the dribble) */
  shootMs?: number;
  moveMs?: number;
}

const LABEL = new Map(COURT_SPOTS.map((s) => [s.id, s.label.replace(/^the /, '')]));

/** A shot from a named court spot (src/lib/plays/spots.ts). */
function shotAt(id: string, label = LABEL.get(id) ?? id): RouteSpot {
  return { at: spot(id), label, shoot: true };
}

function shotXY(x: number, y: number, label: string): RouteSpot {
  return { at: { x, y }, label, shoot: true };
}

function point(x: number, y: number, label: string): RouteSpot {
  return { at: { x, y }, label };
}

/** Cones down the middle of the floor and a weave round them, alternating sides. */
function weave(label: (i: number) => string): DrillRoute {
  const ys = [36, 30, 24, 18];
  return {
    dribble: true,
    cones: ys.map((y) => ({ x: 25, y })),
    spots: [point(25, 42, 'start'), ...ys.map((y, i) => point(i % 2 ? 31 : 19, y, label(i + 1))), point(25, 12, 'finish')],
  };
}

/** About a dozen to start with (founder-approved scope, 2026-12-07). Slugs from 00013 and 00048. */
export const DRILL_ROUTES: Record<string, DrillRoute> = {
  'five-spot-midrange': {
    spots: [shotAt('left-short-corner'), shotAt('left-elbow'), shotAt('high-post', 'top of the key'), shotAt('right-elbow'), shotAt('right-short-corner')],
  },
  'five-spot-threes': {
    spots: [shotAt('left-corner'), shotAt('left-wing'), shotAt('top'), shotAt('right-wing'), shotAt('right-corner')],
  },
  'spin-out-catch-and-shoot': {
    spots: [shotAt('left-wing'), shotAt('left-slot'), shotAt('top'), shotAt('right-slot'), shotAt('right-wing')],
  },
  'around-the-world': {
    spots: [
      shotXY(17, 6, 'left block'),
      shotXY(16, 13, 'left side of the lane'),
      shotAt('left-elbow'),
      shotXY(25, 19, 'free throw line'),
      shotAt('right-elbow'),
      shotXY(34, 13, 'right side of the lane'),
      shotXY(33, 6, 'right block'),
    ],
  },
  'elbow-to-elbow-shooting': { spots: [shotAt('left-elbow'), shotAt('right-elbow')], moveMs: 700 },
  'corner-three-series': { spots: [shotAt('left-corner'), shotAt('right-corner')], moveMs: 900 },
  'form-shooting-one-hand': {
    spots: [
      shotXY(25, 8.5, 'in front of the rim'),
      shotXY(20, 7, 'left block'),
      shotXY(30, 7, 'right block'),
      shotXY(20, 12, 'left short elbow'),
      shotXY(30, 12, 'right short elbow'),
    ],
  },
  'free-throw-routine-builder': { spots: [shotXY(25, 19, 'free throw line')] },
  'bank-shot-series': { spots: [shotXY(18, 11, 'left side, off the glass'), shotXY(32, 11, 'right side, off the glass')], moveMs: 800 },
  'speed-layups': {
    dribble: true,
    cones: [{ x: 44, y: 26 }, { x: 6, y: 26 }],
    spots: [point(44, 26, 'right wing cone'), shotXY(29, 8, 'right side layup'), point(6, 26, 'left wing cone'), shotXY(21, 8, 'left side layup')],
  },
  'cone-weave-dribble': weave((i) => `weave round cone ${i}`),
  'cone-crossover-series': weave((i) => `crossover at cone ${i}`),
  'zig-zag-change-of-direction': {
    dribble: true,
    spots: [
      point(8, 44, 'start on the left'),
      point(42, 36, 'change direction'),
      point(8, 28, 'change direction'),
      point(42, 20, 'change direction'),
      point(25, 10, 'finish'),
    ],
    moveMs: 900,
  },
};

export function routeFor(slug: string): DrillRoute | null {
  return DRILL_ROUTES[slug] ?? null;
}

interface Segment {
  type: 'shoot' | 'move';
  /** The spot shot from, or the spot a move leaves */
  i: number;
  start: number;
  end: number;
}

/** The route as a timeline: a shot at each shooting spot, a move between spots. */
export function timeline(r: DrillRoute): { segments: Segment[]; total: number } {
  const shootMs = r.shootMs ?? 1100;
  const moveMs = r.moveMs ?? (r.dribble ? 750 : 500);
  const segments: Segment[] = [];
  let at = 0;
  r.spots.forEach((s, i) => {
    if (s.shoot) {
      segments.push({ type: 'shoot', i, start: at, end: at + shootMs });
      at += shootMs;
    }
    if (i < r.spots.length - 1) {
      segments.push({ type: 'move', i, start: at, end: at + moveMs });
      at += moveMs;
    }
  });
  return { segments, total: at };
}

export function totalMs(r: DrillRoute): number {
  return timeline(r).total;
}

export interface DrillScene {
  player: Point;
  ball: Point;
  /** 0 on the floor .. 1 at the top of a bounce; for the ball's shadow */
  bounce: number;
  /** 0..1 while the rim pulses after a shot, else 0 */
  rim: number;
  /** The spot the player is at or heading for */
  spot: number;
  /** The route walked so far, for the solid orange part of the line */
  walked: Point[];
  finished: boolean;
}

const lerp = (a: Point, b: Point, r: number): Point => ({ x: a.x + (b.x - a.x) * r, y: a.y + (b.y - a.y) * r });
const hand = (p: Point): Point => ({ x: p.x + 1.6, y: p.y + 1.1 });

/** Where the player and ball are at time t (ms). Past the end, everything rests at the last spot. */
export function sceneAt(r: DrillRoute, t: number): DrillScene {
  const { segments, total } = timeline(r);
  const pts = r.spots.map((s) => s.at);
  const last = pts.length - 1;
  if (!segments.length || t >= total) {
    return { player: { ...pts[last] }, ball: hand(pts[last]), bounce: 0, rim: 0, spot: last, walked: pts.map((p) => ({ ...p })), finished: true };
  }
  const seg = segments.find((s) => t < s.end) ?? segments[segments.length - 1];
  const p = Math.min(Math.max((t - seg.start) / (seg.end - seg.start), 0), 1);
  const walked = pts.slice(0, seg.i + 1).map((q) => ({ ...q }));

  if (seg.type === 'move') {
    const player = pointAlong([pts[seg.i], pts[seg.i + 1]], easeDeadeye(p));
    walked.push({ ...player });
    let ball = hand(player);
    let bounce = 0;
    if (r.dribble) {
      const side = Math.floor(p * 5) % 2 === 0 ? 1 : -1;
      bounce = Math.abs(Math.sin(p * 5 * Math.PI));
      ball = { x: player.x + 1.9 * side, y: player.y + 1 - bounce * 1.8 };
    }
    return { player, ball, bounce, rim: 0, spot: p > 0.5 ? seg.i + 1 : seg.i, walked, finished: false };
  }

  // A shot: up to the rim on an arc, a pulse of the rim, back to the hands
  const at = pts[seg.i];
  const h = hand(at);
  let ball: Point;
  let rim = 0;
  if (p < 0.3) {
    const q = easeDeadeye(p / 0.3);
    const b = lerp(h, HOOP, q);
    ball = { x: b.x, y: b.y - Math.sin(q * Math.PI) * 5 };
  } else if (p < 0.75) {
    const q = easeDeadeye((p - 0.3) / 0.45);
    const b = lerp(HOOP, h, q);
    ball = { x: b.x, y: b.y - Math.sin(q * Math.PI) * 1.2 };
    if (p < 0.5) rim = (p - 0.3) / 0.2;
  } else {
    ball = h;
  }
  return { player: { ...at }, ball, bounce: 0, rim, spot: seg.i, walked, finished: false };
}

/** Reduced motion: the still picture with the player at spot i (whole route drawn, nothing moving). */
export function stillAt(r: DrillRoute, i: number): DrillScene {
  const k = Math.min(Math.max(i, 0), r.spots.length - 1);
  const at = r.spots[k].at;
  return { player: { ...at }, ball: hand(at), bounce: 0, rim: 0, spot: k, walked: r.spots.map((s) => ({ ...s.at })), finished: false };
}

/** The words under the diagram for spot i. */
export function captionFor(r: DrillRoute, i: number, finished: boolean): string {
  const shots = r.spots.filter((s) => s.shoot);
  if (finished) return shots.length > 1 ? `All ${shots.length} spots done` : 'Route done';
  const s = r.spots[Math.min(Math.max(i, 0), r.spots.length - 1)];
  if (s.shoot && shots.length > 1) return `Spot ${shots.indexOf(s) + 1} of ${shots.length}: ${s.label}`;
  return s.label.charAt(0).toUpperCase() + s.label.slice(1);
}
