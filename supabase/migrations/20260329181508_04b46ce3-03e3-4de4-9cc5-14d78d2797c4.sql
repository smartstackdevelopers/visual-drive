
-- ============================================
-- FIX 1 & 2: Replace the authenticated instructor SELECT policy
-- so it doesn't expose phone/verification_notes
-- Instead, authenticated users use profiles_public for browsing
-- and only see full data for their OWN profile
-- ============================================
DROP POLICY IF EXISTS "Authenticated users view published instructors" ON public.profiles;

-- Authenticated users can browse published instructor profiles via the view
-- (profiles_public already has GRANT SELECT to authenticated)
-- For the base table, only allow own-profile access (already exists)
-- and admin access for management
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'));

-- ============================================
-- FIX 3: Restrict self-role assignment to 'student' only
-- Instructor role should be assigned during registration flow
-- ============================================
DROP POLICY IF EXISTS "Users can insert their own non-admin role" ON public.user_roles;

CREATE POLICY "Users can insert student role only"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND role = 'student'
  );
