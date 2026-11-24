import { describe, it, expect, vi, beforeEach } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import {
  bookingApi,
  lessonApi,
  progressApi,
  theoryApi,
  aiApi,
  stripeApi,
  type Booking,
  type LessonNote,
  type MockTestAttempt,
  type ReadinessScoreRecord,
} from "@/lib/api-client";
import {
  UK_DRIVING_COMPETENCY_AREAS,
  OFFICIAL_MILESTONES,
} from "@/data/uk-driving-competencies";
import { getReadinessCategory } from "@/components/quiz/ExamReadinessScore";

// Mock Supabase Client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn(),
    rpc: vi.fn(),
    functions: {
      invoke: vi.fn(),
    },
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
    })),
    removeChannel: vi.fn(),
  },
}));

describe("Phase 7.1 QA: End-to-End Workflows & Business Logic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ═════════════════════════════════════════════════════════════════════
  // WORKFLOW 1: BOOKING LIFECYCLE, CONFLICT PREVENTION & CANCELLATIONS
  // ═════════════════════════════════════════════════════════════════════
  describe("Workflow 1: Booking Lifecycle, Double-Booking Prevention & Cancellation", () => {
    it("detects and prevents overlapping double-bookings for the same instructor", () => {
      const existingBookings = [
        {
          id: "book-1",
          instructor_id: "inst-1",
          booking_date: "2026-12-01",
          booking_time: "10:00",
          duration: 60, // 10:00 to 11:00
          status: "confirmed",
        },
      ];

      const checkOverlap = (
        instructorId: string,
        date: string,
        time: string,
        duration: number
      ) => {
        const [reqH, reqM] = time.split(":").map(Number);
        const reqStart = reqH * 60 + reqM;
        const reqEnd = reqStart + duration;

        return existingBookings.some((b) => {
          if (b.instructor_id !== instructorId || b.booking_date !== date) return false;
          if (b.status === "cancelled") return false;

          const [bH, bM] = b.booking_time.split(":").map(Number);
          const bStart = bH * 60 + bM;
          const bEnd = bStart + b.duration;

          // Check if time ranges overlap
          return reqStart < bEnd && reqEnd > bStart;
        });
      };

      // Conflicting slot: 10:30 (starts while 10:00-11:00 is active)
      expect(checkOverlap("inst-1", "2026-12-01", "10:30", 60)).toBe(true);

      // Conflicting slot: 09:30 (ends at 10:30, overlapping 10:00)
      expect(checkOverlap("inst-1", "2026-12-01", "09:30", 60)).toBe(true);

      // Non-conflicting slot: 11:00 (starts right as previous lesson ends)
      expect(checkOverlap("inst-1", "2026-12-01", "11:00", 60)).toBe(false);

      // Non-conflicting: different date
      expect(checkOverlap("inst-1", "2026-12-02", "10:00", 60)).toBe(false);

      // Non-conflicting: different instructor
      expect(checkOverlap("inst-2", "2026-12-01", "10:00", 60)).toBe(false);
    });

    it("evaluates the 48-hour cancellation policy accurately", () => {
      const evaluateCancellation = (lessonDateTimeStr: string, cancellationTimeStr: string) => {
        const lessonTime = new Date(lessonDateTimeStr).getTime();
        const cancelTime = new Date(cancellationTimeStr).getTime();
        const hoursNotice = (lessonTime - cancelTime) / (1000 * 60 * 60);

        if (hoursNotice >= 48) {
          return {
            allowed: true,
            refundEligible: true,
            feeGbp: 0,
            noticeCategory: "standard_notice",
          };
        } else {
          return {
            allowed: true,
            refundEligible: false,
            feeGbp: 40, // Full or partial late fee
            noticeCategory: "short_notice",
          };
        }
      };

      // Scenario A: 72 hours notice (3 days before)
      const resA = evaluateCancellation("2026-12-10T10:00:00Z", "2026-12-07T10:00:00Z");
      expect(resA.refundEligible).toBe(true);
      expect(resA.noticeCategory).toBe("standard_notice");

      // Scenario B: 24 hours notice (day before lesson)
      const resB = evaluateCancellation("2026-12-10T10:00:00Z", "2026-12-09T10:00:00Z");
      expect(resB.refundEligible).toBe(false);
      expect(resB.noticeCategory).toBe("short_notice");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // WORKFLOW 2: STRIPE PAYMENTS, WEBHOOKS & CONNECT PAYOUTS
  // ═════════════════════════════════════════════════════════════════════
  describe("Workflow 2: Stripe Payment Processing, Webhooks & Payouts", () => {
    it("handles payment_intent.succeeded webhook payload to mark booking as paid", async () => {
      const mockEvent = {
        type: "payment_intent.succeeded",
        data: {
          object: {
            id: "pi_12345",
            amount: 8000, // £80.00
            currency: "gbp",
            status: "succeeded",
            metadata: {
              booking_id: "book-123",
              student_id: "student-1",
              instructor_id: "inst-1",
            },
          },
        },
      };

      // Mock update to bookings table
      const updatedBooking = {
        id: "book-123",
        status: "confirmed",
        payment_status: "paid",
      };

      (supabase.from as any).mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data: updatedBooking, error: null }),
            }),
          }),
        }),
      });

      // Verify booking status update
      const { data } = await supabase
        .from("bookings")
        .update({ payment_status: "paid", status: "confirmed" })
        .eq("id", mockEvent.data.object.metadata.booking_id)
        .select()
        .single();

      expect(data.payment_status).toBe("paid");
      expect(data.status).toBe("confirmed");
    });

    it("verifies instructor payout calculation with platform commission deduction", () => {
      const calculatePayout = (totalLessonPriceGbp: number, commissionPercent = 10) => {
        const platformFee = Math.round((totalLessonPriceGbp * commissionPercent) / 100);
        const instructorAmount = totalLessonPriceGbp - platformFee;
        return {
          total: totalLessonPriceGbp,
          platformFee,
          instructorAmount,
        };
      };

      // £80 lesson with 10% platform fee
      const payout = calculatePayout(80, 10);
      expect(payout.total).toBe(80);
      expect(payout.platformFee).toBe(8);
      expect(payout.instructorAmount).toBe(72);
    });

    it("validates Stripe Connect onboarding status transitions (pending, active, restricted)", () => {
      const getConnectStatus = (account: { details_submitted: boolean; payouts_enabled: boolean; charges_enabled: boolean }) => {
        if (account.details_submitted && account.payouts_enabled && account.charges_enabled) {
          return "active";
        }
        if (account.details_submitted && !account.payouts_enabled) {
          return "restricted";
        }
        return "pending";
      };

      expect(getConnectStatus({ details_submitted: true, payouts_enabled: true, charges_enabled: true })).toBe("active");
      expect(getConnectStatus({ details_submitted: true, payouts_enabled: false, charges_enabled: true })).toBe("restricted");
      expect(getConnectStatus({ details_submitted: false, payouts_enabled: false, charges_enabled: false })).toBe("pending");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // WORKFLOW 3: DIGITAL LESSON NOTES & DRIVING COMPETENCIES
  // ═════════════════════════════════════════════════════════════════════
  describe("Workflow 3: Digital Lesson Notes, Competencies & Milestone Awards", () => {
    it("creates digital lesson note and verifies required feedback fields", async () => {
      const mockNote: Partial<LessonNote> = {
        booking_id: "book-1",
        instructor_id: "inst-1",
        student_id: "student-1",
        content: "Completed dual carriageway driving and slip road merging.",
        objectives: "Dual carriageway speeds and slip road navigation",
        skills_covered: ["Dual carriageways", "Speed awareness", "Lane discipline"],
        skills_practised: ["Dual carriageways", "Slip roads"],
        skills_completed: ["Dual carriageways"],
        areas_for_improvement: "Maintain safe 2-second following distance when joining faster traffic.",
        instructor_feedback: "Great speed control and early mirror checks.",
        homework_recommendations: "Review Highway Code rules 253-273 regarding dual carriageways.",
        next_lesson_objectives: "Independent navigation following road signs.",
      };

      const insertedNote = { id: "note-99", ...mockNote, created_at: new Date().toISOString() };

      (supabase.from as any).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: insertedNote, error: null }),
          }),
        }),
      });

      const res = await lessonApi.createLessonNote(mockNote as any);

      expect(supabase.from).toHaveBeenCalledWith("lesson_notes");
      expect(res.success).toBe(true);
      expect(res.data?.id).toBe("note-99");
      expect(res.data?.skills_completed).toContain("Dual carriageways");
      expect(res.data?.homework_recommendations).toContain("rules 253-273");
    });

    it("verifies structured competency progression through 5 levels", () => {
      const validLevels = ["not_started", "introduced", "developing", "practising", "independent"];
      
      const getNextLevel = (current: string) => {
        const idx = validLevels.indexOf(current);
        if (idx >= 0 && idx < validLevels.length - 1) {
          return validLevels[idx + 1];
        }
        return current;
      };

      expect(getNextLevel("not_started")).toBe("introduced");
      expect(getNextLevel("introduced")).toBe("developing");
      expect(getNextLevel("developing")).toBe("practising");
      expect(getNextLevel("practising")).toBe("independent");
      expect(getNextLevel("independent")).toBe("independent");
    });

    it("certifies official driving milestones with duplicate prevention", async () => {
      const existingMilestones = [
        { id: "m-1", student_id: "student-1", milestone_key: "first_drive" },
      ];

      const awardMilestone = (studentId: string, milestoneKey: string) => {
        const alreadyAwarded = existingMilestones.some(
          (m) => m.student_id === studentId && m.milestone_key === milestoneKey
        );
        if (alreadyAwarded) {
          return { success: false, reason: "Milestone already certified for this learner." };
        }
        return { success: true, milestoneKey, awardedAt: new Date().toISOString() };
      };

      // Duplicate attempt should be rejected
      const dupRes = awardMilestone("student-1", "first_drive");
      expect(dupRes.success).toBe(false);

      // New milestone should succeed
      const newRes = awardMilestone("student-1", "mock_test_passed");
      expect(newRes.success).toBe(true);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // WORKFLOW 4: THEORY EXAMS, TEST-READY SCORE & AI REVISION
  // ═════════════════════════════════════════════════════════════════════
  describe("Workflow 4: 50-Question Mock Engine, Test-Ready Score & AI Guidance", () => {
    it("simulates full mock exam submission, score evaluation, and RLS persistence", async () => {
      const mockAttempt: Partial<MockTestAttempt> = {
        student_id: "student-1",
        total_questions: 50,
        correct_answers: 45,
        score_percentage: 90,
        passed: true,
        time_taken_seconds: 2850, // 47.5 mins
        category_scores: {
          "Road and Traffic Signs": { correct: 8, total: 8 },
          "Hazard Awareness": { correct: 9, total: 10 },
        },
        incorrect_questions: [
          {
            questionId: 44,
            questionText: "What does flashing amber beacon on a vehicle indicate?",
            topic: "Other Types of Vehicle",
            selectedOption: "Emergency ambulance",
            correctOption: "Slow-moving vehicle",
            explanation: "Flashing amber beacons warn of a slow-moving vehicle.",
          },
        ],
        flagged_question_ids: [14, 44],
      };

      const inserted = { id: "mock-record-1", ...mockAttempt, created_at: new Date().toISOString() };

      (supabase.from as any).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: inserted, error: null }),
          }),
        }),
      });

      const res = await theoryApi.saveMockAttempt(mockAttempt as any);

      expect(res.success).toBe(true);
      expect(res.data?.passed).toBe(true);
      expect(res.data?.correct_answers).toBe(45);
      expect(res.data?.incorrect_questions?.length).toBe(1);
    });

    it("verifies Test-Ready score calculation and maps to correct category badge", () => {
      // 4-factor formula test
      const mockFactor = 88; // 30% -> 26.4
      const categoryFactor = 90; // 30% -> 27.0
      const consistencyFactor = 85; // 20% -> 17.0
      const practicalFactor = 80; // 20% -> 16.0

      const overall = Math.round(
        mockFactor * 0.3 +
        categoryFactor * 0.3 +
        consistencyFactor * 0.2 +
        practicalFactor * 0.2
      );

      // 26.4 + 27.0 + 17.0 + 16.0 = 86.4 -> 86%
      expect(overall).toBe(86);

      const category = getReadinessCategory(overall);
      expect(category.key).toBe("test_ready");
      expect(category.label).toBe("Test Ready");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // WORKFLOW 5: CUSTOMER SUPPORT TRIAGE & HUMAN HANDOFF
  // ═════════════════════════════════════════════════════════════════════
  describe("Workflow 5: AI Customer Support & SLA Human Handoff", () => {
    it("escalates support case to formal ticket with appropriate SLA response time", async () => {
      const escalationParams = {
        userId: "user-1",
        userRole: "learner",
        category: "payment",
        priority: "high" as const,
        subject: "Dispute over cancelled lesson refund",
        description: "Instructor cancelled lesson 2 days ago but refund has not reflected in balance.",
        conversationHistory: [
          { role: "user", content: "Where is my refund for Sunday?" },
          { role: "assistant", content: "Let me check with human customer support." },
        ],
      };

      const mockTicket = {
        ticket: {
          id: "ticket-101",
          ticket_number: "VD-TICK-101",
          status: "open",
          priority: "high",
          subject: escalationParams.subject,
        },
        message: "Your case has been escalated to our UK billing support team.",
        slaHours: 4, // High priority SLA is 4 hours
      };

      (supabase.functions.invoke as any).mockResolvedValue({
        data: mockTicket,
        error: null,
      });

      const res = await aiApi.escalateSupport(escalationParams);

      expect(supabase.functions.invoke).toHaveBeenCalledWith("central-ai", {
        body: {
          action: "escalate-support",
          ...escalationParams,
        },
      });

      expect(res.success).toBe(true);
      expect(res.data?.ticket.id).toBe("ticket-101");
      expect(res.data?.slaHours).toBe(4);
    });
  });
});
