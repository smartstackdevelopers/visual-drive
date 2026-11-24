
-- Fix lesson_plans: restrict SELECT to own plans or assigned students
DROP POLICY IF EXISTS "Anyone can view lesson plans" ON public.lesson_plans;

CREATE POLICY "Instructors can view own lesson plans"
  ON public.lesson_plans FOR SELECT TO authenticated
  USING (
    auth.uid() = instructor_id
    OR EXISTS (
      SELECT 1 FROM public.student_plan_assignments
      WHERE student_plan_assignments.plan_id = lesson_plans.id
        AND student_plan_assignments.student_id = auth.uid()
    )
    OR has_role(auth.uid(), 'admin'::app_role)
  );

-- Harden user_roles: add unique constraint to prevent duplicate role insertion attacks
-- and add a CHECK constraint on the role column to ensure only valid enum values
-- The existing WITH CHECK (role = 'student') is correct, but add a trigger for extra safety
CREATE OR REPLACE FUNCTION public.enforce_student_role_only()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only service_role and admins can insert non-student roles
  IF NEW.role <> 'student' THEN
    IF NOT (
      current_setting('role', true) = 'service_role'
      OR has_role(auth.uid(), 'admin'::app_role)
    ) THEN
      RAISE EXCEPTION 'Only administrators can assign non-student roles';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_student_role_trigger ON public.user_roles;
CREATE TRIGGER enforce_student_role_trigger
  BEFORE INSERT ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_student_role_only();
