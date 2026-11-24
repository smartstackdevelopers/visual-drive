-- Migration: 20261124130000_phase6_1_learning_management_and_progress.sql
-- Description: Phase 6.1 Learning Management, Digital Lesson Notes, UK Driving Competencies, Milestones, and Progress Tracking

-- 1. Extend bookings status to support 'missed' and 'rescheduled' lessons
ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_status_check;
ALTER TABLE public.bookings ADD CONSTRAINT bookings_status_check 
  CHECK (status IN ('pending', 'confirmed', 'declined', 'cancelled', 'completed', 'missed', 'rescheduled'));

ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS dropoff_location TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS lesson_type TEXT DEFAULT 'standard';

-- 2. Enhance lesson_notes with structured objectives, skills, feedback, comments, and recommendations
ALTER TABLE public.lesson_notes ADD COLUMN IF NOT EXISTS objectives TEXT;
ALTER TABLE public.lesson_notes ADD COLUMN IF NOT EXISTS skills_practised TEXT[] DEFAULT '{}'::TEXT[];
ALTER TABLE public.lesson_notes ADD COLUMN IF NOT EXISTS skills_completed TEXT[] DEFAULT '{}'::TEXT[];
ALTER TABLE public.lesson_notes ADD COLUMN IF NOT EXISTS areas_for_improvement TEXT;
ALTER TABLE public.lesson_notes ADD COLUMN IF NOT EXISTS instructor_feedback TEXT;
ALTER TABLE public.lesson_notes ADD COLUMN IF NOT EXISTS learner_comments TEXT;
ALTER TABLE public.lesson_notes ADD COLUMN IF NOT EXISTS homework_recommendations TEXT;
ALTER TABLE public.lesson_notes ADD COLUMN IF NOT EXISTS next_lesson_objectives TEXT;
ALTER TABLE public.lesson_notes ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- Ensure indexes on lesson_notes
CREATE INDEX IF NOT EXISTS idx_lesson_notes_student_created ON public.lesson_notes(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lesson_notes_instructor_created ON public.lesson_notes(instructor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lesson_notes_booking ON public.lesson_notes(booking_id);

-- Learner comment permission on their own lesson note
DROP POLICY IF EXISTS "Learners can add comments to own lesson notes" ON public.lesson_notes;
CREATE POLICY "Learners can add comments to own lesson notes"
  ON public.lesson_notes FOR UPDATE
  TO authenticated
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

-- Authorized parent view permission for lesson notes
DROP POLICY IF EXISTS "Parents can view linked learner lesson notes" ON public.lesson_notes;
CREATE POLICY "Parents can view linked learner lesson notes"
  ON public.lesson_notes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links psl
      WHERE psl.parent_id = auth.uid()
        AND psl.student_id = lesson_notes.student_id
        AND psl.consent_granted = true
        AND psl.status = 'active'
    )
  );

-- 3. Enhance skill_progress with UK driving competency areas and 5 assessment statuses
-- Statuses: 'not_started', 'learning', 'needs_improvement', 'competent', 'requires_further_practice'
ALTER TABLE public.skill_progress ADD COLUMN IF NOT EXISTS competency_area TEXT;
ALTER TABLE public.skill_progress ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'learning'
  CHECK (status IN ('not_started', 'learning', 'needs_improvement', 'competent', 'requires_further_practice'));
ALTER TABLE public.skill_progress ADD COLUMN IF NOT EXISTS evidence_notes TEXT;
ALTER TABLE public.skill_progress ADD COLUMN IF NOT EXISTS last_assessed_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.skill_progress ADD COLUMN IF NOT EXISTS booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL;
ALTER TABLE public.skill_progress ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.driving_schools(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_skill_progress_student_competency ON public.skill_progress(student_id, competency_area);
CREATE INDEX IF NOT EXISTS idx_skill_progress_instructor ON public.skill_progress(instructor_id);

-- Authorized parent view permission for skill progress
DROP POLICY IF EXISTS "Parents can view linked learner skill progress" ON public.skill_progress;
CREATE POLICY "Parents can view linked learner skill progress"
  ON public.skill_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links psl
      WHERE psl.parent_id = auth.uid()
        AND psl.student_id = skill_progress.student_id
        AND psl.consent_granted = true
        AND psl.status = 'active'
    )
  );

-- 4. Learning Milestones Table
CREATE TABLE IF NOT EXISTS public.learning_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE SET NULL,
  milestone_key TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  achieved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  certified_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  metadata JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_student_milestone UNIQUE (student_id, milestone_key)
);

CREATE INDEX IF NOT EXISTS idx_learning_milestones_student ON public.learning_milestones(student_id, achieved_at DESC);
CREATE INDEX IF NOT EXISTS idx_learning_milestones_school ON public.learning_milestones(school_id);

ALTER TABLE public.learning_milestones ENABLE ROW LEVEL SECURITY;

-- Students can view their own milestones
DROP POLICY IF EXISTS "Students can view own milestones" ON public.learning_milestones;
CREATE POLICY "Students can view own milestones"
  ON public.learning_milestones FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

-- Instructors can view and create/update milestones for their students
DROP POLICY IF EXISTS "Instructors can view student milestones" ON public.learning_milestones;
CREATE POLICY "Instructors can view student milestones"
  ON public.learning_milestones FOR SELECT
  TO authenticated
  USING (
    auth.uid() = certified_by OR
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.instructor_id = auth.uid() AND b.student_id = learning_milestones.student_id
    )
  );

DROP POLICY IF EXISTS "Instructors can insert student milestones" ON public.learning_milestones;
CREATE POLICY "Instructors can insert student milestones"
  ON public.learning_milestones FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = certified_by OR
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.instructor_id = auth.uid() AND b.student_id = student_id
    )
  );

DROP POLICY IF EXISTS "Instructors can update student milestones" ON public.learning_milestones;
CREATE POLICY "Instructors can update student milestones"
  ON public.learning_milestones FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = certified_by OR
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.instructor_id = auth.uid() AND b.student_id = learning_milestones.student_id
    )
  );

-- Parents can view linked learner milestones when consent is active
DROP POLICY IF EXISTS "Parents can view linked learner milestones" ON public.learning_milestones;
CREATE POLICY "Parents can view linked learner milestones"
  ON public.learning_milestones FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links psl
      WHERE psl.parent_id = auth.uid()
        AND psl.student_id = learning_milestones.student_id
        AND psl.consent_granted = true
        AND psl.status = 'active'
    )
  );

-- Add learning_milestones to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.learning_milestones;
