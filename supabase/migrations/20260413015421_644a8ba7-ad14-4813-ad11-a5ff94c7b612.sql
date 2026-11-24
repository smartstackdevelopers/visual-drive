
CREATE TABLE public.school_course_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  course_type TEXT NOT NULL DEFAULT 'standard',
  hours_requested NUMERIC NOT NULL DEFAULT 10,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  assigned_instructor_id UUID,
  approved_by UUID,
  approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.school_course_requests ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a course request
CREATE POLICY "Anyone can submit course requests"
ON public.school_course_requests
FOR INSERT
TO public
WITH CHECK (true);

-- School owners can view their school's requests
CREATE POLICY "School owners can view requests"
ON public.school_course_requests
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.driving_schools
    WHERE driving_schools.id = school_course_requests.school_id
    AND driving_schools.owner_id = auth.uid()
  )
);

-- School owners can update requests
CREATE POLICY "School owners can update requests"
ON public.school_course_requests
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.driving_schools
    WHERE driving_schools.id = school_course_requests.school_id
    AND driving_schools.owner_id = auth.uid()
  )
);

-- School owners can delete requests
CREATE POLICY "School owners can delete requests"
ON public.school_course_requests
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.driving_schools
    WHERE driving_schools.id = school_course_requests.school_id
    AND driving_schools.owner_id = auth.uid()
  )
);

-- Instructors in the school can view requests
CREATE POLICY "School instructors can view requests"
ON public.school_course_requests
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.school_instructors
    WHERE school_instructors.school_id = school_course_requests.school_id
    AND school_instructors.instructor_id = auth.uid()
    AND school_instructors.status = 'active'
  )
);

-- Instructors can approve/claim requests
CREATE POLICY "School instructors can update requests"
ON public.school_course_requests
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.school_instructors
    WHERE school_instructors.school_id = school_course_requests.school_id
    AND school_instructors.instructor_id = auth.uid()
    AND school_instructors.status = 'active'
  )
);

-- Admins can view all
CREATE POLICY "Admins can view all course requests"
ON public.school_course_requests
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Updated_at trigger
CREATE TRIGGER update_school_course_requests_updated_at
BEFORE UPDATE ON public.school_course_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
