// src/components/today/InviteSheet.tsx
// "Invite a friend" / "Invite your team" (D12 part 4, mockup ...-invite.png 1, 4, 5):
// only the people session_invite_candidates() returns (accepted friends, or
// players on a shared team; never coaches, never anyone who turned invites
// off), no search, no link, no reason shown for anyone missing.
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { UserPlus, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Location } from '@/lib/generator';
import { inviteCap, inviteErrorText, midnightTonight, readInviteResult, type InviteGroup } from '@/lib/sharedSessions';
import { BottomSheet } from './BottomSheet';

interface Candidate {
  user_id: string;
  display_name: string;
  team_id: string | null;
  team_name: string | null;
}

const HALF =
  'inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500';

function Initial({ name }: { name: string }) {
  return (
    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800 text-sm font-bold text-zinc-200" aria-hidden="true">
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}

export function InviteSheet({
  who,
  sessionId,
  place,
  plan,
  onClose,
  onSent,
}: {
  who: InviteGroup;
  /** The host session already open, when adding people to it */
  sessionId: string | null;
  place: Location;
  plan: string[];
  onClose: () => void;
  onSent: (sessionId: string) => void;
}) {
  const [people, setPeople] = useState<Candidate[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cap = inviteCap(who);

  useEffect(() => {
    let cancelled = false;
    createClient()
      .rpc('session_invite_candidates', { p_who: who })
      .then(({ data, error: e }) => {
        if (cancelled) return;
        if (e) setFailed(true);
        else setPeople((data ?? []) as Candidate[]);
      });
    return () => {
      cancelled = true;
    };
  }, [who]);

  // A player on two of your teams is listed once, under the first
  const list = useMemo(() => (people ?? []).filter((p, i, all) => all.findIndex((q) => q.user_id === p.user_id) === i), [people]);
  const teams = [...new Set(list.map((p) => p.team_name).filter((t): t is string => !!t))];

  function toggle(id: string) {
    setError(null);
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < cap ? [...cur, id] : cur));
  }

  const everyone = list.slice(0, cap).map((p) => p.user_id);
  const allPicked = everyone.length > 0 && everyone.every((id) => picked.includes(id));

  async function send() {
    if (!picked.length) return;
    setSending(true);
    setError(null);
    const { data, error: e } = await createClient().rpc('invite_to_session', {
      p_session: sessionId,
      p_place: place,
      p_who: who,
      p_plan: plan,
      p_expires_at: midnightTonight(),
      p_invitees: picked,
    });
    const result = e ? ({ status: 'error' } as const) : readInviteResult(data);
    setSending(false);
    if (result.status === 'ok' && result.sessionId) onSent(result.sessionId);
    else setError(inviteErrorText(result, who) ?? 'Could not send the invite.');
  }

  const title = who === 'team' ? 'Invite your team' : 'Invite a friend';

  if (failed || (people && list.length === 0)) {
    return (
      <BottomSheet title={who === 'team' ? 'No teammates to invite yet' : 'No friends to invite yet'} onClose={onClose}>
        <p className="mt-2 text-sm text-zinc-300">
          {failed
            ? 'Invites are not available right now.'
            : who === 'team'
              ? 'Join a team in Teams, then you can invite its players to a session. Only friends and teammates can be invited.'
              : 'Add friends in Friends, then you can invite them to a session. Only friends and teammates can be invited.'}
        </p>
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onClose} className={`${HALF} border border-zinc-500/70 text-zinc-100`}>
            Not now
          </button>
          {!failed && (
            <Link href={who === 'team' ? '/teams' : '/friends'} className={`${HALF} border border-zinc-500/70 text-zinc-100`}>
              <Users className="h-5 w-5" aria-hidden="true" /> {who === 'team' ? 'Go to Teams' : 'Go to Friends'}
            </Link>
          )}
        </div>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet title={title} onClose={onClose}>
      <p className="mt-1 text-sm text-zinc-300">
        {who === 'team' && teams.length ? `${teams.join(', ')}, players only. ` : ''}
        They get a card in Deadeye and can join or say not now. {who === 'team' ? `Up to ${cap} teammates.` : `Up to ${cap} friends.`}
      </p>

      {!people ? (
        <p className="mt-4 text-sm text-zinc-400" role="status">
          Loading…
        </p>
      ) : (
        <fieldset className="mt-3">
          <legend className="sr-only">{who === 'team' ? 'Teammates' : 'Friends'}</legend>
          {who === 'team' && (
            <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 border-b border-zinc-800 text-sm font-semibold text-white">
              Select everyone ({Math.min(list.length, cap)})
              <input
                type="checkbox"
                checked={allPicked}
                onChange={() => setPicked(allPicked ? [] : everyone)}
                className="h-6 w-6 accent-orange-600"
              />
            </label>
          )}
          <ul>
            {list.map((p) => {
              const on = picked.includes(p.user_id);
              return (
                <li key={p.user_id} className="border-b border-zinc-800 last:border-b-0">
                  <label className="flex min-h-14 cursor-pointer items-center gap-3 text-sm font-semibold text-white">
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={!on && picked.length >= cap}
                      onChange={() => toggle(p.user_id)}
                      className="h-6 w-6 flex-shrink-0 accent-orange-600"
                    />
                    <Initial name={p.display_name} />
                    <span className="min-w-0 flex-1 truncate">{p.display_name}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}

      <p className="mt-3 text-sm text-zinc-400">Only {who === 'team' ? 'teammates' : 'friends'} who can join today are shown.</p>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={onClose} className={`${HALF} border border-zinc-500/70 text-zinc-100`}>
          Not now
        </button>
        <button type="button" onClick={send} disabled={!picked.length || sending} className={`${HALF} bg-orange-600 text-white disabled:opacity-50`}>
          <UserPlus className="h-5 w-5" aria-hidden="true" />
          {sending ? 'Sending…' : `Send invite${picked.length ? ` (${picked.length})` : ''}`}
        </button>
      </div>
    </BottomSheet>
  );
}
