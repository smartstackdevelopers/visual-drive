import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  apiClient,
  normalizeApiError,
  bookingApi,
  lessonApi,
  paymentApi,
  notificationApi,
  documentApi,
  progressApi,
  supportApi,
} from "@/lib/api-client";
import { supabase } from "@/integrations/supabase/client";

// Mock supabase client calls
vi.mock("@/integrations/supabase/client", () => {
  const queryBuilder: any = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    upsert: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    not: vi.fn().mockReturnThis(),
    or: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    single: vi.fn(),
    maybeSingle: vi.fn(),
  };

  return {
    supabase: {
      from: vi.fn(() => queryBuilder),
      storage: {
        from: vi.fn(() => ({
          upload: vi.fn().mockResolvedValue({ error: null }),
          getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: "https://mock.storage/doc.pdf" } }),
        })),
      },
      functions: {
        invoke: vi.fn(),
      },
    },
  };
});

describe("VisualDrive 2.0 — Phase 3.5 Backend Services & API Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("1. Error Normalization Resilience", () => {
    it("normalizes Error instances correctly", () => {
      const err = new Error("Database connection timeout");
      expect(normalizeApiError(err)).toBe("Database connection timeout");
    });

    it("normalizes plain string errors", () => {
      expect(normalizeApiError("Invalid password")).toBe("Invalid password");
    });

    it("normalizes structured objects with message property", () => {
      expect(normalizeApiError({ message: "JWT expired" })).toBe("JWT expired");
    });

    it("falls back safely for null or undefined errors", () => {
      expect(normalizeApiError(null)).toBe("An unexpected error occurred. Please try again.");
      expect(normalizeApiError(undefined)).toBe("An unexpected error occurred. Please try again.");
    });
  });

  describe("2. Booking Business Logic & Conflict Prevention", () => {
    it("detects conflict when an instructor is already booked for the target slot", async () => {
      const qb = (supabase.from as any)();
      qb.maybeSingle.mockResolvedValueOnce({
        data: { id: "existing-booking-123" },
        error: null,
      });

      const res = await bookingApi.checkConflict("instr-1", "2026-12-01", "10:00");
      expect(res.success).toBe(true);
      expect(res.data?.hasConflict).toBe(true);
    });

    it("confirms slot availability when no active booking exists", async () => {
      const qb = (supabase.from as any)();
      qb.maybeSingle.mockResolvedValueOnce({
        data: null,
        error: null,
      });

      const res = await bookingApi.checkConflict("instr-1", "2026-12-01", "14:00");
      expect(res.success).toBe(true);
      expect(res.data?.hasConflict).toBe(false);
    });

    it("rejects booking creation if conflict check finds overlapping booking", async () => {
      const qb = (supabase.from as any)();
      qb.maybeSingle.mockResolvedValueOnce({
        data: { id: "clashing-booking-999" },
        error: null,
      });

      const res = await bookingApi.createBooking({
        student_id: "student-1",
        instructor_id: "instr-1",
        booking_date: "2026-12-01",
        booking_time: "10:00",
        duration: 1.5,
        price: 65,
        student_name: "John Doe",
      });

      expect(res.success).toBe(false);
      expect(res.error).toContain("Conflict");
    });
  });

  describe("3. Lesson Management & Post-Lesson Summaries", () => {
    it("fetches lesson notes for a student driver", async () => {
      const mockNotes = [
        {
          id: "note-1",
          booking_id: "b-1",
          instructor_id: "inst-1",
          student_id: "stu-1",
          content: "Excellent parallel parking and clutch control.",
          skills_covered: ["Manoeuvres", "Clutch Control"],
          homework: "Review Highway Code Stopping Distances",
          created_at: "2026-11-20T10:00:00Z",
        },
      ];

      const qb = (supabase.from as any)();
      // For .limit() chain
      qb.limit.mockResolvedValueOnce({ data: mockNotes, error: null });

      const res = await lessonApi.getLessonNotes("stu-1");
      expect(res.success).toBe(true);
      expect(res.data).toHaveLength(1);
      expect(res.data?.[0].content).toContain("parallel parking");
    });
  });

  describe("4. Payments & Transactions Ledger", () => {
    it("records a successful lesson payment transaction", async () => {
      const mockPayment = {
        id: "pay-101",
        booking_id: "b-101",
        user_id: "stu-1",
        amount: 55.0,
        currency: "gbp",
        status: "succeeded",
        stripe_payment_intent_id: "pi_test_12345",
        created_at: "2026-11-24T12:00:00Z",
      };

      const qb = (supabase.from as any)();
      qb.single.mockResolvedValueOnce({ data: mockPayment, error: null });

      const res = await paymentApi.recordPayment({
        booking_id: "b-101",
        user_id: "stu-1",
        amount: 55.0,
        currency: "gbp",
        status: "succeeded",
        stripe_payment_intent_id: "pi_test_12345",
      });

      expect(res.success).toBe(true);
      expect(res.data?.amount).toBe(55.0);
      expect(res.data?.status).toBe("succeeded");
    });
  });

  describe("5. Notifications Management", () => {
    it("fetches user notifications and marks as read", async () => {
      const mockNotifications = [
        {
          id: "notif-1",
          user_id: "user-1",
          type: "booking_confirmed",
          title: "Lesson Confirmed",
          message: "Your lesson on Thursday is confirmed.",
          read: false,
          created_at: "2026-11-24T08:00:00Z",
        },
      ];

      const qb = (supabase.from as any)();
      qb.limit.mockResolvedValueOnce({ data: mockNotifications, error: null });

      const res = await notificationApi.getNotifications("user-1");
      expect(res.success).toBe(true);
      expect(res.data).toHaveLength(1);

      // Test mark as read
      qb.eq.mockResolvedValueOnce({ error: null });
      const readRes = await notificationApi.markAsRead("notif-1");
      expect(readRes.success).toBe(true);
    });
  });

  describe("6. Instructor Document Management", () => {
    it("retrieves instructor verification documents", async () => {
      const mockDocs = [
        {
          id: "doc-1",
          instructor_id: "inst-1",
          document_type: "adi_badge",
          file_name: "adi_cert.pdf",
          file_url: "https://storage.visualdrive.co.uk/docs/adi.pdf",
          status: "verified",
          created_at: "2026-11-20T00:00:00Z",
        },
      ];

      const qb = (supabase.from as any)();
      qb.order.mockResolvedValueOnce({ data: mockDocs, error: null });

      const res = await documentApi.getDocuments("inst-1");
      expect(res.success).toBe(true);
      expect(res.data?.[0].document_type).toBe("adi_badge");
      expect(res.data?.[0].status).toBe("verified");
    });
  });

  describe("7. Progress Tracking & DVSA Skills", () => {
    it("updates skill progress rating for pupil", async () => {
      const qb = (supabase.from as any)();
      qb.upsert.mockResolvedValueOnce({ error: null });

      const res = await progressApi.updateSkillProgress({
        student_id: "stu-1",
        instructor_id: "inst-1",
        skill_name: "Roundabouts (Multi-lane)",
        rating: 4,
        notes: "Good lane discipline, check left mirror earlier on exit.",
      });

      expect(res.success).toBe(true);
    });
  });

  describe("8. Support & In-App Messaging", () => {
    it("sends support message between client and instructor", async () => {
      const mockMsg = {
        id: "msg-1",
        sender_id: "stu-1",
        receiver_id: "inst-1",
        content: "Hi Dave, could we start 15 minutes later tomorrow?",
        read: false,
        created_at: "2026-11-24T09:30:00Z",
      };

      const qb = (supabase.from as any)();
      qb.single.mockResolvedValueOnce({ data: mockMsg, error: null });

      const res = await supportApi.sendMessage("stu-1", "inst-1", "Hi Dave, could we start 15 minutes later tomorrow?");
      expect(res.success).toBe(true);
      expect(res.data?.content).toContain("15 minutes later");
    });
  });

  describe("9. Comprehensive Service Roster", () => {
    it("apiClient exposes all 13 core domain service modules", () => {
      expect(apiClient.auth).toBeDefined();
      expect(apiClient.profile).toBeDefined();
      expect(apiClient.instructor).toBeDefined();
      expect(apiClient.parent).toBeDefined();
      expect(apiClient.school).toBeDefined();
      expect(apiClient.booking).toBeDefined();
      expect(apiClient.lesson).toBeDefined();
      expect(apiClient.payment).toBeDefined();
      expect(apiClient.notification).toBeDefined();
      expect(apiClient.document).toBeDefined();
      expect(apiClient.progress).toBeDefined();
      expect(apiClient.ai).toBeDefined();
      expect(apiClient.support).toBeDefined();
    });
  });
});
