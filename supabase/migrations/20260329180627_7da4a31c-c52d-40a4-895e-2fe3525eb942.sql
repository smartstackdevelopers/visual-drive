
-- Drop the overly permissive INSERT policy
DROP POLICY IF EXISTS "Users can insert their own role" ON public.user_roles;

-- Only allow users to self-assign 'student' or 'instructor' roles
CREATE POLICY "Users can insert their own non-admin role"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND role IN ('student', 'instructor')
  );
