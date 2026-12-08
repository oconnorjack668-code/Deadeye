// D12 part 4: training together. The migration's rules (read statically, like
// rls-rules.test.ts), the shared helpers, and the screens: invite sheet, host
// statuses, invitee card. Each screen must show nothing when the tables are
// missing (00070 not run yet).
import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';

type Rpc = { data: unknown; error: unknown };
const db = vi.hoisted(() => ({
  table: { data: [] as unknown[], error: null as unknown },
  rpc: {} as Record<string, Rpc>,
  calls: [] as Array<{ fn: string; args: unknown }>,
}));
const pushed = vi.hoisted(() => [] as string[]);
const router = vi.hoisted(() => ({ push: (h: string) => pushed.push(h), refresh: () => undefined }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => {
    const q: Record<string, unknown> = {};
    for (const m of ['select', 'gt', 'order', 'eq']) q[m] = () => q;
    q.limit = async () => db.table;
    return {
      from: () => q,
      rpc: async (fn: string, args: unknown) => {
        db.calls.push({ fn, args });
        return db.rpc[fn] ?? { data: null, error: null };
      },
    };
  },
}));

import { InviteCard } from '@/components/today/InviteCard';
import { InviteSheet } from '@/components/today/InviteSheet';
import { TodayInvites } from '@/components/today/TodayInvites';
import { buildTodaySession, sessionFromPlan } from '@/lib/todaySession';
import { TogetherButton } from '@/components/today/TogetherButton';
import { MAX_FRIEND_INVITES, MAX_TEAM_INVITES, midnightTonight, sharedCleanupError, planSlugs, readInviteResult, trainedWith, type Member } from '@/lib/sharedSessions';

const MIGRATION = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'migrations', '00070_shared_sessions.sql'), 'utf8');
const CODE = MIGRATION.replace(/--[^\n]*/g, '');

beforeEach(() => {
  db.table = { data: [], error: null };
  db.rpc = {};
  db.calls.length = 0;
  pushed.length = 0;
});

describe('00070_shared_sessions.sql', () => {
  it('switches RLS on, lets players read only their own rows, and gives them no writes', () => {
    expect(CODE).toMatch(/ALTER TABLE public\.shared_sessions ENABLE ROW LEVEL SECURITY/);
    expect(CODE).toMatch(/ALTER TABLE public\.shared_session_members ENABLE ROW LEVEL SECURITY/);
    const policies = [...CODE.matchAll(/CREATE POLICY[^;]*;/g)].map((m) => m[0]);
    expect(policies).toHaveLength(2);
    for (const p of policies) {
      expect(p).toMatch(/FOR SELECT TO authenticated/);
      expect(p).toMatch(/\(SELECT auth\.uid\(\)\)/);
    }
    expect(CODE).toMatch(/REVOKE INSERT, UPDATE, DELETE ON public\.shared_sessions FROM anon, authenticated/);
    expect(CODE).toMatch(/REVOKE INSERT, UPDATE, DELETE ON public\.shared_session_members FROM anon, authenticated/);
  });

  it('keeps coaches and under-18s apart, honours the Settings switch, and only lists players on a team', () => {
    const rule = CODE.slice(CODE.indexOf('FUNCTION public.can_invite_to_session'), CODE.indexOf('FUNCTION public.session_invite_candidates'));
    expect(rule).toMatch(/NOT public\.coach_and_minor\(p_host, p_user\)/);
    expect(rule).toMatch(/allow_session_invites/);
    expect(rule).toMatch(/f\.status = 'accepted'/);
    expect(rule).toMatch(/them\.role = 'player'/);
    // The invite runs the same rule, so an unlisted player cannot be invited directly
    const invite = CODE.slice(CODE.indexOf('FUNCTION public.invite_to_session'), CODE.indexOf('FUNCTION public.respond_session_invite'));
    expect(invite).toMatch(/can_invite_to_session\(me, x, kind\)/);
    expect(invite).toMatch(/WHEN 'team' THEN 15 ELSE 9/);
    expect(invite).toMatch(/> 30 THEN RETURN jsonb_build_object\('status', 'limit'\)/);
    // Members who are not friends with each other: a coach and an under-18 still never see each other
    const view = CODE.slice(CODE.indexOf('FUNCTION public.shared_session_view'));
    expect(view).toMatch(/NOT public\.coach_and_minor\(auth\.uid\(\), m\.user_id\)/);
  });

  it('defaults invites on, deletes with the account, and never stores makes or free text', () => {
    expect(CODE).toMatch(/allow_session_invites boolean NOT NULL DEFAULT true/);
    expect((CODE.match(/REFERENCES auth\.users\(id\) ON DELETE CASCADE/g) || []).length).toBe(2);
    expect(CODE).not.toMatch(/\bmakes\b|\battempts\b|\bnote\b|\bmessage\b/i);
    expect(CODE).toMatch(/place IN \('court_hoop', 'court_no_hoop', 'gym'\)/);
  });

  it('runs every function as definer with a fixed search_path, and grants none to anon', () => {
    const fns = [...CODE.matchAll(/CREATE OR REPLACE FUNCTION public\.(\w+)[\s\S]*?\$\$;/g)];
    expect(fns.length).toBe(9);
    for (const [body, name] of fns) {
      expect({ name, definer: /SECURITY DEFINER/.test(body), path: /SET search_path = public/.test(body) }).toEqual({ name, definer: true, path: true });
    }
    expect(CODE).not.toMatch(/GRANT EXECUTE[^;]*TO[^;]*anon/);
    expect(CODE).toMatch(/REVOKE EXECUTE ON FUNCTION public\.can_invite_to_session\(uuid, uuid, text\) FROM PUBLIC, anon, authenticated/);
  });

  it('B1: members see only the others who joined; only the host sees the rest and gets user ids', () => {
    const view = CODE.slice(CODE.indexOf('FUNCTION public.shared_session_view'), CODE.indexOf('REVOKE EXECUTE ON FUNCTION public.session_parent_ok'));
    expect(view).toContain("AND (m.status = 'joined' OR m.user_id = auth.uid() OR s.host_id = auth.uid())");
    expect(view).toContain("SELECT CASE WHEN m.user_id = auth.uid() OR s.host_id = auth.uid() THEN m.user_id END");
    expect(view).toContain("m.status <> 'cancelled'");
  });

  it('F2: a cancelled invite is kept (it counts in the 30 a day), and Not now or Cancel pauses that host for 24 hours', () => {
    expect(CODE).toContain("CHECK (status IN ('invited', 'joined', 'declined', 'cancelled'))");
    const cancel = CODE.slice(CODE.indexOf('FUNCTION public.cancel_session_invite'), CODE.indexOf('FUNCTION public.set_session_progress'));
    expect(cancel).toContain("SET status = 'cancelled', responded_at = now()");
    expect(cancel).not.toContain("DELETE");
    const rule = CODE.slice(CODE.indexOf('FUNCTION public.can_invite_to_session'), CODE.indexOf('FUNCTION public.session_invite_candidates'));
    expect(rule).toContain("m.status IN ('declined', 'cancelled')");
    expect(rule).toContain("interval '24 hours'");
    // The daily count reads every invite row this host made, cancelled ones included
    const invite = CODE.slice(CODE.indexOf('FUNCTION public.invite_to_session'), CODE.indexOf('FUNCTION public.respond_session_invite'));
    expect(invite).toContain("WHERE s.host_id = me AND m.user_id <> me AND m.invited_at > now() - interval '1 day'");
  });

  it('F3: an under-16 without parent approval is never listed, invited, or able to answer', () => {
    const gate = CODE.slice(CODE.indexOf('FUNCTION public.session_parent_ok'), CODE.indexOf('FUNCTION public.can_invite_to_session'));
    expect(gate).toContain("NOT a.is_16_plus AND a.consent_status <> 'approved'");
    const rule = CODE.slice(CODE.indexOf('FUNCTION public.can_invite_to_session'), CODE.indexOf('FUNCTION public.session_invite_candidates'));
    expect(rule).toContain("session_parent_ok(p_host)");
    expect(rule).toContain("session_parent_ok(p_user)");
    const respond = CODE.slice(CODE.indexOf('FUNCTION public.respond_session_invite'), CODE.indexOf('FUNCTION public.cancel_session_invite'));
    expect(respond).toContain("IF NOT public.session_parent_ok(auth.uid()) THEN RETURN false");
  });

  it('keeps team invites on one side of 18, and leaves the friend path to the friends rules (founder, 2026-12-07)', () => {
    const rule = CODE.slice(CODE.indexOf('FUNCTION public.can_invite_to_session'), CODE.indexOf('FUNCTION public.session_invite_candidates'));
    const team = rule.slice(rule.indexOf("WHEN 'team'"), rule.indexOf('ELSE false'));
    const friend = rule.slice(rule.indexOf("WHEN 'friend'"), rule.indexOf("WHEN 'team'"));
    expect(team).toContain('AND public.is_minor(p_host) = public.is_minor(p_user)');
    expect(friend).not.toContain('is_minor');
    // The list runs the same rule, so nobody is listed who cannot be invited
    const list = CODE.slice(CODE.indexOf('FUNCTION public.session_invite_candidates'), CODE.indexOf('FUNCTION public.invite_to_session'));
    expect(list).toContain('WHERE public.can_invite_to_session(auth.uid(), people.uid, p_who)');
    expect(fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'privacy', 'page.tsx'), 'utf8').replace(/\s+/g, ' ')).toContain(
      'Team invites stay on your side of 18'
    );
  });

  it('has no apostrophe in its comments (see 00035)', () => {
    expect(MIGRATION.split('\n').filter((l) => l.trim().startsWith('--') && l.includes("'"))).toEqual([]);
  });

  it('F5, F6: the privacy page states the real coach rule and who sees what; the parents page names it', () => {
    const read = (...p: string[]) => fs.readFileSync(path.join(__dirname, '..', ...p), 'utf8').replace(/\s+/g, ' ');
    const privacy = read('src', 'app', 'privacy', 'page.tsx');
    expect(privacy).toContain('If you are under 18, an adult who coaches can never invite you or be shown to you in a session.');
    expect(privacy).toContain('(a friend&apos;s friend may be one of them)');
    expect(privacy).toContain('The person who started it also sees who was invited and who did not join.');
    const parents = read('src', 'app', 'parents', 'WhatParentsAgreeTo.tsx');
    expect(parents).toContain('Training together: friends and teammates can invite {child} to the same session');
  });

  it('is in the data export, and cleaned up after 7 days', () => {
    const exportRoute = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'api', 'account', 'export', 'route.ts'), 'utf8');
    expect(exportRoute).toContain("'shared_session_members'");
    expect(exportRoute).toContain("from('shared_sessions').select('*').eq('host_id', user.id)");
    const cron = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'api', 'cron', 'reminders', 'route.ts'), 'utf8');
    expect(cron).toContain("from('shared_sessions')");
    expect(cron).toContain('SHARED_SESSION_KEEP_DAYS');
  });
});

describe('shared session helpers', () => {
  const m = (name: string, status: Member['status'], is_me = false): Member => ({ user_id: name, display_name: name, status, drills_done: 1, is_me, is_host: false });

  it('names only the others who joined, on your own screen', () => {
    expect(trainedWith([m('You', 'in', true), m('Cian', 'in'), m('Aoife', 'in'), m('Dara', 'not_joined')])).toBe('Trained with Cian and Aoife');
    expect(trainedWith([m('You', 'in', true), m('Dara', 'invited')])).toBeNull();
  });

  it('reads the invite result and the plan safely', () => {
    expect(readInviteResult({ status: 'ok', session_id: 's1', invited: 2 })).toEqual({ status: 'ok', sessionId: 's1', invited: 2 });
    expect(readInviteResult({ status: 'limit' })).toEqual({ status: 'limit' });
    expect(readInviteResult('nonsense')).toEqual({ status: 'error' });
    expect(planSlugs(['five-spot-midrange', 'DROP TABLE', 3])).toEqual(['five-spot-midrange']);
  });

  it('once invites are out, Today shows and starts the plan the invitees got', () => {
    const lib = [
      { slug: 'spider-dribble', name: 'Spider Dribble', skill: 'ball_handling', level: 'beginner', players: 'solo', equipment: ['ball'], duration_minutes: 5 },
      { slug: 'pivot-series', name: 'Pivot Series', skill: 'footwork', level: 'beginner', players: 'solo', equipment: ['ball'], duration_minutes: 6 },
    ];
    const base = buildTodaySession({ drills: lib, exercises: [], focus: ['ball_handling'], level: 'beginner', choice: { where: 'court_no_hoop', who: 'friend' }, seed: 1 });
    const fixed = sessionFromPlan(base, ['pivot-series'], lib);
    expect(fixed.drills.map((d) => d.slug)).toEqual(['pivot-series']);
    expect(fixed.name).toBe('Footwork');
    expect(fixed.totalMinutes).toBe(base.warmupMinutes + 6);
  });

  it('F4: reports a clean-up failure, but not a missing table before 00070', () => {
    expect(sharedCleanupError(null)).toBeNull();
    expect(sharedCleanupError({ code: '42P01', message: 'relation does not exist' })).toBeNull();
    expect(sharedCleanupError({ code: '57014', message: 'timeout' })).toBe('timeout');
    const cron = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'api', 'cron', 'reminders', 'route.ts'), 'utf8');
    expect(cron).toContain("console.error('Shared session clean-up failed'");
  });

  it('closes invites at midnight, with the founder caps', () => {
    const at = new Date(midnightTonight(new Date(2026, 11, 7, 18, 30)));
    expect([at.getDate(), at.getHours(), at.getMinutes()]).toEqual([8, 0, 0]);
    expect([MAX_FRIEND_INVITES, MAX_TEAM_INVITES]).toEqual([9, 15]);
  });
});

describe('invite screens', () => {
  const friends = Array.from({ length: 11 }, (_, i) => ({ user_id: `u${i}`, display_name: `Friend ${i}`, team_id: null, team_name: null }));

  it('Today shows no invite row at all before 00070 has run', async () => {
    db.table = { data: null as unknown as unknown[], error: { message: 'relation "shared_sessions" does not exist' } };
    const { container } = render(<TodayInvites who="friend" place="court_hoop" plan={['five-spot-midrange']} onHosted={() => undefined} />);
    // Let the probe answer, then check nothing appeared
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(db.calls).toEqual([]);
    expect(container.innerHTML).toBe('');
  });

  it('Today offers "Invite a friend", optional, once the tables exist', async () => {
    render(<TodayInvites who="friend" place="court_hoop" plan={['five-spot-midrange']} onHosted={() => undefined} />);
    expect(await screen.findByRole('button', { name: /Invite a friend/ })).toBeTruthy();
    expect(screen.getByText('Optional')).toBeTruthy();
  });

  it('shows the host who is In, Invited and Not joined, and lets an unanswered invite be cancelled', async () => {
    db.table = { data: [{ id: 's1', plan: ['five-spot-midrange'], expires_at: '2099-01-01' }], error: null };
    db.rpc.shared_session_view = {
      data: [
        { user_id: 'me', display_name: 'Sam', status: 'in', drills_done: 0, is_me: true, is_host: true },
        { user_id: 'c', display_name: 'Cian', status: 'in', drills_done: 1, is_me: false, is_host: false },
        { user_id: 'a', display_name: 'Aoife', status: 'invited', drills_done: 0, is_me: false, is_host: false },
        { user_id: 'd', display_name: 'Dara', status: 'not_joined', drills_done: 0, is_me: false, is_host: false },
      ],
      error: null,
    };
    const hosted: unknown[] = [];
    render(<TodayInvites who="friend" place="court_hoop" plan={['x']} onHosted={(h) => hosted.push(h)} />);
    expect(await screen.findByText('They close at midnight')).toBeTruthy();
    expect(screen.queryByText('Sam')).toBeNull();
    expect(screen.getByText('In')).toBeTruthy();
    expect(screen.getByText('Invited')).toBeTruthy();
    expect(screen.getByText('Not joined')).toBeTruthy();
    expect(hosted.at(-1)).toEqual({ id: 's1', plan: ['five-spot-midrange'] });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel the invite to Aoife' }));
    await waitFor(() => expect(db.calls.some((c) => c.fn === 'cancel_session_invite')).toBe(true));
    expect(db.calls.find((c) => c.fn === 'cancel_session_invite')?.args).toEqual({ p_session: 's1', p_user: 'a' });
  });

  it('lets a host pick up to 9 friends and sends the plan, place and midnight close', async () => {
    db.rpc.session_invite_candidates = { data: friends, error: null };
    db.rpc.invite_to_session = { data: { status: 'ok', session_id: 's9', invited: 9 }, error: null };
    const sent: string[] = [];
    render(<InviteSheet who="friend" sessionId={null} place="court_no_hoop" plan={['spider-dribble']} onClose={() => undefined} onSent={(id) => sent.push(id)} />);
    expect(await screen.findByText(/Up to 9 friends/)).toBeTruthy();
    const boxes = screen.getAllByRole('checkbox') as HTMLInputElement[];
    boxes.forEach((b) => fireEvent.click(b));
    expect(boxes.filter((b) => b.checked)).toHaveLength(9);
    expect(boxes.filter((b) => b.disabled)).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Send invite (9)' }));
    await waitFor(() => expect(sent).toEqual(['s9']));
    const args = db.calls.find((c) => c.fn === 'invite_to_session')!.args as Record<string, unknown>;
    expect(args).toMatchObject({ p_session: null, p_place: 'court_no_hoop', p_who: 'friend', p_plan: ['spider-dribble'] });
    expect((args.p_invitees as string[]).length).toBe(9);
  });

  it('says so when there is nobody to invite, with a way to Friends', async () => {
    db.rpc.session_invite_candidates = { data: [], error: null };
    render(<InviteSheet who="friend" sessionId={null} place="court_hoop" plan={['x']} onClose={() => undefined} onSent={() => undefined} />);
    expect(await screen.findByRole('dialog', { name: 'No friends to invite yet' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Go to Friends/ }).getAttribute('href')).toBe('/friends');
  });

  it('says why when the daily limit is reached', async () => {
    db.rpc.session_invite_candidates = { data: friends.slice(0, 1), error: null };
    db.rpc.invite_to_session = { data: { status: 'limit' }, error: null };
    render(<InviteSheet who="friend" sessionId={null} place="court_hoop" plan={['x']} onClose={() => undefined} onSent={() => undefined} />);
    fireEvent.click(await screen.findByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Send invite (1)' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/30 invites today/);
  });
});

describe('InviteCard', () => {
  const invite = {
    sessionId: 's1',
    hostName: 'Cian',
    placeLabel: 'At a hoop',
    sessionName: 'Shooting and finishing',
    drills: 3,
    minutes: 19,
    slugs: ['five-spot-midrange', 'speed-layups'],
  };

  it('F1: says what joining shares', () => {
    render(<InviteCard invite={invite} />);
    expect(screen.getByText('If you join, the others who join see your name and how many drills you have done. Never your makes.')).toBeTruthy();
  });

  it('gives Join session and Not now the same size', () => {
    render(<InviteCard invite={invite} />);
    expect(screen.getByRole('heading', { name: 'Cian invited you to train today' })).toBeTruthy();
    const join = screen.getByRole('button', { name: 'Join session' });
    const later = screen.getByRole('button', { name: 'Not now' });
    const size = (c: string) => c.split(' ').filter((k) => /^(h-|flex-1)/.test(k)).sort();
    expect(size(join.className)).toEqual(size(later.className));
    expect(screen.getByRole('link', { name: 'Turn invites off in Settings' }).getAttribute('href')).toBe('/settings');
  });

  it('Join opens the same session, marked as shared', async () => {
    db.rpc.respond_session_invite = { data: true, error: null };
    render(<InviteCard invite={invite} />);
    fireEvent.click(screen.getByRole('button', { name: 'Join session' }));
    await waitFor(() => expect(pushed).toEqual(['/train/session?drills=five-spot-midrange,speed-layups&shared=s1']));
  });

  it('Not now is silent: the card goes, nothing else', async () => {
    render(<InviteCard invite={invite} />);
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    await waitFor(() => expect(screen.queryByRole('heading', { name: /invited you/ })).toBeNull());
    expect(db.calls).toEqual([{ fn: 'respond_session_invite', args: { p_session: 's1', p_join: false } }]);
    expect(pushed).toEqual([]);
  });
});

describe('TogetherButton', () => {
  it('lists members without their ids (keyed by position) and never shows makes', async () => {
    db.rpc.shared_session_view = {
      data: [
        { user_id: 'me', display_name: 'Sam', status: 'in', drills_done: 1, is_me: true, is_host: false },
        { user_id: null, display_name: 'Cian', status: 'in', drills_done: 2, is_me: false, is_host: true },
        { user_id: null, display_name: 'Aoife', status: 'in', drills_done: 0, is_me: false, is_host: false },
      ],
      error: null,
    };
    render(<TogetherButton sessionId="s1" drillsDone={1} drillCount={3} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Training together: Cian +1' }));
    expect(screen.getByText('You')).toBeTruthy();
    expect(screen.getByText('2 of 3')).toBeTruthy();
    expect(screen.getByText('0 of 3')).toBeTruthy();
    expect(db.calls.some((c) => c.fn === 'set_session_progress')).toBe(true);
  });
});
