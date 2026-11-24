
-- Student progress updates table
CREATE TABLE public.progress_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id uuid NOT NULL,
  student_id uuid NOT NULL,
  content text NOT NULL,
  lesson_number integer,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.progress_updates ENABLE ROW LEVEL SECURITY;

-- Both instructor and student can view progress
CREATE POLICY "Instructors can view progress they created"
  ON public.progress_updates FOR SELECT
  TO authenticated
  USING (auth.uid() = instructor_id OR auth.uid() = student_id);

-- Only instructors can insert progress
CREATE POLICY "Instructors can create progress updates"
  ON public.progress_updates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = instructor_id);

-- Instructors can update their own progress entries
CREATE POLICY "Instructors can update their progress updates"
  ON public.progress_updates FOR UPDATE
  TO authenticated
  USING (auth.uid() = instructor_id);

-- Cancellation requests table
CREATE TABLE public.cancellation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL,
  requested_by uuid NOT NULL,
  reason text NOT NULL,
  request_type text NOT NULL CHECK (request_type IN ('instructor_cancel', 'student_request')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied')),
  response_note text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  resolved_at timestamp with time zone
);

ALTER TABLE public.cancellation_requests ENABLE ROW LEVEL SECURITY;

-- Both parties on a booking can view cancellation requests
CREATE POLICY "Users can view their cancellation requests"
  ON public.cancellation_requests FOR SELECT
  TO authenticated
  USING (
    requested_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.bookings
      WHERE bookings.id = cancellation_requests.booking_id
      AND (bookings.instructor_id = auth.uid() OR bookings.student_id = auth.uid())
    )
  );

-- Authenticated users can create cancellation requests
CREATE POLICY "Users can create cancellation requests"
  ON public.cancellation_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = requested_by);

-- Instructors can update (approve/deny) cancellation requests for their bookings
CREATE POLICY "Instructors can resolve cancellation requests"
  ON public.cancellation_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings
      WHERE bookings.id = cancellation_requests.booking_id
      AND bookings.instructor_id = auth.uid()
    )
  );

-- Add cancellation_reason to bookings
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS cancellation_reason text;
