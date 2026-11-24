
-- driving_schools: replace blanket auth read with scoped public read
DROP POLICY IF EXISTS "Anyone can view schools" ON public.driving_schools;

CREATE POLICY "Public can view active verified schools"
ON public.driving_schools FOR SELECT
TO authenticated, anon
USING (
  published = true
  AND verification_status = 'verified'
  AND (subscription_active = true OR (trial_ends_at IS NOT NULL AND trial_ends_at > now()))
);

-- (Owners and admins already have full ALL policies that cover SELECT.)

-- school_course_requests: remove instructor access to customer PII
DROP POLICY IF EXISTS "School instructors can view requests" ON public.school_course_requests;
DROP POLICY IF EXISTS "School instructors can update requests" ON public.school_course_requests;

-- school_course_bookings: ensure only assigned instructor / owner / student / admin can view
DROP POLICY IF EXISTS "Assigned instructors can view their bookings" ON public.school_course_bookings;
CREATE POLICY "Assigned instructors can view their bookings"
ON public.school_course_bookings FOR SELECT
TO authenticated
USING (auth.uid() = assigned_instructor_id);

-- Add explicit student self-view policy (in case it's missing)
DROP POLICY IF EXISTS "Students can view own course bookings" ON public.school_course_bookings;
CREATE POLICY "Students can view own course bookings"
ON public.school_course_bookings FOR SELECT
TO authenticated
USING (auth.uid() = student_id);
