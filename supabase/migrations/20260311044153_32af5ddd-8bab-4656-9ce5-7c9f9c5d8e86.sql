
-- Admin activity log
CREATE TABLE public.admin_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view activity log"
ON public.admin_activity_log FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Instructor availability slots
CREATE TABLE public.instructor_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id UUID NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (instructor_id, day_of_week, start_time)
);

ALTER TABLE public.instructor_availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view availability"
ON public.instructor_availability FOR SELECT
TO public
USING (true);

CREATE POLICY "Instructors can manage own availability"
ON public.instructor_availability FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Instructors can update own availability"
ON public.instructor_availability FOR UPDATE
TO authenticated
USING (auth.uid() = instructor_id);

CREATE POLICY "Instructors can delete own availability"
ON public.instructor_availability FOR DELETE
TO authenticated
USING (auth.uid() = instructor_id);
