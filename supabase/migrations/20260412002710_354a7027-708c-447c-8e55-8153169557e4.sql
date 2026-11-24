
-- Feature 3: Learning Reflections
CREATE TABLE public.learning_reflections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID NOT NULL,
  student_id UUID NOT NULL,
  instructor_id UUID NOT NULL,
  what_went_well TEXT,
  what_to_improve TEXT,
  goals_for_next TEXT,
  confidence_level INTEGER DEFAULT 3,
  instructor_comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.learning_reflections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own reflections"
  ON public.learning_reflections FOR SELECT TO authenticated
  USING (auth.uid() = student_id OR auth.uid() = instructor_id OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Students can create own reflections"
  ON public.learning_reflections FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update own reflections"
  ON public.learning_reflections FOR UPDATE TO authenticated
  USING (auth.uid() = student_id OR auth.uid() = instructor_id);

CREATE INDEX idx_learning_reflections_student ON public.learning_reflections(student_id);
CREATE INDEX idx_learning_reflections_booking ON public.learning_reflections(booking_id);

CREATE TRIGGER update_learning_reflections_updated_at
  BEFORE UPDATE ON public.learning_reflections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Feature 4: Parent Student Links
CREATE TABLE public.parent_student_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_id UUID NOT NULL,
  student_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  invite_code TEXT NOT NULL DEFAULT UPPER(SUBSTRING(MD5(gen_random_uuid()::text) FROM 1 FOR 8)),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(parent_id, student_id)
);

ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own links"
  ON public.parent_student_links FOR SELECT TO authenticated
  USING (auth.uid() = parent_id OR auth.uid() = student_id OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Students can create parent links"
  ON public.parent_student_links FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Users can update own links"
  ON public.parent_student_links FOR UPDATE TO authenticated
  USING (auth.uid() = parent_id OR auth.uid() = student_id);

CREATE POLICY "Students can delete own links"
  ON public.parent_student_links FOR DELETE TO authenticated
  USING (auth.uid() = student_id);

CREATE INDEX idx_parent_student_parent ON public.parent_student_links(parent_id);
CREATE INDEX idx_parent_student_student ON public.parent_student_links(student_id);

-- Feature 5: White-label branding fields on profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS school_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS school_logo_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS brand_color TEXT DEFAULT '#6366f1';

-- Feature 6: Multi-Car School Management
CREATE TABLE public.driving_schools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT,
  brand_color TEXT DEFAULT '#6366f1',
  description TEXT,
  website TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.driving_schools ENABLE ROW LEVEL SECURITY;

CREATE POLICY "School owners can manage own schools"
  ON public.driving_schools FOR ALL TO authenticated
  USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Anyone can view schools"
  ON public.driving_schools FOR SELECT TO authenticated
  USING (true);

CREATE TRIGGER update_driving_schools_updated_at
  BEFORE UPDATE ON public.driving_schools
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.school_instructors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  instructor_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(school_id, instructor_id)
);

ALTER TABLE public.school_instructors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "School owners can manage instructors"
  ON public.school_instructors FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM driving_schools WHERE id = school_id AND owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM driving_schools WHERE id = school_id AND owner_id = auth.uid()));

CREATE POLICY "Instructors can view own membership"
  ON public.school_instructors FOR SELECT TO authenticated
  USING (auth.uid() = instructor_id);

CREATE POLICY "Instructors can update own membership"
  ON public.school_instructors FOR UPDATE TO authenticated
  USING (auth.uid() = instructor_id);

CREATE INDEX idx_school_instructors_school ON public.school_instructors(school_id);
CREATE INDEX idx_school_instructors_instructor ON public.school_instructors(instructor_id);
