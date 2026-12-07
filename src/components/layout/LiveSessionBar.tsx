// src/components/layout/LiveSessionBar.tsx
// The live session bar (D13, direction B, founder 2026-12-07): while a drill
// session or a gym workout is on this phone, a card above the tabs with a rail
// (one segment per drill or exercise), a live dot, the title, what to do now
// and the elapsed time, so a player who taps away finds the way back. An
// orange ring while a rest or timed drill runs; "3 in" when training
// together; "Still training?" after 3 hours. No close button: Finish and
// Discard happen in the session, or from "Still training?".
// Spec: docs/agent-os/design/2026-12-07-live-session-bar.md.
'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, UserPlus, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { clock } from '@/lib/drillTimer';
import { FLASH_MS, LIVE_SESSION_EVENT, draftKeyFor, elapsedClock, openFor, together, type LiveSession } from '@/lib/liveSession';
import { HIDDEN_ON } from './QuickLog';
import { useLiveSession } from './useLiveSession';

const OUTLINE =
  'inline-flex h-11 items-center justify-center rounded-xl border border-zinc-500/70 px-2 text-sm font-semibold text-zinc-100 hover:bg-zinc-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500';
const ORANGE =
  'inline-flex h-11 items-center justify-center rounded-xl bg-orange-600 px-2 text-sm font-semibold text-white hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900';
const CARD = 'relative block overflow-hidden rounded-2xl border border-zinc-500/70 bg-zinc-900 shadow-lg shadow-black/30';

/** Typing in a field: a sticky bar never covers a focused field (or the keyboard above it). */
function isTypingField(t: EventTarget | null): boolean {
  if (t instanceof HTMLInputElement) return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file'].includes(t.type);
  return t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || (t instanceof HTMLElement && t.isContentEditable);
}

/**
 * "3 in" and "Cian joined" from shared_session_view (00070), read every 60 s
 * while the bar is shown, the page visible and the phone online. A failed read
 * hides the chip; it never shows an error.
 */
function useTogether(sharedId: string | null) {
  const [state, setState] = useState<{ id: string; count: number | null; joined: string | null } | null>(null);

  useEffect(() => {
    if (!sharedId) return;
    let cancelled = false;
    let before: string[] | null = null;
    let hideJoined: ReturnType<typeof setTimeout> | undefined;
    const load = () => {
      if (document.visibilityState === 'hidden' || navigator.onLine === false) return;
      createClient()
        .rpc('shared_session_view', { p_session: sharedId })
        .then(
          ({ data, error }) => {
            if (cancelled) return;
            if (error || !Array.isArray(data)) return setState(null);
            const t = together(data, before);
            before = t.names;
            setState((s) => ({ id: sharedId, count: t.count, joined: t.joined ?? (s?.id === sharedId ? s.joined : null) }));
            if (t.joined) {
              clearTimeout(hideJoined);
              hideJoined = setTimeout(() => setState((s) => (s ? { ...s, joined: null } : s)), 5000);
            }
          },
          () => {
            if (!cancelled) setState(null);
          }
        );
    };
    load();
    const id = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
      clearTimeout(hideJoined);
    };
  }, [sharedId]);

  return sharedId && state?.id === sharedId ? state : null;
}

function Rail({ steps }: { steps: LiveSession['steps'] }) {
  return (
    <span aria-hidden="true" className="absolute inset-x-3 top-[7px] flex gap-[3px]">
      {steps.map((s, i) => (
        <span
          key={i}
          className={`relative h-1 flex-1 overflow-hidden rounded-full ${s.state === 'done' ? 'bg-zinc-200' : s.state === 'current' ? 'bg-orange-600/30' : 'bg-zinc-500'}`}
        >
          {s.state === 'current' && <span className="absolute inset-y-0 left-0 bg-orange-600" style={{ width: `${Math.round(s.fill * 100)}%` }} />}
        </span>
      ))}
    </span>
  );
}

function Dot({ live }: { live: boolean }) {
  return <span aria-hidden="true" className={`relative h-2 w-2 flex-shrink-0 rounded-full ${live ? 'live-pulse bg-orange-600' : 'bg-zinc-400'}`} />;
}

function Ring({ remaining, total }: { remaining: number; total: number }) {
  const c = 2 * Math.PI * 8;
  const left = total > 0 ? Math.min(1, remaining / total) : 0;
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5 flex-shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="10" cy="10" r="8" fill="none" strokeWidth="2.5" stroke="currentColor" className="text-zinc-700" />
      <circle cx="10" cy="10" r="8" fill="none" strokeWidth="2.5" stroke="currentColor" strokeLinecap="round" className="text-orange-400" strokeDasharray={c} strokeDashoffset={c * (1 - left)} />
    </svg>
  );
}

function Timer({ ms }: { ms: number }) {
  return <span className={`flex-shrink-0 font-black tabular-nums text-white ${ms >= 3600_000 ? 'text-base' : 'text-xl'}`}>{elapsedClock(ms)}</span>;
}

function LineTwo({ s, joined }: { s: LiveSession; joined: string | null }) {
  if (joined) {
    return (
      <>
        <UserPlus className="h-4 w-4 flex-shrink-0 text-zinc-300" aria-hidden="true" />
        <span className="truncate font-semibold text-white">{joined} joined</span>
      </>
    );
  }
  if (s.countdown) {
    return (
      <>
        <Ring {...s.countdown} />
        <span className="flex-shrink-0 font-black tabular-nums text-orange-400">{clock(s.countdown.remaining)}</span>
        <span className="truncate">· {s.line.text}</span>
      </>
    );
  }
  return (
    <>
      {s.line.label && <span className="flex-shrink-0 font-semibold text-white">{s.line.label}</span>}
      <span className="truncate">{s.line.text}</span>
      {s.line.count && <span className="flex-shrink-0">· {s.line.count}</span>}
    </>
  );
}

function StillTraining({ s, now }: { s: LiveSession; now: number }) {
  const [confirming, setConfirming] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (confirming) keepRef.current?.focus();
  }, [confirming]);

  function discard() {
    try {
      localStorage.removeItem(draftKeyFor(s.kind));
      window.dispatchEvent(new Event(LIVE_SESSION_EVENT));
    } catch {
      // Storage blocked: nothing was kept to discard
    }
  }

  return (
    <section aria-label="Still training?" className={CARD}>
      <Rail steps={s.steps} />
      <div className="px-3 pb-3 pt-[17px]">
        <Link href={s.href} className="flex min-h-11 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
          <Dot live={false} />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{s.title}</span>
          <Timer ms={now - s.startedAt} />
        </Link>
        {confirming ? (
          <div role="group" aria-labelledby="live-discard-q">
            <p id="live-discard-q" className="text-base font-bold text-white">
              Discard this session?
            </p>
            <p className="text-sm text-zinc-300">Nothing will be saved.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button ref={keepRef} type="button" onClick={() => setConfirming(false)} className={OUTLINE}>
                Keep session
              </button>
              <button type="button" onClick={discard} className={OUTLINE}>
                Discard
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-base font-bold text-white">Still training?</h2>
            <p className="text-sm text-zinc-300">This session has been open for {openFor(now - s.startedAt)}. Nothing is saved until you finish it.</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <Link href={s.href} className={ORANGE}>
                Keep going
              </Link>
              <Link href={`${s.href}${s.href.includes('?') ? '&' : '?'}finish=1`} className={OUTLINE}>
                Finish
              </Link>
              <button type="button" onClick={() => setConfirming(true)} className={OUTLINE}>
                Discard
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function LiveCard({ s, now, team }: { s: LiveSession; now: number; team: ReturnType<typeof useTogether> }) {
  const flash = s.endedAt !== null && now - s.endedAt < FLASH_MS;
  // Read once a minute by a screen reader, not every second: no running countdown in it
  const minutes = Math.floor(Math.max(0, now - s.startedAt) / 60000);
  const line = s.countdown ? 'timer running' : [s.line.label, s.line.text, s.line.count].filter(Boolean).join(' ');
  const label = `Back to your session: ${s.title}. ${s.position}. ${line}. ${minutes} min in.`;
  return (
    <Link href={s.href} aria-label={label} className={`${CARD} min-h-[68px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500`}>
      <Rail steps={s.steps} />
      {flash && <span aria-hidden="true" className="live-flash pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-inset ring-orange-500" />}
      <span className="flex items-center gap-3 px-3 pb-2.5 pt-[17px]">
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-sm font-semibold text-white">
            <Dot live />
            <span className="truncate">{s.title}</span>
            {team?.count && (
              <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-200">
                <Users className="h-3 w-3" aria-hidden="true" />
                {team.count} in
              </span>
            )}
          </span>
          <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-sm text-zinc-300">
            <LineTwo s={s} joined={team?.joined ?? null} />
          </span>
        </span>
        <Timer ms={now - s.startedAt} />
        <ChevronRight className="h-4 w-4 flex-shrink-0 text-zinc-400" aria-hidden="true" />
      </span>
    </Link>
  );
}

/** Inside BottomNav's nav, above the tabs; phones only, playing mode only (BottomNav decides). */
export function LiveSessionBar() {
  const pathname = usePathname();
  const [typing, setTyping] = useState(false);
  const hiddenHere = HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const { session, now } = useLiveSession(!hiddenHere && !typing);
  const shown = !!session && !hiddenHere && !typing;
  const team = useTogether(shown && !session.idle ? session.sharedId : null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onIn = (e: FocusEvent) => setTyping(isTypingField(e.target));
    const onOut = () => setTyping(false);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, []);

  // Room for the bar: `main`'s padding and the Log button read --live-bar-h
  useEffect(() => {
    const el = ref.current;
    if (!shown || !el) return;
    const root = document.documentElement;
    const set = () => root.style.setProperty('--live-bar-h', `${Math.round(el.getBoundingClientRect().height)}px`);
    set();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(set);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      root.style.removeProperty('--live-bar-h');
    };
  }, [shown]);

  if (!shown) return null;
  return (
    <div ref={ref} className="px-3 pt-2">
      {session.idle ? <StillTraining s={session} now={now} /> : <LiveCard s={session} now={now} team={team} />}
    </div>
  );
}
