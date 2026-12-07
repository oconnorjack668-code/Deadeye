// src/lib/sharedSessions.ts
// Train together (D12 part 4, migration 00070): the rules the screens share.
// The database decides who may be invited and writes every row; this file is
// the limits the screens show, the words for each status, and the small
// conversions between what the functions return and what the screens need.
import type { Json } from '@/lib/supabase/types';

/** Up to 9 friends (10 players with the host, a 5-on-5 pickup game), or a team of up to 15 (founder, 2026-12-07). */
export const MAX_FRIEND_INVITES = 9;
export const MAX_TEAM_INVITES = 15;
/** Deleted by the daily clean-up after this many days (and with the account). */
export const SHARED_SESSION_KEEP_DAYS = 7;

/**
 * The 7-day clean-up's error worth reporting, or null. 42P01 (table missing)
 * only means 00070 has not run yet.
 */
export function sharedCleanupError(error: { code?: string; message: string } | null): string | null {
  if (!error || error.code === '42P01') return null;
  return error.message;
}

export type InviteGroup = 'friend' | 'team';

export function inviteCap(who: InviteGroup): number {
  return who === 'team' ? MAX_TEAM_INVITES : MAX_FRIEND_INVITES;
}

/** Invites close at midnight on the host's phone. */
export function midnightTonight(now = new Date()): string {
  const d = new Date(now);
  d.setHours(24, 0, 0, 0);
  return d.toISOString();
}

const SLUG = /^[a-z0-9-]{1,60}$/;

/** The plan as drill slugs; anything that is not a slug is dropped. */
export function planSlugs(plan: Json | null | undefined): string[] {
  return Array.isArray(plan) ? plan.filter((s): s is string => typeof s === 'string' && SLUG.test(s)).slice(0, 6) : [];
}

export type MemberStatus = 'in' | 'invited' | 'not_joined';

/** The host sees In, Invited, or Not joined (declined and expired look the same: not now is silent). */
export const STATUS_LABEL: Record<MemberStatus, string> = { in: 'In', invited: 'Invited', not_joined: 'Not joined' };

export interface Member {
  /** Only for your own row, or for everyone when you are the host (Cancel needs it) */
  user_id: string | null;
  display_name: string;
  status: MemberStatus;
  drills_done: number;
  is_me: boolean;
  is_host: boolean;
}

/** "Cian", "Cian and Aoife", "Cian, Aoife and Dara": the others who joined, for your own finished screen. */
export function trainedWith(members: Member[]): string | null {
  const names = members.filter((m) => !m.is_me && m.status === 'in').map((m) => m.display_name);
  if (!names.length) return null;
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return `Trained with ${list}`;
}

export type InviteResult = { status: 'ok'; sessionId: string | null; invited: number } | { status: 'bad_plan' | 'closed' | 'too_many' | 'limit' | 'error' };

/** invite_to_session's jsonb, read safely. */
export function readInviteResult(data: Json | null): InviteResult {
  const v = data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, Json>) : null;
  const status = v?.status;
  if (status === 'ok') {
    return { status: 'ok', sessionId: typeof v?.session_id === 'string' ? v.session_id : null, invited: typeof v?.invited === 'number' ? v.invited : 0 };
  }
  if (status === 'bad_plan' || status === 'closed' || status === 'too_many' || status === 'limit') return { status };
  return { status: 'error' };
}

export function inviteErrorText(r: InviteResult, who: InviteGroup): string | null {
  switch (r.status) {
    case 'ok':
      return null;
    case 'limit':
      return 'That is 30 invites today. You can send more tomorrow.';
    case 'too_many':
      return who === 'team' ? `Up to ${MAX_TEAM_INVITES} teammates in one session.` : `Up to ${MAX_FRIEND_INVITES} friends in one session.`;
    case 'closed':
      return 'Those invites have closed. Start a new session to invite people.';
    case 'bad_plan':
      return 'This session cannot be shared. Try Swap drills.';
    default:
      return 'Could not send the invite. Check your signal and try again.';
  }
}
