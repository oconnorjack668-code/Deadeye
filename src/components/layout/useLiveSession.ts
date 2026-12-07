// src/components/layout/useLiveSession.ts
// The live session on this phone (D13), for the bar above the tabs and the
// Today card's "Continue session". Reads the two session drafts from storage
// and keeps a clock; the rules are in src/lib/liveSession.ts.
'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { LIVE_SESSION_EVENT, SESSION_DRAFT_KEY, WORKOUT_DRAFT_KEY, liveSession, type LiveSession } from '@/lib/liveSession';

function subscribe(onChange: () => void) {
  window.addEventListener(LIVE_SESSION_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(LIVE_SESSION_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

const readRunner = () => read(SESSION_DRAFT_KEY);
const readGym = () => read(WORKOUT_DRAFT_KEY);
const none = () => null;

/**
 * The live session and the time it was worked out at. The clock ticks every
 * `tickMs` only while `active` and the page is visible; it is read from the
 * phone's clock each tick, so a timer is right after the phone sleeps.
 * Nothing on the server render (no flash of an empty bar), the drafts after.
 */
export function useLiveSession(active: boolean, tickMs = 1000): { session: LiveSession | null; now: number } {
  const runner = useSyncExternalStore(subscribe, readRunner, none);
  const gym = useSyncExternalStore(subscribe, readGym, none);
  const [now, setNow] = useState(() => Date.now());
  const hasDraft = !!(runner || gym);

  useEffect(() => {
    if (!active || !hasDraft) return;
    let id: ReturnType<typeof setInterval> | undefined;
    let first: ReturnType<typeof setTimeout> | undefined;
    const tick = () => setNow(Date.now());
    const start = () => {
      clearInterval(id);
      clearTimeout(first);
      id = undefined;
      if (document.visibilityState === 'hidden') return;
      // Straight away too: the clock may be stale after time hidden or asleep
      first = setTimeout(tick, 0);
      id = setInterval(tick, tickMs);
    };
    start();
    document.addEventListener('visibilitychange', start);
    return () => {
      clearInterval(id);
      clearTimeout(first);
      document.removeEventListener('visibilitychange', start);
    };
  }, [active, hasDraft, tickMs]);

  return { session: liveSession(runner, gym, now), now };
}
