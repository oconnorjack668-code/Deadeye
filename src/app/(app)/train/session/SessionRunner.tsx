// src/app/(app)/train/session/SessionRunner.tsx
// The Today session, one drill a card (D12, mockup ...-drill.png): slim header,
// segmented progress, the drill's cues, makes and shots boxes for drills that
// count makes, a timer and "I did this drill" for the rest, Ask the coach, and
// Back / Next drill at the bottom. Finish opens the logger's own sheet and
// saves through saveBasketballSession, offline queue included.
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ChevronLeft, ChevronRight, MessageCircle, Minus, Plus, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { sessionSchema } from '@/lib/validation';
import { localDateString } from '@/lib/dates';
import { skillLabel } from '@/lib/drills';
import { planFor } from '@/lib/drillTimer';
import { FREE_CHAT_PER_DAY } from '@/lib/ai/chat';
import { DrillTimer } from '@/components/DrillTimer';
import { DrillCourt } from '@/components/drills/DrillCourt';
import { DiscardConfirm } from '@/components/layout/DiscardConfirm';
import { TogetherButton } from '@/components/today/TogetherButton';
import { SavedOfflineCard } from '@/components/SavedOfflineCard';
import { FinishSheet, type FinishValues } from '@/components/basketball/FinishSheet';
import { LIVE_SESSION_EVENT, type RunnerStepMeta } from '@/lib/liveSession';
import { enqueue, getUserIdForSave, isOffline, newId, NOT_KEPT_MESSAGE, saveBasketballSession, type BasketballSavePayload } from '@/lib/offline';
import {
  EMPTY_COUNT,
  SESSION_DRAFT_KEY,
  adjust,
  coachQuestionHref,
  isDone,
  payloadDrills,
  plannedShots,
  readDraft,
  sessionTypeFor,
  type RunnerDrill,
  type SessionDraft,
  type StepCount,
} from '@/lib/sessionRunner';

const NEXT =
  'inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-base font-semibold text-white shadow-md shadow-orange-950/20 transition-all duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]';
const OUTLINE_SQUARE =
  'inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-zinc-500/70 text-zinc-100 hover:bg-zinc-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:opacity-40';

function Counter({ label, value, onMinus, onPlus }: { label: string; value: number; onMinus: () => void; onPlus: () => void }) {
  return (
    <div className="flex-1 rounded-2xl border border-zinc-700 p-3 text-center">
      <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{label}</div>
      <output aria-live="polite" aria-label={label} className="block text-5xl font-black text-white tabular-nums">
        {value}
      </output>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={onMinus} aria-label={`One less: ${label.toLowerCase()}`} className="flex h-12 flex-1 items-center justify-center rounded-xl border border-zinc-600 text-zinc-100 hover:bg-zinc-800">
          <Minus className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={onPlus} aria-label={`One more: ${label.toLowerCase()}`} className="flex h-12 flex-1 items-center justify-center rounded-xl border border-zinc-600 text-zinc-100 hover:bg-zinc-800">
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Minutes since the session started, as the finish sheet takes them (5 to 360). */
function minutesSince(startedAt: number): number {
  return Math.min(360, Math.max(5, Math.round((Date.now() - startedAt) / 60000)));
}

export function SessionRunner({
  title,
  warmUp,
  drills,
  coachOn,
  sharedId = null,
  finishOnOpen = false,
}: {
  /** The session's name, under "Drill 1 of 3" */
  title: string;
  warmUp: RunnerDrill | null;
  drills: RunnerDrill[];
  /** False when the player turned the AI coach off in Settings */
  coachOn: boolean;
  /** A train-together session (00070) this player joined or started */
  sharedId?: string | null;
  /** "Finish" on the live session bar's "Still training?" (D13): open the finish sheet once the draft is back */
  finishOnOpen?: boolean;
}) {
  const router = useRouter();
  const steps = warmUp ? [warmUp, ...drills] : drills;
  const plan = drills.map((d) => d.slug).join(',');

  const [draft, setDraft] = useState<SessionDraft>(() => ({ plan, startedAt: Date.now(), index: 0, counts: {} }));
  const [restored, setRestored] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [finish, setFinish] = useState<FinishValues>(() => ({
    sessionDate: localDateString(),
    sessionType: sessionTypeFor(drills),
    durationMinutes: 20,
    intensityRpe: 6,
    quality: 3,
    notes: '',
  }));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  // Come back to the same drill and counts after leaving mid-session (kept on this phone only)
  useEffect(() => {
    let saved: SessionDraft | null = null;
    try {
      saved = readDraft(localStorage.getItem(SESSION_DRAFT_KEY), plan);
    } catch {
      // storage blocked: start fresh
    }
    // One read on arrival; the effect below keeps it written from then on
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setDraft({ ...saved, index: Math.min(saved.index, steps.length - 1) });
    setRestored(true);
    if (finishOnOpen) {
      // Once: a reload should not open it again
      const q = new URLSearchParams(window.location.search);
      q.delete('finish');
      window.history.replaceState(null, '', `${window.location.pathname}?${q.toString()}`);
      if (saved && drills.some((d) => isDone(d, saved.counts[d.slug]))) {
        setFinish((f) => ({ ...f, durationMinutes: minutesSince(saved.startedAt) }));
        setFinishOpen(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan]);

  useEffect(() => {
    if (!restored) return;
    // The live session bar (D13) reads this draft on other pages: the title, each step's name and planned
    // shots (all from the public drill library), when it last changed, and the session to train with
    const all = warmUp ? [warmUp, ...drills] : drills;
    const steps: RunnerStepMeta[] = all.map((s, i) => ({
      slug: s.slug,
      name: s.name,
      makes: s.tracks_makes,
      planned: s.tracks_makes ? plannedShots(s.reps) : null,
      ...(warmUp && i === 0 ? { warmUp: true } : {}),
    }));
    try {
      localStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify({ ...draft, title, steps, sharedId, updatedAt: Date.now() }));
      window.dispatchEvent(new Event(LIVE_SESSION_EVENT));
    } catch {
      // storage full or blocked: the session still runs, it just will not survive a reload
    }
  }, [draft, restored, title, warmUp, drills, sharedId]);

  const index = Math.min(draft.index, steps.length - 1);
  const step = steps[index];
  const isWarmUp = !!warmUp && index === 0;
  const count = draft.counts[step.slug] ?? EMPTY_COUNT;
  const drillNumber = warmUp ? index : index + 1;
  const last = index === steps.length - 1;
  const planned = step.tracks_makes ? plannedShots(step.reps) : null;

  function setCount(next: StepCount) {
    setDraft((d) => ({ ...d, counts: { ...d.counts, [step.slug]: next } }));
  }

  function go(to: number) {
    setError(null);
    // Moving on stops a drill timer, as leaving its card does
    setDraft((d) => ({ ...d, timer: undefined, index: Math.max(0, Math.min(steps.length - 1, to)) }));
    window.scrollTo?.({ top: 0 });
  }

  function openFinish() {
    if (!drills.some((d) => isDone(d, draft.counts[d.slug]))) {
      setError('Log some shots or tick "I did this drill" on at least one drill before you finish.');
      return;
    }
    setError(null);
    setFinish((f) => ({ ...f, durationMinutes: minutesSince(draft.startedAt) }));
    setFinishOpen(true);
  }

  function clearDraft() {
    try {
      localStorage.removeItem(SESSION_DRAFT_KEY);
      window.dispatchEvent(new Event(LIVE_SESSION_EVENT));
    } catch {
      // ignore
    }
  }

  function discard() {
    clearDraft();
    router.push('/dashboard');
  }

  async function save() {
    const parsed = sessionSchema.safeParse({
      sessionDate: finish.sessionDate,
      sessionType: finish.sessionType,
      durationMinutes: Number(finish.durationMinutes),
      intensityRpe: Number(finish.intensityRpe),
      perceivedQuality: Number(finish.quality),
      notes: finish.notes || null,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setSaving(true);
    setError(null);
    const supabase = createClient();
    const userId = await getUserIdForSave(supabase);
    if (!userId) {
      if (isOffline()) {
        setError('You are offline and not logged in on this phone. Your session is kept here; save it once you are back online.');
        setSaving(false);
      } else {
        router.push('/login');
      }
      return;
    }
    const payload: BasketballSavePayload = {
      id: newId(),
      session: {
        session_date: finish.sessionDate,
        // From the fixed SESSION_TYPES list, never free text
        session_type: finish.sessionType as BasketballSavePayload['session']['session_type'],
        duration_minutes: Number(finish.durationMinutes),
        intensity_rpe: Number(finish.intensityRpe),
        perceived_quality: Number(finish.quality),
        notes: finish.notes || null,
      },
      drills: payloadDrills(drills, draft.counts),
    };
    const result = isOffline() ? { network: true, error: 'offline' } : await saveBasketballSession(supabase, userId, payload);
    if (result.error && !result.network) {
      setError(`${result.error}. Nothing was saved, please try again.`);
      setSaving(false);
      return;
    }
    if (result.network) {
      const kept = enqueue({ id: payload.id, kind: 'basketball', userId, label: `${title} · ${payload.drills.length} drills`, createdAt: Date.now(), payload });
      if (!kept) {
        setError(NOT_KEPT_MESSAGE);
        setSaving(false);
        return;
      }
      clearDraft();
      setSaving(false);
      setFinishOpen(false);
      setSavedOffline(true);
      return;
    }
    clearDraft();
    const q = new URLSearchParams({ id: payload.id, drills: plan, name: title });
    if (sharedId) q.set('shared', sharedId);
    router.push(`/train/session/done?${q.toString()}`);
    router.refresh();
  }

  if (savedOffline) {
    return (
      <SavedOfflineCard
        what="session"
        backHref="/dashboard"
        onAnother={() => {
          setDraft({ plan, startedAt: Date.now(), index: 0, counts: {} });
          setSavedOffline(false);
        }}
      />
    );
  }

  const done = drills.filter((d) => isDone(d, draft.counts[d.slug]));
  const makes = done.reduce((n, d) => n + (d.tracks_makes ? draft.counts[d.slug].makes : 0), 0);
  const shots = done.reduce((n, d) => n + (d.tracks_makes ? draft.counts[d.slug].shots : 0), 0);

  return (
    <div className="flex-1 overflow-auto">
      <div className="mx-auto max-w-xl pb-28">
        {/* Slim header: no tab bar while training */}
        <header className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3">
          <Link href="/dashboard" aria-label="Close the session (your progress is kept on this phone)" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-zinc-700 text-zinc-300 hover:text-white">
            <X className="h-5 w-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <p className="font-bold text-white">{isWarmUp ? 'Warm-up' : `Drill ${drillNumber} of ${drills.length}`}</p>
            <p className="truncate text-sm text-zinc-400">{title}</p>
          </div>
          {sharedId && <TogetherButton sessionId={sharedId} drillsDone={done.length} drillCount={drills.length} />}
        </header>

        <div className="px-4 pt-3">
          <ol className="flex gap-1.5" aria-label={`Step ${index + 1} of ${steps.length}`}>
            {steps.map((s, i) => (
              <li
                key={s.slug}
                aria-current={i === index ? 'step' : undefined}
                className={`h-1.5 flex-1 rounded-full ${i === index ? 'bg-orange-600' : i < index ? 'bg-zinc-300' : 'bg-zinc-700'}`}
              >
                <span className="sr-only">{s.name}</span>
              </li>
            ))}
          </ol>

          <h1 className="mt-4 text-2xl font-black tracking-tight text-white">{step.name}</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {skillLabel(step.skill)} · <span className="capitalize">{step.level}</span> · {step.reps}
          </p>

          {/* Keyed so each drill's diagram plays once when its card arrives */}
          <DrillCourt key={step.slug} slug={step.slug} name={step.name} />


          {step.coaching_cues.length > 0 && (
            <section className="mt-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" /> Coaching cues
              </h2>
              <ul className="mt-2 space-y-1.5 text-sm text-zinc-300">
                {step.coaching_cues.slice(0, 3).map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          )}

          {step.tracks_makes ? (
            <section className="mt-5" aria-label="Count your shots">
              <div className="flex gap-3">
                <Counter label="Makes" value={count.makes} onMinus={() => setCount(adjust(count, 'makes', -1))} onPlus={() => setCount(adjust(count, 'makes', 1))} />
                <Counter label="Shots taken" value={count.shots} onMinus={() => setCount(adjust(count, 'shots', -1))} onPlus={() => setCount(adjust(count, 'shots', 1))} />
              </div>
              {planned && (
                <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                  <span className="text-zinc-400">
                    Planned: {planned} shots ({step.reps})
                  </span>
                  <button type="button" onClick={() => setCount({ ...count, shots: Math.max(planned, count.makes) })} className="min-h-11 flex-shrink-0 font-semibold text-zinc-100 underline underline-offset-2">
                    Set shots to {planned}
                  </button>
                </div>
              )}
            </section>
          ) : (
            <section className="mt-5 space-y-3">
              <DrillTimer
                // Keyed on the restore too, so a timer running when the player left picks up again
                key={`${step.slug}-${restored}`}
                initial={planFor(step)}
                resume={draft.timer?.slug === step.slug ? draft.timer : undefined}
                onRunChange={(run) =>
                  setDraft((d) => ({ ...d, timer: run ? { slug: step.slug, ...run } : undefined }))
                }
              />
              {!isWarmUp && (
                <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-zinc-700 px-4 text-base font-semibold text-white">
                  <input type="checkbox" checked={count.done} onChange={(e) => setCount({ ...count, done: e.target.checked })} className="h-6 w-6 accent-orange-600" />
                  I did this drill
                </label>
              )}
            </section>
          )}

          {coachOn && (
            <Link href={coachQuestionHref(step)} className="mt-5 block border-t border-zinc-800 pt-4 hover:opacity-90">
              <span className="flex items-center gap-3 font-bold text-white">
                <MessageCircle className="h-5 w-5 text-zinc-400" aria-hidden="true" />
                <span className="flex-1">Ask the coach about this drill</span>
                <ChevronRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              </span>
              <span className="mt-1 block text-sm text-zinc-400">
                Opens Ask Coach with the question ready. You tap send. Free players get {FREE_CHAT_PER_DAY} questions a day.
              </span>
            </Link>
          )}

          {error && !finishOpen && (
            <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          {/* A way out at any time, as the gym logger has: Finish needs a drill done first */}
          {discarding ? (
            <DiscardConfirm className="mt-6" onKeep={() => setDiscarding(false)} onDiscard={discard} />
          ) : (
            <button type="button" onClick={() => setDiscarding(true)} className="mt-6 min-h-11 w-full text-center text-sm text-zinc-400 hover:text-red-400">
              Discard session
            </button>
          )}
        </div>
      </div>

      {/* Sticky bar: Back and the one orange action */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-zinc-950/95 px-4 py-3">
        <div className="mx-auto flex max-w-xl gap-3">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous drill" className={OUTLINE_SQUARE}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          {last ? (
            <button type="button" onClick={openFinish} className={NEXT}>
              Finish session
            </button>
          ) : (
            <button type="button" onClick={() => go(index + 1)} className={NEXT}>
              {isWarmUp ? 'Start drill 1' : 'Next drill'} <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {finishOpen && (
        <FinishSheet
          summary={`${shots ? `${makes}/${shots} shots · ` : ''}${done.length} of ${drills.length} drill${drills.length === 1 ? '' : 's'} done`}
          values={finish}
          onChange={(next) => setFinish((f) => ({ ...f, ...next }))}
          error={error}
          saving={saving}
          onSave={save}
          onClose={() => setFinishOpen(false)}
        />
      )}
    </div>
  );
}
