-- Migration: 20261124060000_phase4_2_booking_engine_and_scheduling.sql
-- Description: Phase 4.2 - End-to-end booking engine, conflict prevention, buffers, reschedule, cancellation & payment separation.

-- 1. Enhance public.bookings columns
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS lesson_type TEXT NOT NULL DEFAULT 'standard',
  ADD COLUMN IF NOT EXISTS buffer_minutes INTEGER NOT NULL DEFAULT 15,
  ADD COLUMN IF NOT EXISTS pickup_postcode TEXT,
  ADD COLUMN IF NOT EXISTS pickup_notes TEXT,
  ADD COLUMN IF NOT EXISTS rescheduled_from_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS rescheduled_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS reschedule_reason TEXT,
  ADD COLUMN IF NOT EXISTS cancelled_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS refund_status TEXT NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS refund_amount NUMERIC NOT NULL DEFAULT 0.00;

-- 2. Add validation constraints on bookings table safely
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_bookings_payment_status'
  ) THEN
    ALTER TABLE public.bookings
      ADD CONSTRAINT chk_bookings_payment_status
      CHECK (payment_status IN ('unpaid', 'paid', 'refunded', 'partially_refunded'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_bookings_lesson_type'
  ) THEN
    ALTER TABLE public.bookings
      ADD CONSTRAINT chk_bookings_lesson_type
      CHECK (lesson_type IN ('standard', 'beginner', 'refresher', 'intensive', 'test_prep', 'motorway'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_bookings_refund_status'
  ) THEN
    ALTER TABLE public.bookings
      ADD CONSTRAINT chk_bookings_refund_status
      CHECK (refund_status IN ('none', 'requested', 'processed', 'declined'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_bookings_buffer_positive'
  ) THEN
    ALTER TABLE public.bookings
      ADD CONSTRAINT chk_bookings_buffer_positive
      CHECK (buffer_minutes >= 0);
  END IF;
END $$;

-- 3. Indexes for fast scheduling and conflict lookup
CREATE INDEX IF NOT EXISTS idx_bookings_inst_date_status
  ON public.bookings (instructor_id, booking_date, status)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_bookings_student_date
  ON public.bookings (student_id, booking_date)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_bookings_payment_status
  ON public.bookings (payment_status);

CREATE INDEX IF NOT EXISTS idx_bookings_rescheduled_from
  ON public.bookings (rescheduled_from_id);

-- 4. PostgreSQL Function: check_booking_slot_availability
-- Validates:
-- 1) Instructor holiday mode
-- 2) Instructor blocked dates
-- 3) Weekly availability & working hours
-- 4) Break windows (break_start to break_end)
-- 5) Overlapping existing bookings with buffer_minutes
CREATE OR REPLACE FUNCTION public.check_booking_slot_availability(
  p_instructor_id UUID,
  p_booking_date DATE,
  p_start_time TEXT,
  p_duration NUMERIC,
  p_buffer_minutes INTEGER DEFAULT 15,
  p_exclude_booking_id UUID DEFAULT NULL
)
RETURNS TABLE (
  is_available BOOLEAN,
  conflict_reason TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_holiday_mode BOOLEAN;
  v_day_of_week INTEGER;
  v_avail_start TEXT;
  v_avail_end TEXT;
  v_break_start TEXT;
  v_break_end TEXT;
  v_slot_start_min INTEGER;
  v_slot_end_min INTEGER;
  v_shift_start_min INTEGER;
  v_shift_end_min INTEGER;
  v_break_start_min INTEGER;
  v_break_end_min INTEGER;
  v_has_blocked_date BOOLEAN;
  v_overlap_count INTEGER;
  v_parts TEXT[];
BEGIN
  -- Convert HH:MM into total minutes from midnight
  v_parts := string_to_array(p_start_time, ':');
  v_slot_start_min := (v_parts[1]::INTEGER * 60) + v_parts[2]::INTEGER;
  v_slot_end_min := v_slot_start_min + ROUND(p_duration * 60)::INTEGER;

  -- 1. Check Holiday Mode in profiles
  SELECT COALESCE(holiday_mode, false)
    INTO v_holiday_mode
    FROM public.profiles
   WHERE user_id = p_instructor_id;

  IF v_holiday_mode IS TRUE THEN
    RETURN QUERY SELECT false, 'Instructor is currently away on holiday mode.';
    RETURN;
  END IF;

  -- 2. Check Blocked Dates in instructor_blocked_dates
  SELECT EXISTS (
    SELECT 1 FROM public.instructor_blocked_dates
     WHERE instructor_id = p_instructor_id
       AND p_booking_date BETWEEN start_date AND end_date
  ) INTO v_has_blocked_date;

  IF v_has_blocked_date IS TRUE THEN
    RETURN QUERY SELECT false, 'Instructor has blocked this date for leave/maintenance.';
    RETURN;
  END IF;

  -- 3. Check Weekly Availability
  -- In PostgreSQL EXTRACT(DOW FROM DATE): 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  v_day_of_week := EXTRACT(DOW FROM p_booking_date)::INTEGER;

  SELECT start_time, end_time, break_start, break_end
    INTO v_avail_start, v_avail_end, v_break_start, v_break_end
    FROM public.instructor_availability
   WHERE instructor_id = p_instructor_id
     AND day_of_week = v_day_of_week
     AND is_available = true
   LIMIT 1;

  IF v_avail_start IS NULL THEN
    RETURN QUERY SELECT false, 'Instructor does not have working hours configured for this day.';
    RETURN;
  END IF;

  -- Verify slot is within shift
  v_parts := string_to_array(SUBSTRING(v_avail_start FROM 1 FOR 5), ':');
  v_shift_start_min := (v_parts[1]::INTEGER * 60) + v_parts[2]::INTEGER;

  v_parts := string_to_array(SUBSTRING(v_avail_end FROM 1 FOR 5), ':');
  v_shift_end_min := (v_parts[1]::INTEGER * 60) + v_parts[2]::INTEGER;

  IF v_slot_start_min < v_shift_start_min OR v_slot_end_min > v_shift_end_min THEN
    RETURN QUERY SELECT false, 'Requested lesson time falls outside of instructor working hours.';
    RETURN;
  END IF;

  -- 4. Check Break Window (e.g., lunch break)
  IF v_break_start IS NOT NULL AND v_break_end IS NOT NULL THEN
    v_parts := string_to_array(SUBSTRING(v_break_start FROM 1 FOR 5), ':');
    v_break_start_min := (v_parts[1]::INTEGER * 60) + v_parts[2]::INTEGER;

    v_parts := string_to_array(SUBSTRING(v_break_end FROM 1 FOR 5), ':');
    v_break_end_min := (v_parts[1]::INTEGER * 60) + v_parts[2]::INTEGER;

    -- Lesson overlaps break if slot starts before break ends AND slot ends after break starts
    IF (v_slot_start_min < v_break_end_min) AND (v_slot_end_min > v_break_start_min) THEN
      RETURN QUERY SELECT false, 'Requested lesson time overlaps with instructor scheduled break.';
      RETURN;
    END IF;
  END IF;

  -- 5. Check Existing Confirmed or Pending Bookings with Travel Buffer
  SELECT COUNT(*)
    INTO v_overlap_count
    FROM public.bookings b
   WHERE b.instructor_id = p_instructor_id
     AND b.booking_date = p_booking_date
     AND b.status NOT IN ('cancelled', 'declined')
     AND (p_exclude_booking_id IS NULL OR b.id <> p_exclude_booking_id)
     AND (
       -- An overlap occurs if the new booking interval (plus buffer) overlaps existing booking interval (plus buffer)
       -- Existing booking start in minutes:
       (
         ((split_part(b.booking_time, ':', 1)::INTEGER * 60 + split_part(b.booking_time, ':', 2)::INTEGER) - COALESCE(p_buffer_minutes, 15)) < v_slot_end_min
         AND
         ((split_part(b.booking_time, ':', 1)::INTEGER * 60 + split_part(b.booking_time, ':', 2)::INTEGER) + ROUND(b.duration * 60)::INTEGER + COALESCE(p_buffer_minutes, 15)) > v_slot_start_min
       )
     );

  IF v_overlap_count > 0 THEN
    RETURN QUERY SELECT false, 'Requested time slot conflicts with an existing booking or required travel buffer.';
    RETURN;
  END IF;

  -- Everything passes
  RETURN QUERY SELECT true, 'Slot is available.';
END;
$$;

-- 5. RPC Function: reschedule_lesson_booking
CREATE OR REPLACE FUNCTION public.reschedule_lesson_booking(
  p_booking_id UUID,
  p_new_date DATE,
  p_new_time TEXT,
  p_reason TEXT,
  p_rescheduled_by UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_booking RECORD;
  v_is_avail BOOLEAN;
  v_conflict_reason TEXT;
  v_new_booking_id UUID;
BEGIN
  -- Fetch booking
  SELECT * INTO v_booking
    FROM public.bookings
   WHERE id = p_booking_id
     AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Booking not found');
  END IF;

  -- Only pending or confirmed bookings can be rescheduled
  IF v_booking.status NOT IN ('pending', 'confirmed') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Only active or pending bookings can be rescheduled');
  END IF;

  -- Verify availability of new slot
  SELECT is_available, conflict_reason
    INTO v_is_avail, v_conflict_reason
    FROM public.check_booking_slot_availability(
      v_booking.instructor_id,
      p_new_date,
      p_new_time,
      v_booking.duration,
      COALESCE(v_booking.buffer_minutes, 15),
      v_booking.id
    );

  IF v_is_avail IS NOT TRUE THEN
    RETURN jsonb_build_object('success', false, 'error', v_conflict_reason);
  END IF;

  -- Generate new booking ID for the rescheduled slot
  v_new_booking_id := gen_random_uuid();

  -- Mark existing booking as cancelled due to reschedule
  UPDATE public.bookings
     SET status = 'cancelled',
         cancellation_reason = 'Rescheduled to ' || p_new_date::TEXT || ' ' || p_new_time || ': ' || COALESCE(p_reason, 'No reason provided'),
         cancelled_by = p_rescheduled_by,
         cancelled_at = now(),
         updated_at = now()
   WHERE id = p_booking_id;

  -- Insert new booking linked to previous
  INSERT INTO public.bookings (
    id,
    school_id,
    student_id,
    instructor_id,
    student_name,
    booking_date,
    booking_time,
    duration,
    price,
    status,
    payment_status,
    lesson_type,
    buffer_minutes,
    pickup_location,
    pickup_postcode,
    pickup_notes,
    rescheduled_from_id,
    rescheduled_at,
    reschedule_reason,
    notes,
    created_at,
    updated_at
  ) VALUES (
    v_new_booking_id,
    v_booking.school_id,
    v_booking.student_id,
    v_booking.instructor_id,
    v_booking.student_name,
    p_new_date,
    p_new_time,
    v_booking.duration,
    v_booking.price,
    'confirmed',
    v_booking.payment_status,
    v_booking.lesson_type,
    v_booking.buffer_minutes,
    v_booking.pickup_location,
    v_booking.pickup_postcode,
    v_booking.pickup_notes,
    v_booking.id,
    now(),
    p_reason,
    v_booking.notes,
    now(),
    now()
  );

  RETURN jsonb_build_object(
    'success', true,
    'new_booking_id', v_new_booking_id,
    'message', 'Lesson successfully rescheduled'
  );
END;
$$;
