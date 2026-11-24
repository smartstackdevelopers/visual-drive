
-- Add holiday_mode and custom_slug to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS holiday_mode boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS custom_slug text UNIQUE;

-- Blog posts table
CREATE TABLE public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text,
  content text NOT NULL,
  category text NOT NULL DEFAULT 'tips',
  cover_image text,
  author_name text NOT NULL DEFAULT 'DriveWise Team',
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published posts" ON public.blog_posts FOR SELECT USING (published = true);
CREATE POLICY "Admins can manage posts" ON public.blog_posts FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Forum posts
CREATE TABLE public.forum_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  category text NOT NULL DEFAULT 'general',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view forum posts" ON public.forum_posts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create posts" ON public.forum_posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON public.forum_posts FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own posts" ON public.forum_posts FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Forum comments
CREATE TABLE public.forum_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.forum_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view comments" ON public.forum_comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can comment" ON public.forum_comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON public.forum_comments FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Lesson notes (instructor post-lesson summaries)
CREATE TABLE public.lesson_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL,
  instructor_id uuid NOT NULL,
  student_id uuid NOT NULL,
  content text NOT NULL,
  skills_covered text[] DEFAULT '{}'::text[],
  homework text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.lesson_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Instructors can create notes" ON public.lesson_notes FOR INSERT TO authenticated WITH CHECK (auth.uid() = instructor_id);
CREATE POLICY "Instructors can update own notes" ON public.lesson_notes FOR UPDATE TO authenticated USING (auth.uid() = instructor_id);
CREATE POLICY "Related users can view notes" ON public.lesson_notes FOR SELECT TO authenticated USING (auth.uid() = instructor_id OR auth.uid() = student_id);

-- Recurring bookings
CREATE TABLE public.recurring_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  instructor_id uuid NOT NULL,
  day_of_week integer NOT NULL,
  time_slot text NOT NULL,
  duration numeric NOT NULL DEFAULT 1,
  price numeric NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.recurring_bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can create recurring" ON public.recurring_bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Students can view own recurring" ON public.recurring_bookings FOR SELECT TO authenticated USING (auth.uid() = student_id OR auth.uid() = instructor_id);
CREATE POLICY "Users can update own recurring" ON public.recurring_bookings FOR UPDATE TO authenticated USING (auth.uid() = student_id OR auth.uid() = instructor_id);

-- Disputes
CREATE TABLE public.disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL,
  raised_by uuid NOT NULL,
  against uuid NOT NULL,
  reason text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  resolution text,
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own disputes" ON public.disputes FOR SELECT TO authenticated USING (auth.uid() = raised_by OR auth.uid() = against OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Authenticated users can create disputes" ON public.disputes FOR INSERT TO authenticated WITH CHECK (auth.uid() = raised_by);
CREATE POLICY "Admins can update disputes" ON public.disputes FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Instructor documents table
CREATE TABLE public.instructor_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id uuid NOT NULL,
  document_type text NOT NULL,
  file_name text NOT NULL,
  file_url text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.instructor_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Instructors can upload own docs" ON public.instructor_documents FOR INSERT TO authenticated WITH CHECK (auth.uid() = instructor_id);
CREATE POLICY "Instructors can view own docs" ON public.instructor_documents FOR SELECT TO authenticated USING (auth.uid() = instructor_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update doc status" ON public.instructor_documents FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Storage bucket for instructor documents
INSERT INTO storage.buckets (id, name, public) VALUES ('instructor-documents', 'instructor-documents', false);
CREATE POLICY "Instructors can upload docs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'instructor-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Instructors can view own docs" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'instructor-documents' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin')));
