-- Sprint 4: UK GDPR DSAR Data Export, Account Deletion & Admin AI Bot Settings

-- 1. Function to export all personal data for the authenticated user (UK GDPR Article 15/20 DSAR)
CREATE OR REPLACE FUNCTION public.export_my_user_data()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_profile JSONB;
  v_roles JSONB;
  v_bookings JSONB;
  v_notes JSONB;
  v_reviews JSONB;
  v_parent_links JSONB;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Profile data
  SELECT to_jsonb(p) INTO v_profile
  FROM public.profiles p
  WHERE p.user_id = v_user_id;

  -- Roles
  SELECT jsonb_agg(role) INTO v_roles
  FROM public.user_roles
  WHERE user_id = v_user_id;

  -- Bookings
  SELECT COALESCE(jsonb_agg(to_jsonb(b)), '[]'::jsonb) INTO v_bookings
  FROM public.bookings b
  WHERE b.student_id = v_user_id OR b.instructor_id = v_user_id;

  -- Lesson Notes
  SELECT COALESCE(jsonb_agg(to_jsonb(ln)), '[]'::jsonb) INTO v_notes
  FROM public.lesson_notes ln
  WHERE ln.student_id = v_user_id;

  -- Reviews
  SELECT COALESCE(jsonb_agg(to_jsonb(r)), '[]'::jsonb) INTO v_reviews
  FROM public.reviews r
  WHERE r.student_id = v_user_id OR r.instructor_id = v_user_id;

  -- Parent Links
  SELECT COALESCE(jsonb_agg(to_jsonb(psl)), '[]'::jsonb) INTO v_parent_links
  FROM public.parent_student_links psl
  WHERE psl.student_id = v_user_id OR psl.parent_id = v_user_id;

  RETURN jsonb_build_object(
    'export_type', 'UK GDPR Data Subject Access Request (DSAR)',
    'generated_at', now(),
    'user_id', v_user_id,
    'profile', v_profile,
    'roles', v_roles,
    'bookings', v_bookings,
    'lesson_notes', v_notes,
    'reviews', v_reviews,
    'parent_guardian_links', v_parent_links,
    'compliance_note', 'Exported under the UK Data Protection Act 2018 and UK GDPR regulations.'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.export_my_user_data() TO authenticated;

-- 2. Platform settings table defaults for AI Tutor bot controls
INSERT INTO public.platform_settings (key, value)
VALUES
  ('ai_tutor_enabled', 'true'::jsonb),
  ('ai_tutor_disclaimer', '"Official DVSA Note: VisualDrive AI Tutor provides theory guidance and is not a replacement for a DVSA Approved Driving Instructor (ADI)."'::jsonb),
  ('ai_tutor_knowledge_version', '"UK Highway Code 2026 Edition"'::jsonb)
ON CONFLICT (key) DO NOTHING;
