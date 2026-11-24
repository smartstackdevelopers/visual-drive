import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  apiClient,
  AvailabilitySlot,
  BlockedDate,
  LessonPackage,
  PricingAndCoverageSettings,
} from "@/lib/api-client";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => {
  const queryBuilder: any = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    upsert: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    single: vi.fn(),
    maybeSingle: vi.fn(),
  };

  return {
    supabase: {
      from: vi.fn(() => queryBuilder),
    },
  };
});

describe("VisualDrive 2.0 — Phase 4.1 Instructor Availability, Pricing & Coverage", () => {
  const INSTRUCTOR_ID = "inst-uuid-1111-2222";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("1. Weekly Availability & Working Shifts", () => {
    it("retrieves weekly availability slots with break windows and buffers", async () => {
      const mockSlots: AvailabilitySlot[] = [
        {
          id: "slot-1",
          day_of_week: 1, // Monday
          start_time: "09:00:00",
          end_time: "17:00:00",
          break_start: "12:30:00",
          break_end: "13:30:00",
          buffer_minutes: 15,
          is_available: true,
        },
      ];

      const qb = (supabase.from as any)();
      qb.order.mockResolvedValueOnce({ data: mockSlots, error: null });

      const res = await apiClient.instructor.getAvailability(INSTRUCTOR_ID);
      expect(res.success).toBe(true);
      expect(res.data).toHaveLength(1);
      expect(res.data?.[0].break_start).toBe("12:30:00");
      expect(res.data?.[0].buffer_minutes).toBe(15);
    });

    it("saves updated availability slots replacing existing schedule", async () => {
      const qb = (supabase.from as any)();
      qb.insert.mockResolvedValueOnce({ error: null });

      const slots: AvailabilitySlot[] = [
        {
          day_of_week: 2, // Tuesday
          start_time: "08:30",
          end_time: "18:00",
          break_start: "13:00",
          break_end: "14:00",
          buffer_minutes: 20,
          is_available: true,
        },
      ];

      const res = await apiClient.instructor.saveAvailability(INSTRUCTOR_ID, slots);
      expect(res.success).toBe(true);
    });
  });

  describe("2. Blocked Dates & Holidays Management", () => {
    it("successfully creates a valid blocked date period", async () => {
      const mockBlockedDate: BlockedDate = {
        id: "block-1",
        instructor_id: INSTRUCTOR_ID,
        start_date: "2026-12-24",
        end_date: "2026-12-28",
        reason: "Christmas Holiday",
        created_at: "2026-11-24T00:00:00Z",
      };

      const qb = (supabase.from as any)();
      qb.single.mockResolvedValueOnce({ data: mockBlockedDate, error: null });

      const res = await apiClient.instructor.addBlockedDate(
        INSTRUCTOR_ID,
        "2026-12-24",
        "2026-12-28",
        "Christmas Holiday"
      );

      expect(res.success).toBe(true);
      expect(res.data?.reason).toBe("Christmas Holiday");
    });

    it("rejects invalid date range where end date precedes start date", async () => {
      const res = await apiClient.instructor.addBlockedDate(
        INSTRUCTOR_ID,
        "2026-12-30",
        "2026-12-20", // Invalid!
        "Invalid Range"
      );

      expect(res.success).toBe(false);
      expect(res.error).toContain("End date must be equal to or after start date");
    });

    it("deletes a scheduled blocked date period", async () => {
      const qb = (supabase.from as any)();
      qb.delete.mockReturnThis();
      qb.eq.mockResolvedValueOnce({ error: null });

      const res = await apiClient.instructor.deleteBlockedDate("block-1");
      expect(res.success).toBe(true);
    });
  });

  describe("3. Lesson Pricing & Multi-Duration Rates (GBP £)", () => {
    it("updates multi-duration rates including 1h, 1.5h, 2h, and test day hire", async () => {
      const qb = (supabase.from as any)();
      qb.update.mockReturnThis();
      qb.eq.mockResolvedValueOnce({ error: null });

      const pricingUpdates: PricingAndCoverageSettings = {
        hourly_rate: 42.0,
        rate_90min: 60.0,
        rate_120min: 80.0,
        test_day_fee: 130.0,
        refresher_rate: 45.0,
        motorway_rate: 48.0,
      };

      const res = await apiClient.instructor.updatePricingAndCoverage(INSTRUCTOR_ID, pricingUpdates);
      expect(res.success).toBe(true);
    });
  });

  describe("4. Lesson Packages & Intensive Deals", () => {
    it("creates a multi-hour discount lesson package", async () => {
      const mockPackage: LessonPackage = {
        id: "pkg-1",
        instructor_id: INSTRUCTOR_ID,
        title: "10-Hour Beginner Block",
        hours: 10,
        price: 390.0,
        lesson_type: "beginner",
        is_active: true,
        description: "Includes basic vehicle control and road junctions.",
      };

      const qb = (supabase.from as any)();
      qb.single.mockResolvedValueOnce({ data: mockPackage, error: null });

      const res = await apiClient.instructor.createPackage({
        instructor_id: INSTRUCTOR_ID,
        title: "10-Hour Beginner Block",
        hours: 10,
        price: 390.0,
        lesson_type: "beginner",
        description: "Includes basic vehicle control and road junctions.",
      });

      expect(res.success).toBe(true);
      expect(res.data?.price).toBe(390.0);
      expect(res.data?.hours).toBe(10);
      // Hourly effective rate calculation
      const effectiveRate = Number((res.data!.price / res.data!.hours).toFixed(2));
      expect(effectiveRate).toBe(39.0);
    });

    it("fetches active lesson packages for an instructor", async () => {
      const mockPackages: LessonPackage[] = [
        {
          id: "pkg-10",
          instructor_id: INSTRUCTOR_ID,
          title: "20-Hour Intensive Deal",
          hours: 20,
          price: 760.0,
          lesson_type: "intensive",
          is_active: true,
        },
      ];

      const qb = (supabase.from as any)();
      qb.order.mockResolvedValueOnce({ data: mockPackages, error: null });

      const res = await apiClient.instructor.getPackages(INSTRUCTOR_ID);
      expect(res.success).toBe(true);
      expect(res.data).toHaveLength(1);
      expect(res.data?.[0].lesson_type).toBe("intensive");
    });
  });

  describe("5. Teaching Areas & Postcode Coverage", () => {
    it("updates teaching postcodes and coverage radius", async () => {
      const qb = (supabase.from as any)();
      qb.update.mockReturnThis();
      qb.eq.mockResolvedValueOnce({ error: null });

      const coverageUpdates: PricingAndCoverageSettings = {
        postcodes: ["SW1", "SW2", "SW4", "CR0", "SM1"],
        coverage_radius_miles: 12,
        ev_available: true,
        min_booking_notice_hours: 24,
        max_advance_booking_days: 45,
      };

      const res = await apiClient.instructor.updatePricingAndCoverage(INSTRUCTOR_ID, coverageUpdates);
      expect(res.success).toBe(true);
    });
  });
});
