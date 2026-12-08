-- 00070_shared_sessions.sql
--
-- D12 part 4: train together. A player picking With a friend or With my team
-- on Today can invite accepted friends (up to 9, so 10 players with the host)
-- or players on a shared team (up to 15). The invitee gets a card in the app
-- only (no email, text or push) and can join or say not now; not now is
-- silent and reads as Not joined for the host.
--
-- What is stored, and nothing else:
--   shared_sessions: the host, the place (one of three words), friend or team,
--     the plan (drill slugs from the library), when the invites close.
--   shared_session_members: who is in it, invited / joined / declined /
--     cancelled, and how many drills each has done. Never makes or attempts: everyone logs their
--     own shots in their own training_sessions, which nobody else can read.
-- No free text anywhere.
--
-- Rules:
--   - Rows are written only by the security definer functions below, never
--     by players directly (no INSERT, UPDATE or DELETE grants or policies).
--   - Players read their own rows only; who else is in a session comes from
--     shared_session_view(). Members who joined see the names and drills done
--     of the others who joined, never anyone invited or who said not now. Only
--     the host sees who was invited and who did not join, and only the host
--     gets user ids (for Cancel).
--   - An under-16 whose parent has not approved (or withdrew approval) is
--     never listed, invited, or able to answer (age_checks, 00036).
--   - A cancelled invite stays as status cancelled, so it still counts in the
--     30 a day, and is hidden from the invitee and the view. Someone who said
--     not now to a host, or whose invite that host cancelled, is not listed or
--     invited by that host again for 24 hours.
--   - Friends: friendships.status accepted. Team: role player on a team the
--     host is on. Coaches and assistants are not listed.
--   - coach_and_minor() (00047) keeps an adult who coaches and an under-18
--     apart, as in every friends function. Friend invites follow the friends
--     rules. Team invites stay on one side of 18: under-18s invite under-18s,
--     adults invite adults (founder, 2026-12-07, as send_friend_request_to).
--     session_invite_candidates runs the same rule, so the list matches.
--   - profiles.allow_session_invites (default on for every age, founder
--     2026-12-07) is the Settings switch. Off: never listed, never invited,
--     and any open invite stops showing.
--   - 30 invites a day per host.
--   - Sessions are deleted after 7 days by the daily clean-up (the reminders
--     cron), and with the account (ON DELETE CASCADE).
--
-- Safe to run twice. Needs 00021 (friendships), 00022 (teams), 00047.
-- NOTE ON STYLE: no apostrophes in these comments (see 00035).

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS allow_session_invites boolean NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS public.shared_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  place text NOT NULL CHECK (place IN ('court_hoop', 'court_no_hoop', 'gym')),
  who text NOT NULL CHECK (who IN ('friend', 'team')),
  plan jsonb NOT NULL CHECK (jsonb_typeof(plan) = 'array' AND jsonb_array_length(plan) BETWEEN 1 AND 6),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_shared_sessions_host ON public.shared_sessions (host_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shared_sessions_created ON public.shared_sessions (created_at);

CREATE TABLE IF NOT EXISTS public.shared_session_members (
  session_id uuid NOT NULL REFERENCES public.shared_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'joined', 'declined', 'cancelled')),
  drills_done smallint NOT NULL DEFAULT 0 CHECK (drills_done BETWEEN 0 AND 6),
  invited_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  PRIMARY KEY (session_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_shared_session_members_user ON public.shared_session_members (user_id);

ALTER TABLE public.shared_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_session_members ENABLE ROW LEVEL SECURITY;

-- Players read their own rows. Everything else goes through the functions.
DROP POLICY IF EXISTS "Hosts read own shared sessions" ON public.shared_sessions;
CREATE POLICY "Hosts read own shared sessions" ON public.shared_sessions
  FOR SELECT TO authenticated USING (host_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Players read own session membership" ON public.shared_session_members;
CREATE POLICY "Players read own session membership" ON public.shared_session_members
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

REVOKE INSERT, UPDATE, DELETE ON public.shared_sessions FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.shared_session_members FROM anon, authenticated;
REVOKE ALL ON public.shared_sessions FROM anon;
REVOKE ALL ON public.shared_session_members FROM anon;

-- =============================================================================
-- Who may be invited
-- =============================================================================
-- An under-16 needs a parent who approved (00036): pending or withdrawn is a no
CREATE OR REPLACE FUNCTION public.session_parent_ok(p_user uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.age_checks a
    WHERE a.user_id = p_user AND NOT a.is_16_plus AND a.consent_status <> 'approved'
  );
$$;

-- One rule for the list and for the invite itself, so a player who is not
-- listed can never be invited by calling the function directly.
CREATE OR REPLACE FUNCTION public.can_invite_to_session(p_host uuid, p_user uuid, p_who text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p_host IS NOT NULL
    AND p_user IS NOT NULL
    AND p_user <> p_host
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user AND allow_session_invites)
    AND NOT public.coach_and_minor(p_host, p_user)
    AND public.session_parent_ok(p_host)
    AND public.session_parent_ok(p_user)
    -- Said not now to this host, or this host cancelled their invite: not again for 24 hours
    AND NOT EXISTS (
      SELECT 1 FROM public.shared_session_members m
      JOIN public.shared_sessions s ON s.id = m.session_id
      WHERE s.host_id = p_host AND m.user_id = p_user
        AND m.status IN ('declined', 'cancelled')
        AND coalesce(m.responded_at, m.invited_at) > now() - interval '24 hours'
    )
    AND CASE p_who
      WHEN 'friend' THEN EXISTS (
        SELECT 1 FROM public.friendships f
        WHERE f.status = 'accepted'
          AND LEAST(f.requester_id, f.addressee_id) = LEAST(p_host, p_user)
          AND GREATEST(f.requester_id, f.addressee_id) = GREATEST(p_host, p_user)
      )
      WHEN 'team' THEN EXISTS (
        SELECT 1 FROM public.team_members them
        JOIN public.team_members me ON me.team_id = them.team_id AND me.user_id = p_host
        WHERE them.user_id = p_user AND them.role = 'player'
      )
      -- Team invites stay on one side of 18, as send_friend_request_to does
      -- (founder, 2026-12-07). The friend path follows the friends rules.
      AND public.is_minor(p_host) = public.is_minor(p_user)
      ELSE false
    END;
$$;

-- The people the host can invite: names only, never an age or a reason
CREATE OR REPLACE FUNCTION public.session_invite_candidates(p_who text)
RETURNS TABLE (user_id uuid, display_name text, team_id uuid, team_name text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH people AS (
    SELECT CASE WHEN f.requester_id = auth.uid() THEN f.addressee_id ELSE f.requester_id END AS uid,
      NULL::uuid AS team_id, NULL::text AS team_name
    FROM public.friendships f
    WHERE p_who = 'friend' AND f.status = 'accepted' AND auth.uid() IN (f.requester_id, f.addressee_id)
    UNION
    SELECT them.user_id, t.id, t.name
    FROM public.team_members me
    JOIN public.team_members them ON them.team_id = me.team_id AND them.role = 'player'
    JOIN public.teams t ON t.id = me.team_id
    WHERE p_who = 'team' AND me.user_id = auth.uid()
  )
  SELECT people.uid, coalesce(p.display_name, 'Player'), people.team_id, people.team_name
  FROM people
  JOIN public.profiles p ON p.id = people.uid
  WHERE public.can_invite_to_session(auth.uid(), people.uid, p_who)
  ORDER BY people.team_name NULLS FIRST, p.display_name
  LIMIT 300;
$$;

-- =============================================================================
-- Invite, answer, cancel, progress
-- =============================================================================
-- Starts a session (p_session null) or adds people to the host session that is
-- still open. Returns ok with the session id, or why not: bad_plan, closed,
-- too_many, limit. People who cannot be invited are skipped without a word.
CREATE OR REPLACE FUNCTION public.invite_to_session(
  p_session uuid,
  p_place text,
  p_who text,
  p_plan jsonb,
  p_expires_at timestamptz,
  p_invitees uuid[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  me uuid := auth.uid();
  sid uuid := p_session;
  kind text := p_who;
  cap integer;
  today_count integer;
  wanted uuid[];
  added integer := 0;
  u uuid;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'Not logged in'; END IF;

  IF sid IS NULL THEN
    IF p_place NOT IN ('court_hoop', 'court_no_hoop', 'gym') OR p_who NOT IN ('friend', 'team') THEN
      RETURN jsonb_build_object('status', 'bad_plan');
    END IF;
    IF jsonb_typeof(p_plan) <> 'array' OR jsonb_array_length(p_plan) NOT BETWEEN 1 AND 6
       OR (SELECT count(*) FROM jsonb_array_elements_text(p_plan) e JOIN public.drills d ON d.slug = e.value) <> jsonb_array_length(p_plan) THEN
      RETURN jsonb_build_object('status', 'bad_plan');
    END IF;
  ELSE
    SELECT s.who INTO kind FROM public.shared_sessions s WHERE s.id = sid AND s.host_id = me AND s.expires_at > now();
    IF kind IS NULL THEN RETURN jsonb_build_object('status', 'closed'); END IF;
  END IF;

  cap := CASE kind WHEN 'team' THEN 15 ELSE 9 END;
  SELECT array_agg(DISTINCT x) INTO wanted FROM unnest(coalesce(p_invitees, '{}')) x
  WHERE public.can_invite_to_session(me, x, kind)
    AND (sid IS NULL OR NOT EXISTS (SELECT 1 FROM public.shared_session_members m WHERE m.session_id = sid AND m.user_id = x));
  IF wanted IS NULL OR array_length(wanted, 1) IS NULL THEN RETURN jsonb_build_object('status', 'ok', 'session_id', sid, 'invited', 0); END IF;

  IF array_length(wanted, 1) + coalesce((SELECT count(*) FROM public.shared_session_members m WHERE m.session_id = sid AND m.user_id <> me AND m.status IN ('invited', 'joined')), 0) > cap THEN
    RETURN jsonb_build_object('status', 'too_many');
  END IF;

  SELECT count(*) INTO today_count
  FROM public.shared_session_members m JOIN public.shared_sessions s ON s.id = m.session_id
  WHERE s.host_id = me AND m.user_id <> me AND m.invited_at > now() - interval '1 day';
  IF today_count + array_length(wanted, 1) > 30 THEN RETURN jsonb_build_object('status', 'limit'); END IF;

  IF sid IS NULL THEN
    INSERT INTO public.shared_sessions (host_id, place, who, plan, expires_at)
    VALUES (me, p_place, p_who, p_plan, LEAST(greatest(p_expires_at, now() + interval '1 hour'), now() + interval '24 hours'))
    RETURNING id INTO sid;
    INSERT INTO public.shared_session_members (session_id, user_id, status, responded_at) VALUES (sid, me, 'joined', now());
  END IF;

  FOREACH u IN ARRAY wanted LOOP
    INSERT INTO public.shared_session_members (session_id, user_id) VALUES (sid, u) ON CONFLICT DO NOTHING;
    added := added + 1;
  END LOOP;
  RETURN jsonb_build_object('status', 'ok', 'session_id', sid, 'invited', added);
END;
$$;

-- Join or not now. Not now is silent: the host sees Not joined, nothing more.
CREATE OR REPLACE FUNCTION public.respond_session_invite(p_session uuid, p_join boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not logged in'; END IF;
  IF NOT public.session_parent_ok(auth.uid()) THEN RETURN false; END IF;
  UPDATE public.shared_session_members m
  SET status = CASE WHEN p_join THEN 'joined' ELSE 'declined' END, responded_at = now()
  FROM public.shared_sessions s
  WHERE m.session_id = p_session AND m.user_id = auth.uid() AND m.status = 'invited'
    AND s.id = m.session_id AND s.expires_at > now();
  RETURN FOUND;
END;
$$;

-- The host takes back an invite nobody has answered. The row stays, as
-- cancelled, so it still counts in the 30 a day and in the 24 hour pause.
CREATE OR REPLACE FUNCTION public.cancel_session_invite(p_session uuid, p_user uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.shared_session_members m
  SET status = 'cancelled', responded_at = now()
  FROM public.shared_sessions s
  WHERE m.session_id = p_session AND m.user_id = p_user AND m.status = 'invited'
    AND s.id = m.session_id AND s.host_id = auth.uid() AND p_user <> auth.uid();
$$;

-- Drills done so far, by a member who joined. A count, never shots.
CREATE OR REPLACE FUNCTION public.set_session_progress(p_session uuid, p_drills_done integer)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.shared_session_members m
  SET drills_done = LEAST(GREATEST(coalesce(p_drills_done, 0), 0), jsonb_array_length(s.plan))
  FROM public.shared_sessions s
  WHERE m.session_id = p_session AND m.user_id = auth.uid() AND m.status = 'joined' AND s.id = m.session_id;
$$;

-- =============================================================================
-- What each side sees
-- =============================================================================
-- Open invites to me: who from (a name), the place word, the plan
CREATE OR REPLACE FUNCTION public.my_session_invites()
RETURNS TABLE (session_id uuid, host_name text, place text, plan jsonb, expires_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.id, coalesce(p.display_name, 'A friend'), s.place, s.plan, s.expires_at
  FROM public.shared_session_members m
  JOIN public.shared_sessions s ON s.id = m.session_id
  JOIN public.profiles p ON p.id = s.host_id
  JOIN public.profiles mine ON mine.id = m.user_id
  WHERE m.user_id = auth.uid() AND m.status = 'invited' AND s.expires_at > now()
    AND mine.allow_session_invites
    AND NOT public.coach_and_minor(s.host_id, m.user_id)
  ORDER BY s.created_at DESC
  LIMIT 5;
$$;

-- Training together: for the host and for members who joined; nobody else
-- gets a row. Members see only the others who joined (name, drills done).
-- The host also sees who was invited and who did not join, and is the only
-- one given user ids (for Cancel). Cancelled invites are never shown.
CREATE OR REPLACE FUNCTION public.shared_session_view(p_session uuid)
RETURNS TABLE (user_id uuid, display_name text, status text, drills_done integer, is_me boolean, is_host boolean)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE WHEN m.user_id = auth.uid() OR s.host_id = auth.uid() THEN m.user_id END,
    coalesce(p.display_name, 'Player'),
    CASE
      WHEN m.status = 'joined' THEN 'in'
      WHEN m.status = 'invited' AND s.expires_at > now() THEN 'invited'
      ELSE 'not_joined'
    END,
    CASE WHEN m.status = 'joined' THEN m.drills_done::integer ELSE 0 END,
    m.user_id = auth.uid(),
    m.user_id = s.host_id
  FROM public.shared_sessions s
  JOIN public.shared_session_members m ON m.session_id = s.id
  JOIN public.profiles p ON p.id = m.user_id
  WHERE s.id = p_session
    AND m.status <> 'cancelled'
    AND (m.status = 'joined' OR m.user_id = auth.uid() OR s.host_id = auth.uid())
    -- Two invitees may not be friends with each other: an adult who coaches
    -- and an under-18 in the same session are still not shown to each other
    AND (m.user_id = auth.uid() OR NOT public.coach_and_minor(auth.uid(), m.user_id))
    AND EXISTS (
      SELECT 1 FROM public.shared_session_members me
      WHERE me.session_id = s.id AND me.user_id = auth.uid() AND me.status = 'joined'
    )
  ORDER BY m.user_id = s.host_id DESC, m.invited_at, p.display_name;
$$;

-- =============================================================================
-- Grants
-- =============================================================================
REVOKE EXECUTE ON FUNCTION public.session_parent_ok(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.session_parent_ok(uuid) TO service_role;
REVOKE EXECUTE ON FUNCTION public.can_invite_to_session(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.can_invite_to_session(uuid, uuid, text) TO service_role;

REVOKE EXECUTE ON FUNCTION public.session_invite_candidates(text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.invite_to_session(uuid, text, text, jsonb, timestamptz, uuid[]) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.respond_session_invite(uuid, boolean) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.cancel_session_invite(uuid, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.set_session_progress(uuid, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.my_session_invites() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.shared_session_view(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.session_invite_candidates(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.invite_to_session(uuid, text, text, jsonb, timestamptz, uuid[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.respond_session_invite(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_session_invite(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_session_progress(uuid, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.my_session_invites() TO authenticated;
GRANT EXECUTE ON FUNCTION public.shared_session_view(uuid) TO authenticated;
