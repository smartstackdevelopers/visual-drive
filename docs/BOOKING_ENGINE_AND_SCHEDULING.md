# VisualDrive 2.0 — Phase 4.2: Booking Engine & Scheduling

## 1. Overview & Architecture

VisualDrive 2.0 provides an end-to-end, multi-tenant scheduling and lesson booking system tailored for UK driving schools and independent DVSA ADI instructors.

Phase 4.2 implements:
1. **Dynamic Slot Generation Engine**: Real-time generation of 30-minute booking start slots calculated from weekly schedules, shift limits, scheduled breaks (e.g. lunch), travel buffers, holiday mode, and blocked dates.
2. **Double-Booking & Conflict Prevention**: Multi-layered conflict prevention at the database (PostgreSQL RPC and constraints) and API client layers to prevent race conditions and overlapping bookings.
3. **Strict Separation of Booking Status vs Payment Status**: A booking request is created with `status: 'pending'` and `payment_status: 'unpaid'`. Payment state is decoupled from booking approval so users are never prematurely marked as paid before checkout or confirmation.
4. **Rescheduling & Cancellation Engine**: End-to-end rescheduling with linked original bookings (`rescheduled_from_id`) and cancellation with reason logging and refund status tracking.
5. **UK Postcode & Location Validation**: Strict regex verification of learner pickup postcodes against standard UK formats (`/^[A-Z]{1,2}[0-9][A-Z0-9]?\s?[0-9][A-Z]{2}$/i`).

---

## 2. Database Schema & Migration

Migration: `supabase/migrations/20261124060000_phase4_2_booking_engine_and_scheduling.sql`

### Columns Added to `public.bookings`:
- `payment_status`: `TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded', 'partially_refunded'))`
- `lesson_type`: `TEXT NOT NULL DEFAULT 'standard' CHECK (lesson_type IN ('standard', 'beginner', 'refresher', 'intensive', 'test_prep', 'motorway'))`
- `buffer_minutes`: `INTEGER NOT NULL DEFAULT 15 CHECK (buffer_minutes >= 0)`
- `pickup_postcode`: `TEXT`
- `pickup_notes`: `TEXT`
- `rescheduled_from_id`: `UUID REFERENCES public.bookings(id) ON DELETE SET NULL`
- `rescheduled_at`: `TIMESTAMP WITH TIME ZONE`
- `reschedule_reason`: `TEXT`
- `cancelled_by`: `UUID REFERENCES auth.users(id) ON DELETE SET NULL`
- `cancelled_at`: `TIMESTAMP WITH TIME ZONE`
- `refund_status`: `TEXT NOT NULL DEFAULT 'none' CHECK (refund_status IN ('none', 'requested', 'processed', 'declined'))`
- `refund_amount`: `NUMERIC NOT NULL DEFAULT 0.00`

### Stored Procedures / RPCs:
1. `public.check_booking_slot_availability(p_instructor_id, p_booking_date, p_start_time, p_duration, p_buffer_minutes, p_exclude_booking_id)`:
   - Validates holiday mode (`profiles.holiday_mode`).
   - Validates date against `instructor_blocked_dates`.
   - Validates lesson window against working hours (`instructor_availability.start_time` / `end_time`).
   - Validates that lesson does not intersect scheduled breaks (`break_start` to `break_end`).
   - Validates that lesson + travel buffer does not intersect any existing active bookings.
2. `public.reschedule_lesson_booking(p_booking_id, p_new_date, p_new_time, p_reason, p_rescheduled_by)`:
   - Atomic transaction that verifies slot availability, marks the original booking as cancelled with reschedule audit metadata, and inserts the new booking linked by `rescheduled_from_id`.

---

## 3. Frontend Booking Flow (`RequestLessonDialog.tsx`)

The booking dialog implements an intuitive 4-step wizard:
- **Step 1: Lesson Type, Duration, Date & Slot Picker**
  - Lesson Types: Standard, Beginner Starter, Refresher, Intensive, Test Prep & Car Hire, Motorway Driving.
  - Duration: 1.0h, 1.5h, 2.0h.
  - Dynamic Pricing: Automatically applies the instructor's GBP (£) rates (`hourly_rate`, `lesson_rate_1_5h`, `lesson_rate_2h`, `test_day_hire_rate`).
  - Real-time Slots: Available 30-min slots chips; automatically disables past dates, dates beyond `max_advance_booking_days` (default 60 days), dates inside `instructor_blocked_dates`, and dates during `holiday_mode`.
- **Step 2: Pickup Location & Preferences**
  - Pickup street address and UK postcode with live validation indicator.
  - Optional pickup instructions (e.g. buzzer, meeting point) and lesson focus notes.
- **Step 3: Checkout Review & Terms**
  - Itemized booking review in GBP (£).
  - Clear state indicators: `Status: Pending Instructor Confirmation` and `Payment Status: Unpaid`.
  - Explanatory terms confirming no upfront charge until the instructor confirms the booking.
- **Step 4: Confirmation Screen**
  - Displays unique reference ID (`#VD-XXXXX`), appointment details, and one-click navigation to the student's booking ledger.

---

## 4. Student & Instructor Portals

### Learner Portal (`src/pages/StudentDashboard.tsx`):
- Displays lesson type, duration, formatted date/time, and badges for `payment_status` (`unpaid` / `paid`), `lesson_type`, and `rescheduled_from_id`.
- Action buttons:
  - **Reschedule**: Launches `RescheduleBookingDialog` with instructor availability calendar and reason prompt.
  - **Book Again**: One-click repeat booking with same instructor.
  - **Cancel**: Cancellation request flow with notice validation.

### Instructor Portal (`src/pages/InstructorDashboard.tsx`):
- Pending Requests:
  - **Confirm**: Approves booking request.
  - **Reschedule**: Proposes/moves lesson to another slot.
  - **Decline**: Rejects request with notification to student.
- Confirmed Lessons:
  - **Complete**: Marks lesson as finished.
  - **Reschedule**: Moves lesson time if emergency or schedule change arises.
  - **Cancel**: Cancels lesson.

---

## 5. Verification & Testing

Automated test suite: `src/test/booking-engine-scheduling.test.ts` (12 tests) and full test suite (73 tests passed):
- UK Postcode validation tests (valid vs invalid formats).
- Real-time slot generation testing working shifts, lunch breaks, and buffers.
- Holiday mode exclusion and maximum advance booking day enforcement.
- Double-booking and conflict prevention check.
- Separation of booking state (`pending`) vs payment state (`unpaid`).
- Reschedule engine with audit linkage (`rescheduled_from_id`).
- Cancellation engine with refund tracking.
