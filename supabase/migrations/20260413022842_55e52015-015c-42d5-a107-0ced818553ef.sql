
-- School courses table
CREATE TABLE public.school_courses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  hours NUMERIC NOT NULL DEFAULT 10,
  price NUMERIC NOT NULL,
  transmission_type TEXT NOT NULL DEFAULT 'manual',
  area TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.school_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active courses" ON public.school_courses
  FOR SELECT USING (true);

CREATE POLICY "School owners can manage courses" ON public.school_courses
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM driving_schools WHERE id = school_courses.school_id AND owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM driving_schools WHERE id = school_courses.school_id AND owner_id = auth.uid()));

CREATE POLICY "Admins can manage all courses" ON public.school_courses
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_school_courses_updated_at
  BEFORE UPDATE ON public.school_courses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- School course bookings table
CREATE TABLE public.school_course_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.school_courses(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  student_id UUID NOT NULL,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  student_phone TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  assigned_instructor_id UUID,
  instructor_confirmed BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.school_course_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can create course bookings" ON public.school_course_bookings
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can view own course bookings" ON public.school_course_bookings
  FOR SELECT TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "School owners can view and manage bookings" ON public.school_course_bookings
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM driving_schools WHERE id = school_course_bookings.school_id AND owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM driving_schools WHERE id = school_course_bookings.school_id AND owner_id = auth.uid()));

CREATE POLICY "Assigned instructors can view their bookings" ON public.school_course_bookings
  FOR SELECT TO authenticated
  USING (auth.uid() = assigned_instructor_id);

CREATE POLICY "Assigned instructors can confirm bookings" ON public.school_course_bookings
  FOR UPDATE TO authenticated
  USING (auth.uid() = assigned_instructor_id);

CREATE POLICY "Admins can manage all course bookings" ON public.school_course_bookings
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_school_course_bookings_updated_at
  BEFORE UPDATE ON public.school_course_bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for course bookings
ALTER PUBLICATION supabase_realtime ADD TABLE public.school_course_bookings;
