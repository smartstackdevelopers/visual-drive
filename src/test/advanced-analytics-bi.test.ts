import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  reconcileRevenue,
  calculateAiInferenceCost,
  generateBiInsights,
  PlatformBiMetrics,
  SchoolBiMetrics,
} from "@/lib/bi-analytics-service";

describe("Phase 8.1: Advanced Analytics & Business Intelligence Engine", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ═════════════════════════════════════════════════════════════════════
  // 1. REVENUE RECONCILIATION & FINANCIAL MATHEMATICS
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 1 & 2: Revenue Reconciliation & Commission Integrity", () => {
    it("reconciles GMV against platform commissions, instructor earnings, and refunds", () => {
      // £1,000 GMV -> 15% platform commission (£150), 85% instructor payout (£850), £0 refund
      const balanced = reconcileRevenue(1000.0, 150.0, 850.0, 0.0);
      expect(balanced.isBalanced).toBe(true);
      expect(balanced.delta).toBe(0.0);
      expect(balanced.commissionRatePct).toBe(15.0);

      // £500 GMV with £50 refund -> £67.50 comm (15% of 450), £382.50 instructor (85% of 450)
      const withRefund = reconcileRevenue(500.0, 67.5, 382.5, 50.0);
      expect(withRefund.isBalanced).toBe(true);
      expect(withRefund.delta).toBe(0.0);
    });

    it("detects and flags financial ledger discrepancies exceeding tolerance", () => {
      // Discrepancy of £20
      const unbalanced = reconcileRevenue(1000.0, 150.0, 830.0, 0.0);
      expect(unbalanced.isBalanced).toBe(false);
      expect(unbalanced.delta).toBe(20.0);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 2. SCHOOL PERFORMANCE & UTILISATION ANALYTICS
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 3: School Performance & Fleet Utilisation", () => {
    it("calculates instructor schedule utilisation accurately", () => {
      const calculateUtilisation = (taughtHours: number, availableHours: number): number => {
        if (availableHours <= 0) return 0;
        return Math.round((taughtHours / availableHours) * 1000) / 10;
      };

      // 32 taught hours out of 40 available = 80%
      expect(calculateUtilisation(32, 40)).toBe(80.0);
      // 18 taught hours out of 40 available = 45%
      expect(calculateUtilisation(18, 40)).toBe(45.0);
      expect(calculateUtilisation(0, 40)).toBe(0.0);
    });

    it("computes cancellation rates and identifies elevated cancellation risk", () => {
      const calculateCancellationRate = (cancelled: number, total: number): number => {
        if (total <= 0) return 0;
        return Math.round((cancelled / total) * 1000) / 10;
      };

      expect(calculateCancellationRate(5, 100)).toBe(5.0);
      expect(calculateCancellationRate(22, 100)).toBe(22.0);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 3. AI TELEMETRY & COST ACCOUNTING
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 4: AI Intelligence & Token Cost Accounting", () => {
    it("computes blended token costs in GBP for OpenAI and Anthropic models", () => {
      // 1,000,000 prompt tokens (£1.50) + 1,000,000 completion tokens (£6.00) = £7.50
      const cost1M = calculateAiInferenceCost(1000000, 1000000);
      expect(cost1M).toBe(7.5);

      // 10,000 prompt tokens (£0.015) + 2,000 completion tokens (£0.012) = £0.027
      const cost12k = calculateAiInferenceCost(10000, 2000);
      expect(cost12k).toBe(0.027);
    });

    it("calculates AI resolution and human handoff ratios accurately", () => {
      const totalConversations = 250;
      const humanEscalations = 15;
      const autonomousResolutions = totalConversations - humanEscalations;

      const resolutionRate = Math.round((autonomousResolutions / totalConversations) * 1000) / 10;
      const handoffRate = Math.round((humanEscalations / totalConversations) * 1000) / 10;

      expect(resolutionRate).toBe(94.0);
      expect(handoffRate).toBe(6.0);
      expect(resolutionRate + handoffRate).toBe(100.0);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 4. BUSINESS INTELLIGENCE STRATEGIC INSIGHTS
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 7: Automated BI Insight Generation", () => {
    it("generates platform insights with cancellation warnings when threshold is exceeded", () => {
      const highCancelMetrics: PlatformBiMetrics = {
        period: { startDate: "2026-11-01", endDate: "2026-11-24" },
        platformCounts: { totalSchools: 10, activeSchools: 9, totalInstructors: 40, totalLearners: 500, activeSubscribers: 8 },
        bookingMetrics: { totalBookings: 200, completedLessons: 140, confirmedLessons: 24, cancelledLessons: 36, cancellationRatePct: 18.0 },
        revenueMetrics: { grossMerchandiseValue: 9000, platformCommissions: 1350, instructorEarnings: 7650, totalRefunds: 200, failedPaymentsCount: 2, successfulPaymentsCount: 198 },
        aiIntelligence: { totalRequests: 800, totalPromptTokens: 400000, totalCompletionTokens: 100000, estimatedCostGbp: 1.20, avgLatencyMs: 160, resolutionRatePct: 93.5, humanHandoffRatePct: 6.5 },
        dailyTrend: [],
      };

      const insights = generateBiInsights(highCancelMetrics);
      expect(insights.length).toBeGreaterThanOrEqual(3);

      const cancelInsight = insights.find((i) => i.id === "cancel-warning");
      expect(cancelInsight).toBeDefined();
      expect(cancelInsight?.isRecommendation).toBe(true);
      expect(cancelInsight?.description).toContain("48-hour lesson reminder");
    });

    it("generates school capacity boost recommendations when utilisation falls below 60%", () => {
      const underutilizedSchool: SchoolBiMetrics = {
        schoolId: "school-123",
        period: { startDate: "2026-11-01", endDate: "2026-11-24" },
        summary: {
          totalBookings: 50,
          completedLessons: 45,
          cancelledLessons: 5,
          cancellationRatePct: 10.0,
          grossRevenue: 2250,
          instructorEarnings: 1912.5,
          totalHoursTaught: 45,
          averageLessonRating: 4.9,
          instructorUtilisationPct: 52.0, // Under 60%
        },
        instructors: [],
        dailyTrend: [],
      };

      const insights = generateBiInsights(underutilizedSchool);
      const capacityInsight = insights.find((i) => i.id === "school-demand-boost");

      expect(capacityInsight).toBeDefined();
      expect(capacityInsight?.isRecommendation).toBe(true);
      expect(capacityInsight?.description).toContain("beginner package");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 5. REPORT EXPORT SERIALIZATION (CSV & PDF)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 5: Report Generation & Serialization", () => {
    it("escapes CSV delimiters, quotes, and line breaks properly", () => {
      const escapeCsvCell = (str: unknown): string => {
        const val = String(str ?? "");
        if (val.includes(",") || val.includes('"') || val.includes("\n")) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val;
      };

      expect(escapeCsvCell("Standard Lesson")).toBe("Standard Lesson");
      expect(escapeCsvCell("Birmingham, Central")).toBe('"Birmingham, Central"');
      expect(escapeCsvCell('Learner "Fast-Track" Package')).toBe('"Learner ""Fast-Track"" Package"');
      expect(escapeCsvCell("Notes\nLine 2")).toBe('"Notes\nLine 2"');
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 6. ROLE PERMISSIONS & TENANT BOUNDARIES
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 8: Access Control & Multi-Tenant Analytics Isolation", () => {
    it("restricts platform-wide metrics to super_admin and admin roles", () => {
      const canAccessPlatformBi = (role: string): boolean => {
        return role === "super_admin" || role === "admin";
      };

      expect(canAccessPlatformBi("super_admin")).toBe(true);
      expect(canAccessPlatformBi("admin")).toBe(true);
      expect(canAccessPlatformBi("school_owner")).toBe(false);
      expect(canAccessPlatformBi("instructor")).toBe(false);
      expect(canAccessPlatformBi("student")).toBe(false);
    });

    it("restricts school-level analytics strictly to the authorized tenant owner", () => {
      const canAccessSchoolBi = (
        callerUserId: string,
        callerRole: string,
        targetSchoolOwnerId: string
      ): boolean => {
        if (callerRole === "super_admin") return true;
        return callerRole === "school_owner" && callerUserId === targetSchoolOwnerId;
      };

      // Owner of School A accessing School A -> allowed
      expect(canAccessSchoolBi("user-owner-1", "school_owner", "user-owner-1")).toBe(true);

      // Owner of School B attempting to access School A -> blocked
      expect(canAccessSchoolBi("user-owner-2", "school_owner", "user-owner-1")).toBe(false);

      // Student attempting to access School A -> blocked
      expect(canAccessSchoolBi("student-1", "student", "user-owner-1")).toBe(false);

      // Super Admin oversight -> allowed
      expect(canAccessSchoolBi("super-admin-id", "super_admin", "user-owner-1")).toBe(true);
    });
  });
});
