-- Sprint 2: Stripe Connect Marketplace Payouts & AI Highway Code Tutor

-- 1. Stripe Connect columns on profiles for Instructor Payouts
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS stripe_connect_id TEXT,
ADD COLUMN IF NOT EXISTS stripe_connect_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS stripe_connect_details_submitted BOOLEAN DEFAULT false;

-- 2. AI Highway Code & Study conversations table
CREATE TABLE IF NOT EXISTS public.ai_tutor_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'student',
  title TEXT NOT NULL DEFAULT 'Highway Code Discussion',
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_tutor_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own AI conversations"
  ON public.ai_tutor_conversations FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_ai_tutor_user ON public.ai_tutor_conversations(user_id);

-- 3. Lesson Voice Notes table
CREATE TABLE IF NOT EXISTS public.instructor_voice_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  instructor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  audio_url TEXT,
  transcript TEXT,
  structured_notes JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.instructor_voice_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Instructors can manage their own voice notes"
  ON public.instructor_voice_notes FOR ALL TO authenticated
  USING (auth.uid() = instructor_id)
  WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Students can read their voice notes"
  ON public.instructor_voice_notes FOR SELECT TO authenticated
  USING (auth.uid() = student_id);
