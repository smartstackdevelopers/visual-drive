
-- Add back a general authenticated SELECT for published profiles
-- This is needed for the profiles_safe view to work (security_invoker)
-- Phone is excluded by the view, not by this policy
CREATE POLICY "Authenticated users view all profiles for lookups"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);
