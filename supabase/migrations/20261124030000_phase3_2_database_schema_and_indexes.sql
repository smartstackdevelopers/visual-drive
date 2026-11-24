-- Phase 3.2: VisualDrive 2.0 Database Schema, Performance Indexes & Data Integrity
-- Safe, incremental, non-destructive migration. Preserves all existing tables and rows.

-- ============================================================================
-- 1. NEW REQUIRED ENTITIES (Payments Ledger, Payouts Ledger, AI Usage Logs)
-- ============================================================================

-- 1.1 Payments Transaction Ledger (Immutable record of payments and refunds)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'gbp',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded')),
  stripe_payment_intent_id TEXT,
  stripe_charge_id TEXT,
  application_fee_amount NUMERIC(10, 2) DEFAULT 0.00,
  payment_method_type TEXT DEFAULT 'card',
  receipt_url TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own payments"
  ON public.payments FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = payments.booking_id AND b.instructor_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('admin', 'super_admin')
    )
  );

CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 1.2 Instructor Marketplace Payouts Ledger (Stripe Express transfers & bank payouts)
CREATE TABLE IF NOT EXISTS public.instructor_payouts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  instructor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'gbp',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_transit', 'paid', 'failed', 'canceled')),
  stripe_transfer_id TEXT,
  stripe_payout_id TEXT,
  lesson_count INT DEFAULT 1,
  period_start DATE,
  period_end DATE,
  failure_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.instructor_payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Instructors can view their own payouts"
  ON public.instructor_payouts FOR SELECT TO authenticated
  USING (
    auth.uid() = instructor_id OR
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('admin', 'super_admin')
    )
  );

CREATE TRIGGER update_instructor_payouts_updated_at
  BEFORE UPDATE ON public.instructor_payouts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 1.3 AI Usage & Token Tracking Logs (Highway Code RAG, Voice-to-Notes, ElevenLabs)
CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  service_type TEXT NOT NULL CHECK (service_type IN ('highway_code_tutor', 'voice_to_notes', 'elevenlabs_tts')),
  prompt_tokens INT DEFAULT 0,
  completion_tokens INT DEFAULT 0,
  duration_ms INT,
  status TEXT DEFAULT 'success',
  model_name TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own AI usage"
  ON public.ai_usage_logs FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('admin', 'super_admin')
    )
  );

-- ============================================================================
-- 2. HIGH-PERFORMANCE DATABASE INDEXES (B-Tree & Composite)
-- ============================================================================

-- 2.1 Bookings Indexes (Eliminates sequential table scans on schedule queries)
CREATE INDEX IF NOT EXISTS idx_bookings_student ON public.bookings(student_id);
CREATE INDEX IF NOT EXISTS idx_bookings_instructor ON public.bookings(instructor_id);
CREATE INDEX IF NOT EXISTS idx_bookings_date_status ON public.bookings(booking_date, status);
CREATE INDEX IF NOT EXISTS idx_bookings_instructor_schedule ON public.bookings(instructor_id, booking_date, status);

-- 2.2 Profiles Indexes (Accelerates Find Instructors filtering and search)
CREATE INDEX IF NOT EXISTS idx_profiles_location ON public.profiles(location);
CREATE INDEX IF NOT EXISTS idx_profiles_transmission ON public.profiles(transmission_type);
CREATE INDEX IF NOT EXISTS idx_profiles_verification ON public.profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_profiles_is_minor ON public.profiles(is_minor) WHERE is_minor = true;
CREATE INDEX IF NOT EXISTS idx_profiles_hourly_rate ON public.profiles(hourly_rate);

-- 2.3 Payments & Payouts Indexes
CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_stripe_intent ON public.payments(stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_instructor_payouts_instructor ON public.instructor_payouts(instructor_id);
CREATE INDEX IF NOT EXISTS idx_instructor_payouts_status ON public.instructor_payouts(status);

-- 2.4 Messages & Chat Indexes
CREATE INDEX IF NOT EXISTS idx_messages_sender ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver ON public.messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(sender_id, receiver_id, created_at DESC);

-- 2.5 Reviews & Progress Indexes
CREATE INDEX IF NOT EXISTS idx_reviews_instructor ON public.reviews(instructor_id);
CREATE INDEX IF NOT EXISTS idx_lesson_notes_student ON public.lesson_notes(student_id);
CREATE INDEX IF NOT EXISTS idx_theory_progress_student ON public.theory_progress(student_id);
CREATE INDEX IF NOT EXISTS idx_skill_progress_student ON public.skill_progress(student_id);

-- 2.6 Driving Schools & Fleets Indexes
CREATE INDEX IF NOT EXISTS idx_driving_schools_owner ON public.driving_schools(owner_id);
CREATE INDEX IF NOT EXISTS idx_driving_schools_verification ON public.driving_schools(verification_status);
CREATE INDEX IF NOT EXISTS idx_school_course_bookings_school ON public.school_course_bookings(school_id);
CREATE INDEX IF NOT EXISTS idx_school_course_bookings_student ON public.school_course_bookings(student_id);
CREATE INDEX IF NOT EXISTS idx_school_course_bookings_instructor ON public.school_course_bookings(assigned_instructor_id);

-- 2.7 AI Usage Logs Indexes
CREATE INDEX IF NOT EXISTS idx_ai_usage_user ON public.ai_usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_service ON public.ai_usage_logs(service_type, created_at DESC);

-- ============================================================================
-- 3. DATA INTEGRITY, CONSTRAINTS & SOFT DELETION
-- ============================================================================

-- 3.1 Soft deletion support
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE public.driving_schools
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- 3.2 Check constraints for monetary and time integrity
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_bookings_price_positive'
  ) THEN
    ALTER TABLE public.bookings ADD CONSTRAINT chk_bookings_price_positive CHECK (price >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_bookings_duration_positive'
  ) THEN
    ALTER TABLE public.bookings ADD CONSTRAINT chk_bookings_duration_positive CHECK (duration > 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_payments_amount_positive'
  ) THEN
    ALTER TABLE public.payments ADD CONSTRAINT chk_payments_amount_positive CHECK (amount >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_payouts_amount_positive'
  ) THEN
    ALTER TABLE public.instructor_payouts ADD CONSTRAINT chk_payouts_amount_positive CHECK (amount >= 0);
  END IF;
END $$;
