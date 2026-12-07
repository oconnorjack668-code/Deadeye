// src/components/today/TogetherButton.tsx
// In the session runner's header when training together (D12 part 4, mockup
// ...-invite.png 6): "Cian +1" opens "Training together": names, In / Not
// joined, drills done. Never anyone's makes or shots. It also tells the
// others how many drills this player has done, a count and nothing more.
'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { STATUS_LABEL, type Member } from '@/lib/sharedSessions';
import { BottomSheet } from './BottomSheet';

async function fetchMembers(sessionId: string): Promise<Member[]> {
  const { data, error } = await createClient().rpc('shared_session_view', { p_session: sessionId });
  return error ? [] : ((data ?? []) as Member[]);
}

export function TogetherButton({ sessionId, drillsDone, drillCount }: { sessionId: string; drillsDone: number; drillCount: number }) {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [open, setOpen] = useState(false);

  const load = useCallback(() => fetchMembers(sessionId).then(setMembers), [sessionId]);

  useEffect(() => {
    let cancelled = false;
    fetchMembers(sessionId).then((m) => {
      if (!cancelled) setMembers(m);
    });
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  // A count of drills done, sent when it changes; fire and forget
  useEffect(() => {
    void createClient()
      .rpc('set_session_progress', { p_session: sessionId, p_drills_done: drillsDone })
      .then(
        () => undefined,
        () => undefined
      );
  }, [sessionId, drillsDone]);

  const others = (members ?? []).filter((m) => !m.is_me && m.status === 'in');
  // Before 00070, or when this player is not in the session, there is nothing to show
  if (!members?.length) return null;

  const label = others.length ? `${others[0].display_name}${others.length > 1 ? ` +${others.length - 1}` : ''}` : 'Together';
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          void load();
        }}
        className="ml-auto inline-flex h-11 max-w-[45%] flex-shrink-0 items-center gap-2 rounded-xl border border-zinc-700 px-3 text-sm font-semibold text-zinc-100 hover:bg-zinc-800"
        aria-label={`Training together: ${label}`}
      >
        <Users className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
        <span className="truncate">{label}</span>
      </button>
      {open && (
        <BottomSheet title="Training together" onClose={() => setOpen(false)}>
          <ul className="mt-3">
            {members.map((m, i) => (
              // Keyed by position: other members' ids are not handed out
              <li key={i} className="flex min-h-12 items-center gap-3 border-b border-zinc-800 text-sm">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800 font-bold text-zinc-200" aria-hidden="true">
                  {m.display_name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 truncate font-semibold text-white">{m.is_me ? 'You' : m.display_name}</span>
                {m.status === 'in' ? (
                  <span className="font-black text-white tabular-nums">
                    {m.drills_done} of {drillCount}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-zinc-400">{STATUS_LABEL[m.status]}</span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-zinc-400">Drills done so far. Everyone logs their own shots, and nobody sees anyone else&apos;s makes here.</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl border border-zinc-500/70 text-base font-semibold text-zinc-100"
          >
            Back to my drill
          </button>
        </BottomSheet>
      )}
    </>
  );
}
