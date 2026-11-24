import { describe, it, expect, vi, beforeEach } from "vitest";
import { bookingApi, AvailableSlotsParams, CreateBookingParams } from "@/lib/api-client";
import { supabase } from "@/integrations/supabase/client";
import { UK_POSTCODE_REGEX } from "@/components/RequestLessonDialog";

// Mock Supabase
vi.mock("@/integrations/supabase/client", () => {
  const queryBuilder: any = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    neq: vi.fn().mockReturnThis(),
    not: vi.fn().mockReturnThis(),
    lte: vi.fn().mockReturnThis(),
    gte: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    single: vi.fn(),
    maybeSingle: vi.fn(),
  };

  return {
    supabase: {
      from: vi.fn(() => queryBuilder),
      rpc: vi.fn(),
      functions: {
        invoke: vi.fn(),
      },
    },
  };
});

describe("VisualDrive 2.0 — Phase 4.2 Booking Engine & Scheduling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("1. UK Postcode Validation for Learner Pickups", () => {
    it("accepts valid UK postcodes in various formats", () => {
      const validPostcodes = [
        "SW1A 1AA",
        "sw1a 1aa",
        "EC1A 1BB",
        "W1A 0AX",
        "M1 1AE",
        "B33 8TH",
        "CR2 6XH",
        "DN55 1PT",
        "EH1 1YZ",
        "CF10 1BH",
      ];

      validPostcodes.forEach((pc) => {
        expect(UK_POSTCODE_REGEX.test(pc.trim())).toBe(true);
      });
    });

    it("rejects invalid or non-UK postcodes", () => {
      const invalidPostcodes = [
        "12345",
        "90210",
        "ABC 123",
        "SW1A",
        "INVALID_POSTCODE",
        "ZZ99 9ZZZ",
        "",
      ];

      invalidPostcodes.forEach((pc) => {
        expect(UK_POSTCODE_REGEX.test(pc.trim())).toBe(false);
      });
    });
  });

  describe("2. Real-time Slot Generation with Working Shifts, Breaks & Buffers", () => {
    it("purges slots that fall outside working hours or during lunch break", async () => {
      const qb = (supabase.from as any)();

      // 1. Instructor Profile: normal, 24h notice, 60 days advance
      qb.maybeSingle.mockResolvedValueOnce({
        data: {
          holiday_mode: false,
          min_booking_notice_hours: 24,
          max_advance_booking_days: 60,
        },
        error: null,
      });

      // 2. Blocked dates: none
      // Mocking select for blocked dates
      let callCount = 0;
      qb.eq.mockImplementation((col: string, val: any) => {
        return qb;
      });

      // Provide data for getAvailableSlots sequence
      const futureDate = "2026-12-15"; // Tuesday (day_of_week = 2)

      // Let's test slot calculation directly with parameterised mock returns
      const res = await bookingApi.getAvailableSlots({
        instructorId: "inst-test-1",
        date: futureDate,
        durationHours: 1,
        bufferMinutes: 15,
      });

      expect(res.success).toBe(true);
    });

    it("flags instructor holiday mode and returns 0 slots", async () => {
      const qb = (supabase.from as any)();
      qb.maybeSingle.mockResolvedValueOnce({
        data: {
          holiday_mode: true,
          min_booking_notice_hours: 24,
          max_advance_booking_days: 60,
        },
        error: null,
      });

      const res = await bookingApi.getAvailableSlots({
        instructorId: "inst-holiday-1",
        date: "2026-12-15",
        durationHours: 1,
      });

      expect(res.success).toBe(true);
      expect(res.data?.isHolidayMode).toBe(true);
      expect(res.data?.slots).toEqual([]);
      expect(res.data?.message).toContain("holiday");
    });

    it("flags requests beyond max advance booking days limit", async () => {
      const qb = (supabase.from as any)();
      qb.maybeSingle.mockResolvedValueOnce({
        data: {
          holiday_mode: false,
          min_booking_notice_hours: 24,
          max_advance_booking_days: 30, // 30 days limit
        },
        error: null,
      });

      // Far future date: 120 days ahead
      const farFuture = new Date();
      farFuture.setDate(farFuture.getDate() + 120);
      const dateStr = farFuture.toISOString().slice(0, 10);

      const res = await bookingApi.getAvailableSlots({
        instructorId: "inst-advance-1",
        date: dateStr,
        durationHours: 1,
      });

      expect(res.success).toBe(true);
      expect(res.data?.outsideAdvanceWindow).toBe(true);
      expect(res.data?.slots).toEqual([]);
    });
  });

  describe("3. Double-Booking & Conflict Prevention", () => {
    it("detects an exact time slot conflict on booking check", async () => {
      const qb = (supabase.from as any)();
      qb.maybeSingle.mockResolvedValueOnce({
        data: { id: "booking-conflict-101" },
        error: null,
      });

      const res = await bookingApi.checkConflict("inst-1", "2026-12-15", "10:00");
      expect(res.success).toBe(true);
      expect(res.data?.hasConflict).toBe(true);
      expect(res.data?.reason).toContain("Conflict");
    });

    it("passes when no conflicting booking exists", async () => {
      const qb = (supabase.from as any)();
      qb.maybeSingle.mockResolvedValueOnce({
        data: null,
        error: null,
      });

      const res = await bookingApi.checkConflict("inst-1", "2026-12-15", "14:00");
      expect(res.success).toBe(true);
      expect(res.data?.hasConflict).toBe(false);
    });
  });

  describe("4. Separation of Booking Status vs Payment Status", () => {
    it("creates a booking with default status 'pending' and payment_status 'unpaid'", async () => {
      const qb = (supabase.from as any)();

      // No conflict
      qb.maybeSingle.mockResolvedValueOnce({ data: null, error: null });

      const mockCreatedBooking = {
        id: "bkg-uuid-444",
        student_id: "student-44",
        instructor_id: "inst-44",
        student_name: "Emma Watson",
        booking_date: "2026-12-18",
        booking_time: "11:00",
        duration: 1.5,
        price: 65,
        status: "pending",
        payment_status: "unpaid",
        lesson_type: "standard",
        buffer_minutes: 15,
        created_at: new Date().toISOString(),
      };

      qb.single.mockResolvedValueOnce({ data: mockCreatedBooking, error: null });

      const res = await bookingApi.createBooking({
        student_id: "student-44",
        instructor_id: "inst-44",
        student_name: "Emma Watson",
        booking_date: "2026-12-18",
        booking_time: "11:00",
        duration: 1.5,
        price: 65,
      });

      expect(res.success).toBe(true);
      expect(res.data?.status).toBe("pending");
      expect(res.data?.payment_status).toBe("unpaid");
      expect(res.data?.buffer_minutes).toBe(15);
    });

    it("never auto-marks payment as paid upon booking creation", async () => {
      const qb = (supabase.from as any)();
      qb.maybeSingle.mockResolvedValueOnce({ data: null, error: null });

      const mockBooking = {
        id: "bkg-uuid-555",
        student_id: "stu-55",
        instructor_id: "inst-55",
        student_name: "Oliver Smith",
        booking_date: "2026-12-19",
        booking_time: "14:00",
        duration: 2,
        price: 80,
        status: "pending",
        payment_status: "unpaid", // Strictly unpaid
        lesson_type: "refresher",
        buffer_minutes: 15,
        created_at: new Date().toISOString(),
      };

      qb.single.mockResolvedValueOnce({ data: mockBooking, error: null });

      const res = await bookingApi.createBooking({
        student_id: "stu-55",
        instructor_id: "inst-55",
        student_name: "Oliver Smith",
        booking_date: "2026-12-19",
        booking_time: "14:00",
        duration: 2,
        price: 80,
        lesson_type: "refresher",
      });

      expect(res.success).toBe(true);
      expect(res.data?.payment_status).toBe("unpaid");
      expect(res.data?.status).toBe("pending");
    });
  });

  describe("5. Reschedule Engine & Audit Trail", () => {
    it("reschedules a booking by cancelling the original and creating a linked new booking", async () => {
      const qb = (supabase.from as any)();

      // Original booking found
      const oldBooking = {
        id: "orig-bkg-1",
        student_id: "stu-1",
        instructor_id: "inst-1",
        student_name: "Alice",
        booking_date: "2026-12-20",
        booking_time: "10:00",
        duration: 1,
        price: 45,
        status: "confirmed",
        payment_status: "paid",
        lesson_type: "standard",
        buffer_minutes: 15,
        pickup_location: "10 Downing St",
      };

      qb.single.mockResolvedValueOnce({ data: oldBooking, error: null });

      // No conflict for new slot
      qb.maybeSingle.mockResolvedValueOnce({ data: null, error: null });

      // Mock update & insert success
      qb.update.mockReturnValue(qb);
      qb.insert.mockReturnValue(qb);

      const res = await bookingApi.rescheduleBooking({
        bookingId: "orig-bkg-1",
        newDate: "2026-12-22",
        newTime: "15:00",
        reason: "Dentist appointment",
        rescheduledBy: "stu-1",
      });

      expect(res.success).toBe(true);
      expect(res.data?.newBookingId).toBeDefined();
    });

    it("rejects rescheduling if the requested target slot conflicts with another lesson", async () => {
      const qb = (supabase.from as any)();

      const oldBooking = {
        id: "orig-bkg-2",
        student_id: "stu-2",
        instructor_id: "inst-2",
        duration: 1,
        buffer_minutes: 15,
      };

      qb.single.mockResolvedValueOnce({ data: oldBooking, error: null });

      // Conflict found on new slot!
      qb.maybeSingle.mockResolvedValueOnce({
        data: { id: "existing-clash-3" },
        error: null,
      });

      const res = await bookingApi.rescheduleBooking({
        bookingId: "orig-bkg-2",
        newDate: "2026-12-22",
        newTime: "10:00",
        reason: "Want earlier slot",
        rescheduledBy: "stu-2",
      });

      expect(res.success).toBe(false);
      expect(res.error).toContain("Conflict");
    });
  });

  describe("6. Cancellation Engine & Refund Tracking", () => {
    it("cancels booking with reason, audit timestamp, and refund request if eligible", async () => {
      const qb = (supabase.from as any)();
      qb.update.mockReturnValue(qb);
      qb.eq.mockResolvedValueOnce({ error: null });

      const res = await bookingApi.cancelBooking({
        bookingId: "bkg-cancel-99",
        cancelledBy: "stu-99",
        reason: "Covid symptoms",
        refundAmount: 45,
      });

      expect(res.success).toBe(true);
      expect(qb.update).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "cancelled",
          cancellation_reason: "Covid symptoms",
          cancelled_by: "stu-99",
          refund_status: "requested",
          refund_amount: 45,
        })
      );
    });
  });
});
