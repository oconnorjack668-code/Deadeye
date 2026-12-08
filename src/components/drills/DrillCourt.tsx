// src/components/drills/DrillCourt.tsx
// The animated drill diagram (D12 part 3; spec docs/agent-os/design/2026-12-07-today-session.md,
// mockups ...-drill.png and ...-diagram.mp4). You are a white dot with an orange
// ring, the route is dashed with the done part solid orange, the ball is amber,
// shooting spots are numbered and the current one is orange.
//
// Motion: the player and ball move by transform only, it plays once on arrival
// and rests, with Pause / Play / Replay always visible (WCAG 2.2.2), no loop.
// Reduced motion: it never moves; the whole route is drawn and Previous / Next
// spot step through it, like the plays player's step mode.
'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { CourtMarkings, S } from '@/components/basketball/CourtMarkings';
import { HOOP } from '@/lib/court';
import { captionFor, routeFor, sceneAt, stillAt, totalMs, type DrillRoute } from '@/lib/drillRoutes';

const REDUCED = '(prefers-reduced-motion: reduce)';
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia?.(REDUCED);
  mq?.addEventListener?.('change', onChange);
  return () => mq?.removeEventListener?.('change', onChange);
}
const readReduced = () => !!window.matchMedia?.(REDUCED).matches;

const BTN =
  'inline-flex h-11 flex-shrink-0 items-center justify-center gap-2 rounded-xl border border-zinc-500/70 px-3 text-sm font-semibold text-zinc-100 hover:bg-zinc-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:opacity-40';

const pts = (list: Array<{ x: number; y: number }>) => list.map((p) => `${p.x * S},${p.y * S}`).join(' ');

/** The diagram for a drill, or nothing when the drill has no route yet. */
export function DrillCourt({ slug, name }: { slug: string; name: string }) {
  const route = routeFor(slug);
  if (!route) return null;
  return <DrillCourtView route={route} name={name} />;
}

export function DrillCourtView({ route, name }: { route: DrillRoute; name: string }) {
  const reduced = useSyncExternalStore(subscribeReduced, readReduced, () => false);
  const total = totalMs(route);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [stillSpot, setStillSpot] = useState(0);
  // Where the clock stopped, so Play carries on from a pause
  const pausedAt = useRef(0);

  // One clock while playing; it stops at the end and the diagram rests
  useEffect(() => {
    if (reduced || !playing) return;
    let frame = 0;
    const start = performance.now();
    const from = pausedAt.current;
    const tick = (now: number) => {
      const at = Math.min(total, from + (now - start));
      pausedAt.current = at;
      setT(at);
      if (at < total) frame = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, playing, total]);

  const scene = reduced ? stillAt(route, stillSpot) : sceneAt(route, t);
  const finished = !reduced && scene.finished;
  const caption = captionFor(route, scene.spot, finished);
  const shots = route.spots.filter((s) => s.shoot);
  const maxY = Math.min(48, Math.max(31, ...route.spots.map((s) => s.at.y + 4), ...(route.cones ?? []).map((c) => c.y + 4)));

  function toggle() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (t >= total) {
      pausedAt.current = 0;
      setT(0);
    }
    setPlaying(true);
  }

  const label = playing ? 'Pause' : t >= total ? 'Replay' : 'Play';
  const Icon = playing ? Pause : t >= total ? RotateCcw : Play;

  return (
    <figure className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
      <svg
        viewBox={`-10 -10 520 ${maxY * S + 20}`}
        role="img"
        aria-label={`${name}: diagram of the route, ${shots.length ? `${shots.length} shooting spot${shots.length === 1 ? '' : 's'}` : `${route.spots.length} points`}`}
        className="block w-full rounded-xl bg-zinc-950/60"
      >
        <CourtMarkings />
        <polyline points={pts(route.spots.map((s) => s.at))} fill="none" stroke="var(--color-zinc-500)" strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" strokeLinejoin="round" />
        {scene.walked.length > 1 && (
          <polyline points={pts(scene.walked)} fill="none" stroke="var(--color-orange-600)" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
        )}
        {route.cones?.map((c, i) => (
          <path key={i} d={`M ${c.x * S} ${c.y * S - 11} l 9 18 h -18 z`} fill="var(--color-zinc-400)" />
        ))}
        {/* The rim pulses once after each shot: a ring that grows and fades */}
        <circle
          cx={HOOP.x * S}
          cy={HOOP.y * S}
          r={7.5}
          fill="none"
          stroke="var(--color-orange-600)"
          strokeWidth={3}
          opacity={scene.rim > 0 ? (1 - scene.rim) * 0.9 : 0}
          style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${1 + scene.rim * 2.3})` }}
        />
        {route.spots.map((s, i) => {
          const first = i === 0;
          const end = i === route.spots.length - 1;
          if (!s.shoot && !first && !end) return null;
          const now = i === scene.spot && !finished;
          const done = finished || i < scene.spot;
          const fill = now ? 'var(--color-orange-600)' : done ? 'var(--color-zinc-600)' : 'var(--color-zinc-800)';
          const stroke = now ? 'var(--color-orange-600)' : 'var(--color-zinc-500)';
          return s.shoot ? (
            <g key={i}>
              <circle cx={s.at.x * S} cy={s.at.y * S} r={19} fill={fill} stroke={stroke} strokeWidth={2.5} />
              <text x={s.at.x * S} y={s.at.y * S} dy="0.35em" textAnchor="middle" fontSize={25} fontWeight={800} fill={now ? '#fff' : 'var(--color-zinc-200)'}>
                {shots.indexOf(s) + 1}
              </text>
            </g>
          ) : (
            <circle key={i} cx={s.at.x * S} cy={s.at.y * S} r={13} fill={fill} stroke={stroke} strokeWidth={2.5} />
          );
        })}
        <g style={{ transform: `translate(${scene.player.x * S}px, ${scene.player.y * S}px)` }}>
          <circle r={21} fill="none" stroke="var(--color-orange-600)" strokeWidth={3} />
          <circle r={16} fill="var(--color-zinc-50)" />
        </g>
        <g style={{ transform: `translate(${scene.ball.x * S}px, ${scene.ball.y * S}px)` }}>
          <ellipse rx={7} ry={3} cy={8} fill="#000" opacity={route.dribble ? 0.35 * (1 - scene.bounce) : 0} />
          <circle r={10} fill="var(--color-amber-400)" stroke="var(--color-zinc-950)" strokeWidth={2} />
          <path d="M -10 0 H 10 M 0 -10 V 10" stroke="var(--color-zinc-950)" strokeWidth={1.4} opacity={0.55} />
        </g>
      </svg>

      <figcaption className="mt-3">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 text-sm font-bold text-white" aria-live={reduced ? 'polite' : undefined}>
            {caption}
          </p>
          {reduced ? (
            <div className="flex flex-shrink-0 gap-2">
              <button type="button" className={`${BTN} w-11 px-0`} onClick={() => setStillSpot((i) => Math.max(0, i - 1))} disabled={stillSpot === 0} aria-label="Previous spot">
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button type="button" className={BTN} onClick={() => setStillSpot((i) => Math.min(route.spots.length - 1, i + 1))} disabled={stillSpot >= route.spots.length - 1}>
                Next spot <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button type="button" className={BTN} onClick={toggle} aria-label={`${label} the diagram`}>
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
            </button>
          )}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-300" aria-label="Key">
          <li className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-orange-600 bg-zinc-50" aria-hidden="true" /> You
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-amber-400" aria-hidden="true" /> Ball
          </li>
          <li className="flex items-center gap-1.5">
            <span className="w-5 border-t-2 border-dashed border-zinc-500" aria-hidden="true" /> Your route
          </li>
        </ul>
      </figcaption>
    </figure>
  );
}
