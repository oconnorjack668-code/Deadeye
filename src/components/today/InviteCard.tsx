// src/components/today/InviteCard.tsx
// The invitee's card at the top of Today (D12 part 4, mockup ...-invite.png 3):
// who invited you, where, the session, and Join session / Not now the same
// size. In the app only. Not now is silent: the host just sees Not joined.
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Clock, Target } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export interface InviteCardData {
  sessionId: string;
  hostName: string;
  /** "At a hoop" */
  placeLabel: string;
  sessionName: string;
  drills: number;
  minutes: number;
  slugs: string[];
}

const HALF =
  'inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:opacity-50';

export function InviteCard({ invite }: { invite: InviteCardData }) {
  const router = useRouter();
  const [gone, setGone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function answer(join: boolean) {
    setBusy(true);
    setMessage(null);
    const { data, error } = await createClient().rpc('respond_session_invite', { p_session: invite.sessionId, p_join: join });
    setBusy(false);
    if (!join) {
      setGone(true);
      return;
    }
    if (error || !data) {
      setMessage(error ? 'Could not join. Check your signal and try again.' : 'That invite has closed.');
      return;
    }
    router.push(`/train/session?drills=${invite.slugs.join(',')}&shared=${invite.sessionId}`);
  }

  if (gone) return null;
  const initial = invite.hostName.trim().charAt(0).toUpperCase() || '?';

  return (
    <section aria-labelledby={`invite-${invite.sessionId}`} className="mb-4 rounded-2xl border border-zinc-700 bg-zinc-900/70 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800 font-bold text-zinc-200" aria-hidden="true">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Session invite</p>
          <h2 id={`invite-${invite.sessionId}`} className="text-lg font-black leading-tight text-white">
            {invite.hostName} invited you to train today
          </h2>
        </div>
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm text-zinc-300">
        <Target className="h-4 w-4 text-zinc-400" aria-hidden="true" /> {invite.placeLabel}
      </p>
      <p className="mt-1 flex items-center gap-2 text-sm text-zinc-300">
        <Clock className="h-4 w-4 text-zinc-400" aria-hidden="true" />
        {invite.sessionName} · {invite.drills} drill{invite.drills === 1 ? '' : 's'} · about {invite.minutes} min
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" disabled={busy} onClick={() => answer(true)} className={`${HALF} bg-orange-600 text-white`}>
          <Check className="h-5 w-5" aria-hidden="true" /> Join session
        </button>
        <button type="button" disabled={busy} onClick={() => answer(false)} className={`${HALF} border border-zinc-500/70 text-zinc-100`}>
          Not now
        </button>
      </div>
      {message && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {message}
        </p>
      )}
      <p className="mt-3 text-sm text-zinc-400">
        If you join, the others who join see your name and how many drills you have done. Never your makes.
      </p>
      <p className="mt-1 text-sm text-zinc-400">
        Only friends and teammates can invite you.{' '}
        <Link href="/settings" className="underline underline-offset-2 hover:text-white">
          Turn invites off in Settings
        </Link>
        .
      </p>
    </section>
  );
}
