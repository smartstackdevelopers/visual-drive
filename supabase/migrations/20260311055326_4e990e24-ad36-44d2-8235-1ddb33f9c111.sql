
-- Favorites table for bookmarking instructors
CREATE TABLE public.favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  instructor_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, instructor_id)
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own favorites" ON public.favorites
  FOR SELECT TO authenticated USING (auth.uid() = student_id);

CREATE POLICY "Students can add favorites" ON public.favorites
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can remove favorites" ON public.favorites
  FOR DELETE TO authenticated USING (auth.uid() = student_id);

-- Lesson feedback table with skill ratings
CREATE TABLE public.lesson_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL,
  student_id uuid NOT NULL,
  instructor_id uuid NOT NULL,
  rating smallint NOT NULL CHECK (rating >= 1 AND rating <= 5),
  skills_practiced text[] DEFAULT '{}',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (booking_id)
);

ALTER TABLE public.lesson_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can create feedback" ON public.lesson_feedback
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Users can view related feedback" ON public.lesson_feedback
  FOR SELECT TO authenticated USING (auth.uid() = student_id OR auth.uid() = instructor_id);

-- Notifications table
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  link text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Lesson plans / curriculum templates
CREATE TABLE public.lesson_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  milestones jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lesson_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Instructors can manage own plans" ON public.lesson_plans
  FOR ALL TO authenticated USING (auth.uid() = instructor_id) WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Anyone can view lesson plans" ON public.lesson_plans
  FOR SELECT TO authenticated USING (true);

-- Student plan assignments
CREATE TABLE public.student_plan_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.lesson_plans(id) ON DELETE CASCADE,
  student_id uuid NOT NULL,
  instructor_id uuid NOT NULL,
  progress jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plan_id, student_id)
);

ALTER TABLE public.student_plan_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Instructors can manage assignments" ON public.student_plan_assignments
  FOR ALL TO authenticated USING (auth.uid() = instructor_id) WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Students can view own assignments" ON public.student_plan_assignments
  FOR SELECT TO authenticated USING (auth.uid() = student_id);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
