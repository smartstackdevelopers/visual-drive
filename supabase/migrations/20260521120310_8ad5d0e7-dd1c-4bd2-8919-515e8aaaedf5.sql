
-- 1. Hide email and phone on driving_schools from anonymous visitors
REVOKE SELECT (email, phone) ON public.driving_schools FROM anon;

-- 2. Restrict public visibility of school courses to active ones only
DROP POLICY IF EXISTS "Anyone can view active courses" ON public.school_courses;
CREATE POLICY "Anyone can view active courses"
  ON public.school_courses
  FOR SELECT
  TO public
  USING (active = true);

-- 3. Tighten videos bucket upload to per-user folder ownership
DROP POLICY IF EXISTS "Authenticated users can upload videos" ON storage.objects;
CREATE POLICY "Users can upload videos to own folder"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'videos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Also restrict updates/deletes within the videos bucket to the owner's folder
DROP POLICY IF EXISTS "Users can update own videos" ON storage.objects;
CREATE POLICY "Users can update own videos"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'videos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete own videos" ON storage.objects;
CREATE POLICY "Users can delete own videos"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'videos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 4. Per-user calendar feed token
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS calendar_feed_token text UNIQUE;

CREATE OR REPLACE FUNCTION public.set_calendar_feed_token()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.calendar_feed_token IS NULL THEN
    NEW.calendar_feed_token := encode(gen_random_bytes(24), 'hex');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_calendar_feed_token ON public.profiles;
CREATE TRIGGER profiles_set_calendar_feed_token
  BEFORE INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_calendar_feed_token();

-- Backfill existing rows
UPDATE public.profiles
SET calendar_feed_token = encode(gen_random_bytes(24), 'hex')
WHERE calendar_feed_token IS NULL;

-- 5. Helper used by edge function to safely self-assign instructor/school_owner role
CREATE OR REPLACE FUNCTION public.self_assign_role(_role app_role)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_has_elevated boolean;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF _role NOT IN ('instructor'::app_role, 'school_owner'::app_role) THEN
    RAISE EXCEPTION 'Only instructor or school_owner can be self-assigned';
  END IF;

  -- Block escalation if user already holds any non-student role
  SELECT EXISTS(
    SELECT 1 FROM public.user_roles
    WHERE user_id = v_user AND role <> 'student'::app_role
  ) INTO v_has_elevated;

  IF v_has_elevated THEN
    RAISE EXCEPTION 'User already has an elevated role';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_user, _role)
  ON CONFLICT DO NOTHING;

  RETURN jsonb_build_object('ok', true, 'role', _role);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.self_assign_role(app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.self_assign_role(app_role) TO authenticated;
