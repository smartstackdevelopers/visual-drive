-- Phase 4.1: Instructor Availability, Blocked Dates, Lesson Packages & Teaching Areas
-- Safe, incremental, non-destructive migration. Preserves all existing tables and data.

-- ============================================================================
-- 1. EXTEND INSTRUCTOR PROFILES (Pricing, Postcodes, EV, Policies)
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS postcodes TEXT[] DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS coverage_radius_miles NUMERIC DEFAULT 10,
  ADD COLUMN IF NOT EXISTS languages TEXT[] DEFAULT '{"English"}'::text[],
  ADD COLUMN IF NOT EXISTS ev_available BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS min_booking_notice_hours INTEGER NOT NULL DEFAULT 24,
  ADD COLUMN IF NOT EXISTS max_advance_booking_days INTEGER NOT NULL DEFAULT 60,
  ADD COLUMN IF NOT EXISTS buffer_minutes INTEGER NOT NULL DEFAULT 15,
  ADD COLUMN IF NOT EXISTS rate_90min NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS rate_120min NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS test_day_fee NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS refresher_rate NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS motorway_rate NUMERIC(10,2);

-- ============================================================================
-- 2. EXTEND WEEKLY AVAILABILITY (Breaks & Buffers)
-- ============================================================================

ALTER TABLE public.instructor_availability
  ADD COLUMN IF NOT EXISTS break_start TIME,
  ADD COLUMN IF NOT EXISTS break_end TIME,
  ADD COLUMN IF NOT EXISTS buffer_minutes INTEGER DEFAULT 15;

-- ============================================================================
-- 3. INSTRUCTOR BLOCKED DATES & HOLIDAYS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.instructor_blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT check_valid_date_range CHECK (end_date >= start_date)
);

ALTER TABLE public.instructor_blocked_dates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view blocked dates" ON public.instructor_blocked_dates;
CREATE POLICY "Anyone can view blocked dates"
  ON public.instructor_blocked_dates FOR SELECT
  TO public
  USING (true);

DROP POLICY IF EXISTS "Instructors can insert own blocked dates" ON public.instructor_blocked_dates;
CREATE POLICY "Instructors can insert own blocked dates"
  ON public.instructor_blocked_dates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = instructor_id);

DROP POLICY IF EXISTS "Instructors can update own blocked dates" ON public.instructor_blocked_dates;
CREATE POLICY "Instructors can update own blocked dates"
  ON public.instructor_blocked_dates FOR UPDATE
  TO authenticated
  USING (auth.uid() = instructor_id)
  WITH CHECK (auth.uid() = instructor_id);

DROP POLICY IF EXISTS "Instructors can delete own blocked dates" ON public.instructor_blocked_dates;
CREATE POLICY "Instructors can delete own blocked dates"
  ON public.instructor_blocked_dates FOR DELETE
  TO authenticated
  USING (auth.uid() = instructor_id);

-- ============================================================================
-- 4. INSTRUCTOR LESSON PACKAGES & PRICING PLANS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.instructor_lesson_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  hours NUMERIC NOT NULL CHECK (hours > 0),
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  lesson_type TEXT NOT NULL DEFAULT 'standard' CHECK (lesson_type IN ('standard', 'beginner', 'refresher', 'intensive', 'pass_plus', 'motorway', 'test_prep')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.instructor_lesson_packages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view active lesson packages" ON public.instructor_lesson_packages;
CREATE POLICY "Anyone can view active lesson packages"
  ON public.instructor_lesson_packages FOR SELECT
  TO public
  USING (is_active = true OR auth.uid() = instructor_id);

DROP POLICY IF EXISTS "Instructors can insert own lesson packages" ON public.instructor_lesson_packages;
CREATE POLICY "Instructors can insert own lesson packages"
  ON public.instructor_lesson_packages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = instructor_id);

DROP POLICY IF EXISTS "Instructors can update own lesson packages" ON public.instructor_lesson_packages;
CREATE POLICY "Instructors can update own lesson packages"
  ON public.instructor_lesson_packages FOR UPDATE
  TO authenticated
  USING (auth.uid() = instructor_id)
  WITH CHECK (auth.uid() = instructor_id);

DROP POLICY IF EXISTS "Instructors can delete own lesson packages" ON public.instructor_lesson_packages;
CREATE POLICY "Instructors can delete own lesson packages"
  ON public.instructor_lesson_packages FOR DELETE
  TO authenticated
  USING (auth.uid() = instructor_id);

-- ============================================================================
-- 5. UPDATE PROFILES_PUBLIC VIEW
-- ============================================================================

DROP VIEW IF EXISTS public.profiles_public;
CREATE VIEW public.profiles_public
WITH (security_invoker = off) AS
SELECT id, user_id, full_name, avatar_url, bio, location, car_type,
       transmission_type, experience_years, pass_rate, hourly_rate,
       rate_90min, rate_120min, test_day_fee, refresher_rate, motorway_rate,
       postcodes, coverage_radius_miles, languages, ev_available,
       min_booking_notice_hours, max_advance_booking_days, buffer_minutes,
       published, holiday_mode, verification_status, custom_slug,
       subscription_active, trial_ends_at, created_at, updated_at, gender
FROM public.profiles
WHERE published = true
  AND holiday_mode = false
  AND verification_status = 'verified'
  AND (subscription_active = true OR (trial_ends_at IS NOT NULL AND trial_ends_at > now()));

GRANT SELECT ON public.profiles_public TO anon, authenticated;

-- ============================================================================
-- 6. PERFORMANCE INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_blocked_dates_instructor ON public.instructor_blocked_dates(instructor_id, start_date);
CREATE INDEX IF NOT EXISTS idx_packages_instructor ON public.instructor_lesson_packages(instructor_id, is_active);
CREATE INDEX IF NOT EXISTS idx_profiles_postcodes ON public.profiles USING GIN (postcodes);
