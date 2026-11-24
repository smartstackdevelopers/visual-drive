-- Sprint 1: VisualDrive 2.0 Identity, 6-Role System & UK ICO Children's Code Parent Consent

-- 1. Extend app_role enum for 6-role enterprise architecture
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'parent';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'support';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'super_admin';

-- 2. Add Age Verification & UK ICO Children's Code columns to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS dob DATE,
ADD COLUMN IF NOT EXISTS is_minor BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS parental_consent_status TEXT DEFAULT 'not_required'
  CHECK (parental_consent_status IN ('not_required', 'pending', 'granted', 'revoked'));

-- 3. Enhance parent_student_links for formal legal consent capture & metadata
ALTER TABLE public.parent_student_links
ADD COLUMN IF NOT EXISTS consent_granted BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS consent_granted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS consent_revoked_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS parent_full_name TEXT,
ADD COLUMN IF NOT EXISTS parent_relationship TEXT,
ADD COLUMN IF NOT EXISTS student_email TEXT;

-- 4. Function for Parent to claim an invite code
CREATE OR REPLACE FUNCTION public.claim_parent_invite(
  _invite_code TEXT,
  _parent_name TEXT,
  _relationship TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_parent_id UUID;
  v_link_id UUID;
  v_student_id UUID;
BEGIN
  v_parent_id := auth.uid();
  IF v_parent_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'You must be logged in');
  END IF;

  -- Find link with matching code
  SELECT id, student_id INTO v_link_id, v_student_id
  FROM public.parent_student_links
  WHERE UPPER(invite_code) = UPPER(TRIM(_invite_code))
  LIMIT 1;

  IF v_link_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Invalid invite code. Please check and try again.');
  END IF;

  IF v_student_id = v_parent_id THEN
    RETURN jsonb_build_object('success', false, 'message', 'You cannot link to your own student account as a parent.');
  END IF;

  -- Update the link
  UPDATE public.parent_student_links
  SET parent_id = v_parent_id,
      parent_full_name = _parent_name,
      parent_relationship = _relationship,
      status = 'active',
      consent_granted = true,
      consent_granted_at = now()
  WHERE id = v_link_id;

  -- Update student's consent status on profile
  UPDATE public.profiles
  SET parental_consent_status = 'granted'
  WHERE user_id = v_student_id;

  RETURN jsonb_build_object('success', true, 'student_id', v_student_id);
END;
$$;

GRANT EXECUTE ON FUNCTION public.claim_parent_invite(TEXT, TEXT, TEXT) TO authenticated;

-- 5. RLS Policies: Parents read-only access to linked student progress & bookings
CREATE POLICY "Parents can read linked student bookings"
  ON public.bookings FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links psl
      WHERE psl.parent_id = auth.uid()
        AND psl.student_id = bookings.student_id
        AND psl.status = 'active'
    )
  );

CREATE POLICY "Parents can read linked student progress"
  ON public.progress_updates FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links psl
      WHERE psl.parent_id = auth.uid()
        AND psl.student_id = progress_updates.student_id
        AND psl.status = 'active'
    )
  );

CREATE POLICY "Parents can read linked student lesson notes"
  ON public.lesson_notes FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links psl
      WHERE psl.parent_id = auth.uid()
        AND psl.student_id = lesson_notes.student_id
        AND psl.status = 'active'
    )
  );

-- 6. Avatars Storage Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read avatars"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
