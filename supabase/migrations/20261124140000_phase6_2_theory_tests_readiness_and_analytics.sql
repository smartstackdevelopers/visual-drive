-- Migration: 20261124140000_phase6_2_theory_tests_readiness_and_analytics.sql
-- Description: Phase 6.2 Driving Theory Learning, Mock Test Engine, DVSA Test-Ready Score & Analytics

-- 1. Ensure student_id column on public.theory_progress for consistent querying
ALTER TABLE public.theory_progress ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
UPDATE public.theory_progress SET student_id = user_id WHERE student_id IS NULL;

-- Allow instructors to view student theory progress
DROP POLICY IF EXISTS "Instructors can view student theory progress" ON public.theory_progress;
CREATE POLICY "Instructors can view student theory progress"
  ON public.theory_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.instructor_id = auth.uid() AND (b.student_id = theory_progress.user_id OR b.student_id = theory_progress.student_id)
    )
  );

-- Allow authorized parents with consent to view student theory progress
DROP POLICY IF EXISTS "Parents can view linked learner theory progress" ON public.theory_progress;
CREATE POLICY "Parents can view linked learner theory progress"
  ON public.theory_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links psl
      WHERE psl.parent_id = auth.uid()
        AND (psl.student_id = theory_progress.user_id OR psl.student_id = theory_progress.student_id)
        AND psl.consent_granted = true
        AND psl.status = 'active'
    )
  );

-- 2. Mock Theory Test Attempts Ledger
CREATE TABLE IF NOT EXISTS public.theory_mock_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE SET NULL,
  test_type TEXT NOT NULL DEFAULT 'standard_mock',
  total_questions INT NOT NULL DEFAULT 50,
  correct_answers INT NOT NULL,
  score_percentage NUMERIC(5,2) NOT NULL,
  passed BOOLEAN NOT NULL,
  time_taken_seconds INT NOT NULL DEFAULT 0,
  category_scores JSONB NOT NULL DEFAULT '{}'::JSONB,
  incorrect_questions JSONB NOT NULL DEFAULT '[]'::JSONB,
  flagged_question_ids INT[] DEFAULT '{}'::INT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_theory_mock_student_created ON public.theory_mock_attempts(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_theory_mock_school ON public.theory_mock_attempts(school_id);
CREATE INDEX IF NOT EXISTS idx_theory_mock_passed ON public.theory_mock_attempts(student_id, passed);

ALTER TABLE public.theory_mock_attempts ENABLE ROW LEVEL SECURITY;

-- Students can view their own attempts
DROP POLICY IF EXISTS "Students can view own mock test attempts" ON public.theory_mock_attempts;
CREATE POLICY "Students can view own mock test attempts"
  ON public.theory_mock_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

-- Students can insert their own attempts
DROP POLICY IF EXISTS "Students can insert own mock test attempts" ON public.theory_mock_attempts;
CREATE POLICY "Students can insert own mock test attempts"
  ON public.theory_mock_attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = student_id);

-- Instructors can view attempts of assigned students
DROP POLICY IF EXISTS "Instructors can view student mock attempts" ON public.theory_mock_attempts;
CREATE POLICY "Instructors can view student mock attempts"
  ON public.theory_mock_attempts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.instructor_id = auth.uid() AND b.student_id = theory_mock_attempts.student_id
    )
  );

-- Authorized parents with active consent can view student attempts
DROP POLICY IF EXISTS "Parents can view linked learner mock attempts" ON public.theory_mock_attempts;
CREATE POLICY "Parents can view linked learner mock attempts"
  ON public.theory_mock_attempts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links psl
      WHERE psl.parent_id = auth.uid()
        AND psl.student_id = theory_mock_attempts.student_id
        AND psl.consent_granted = true
        AND psl.status = 'active'
    )
  );

-- School admins can view mock attempts for their school
DROP POLICY IF EXISTS "School admins can view school mock attempts" ON public.theory_mock_attempts;
CREATE POLICY "School admins can view school mock attempts"
  ON public.theory_mock_attempts FOR SELECT
  TO authenticated
  USING (
    theory_mock_attempts.school_id IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM public.driving_schools ds
      WHERE ds.id = theory_mock_attempts.school_id AND ds.owner_id = auth.uid()
    )
  );

-- 3. Comprehensive Test-Readiness Scores Table
CREATE TABLE IF NOT EXISTS public.theory_readiness_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE SET NULL,
  overall_score INT NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
  readiness_category TEXT NOT NULL CHECK (
    readiness_category IN (
      'early_learning',
      'developing',
      'making_progress',
      'approaching_readiness',
      'test_ready',
      'further_practice_recommended'
    )
  ),
  factors JSONB NOT NULL DEFAULT '{}'::JSONB,
  weak_topics TEXT[] DEFAULT '{}'::TEXT[],
  instructor_verified BOOLEAN DEFAULT false,
  verified_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  verification_notes TEXT,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_student_readiness UNIQUE(student_id)
);

CREATE INDEX IF NOT EXISTS idx_theory_readiness_student ON public.theory_readiness_scores(student_id);
CREATE INDEX IF NOT EXISTS idx_theory_readiness_category ON public.theory_readiness_scores(readiness_category);

ALTER TABLE public.theory_readiness_scores ENABLE ROW LEVEL SECURITY;

-- Students can view their own score
DROP POLICY IF EXISTS "Students can view own readiness score" ON public.theory_readiness_scores;
CREATE POLICY "Students can view own readiness score"
  ON public.theory_readiness_scores FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

-- Students can upsert their own calculated readiness score
DROP POLICY IF EXISTS "Students can upsert own readiness score" ON public.theory_readiness_scores;
CREATE POLICY "Students can upsert own readiness score"
  ON public.theory_readiness_scores FOR ALL
  TO authenticated
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

-- Instructors can view student readiness scores
DROP POLICY IF EXISTS "Instructors can view student readiness scores" ON public.theory_readiness_scores;
CREATE POLICY "Instructors can view student readiness scores"
  ON public.theory_readiness_scores FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.instructor_id = auth.uid() AND b.student_id = theory_readiness_scores.student_id
    )
  );

-- Instructors can verify student readiness scores
DROP POLICY IF EXISTS "Instructors can update student readiness verification" ON public.theory_readiness_scores;
CREATE POLICY "Instructors can update student readiness verification"
  ON public.theory_readiness_scores FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.instructor_id = auth.uid() AND b.student_id = theory_readiness_scores.student_id
    )
  );

-- Authorized parents can view student readiness scores
DROP POLICY IF EXISTS "Parents can view linked learner readiness score" ON public.theory_readiness_scores;
CREATE POLICY "Parents can view linked learner readiness score"
  ON public.theory_readiness_scores FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links psl
      WHERE psl.parent_id = auth.uid()
        AND psl.student_id = theory_readiness_scores.student_id
        AND psl.consent_granted = true
        AND psl.status = 'active'
    )
  );

-- School admins can view school readiness scores
DROP POLICY IF EXISTS "School admins can view school readiness scores" ON public.theory_readiness_scores;
CREATE POLICY "School admins can view school readiness scores"
  ON public.theory_readiness_scores FOR SELECT
  TO authenticated
  USING (
    theory_readiness_scores.school_id IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM public.driving_schools ds
      WHERE ds.id = theory_readiness_scores.school_id AND ds.owner_id = auth.uid()
    )
  );

-- Realtime publications
ALTER PUBLICATION supabase_realtime ADD TABLE public.theory_mock_attempts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.theory_readiness_scores;
