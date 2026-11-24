
CREATE TABLE public.skill_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  instructor_id uuid NOT NULL,
  skill_name text NOT NULL,
  rating smallint NOT NULL DEFAULT 1,
  notes text,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (student_id, instructor_id, skill_name)
);

ALTER TABLE public.skill_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Instructors can manage skill progress" ON public.skill_progress
  FOR ALL TO authenticated
  USING (auth.uid() = instructor_id)
  WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Students can view own skill progress" ON public.skill_progress
  FOR SELECT TO authenticated
  USING (auth.uid() = student_id);
