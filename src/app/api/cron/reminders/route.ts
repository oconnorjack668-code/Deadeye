// src/app/api/cron/reminders/route.ts
// Scheduled job, once a day at 16:00 UTC (vercel.json): sends training
// reminders to players whose reminder is due today and who haven't trained yet. Protected by CRON_SECRET
// (Vercel Cron sends it as "Authorization: Bearer <CRON_SECRET>"). Each run is saved to
// cron_runs (src/lib/cronRuns.ts) and shown at /admin/cron-runs.
import { createAdminClient } from '@/lib/supabase/admin';
import { CRON_RUN_KEEP_DAYS, withCronLog } from '@/lib/cronRuns';
import { pushConfigured, sendPush } from '@/lib/push';
import { reminderDue, reminderPush, reminderWindowOpen, streakWarningAllowed, type ReminderPrefs } from '@/lib/reminders';
import { streakState } from '@/lib/achievements';
import { addDays } from '@/lib/dates';
import { deleteAccount } from '@/lib/accountDeletion';
import { olderThanDays, UNAPPROVED_ACCOUNT_DAYS } from '@/lib/parentApproval';
import { FOUNDING_REMINDER_DAYS } from '@/lib/founding';
import { pruneOldRoutineImports } from '@/lib/routineImport';
import { clearExpiredHeardFrom } from '@/lib/heardFrom-server';
import { applyCompetitionRetention } from '@/lib/competition-server';
import { SHARED_SESSION_KEEP_DAYS, sharedCleanupError } from '@/lib/sharedSessions';

async function removeUnapprovedAccounts(admin: ReturnType<typeof createAdminClient>): Promise<number> {
  const { data: waiting, error } = await admin
    .from('age_checks')
    .select('user_id, consent_status, answered_at, withdrawn_at')
    .in('consent_status', ['pending', 'withdrawn'])
    .order('answered_at', { ascending: true })
    .limit(500);
  if (error) throw error;

  const now = new Date();
  const due = (waiting || []).filter((c) =>
    olderThanDays(c.consent_status === 'withdrawn' ? c.withdrawn_at : c.answered_at, UNAPPROVED_ACCOUNT_DAYS, now)
  );
  let removed = 0;
  // A few per run keeps the job well inside its time limit; the rest go tomorrow
  for (const c of due.slice(0, 25)) {
    const result = await deleteAccount(admin, c.user_id);
    if (result.ok) removed++;
  }
  return removed;
}

export const dynamic = 'force-dynamic';

async function run(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const admin = createAdminClient();

  // Housekeeping: crash reports, player reports and funnel steps are kept for 90 days
  const ninetyDaysAgo = new Date(Date.now() - 90 * 86_400_000).toISOString();
  for (const table of ['app_errors', 'player_reports', 'app_events'] as const) {
    await admin
      .from(table)
      .delete()
      .lt('created_at', ninetyDaysAgo)
      .then(
        () => undefined,
        () => undefined
      );
  }

  // Housekeeping: train-together sessions (00070) are deleted after 7 days;
  // their member rows go with them. Only "table missing" (before 00070 runs)
  // is quiet: any other failure is logged and in the run result, so "kept
  // 7 days" cannot silently stop being true.
  const sharedCleanup = await admin
    .from('shared_sessions')
    .delete()
    .lt('created_at', new Date(Date.now() - SHARED_SESSION_KEEP_DAYS * 86_400_000).toISOString())
    .then(
      ({ error }) => sharedCleanupError(error),
      (e: unknown) => sharedCleanupError({ message: e instanceof Error ? e.message : String(e) })
    );
  if (sharedCleanup) console.error('Shared session clean-up failed', sharedCleanup);

  // Housekeeping: the scheduled job run log (00056) is kept for a year
  await admin
    .from('cron_runs')
    .delete()
    .lt('started_at', new Date(Date.now() - CRON_RUN_KEEP_DAYS * 86_400_000).toISOString())
    .then(
      () => undefined,
      () => undefined
    );

  // Housekeeping: routine import counts only matter this month; the privacy
  // policy says they are kept for up to two months (00058)
  await pruneOldRoutineImports(admin).then(
    () => undefined,
    () => undefined
  );

  // Housekeeping: the optional "Where did you hear about Deadeye?" answer is
  // cleared 12 months after sign-up, as the privacy policy says
  const heardFrom = await clearExpiredHeardFrom(admin).catch((err) => {
    console.error('Sign-up answer clean-up failed', err);
    return { cleared: 0, failed: -1 };
  });

  // Housekeeping: founding competition entries (00067). Parent links go at
  // closing, parent names and emails after the offer ends, and every entry
  // 6 months after that, as the rules and privacy policy say
  const competition = await applyCompetitionRetention(admin).catch((err) => {
    console.error('Competition entry clean-up failed', err);
    return { step: 'failed' as const, failed: -1 };
  });

  // Housekeeping: under-16 accounts no parent approved, or whose parent withdrew
  // approval, are deleted after UNAPPROVED_ACCOUNT_DAYS (00036)
  const removed = await removeUnapprovedAccounts(admin).catch((err) => {
    console.error('Unapproved account clean-up failed', err);
    return 0;
  });

  if (!pushConfigured()) return Response.json({ error: 'VAPID keys missing', removed, heardFrom, competition, sharedCleanup }, { status: 503 });

  const { data: prefs, error } = await admin
    .from('notification_preferences')
    .select('user_id, reminder_enabled, push_enabled, reminder_days, timezone, last_reminded_on')
    .eq('reminder_enabled', true)
    .eq('push_enabled', true);
  if (error) return Response.json({ error: error.message, competition, sharedCleanup }, { status: 500 });

  // A locked under-16 (00036) cannot open the app, so a nudge to train in it is noise
  const { data: locked } = await admin
    .from('age_checks')
    .select('user_id')
    .in('user_id', (prefs || []).map((p) => p.user_id))
    .in('consent_status', ['pending', 'withdrawn']);
  const lockedIds = new Set((locked || []).map((r) => r.user_id));

  // The streak warning: each player's own choice (00057), else on for adults
  // and off for under-18s (streakWarningAllowed). Separate queries so the job
  // still runs before 00057 is applied: then everyone gets the age default.
  const ids = (prefs || []).map((p) => p.user_id);
  const [{ data: choices }, { data: ages }] = await Promise.all([
    admin.from('notification_preferences').select('user_id, streak_warning').in('user_id', ids),
    admin.from('profiles').select('id, age_bracket').in('id', ids),
  ]);
  const choiceOf = new Map(((choices || []) as Array<{ user_id: string; streak_warning: boolean | null }>).map((c) => [c.user_id, c.streak_warning]));
  const bracketOf = new Map((ages || []).map((a) => [a.id, a.age_bracket as string | null]));

  const now = new Date();
  let sent = 0;
  let skipped = 0;
  for (const p of (prefs || []) as Array<ReminderPrefs & { user_id: string }>) {
    if (lockedIds.has(p.user_id)) continue;
    // Any day: a streak about to end is warned about even on a day the player
    // did not pick. Other reminders keep to their days.
    if (!reminderWindowOpen(p, now)) continue;
    const { due: chosenDay, localDate } = reminderDue(p, now);

    // Already trained today? Then no nudge needed.
    const [{ count: sessions }, { count: workouts }, { data: subs }, { data: enrollment }] = await Promise.all([
      admin.from('training_sessions').select('id', { count: 'exact', head: true }).eq('user_id', p.user_id).eq('session_date', localDate),
      admin.from('workouts').select('id', { count: 'exact', head: true }).eq('user_id', p.user_id).eq('workout_date', localDate),
      admin.from('push_subscriptions').select('endpoint, p256dh, auth').eq('user_id', p.user_id),
      admin.from('program_enrollments').select('training_programs(name)').eq('user_id', p.user_id).eq('status', 'active').maybeSingle(),
    ]);
    if ((sessions || 0) + (workouts || 0) > 0 || !subs?.length) {
      if (chosenDay) await admin.from('notification_preferences').update({ last_reminded_on: localDate }).eq('user_id', p.user_id);
      skipped++;
      continue;
    }

    const programName = (enrollment as unknown as { training_programs: { name: string } | null } | null)?.training_programs?.name;
    const streakWarning = streakWarningAllowed(choiceOf.get(p.user_id), bracketOf.get(p.user_id));
    const payload = reminderPush({ chosenDay, streak: await streakFor(admin, p.user_id, localDate), programName, streakWarning });
    if (!payload) continue;
    await admin.from('notification_preferences').update({ last_reminded_on: localDate }).eq('user_id', p.user_id);
    for (const s of subs) {
      const result = await sendPush(s, payload);
      if (result === 'sent') sent++;
      if (result === 'gone') await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
    }
  }

  const foundingReminders = await remindFoundingEndings(admin, lockedIds).catch((err) => {
    console.error('Founding reminder failed', err);
    return 0;
  });

  return Response.json({ checked: prefs?.length || 0, sent, skipped, removed, heardFrom, foundingReminders, competition, sharedCleanup });
}

export const GET = withCronLog('reminders', run);

/**
 * The player's streak tonight, from their training days, with the same rest
 * day and freezes the app shows them. A year back is plenty for any streak
 * that could end tonight.
 */
async function streakFor(admin: ReturnType<typeof createAdminClient>, userId: string, today: string) {
  const since = addDays(today, -400);
  const [{ data: sessions }, { data: workouts }] = await Promise.all([
    admin.from('training_sessions').select('session_date').eq('user_id', userId).gte('session_date', since),
    admin.from('workouts').select('workout_date').eq('user_id', userId).gte('workout_date', since),
  ]);
  const days = [...(sessions || []).map((s) => s.session_date), ...(workouts || []).map((w) => w.workout_date)];
  const { current, atRisk } = streakState(days, today);
  return { current, atRisk };
}

/**
 * Tells founding members once, a week before, that their free months end -
 * so nobody is surprised to find Pro gone. Worded as information rather than a
 * push to buy: many of these players are under 18 (see src/components/ProGate.tsx).
 * The dashboard shows the same heads-up for anyone without notifications on.
 */
async function remindFoundingEndings(admin: ReturnType<typeof createAdminClient>, lockedIds: Set<string>): Promise<number> {
  const now = new Date();
  const soon = new Date(now.getTime() + FOUNDING_REMINDER_DAYS * 86_400_000);
  const { data: ending, error } = await admin
    .from('subscriptions')
    .select('user_id, founding_pro_until')
    .not('founding_claimed_at', 'is', null)
    .is('founding_reminded_at', null)
    .neq('plan_type', 'pro')
    .gt('founding_pro_until', now.toISOString())
    .lte('founding_pro_until', soon.toISOString())
    .limit(200);
  if (error) throw error;

  let reminded = 0;
  for (const row of ending || []) {
    if (lockedIds.has(row.user_id) || !row.founding_pro_until) continue;
    const day = new Date(row.founding_pro_until).toLocaleDateString('en-IE', {
      day: 'numeric',
      month: 'long',
      timeZone: process.env.APP_TIME_ZONE || 'Europe/Dublin',
    });
    const { data: subs } = await admin.from('push_subscriptions').select('endpoint, p256dh, auth').eq('user_id', row.user_id);
    for (const s of subs || []) {
      const result = await sendPush(s, {
        title: 'Your founding member Pro ends soon',
        body: `It ends on ${day}. You go back to Free automatically and nothing is charged. The founder price is on the Pro page if you want to keep it.`,
        url: '/pro',
      });
      if (result === 'gone') await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
    }
    // Marked whether or not a phone was reachable: once is the promise
    await admin.from('subscriptions').update({ founding_reminded_at: now.toISOString() }).eq('user_id', row.user_id);
    reminded++;
  }
  return reminded;
}
