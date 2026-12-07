// src/app/(app)/train/session/page.tsx
// The Today session runner (D12). Start on Today opens it with ?drills=<slug>,...;
// the warm-up comes first. Drills are read with the player's own client (the
// library is readable by every signed-in player).
import React from 'react';
import { redirect } from 'next/navigation';
import { requireUser, getCurrentProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { WARM_UP_SLUG } from '@/lib/drills';
import { parseSlugs, type RunnerDrill } from '@/lib/sessionRunner';
import { sessionName } from '@/lib/todaySession';
import { SessionRunner } from './SessionRunner';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Today’s session - Deadeye' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COLUMNS = 'slug, name, skill, level, players, reps, duration_minutes, coaching_cues, tracks_makes';

export default async function TodaySessionPage({ searchParams }: { searchParams: Promise<{ drills?: string; shared?: string; finish?: string }> }) {
  await requireUser();
  const { drills: raw, shared, finish } = await searchParams;
  const slugs = parseSlugs(raw).filter((s) => s !== WARM_UP_SLUG);
  if (!slugs.length) redirect('/dashboard');

  const supabase = await createClient();
  const [{ data }, profile] = await Promise.all([
    supabase.from('drills').select(COLUMNS).in('slug', [WARM_UP_SLUG, ...slugs]),
    getCurrentProfile(),
  ]);
  const rows = (data ?? []) as RunnerDrill[];
  const bySlug = new Map(rows.map((d) => [d.slug, d]));
  const drills = slugs.map((s) => bySlug.get(s)).filter((d): d is RunnerDrill => !!d);
  if (!drills.length) redirect('/dashboard');

  return (
    <SessionRunner
      title={sessionName(drills.map((d) => d.skill))}
      warmUp={bySlug.get(WARM_UP_SLUG) ?? null}
      drills={drills}
      coachOn={profile?.ai_coaching_enabled !== false}
      // Whether this player is in it is the database's call (shared_session_view)
      sharedId={shared && UUID.test(shared) ? shared : null}
      finishOnOpen={finish === '1'}
    />
  );
}
