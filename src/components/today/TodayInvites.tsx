// src/components/today/TodayInvites.tsx
// Under "Who is training with you?" on Today when the answer is a friend or a
// team (D12 part 4, mockup ...-invite.png 2): an optional "Invite a friend",
// then, once sent, who is In, Invited or Not joined, with Cancel and "Invite
// someone else". Shows nothing at all until the database has the tables
// (migration 00070), so Today works the same before it runs.
'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, ChevronRight, Clock, Minus, UserPlus } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Location } from '@/lib/generator';
import { planSlugs, STATUS_LABEL, type InviteGroup, type Member } from '@/lib/sharedSessions';
import { InviteSheet } from './InviteSheet';

export interface Hosted {
  id: string;
  plan: string[];
}

function StatusPill({ status }: { status: Member['status'] }) {
  if (status === 'in')
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
        <Check className="h-3.5 w-3.5" aria-hidden="true" /> {STATUS_LABEL.in}
      </span>
    );
  if (status === 'invited')
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-300">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {STATUS_LABEL.invited}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400">
      <Minus className="h-3.5 w-3.5" aria-hidden="true" /> {STATUS_LABEL.not_joined}
    </span>
  );
}

interface HostState {
  available: boolean;
  hosted: Hosted | null;
  members: Member[];
}

/** This player's open session (read with RLS: only sessions they started), and who is in it. Unavailable before 00070. */
async function fetchHostState(): Promise<HostState> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('shared_sessions')
    .select('id, plan, expires_at')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(1);
  if (error) return { available: false, hosted: null, members: [] };
  const row = data?.[0];
  if (!row) return { available: true, hosted: null, members: [] };
  const hosted = { id: row.id, plan: planSlugs(row.plan) };
  const { data: view } = await supabase.rpc('shared_session_view', { p_session: hosted.id });
  return { available: true, hosted, members: ((view ?? []) as Member[]).filter((m) => !m.is_me) };
}

export function TodayInvites({
  who,
  place,
  plan,
  onHosted,
}: {
  who: InviteGroup;
  place: Location;
  /** Today's drills, the plan an invite sends */
  plan: string[];
  onHosted: (h: Hosted | null) => void;
}) {
  const [available, setAvailable] = useState(false);
  const [hosted, setHosted] = useState<Hosted | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [sheet, setSheet] = useState(false);

  const apply = useCallback(
    (s: HostState) => {
      setAvailable(s.available);
      setHosted(s.hosted);
      setMembers(s.members);
      onHosted(s.hosted);
    },
    [onHosted]
  );
  const load = useCallback(() => fetchHostState().then(apply), [apply]);

  useEffect(() => {
    let cancelled = false;
    fetchHostState().then((s) => {
      if (!cancelled) apply(s);
    });
    return () => {
      cancelled = true;
    };
  }, [apply]);

  async function cancel(userId: string) {
    if (!hosted) return;
    await createClient().rpc('cancel_session_invite', { p_session: hosted.id, p_user: userId });
    void load();
  }

  if (!available) return null;

  const label = who === 'team' ? 'Invite your team' : 'Invite a friend';
  return (
    <>
      {hosted ? (
        <section className="mt-4" aria-labelledby="today-invites">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id="today-invites" className="text-base font-bold text-white">
              Invites
            </h3>
            <span className="text-sm text-zinc-400">They close at midnight</span>
          </div>
          <ul className="mt-1">
            {members.map((m, i) => (
              <li key={m.user_id ?? i} className="flex min-h-12 items-center gap-3 border-b border-zinc-800 text-sm">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800 text-sm font-bold text-zinc-200" aria-hidden="true">
                  {m.display_name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 truncate font-semibold text-white">{m.display_name}</span>
                <StatusPill status={m.status} />
                {m.status === 'invited' && m.user_id && (
                  <button type="button" onClick={() => cancel(m.user_id!)} className="min-h-11 px-1 font-semibold text-zinc-200 underline underline-offset-2" aria-label={`Cancel the invite to ${m.display_name}`}>
                    Cancel
                  </button>
                )}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setSheet(true)} className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-zinc-300 underline underline-offset-2">
            <UserPlus className="h-4 w-4 text-zinc-400" aria-hidden="true" /> Invite someone else
          </button>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="mt-3 flex min-h-12 w-full items-center gap-3 rounded-xl border border-zinc-500/70 px-4 text-left text-sm font-semibold text-white hover:bg-zinc-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
        >
          <UserPlus className="h-5 w-5 text-orange-400" aria-hidden="true" />
          <span className="flex-1">{label}</span>
          <span className="text-zinc-400">Optional</span>
          <ChevronRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
        </button>
      )}
      {sheet && (
        <InviteSheet
          who={who}
          sessionId={hosted?.id ?? null}
          place={place}
          plan={hosted?.plan ?? plan}
          onClose={() => setSheet(false)}
          onSent={() => {
            setSheet(false);
            void load();
          }}
        />
      )}
    </>
  );
}
