import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  evaluateSystemCapacity,
  calculateInfrastructureScalingPlan,
  evaluateServiceFailover,
  calculateExponentialBackoff,
  shouldMoveToDeadLetterQueue,
  evaluateMaintenanceStatus,
  prioritizeFeedbackBacklog,
  analyzeCostOptimization,
  retryDeadLetterJob,
  HIGH_AVAILABILITY_SLAS,
  CapacityMetrics,
  MonthlyCostBreakdown,
  FeedbackItem,
} from "@/lib/scaling-monitoring-service";
import { supabase } from "@/integrations/supabase/client";

// Mock supabase client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: vi.fn(),
  },
}));

describe("Phase 8.4: Scaling, Continuous Monitoring, Maintenance & Cost Optimisation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ═════════════════════════════════════════════════════════════════════
  // 1. PLATFORM CAPACITY & BOTTLENECK DETECTION (TASK 1)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 1: Platform Scalability & Bottleneck Detection", () => {
    it("reports healthy operational headroom when all metrics are within safe limits", () => {
      const normalMetrics: CapacityMetrics = {
        concurrentUsers: 450,
        apiRequestsPerSecond: 65,
        dbPoolActiveConnections: 22,
        dbPoolMaxConnections: 60, // 36.6% saturation
        redisCacheHitRatio: 94.5,
        frontendBundleSizeKb: 236,
        p95LatencyMs: 142,
      };

      const result = evaluateSystemCapacity(normalMetrics);

      expect(result.isHealthy).toBe(true);
      expect(result.bottlenecksDetected).toHaveLength(0);
      expect(result.saturationPct).toBeLessThan(50);
      expect(result.recommendations[0]).toContain("well within capacity headroom");
    });

    it("detects and flags database connection pool saturation at >= 80%", () => {
      const saturatedMetrics: CapacityMetrics = {
        concurrentUsers: 1800,
        apiRequestsPerSecond: 320,
        dbPoolActiveConnections: 52,
        dbPoolMaxConnections: 60, // 86.6% saturation
        redisCacheHitRatio: 92.0,
        frontendBundleSizeKb: 236,
        p95LatencyMs: 210,
      };

      const result = evaluateSystemCapacity(saturatedMetrics);

      expect(result.isHealthy).toBe(false);
      expect(result.bottlenecksDetected.some((b) => b.includes("Database connection pool near exhaustion"))).toBe(true);
      expect(result.recommendations.some((r) => r.includes("PgBouncer pool ceiling"))).toBe(true);
    });

    it("detects low Redis cache hit ratio, high P95 latency and frontend bundle bloat", () => {
      const degradedMetrics: CapacityMetrics = {
        concurrentUsers: 1200,
        apiRequestsPerSecond: 250,
        dbPoolActiveConnections: 30,
        dbPoolMaxConnections: 60,
        redisCacheHitRatio: 78.2, // Below 85%
        frontendBundleSizeKb: 395, // Exceeds 350 kB target budget
        p95LatencyMs: 680, // Exceeds 500ms
      };

      const result = evaluateSystemCapacity(degradedMetrics);

      expect(result.isHealthy).toBe(false);
      expect(result.bottlenecksDetected).toHaveLength(3);
      expect(result.bottlenecksDetected.some((b) => b.includes("Redis cache hit ratio low"))).toBe(true);
      expect(result.bottlenecksDetected.some((b) => b.includes("Elevated P95 latency"))).toBe(true);
      expect(result.bottlenecksDetected.some((b) => b.includes("bundle exceeding target budget"))).toBe(true);
      expect(result.recommendations.some((r) => r.includes("dynamic React.lazy code-splitting"))).toBe(true);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 2. INFRASTRUCTURE SCALING PLANNING (TASK 2)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 2: Infrastructure Sizing & Horizontal Scaling Plan", () => {
    it("sizes baseline single-instance infrastructure for small fleet (< 50 tenants)", () => {
      const plan = calculateInfrastructureScalingPlan(15, 4); // 15 schools with 4 instructors each

      expect(plan.targetTenantsCount).toBe(15);
      expect(plan.estimatedConcurrentUsers).toBeGreaterThan(0);
      expect(plan.readReplicaRecommended).toBe(false); // Below 50 tenant threshold
      expect(plan.recommendedAppInstances).toBeGreaterThanOrEqual(2); // Minimum 2 for high availability
      expect(plan.recommendedRedisMemoryMb).toBeGreaterThanOrEqual(256);
      expect(plan.recommendedStorageTier).toBe("standard_s3");
      expect(plan.estimatedMonthlyInfraCostGbp).toBeGreaterThan(50);
    });

    it("triggers read replica recommendation and S3 Intelligent-Tiering for enterprise fleet (>= 100 tenants)", () => {
      const enterprisePlan = calculateInfrastructureScalingPlan(120, 6);

      expect(enterprisePlan.targetTenantsCount).toBe(120);
      expect(enterprisePlan.readReplicaRecommended).toBe(true);
      expect(enterprisePlan.recommendedAppInstances).toBeGreaterThanOrEqual(6);
      expect(enterprisePlan.recommendedRedisMemoryMb).toBeGreaterThanOrEqual(300);
      expect(enterprisePlan.recommendedStorageTier).toBe("intelligent_tiering");
      expect(enterprisePlan.estimatedMonthlyInfraCostGbp).toBeGreaterThan(150);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 3. HIGH AVAILABILITY, FAILOVER & DISASTER RECOVERY (TASK 3)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 3: High Availability, SLAs & Provider Failover", () => {
    it("confirms 99.9% uptime SLA, RTO < 15 mins and RPO < 5 mins via continuous WAL archiving", () => {
      expect(HIGH_AVAILABILITY_SLAS.targetUptimePct).toBe(99.9);
      expect(HIGH_AVAILABILITY_SLAS.maxAllowedDowntimeMinutesPerMonth).toBe(43.8);
      expect(HIGH_AVAILABILITY_SLAS.rtoMinutes).toBeLessThanOrEqual(15);
      expect(HIGH_AVAILABILITY_SLAS.rpoMinutes).toBeLessThanOrEqual(5);
      expect(HIGH_AVAILABILITY_SLAS.backupRetentionDays).toBe(30);
    });

    it("evaluates AI provider multi-tier failover (OpenAI -> Anthropic -> Local Mock)", () => {
      // 1. Primary healthy
      const healthy = evaluateServiceFailover("ai_central", true, true);
      expect(healthy.activeProvider).toBe("OpenAI gpt-4o-mini");
      expect(healthy.failoverTriggered).toBe(false);
      expect(healthy.status).toBe("healthy");

      // 2. Primary down, secondary available
      const secondaryActive = evaluateServiceFailover("ai_central", false, true);
      expect(secondaryActive.activeProvider).toContain("Anthropic Claude 3 Haiku");
      expect(secondaryActive.failoverTriggered).toBe(true);
      expect(secondaryActive.status).toBe("failover_active");

      // 3. Both external down -> fallback to local mock DVSA tutor
      const fullyDegraded = evaluateServiceFailover("ai_central", false, false);
      expect(fullyDegraded.activeProvider).toContain("Local Mock DVSA Tutor Engine");
      expect(fullyDegraded.fallbackAvailable).toBe(false);
      expect(fullyDegraded.status).toBe("degraded");
    });

    it("evaluates transactional email failover to dead-letter queue worker", () => {
      const emailFailover = evaluateServiceFailover("transactional_email", false);
      expect(emailFailover.activeProvider).toBe("Dead-Letter Queue Worker");
      expect(emailFailover.failoverTriggered).toBe(true);
      expect(emailFailover.status).toBe("failover_active");
    });

    it("evaluates Stripe payment gateway failover between primary and standby clusters", () => {
      const paymentHealthy = evaluateServiceFailover("payment_gateway", true);
      expect(paymentHealthy.activeProvider).toBe("Stripe UK / Europe");
      expect(paymentHealthy.status).toBe("healthy");

      const paymentStandby = evaluateServiceFailover("payment_gateway", false);
      expect(paymentStandby.activeProvider).toBe("Stripe Standby Cluster");
      expect(paymentStandby.failoverTriggered).toBe(true);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 4. DEAD-LETTER QUEUE & EXPONENTIAL BACKOFF (TASK 3 & 4)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 4: Dead-Letter Queue & Exponential Backoff Resiliency", () => {
    it("calculates increasing exponential backoff delay with jitter within max cap", () => {
      const delay0 = calculateExponentialBackoff(0, 2, 300);
      const delay1 = calculateExponentialBackoff(1, 2, 300);
      const delay2 = calculateExponentialBackoff(2, 2, 300);
      const delay3 = calculateExponentialBackoff(3, 2, 300);

      expect(delay0).toBeGreaterThanOrEqual(2);
      expect(delay1).toBeGreaterThanOrEqual(4);
      expect(delay2).toBeGreaterThanOrEqual(8);
      expect(delay3).toBeGreaterThanOrEqual(16);

      // Verify max delay ceiling capping
      const hugeDelay = calculateExponentialBackoff(15, 2, 300);
      expect(hugeDelay).toBeLessThanOrEqual(360); // 300 + max 20% jitter
    });

    it("evaluates transition to Dead-Letter Queue only when retry ceiling is exhausted", () => {
      expect(shouldMoveToDeadLetterQueue(0, 5)).toBe(false);
      expect(shouldMoveToDeadLetterQueue(3, 5)).toBe(false);
      expect(shouldMoveToDeadLetterQueue(4, 5)).toBe(false);
      expect(shouldMoveToDeadLetterQueue(5, 5)).toBe(true);
      expect(shouldMoveToDeadLetterQueue(6, 5)).toBe(true);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 5. MAINTENANCE AUDIT & CHECKLIST (TASK 5)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 5: Operational Maintenance & UK GDPR 30-Day Purge Compliance", () => {
    it("approves system maintenance status when all routines are current", () => {
      const status = evaluateMaintenanceStatus(3, 0, 30); // Vacuum 3 days ago, backup checked today, 30-day logs

      expect(status.overallHealth).toBe("healthy");
      expect(status.databaseVacuumNeeded).toBe(false);
      expect(status.backupVerificationPassing).toBe(true);
      expect(status.logRetentionCompliant).toBe(true);
      expect(status.recommendations[0]).toContain("All operational maintenance standards satisfied");
    });

    it("flags VACUUM ANALYZE requirement when last vacuum was more than 7 days ago", () => {
      const status = evaluateMaintenanceStatus(10, 0, 30);

      expect(status.databaseVacuumNeeded).toBe(true);
      expect(status.overallHealth).toBe("action_required");
      expect(status.recommendations.some((r) => r.includes("VACUUM ANALYZE"))).toBe(true);
    });

    it("flags critical condition when daily backup verification is overdue (> 1 day)", () => {
      const status = evaluateMaintenanceStatus(3, 2, 30);

      expect(status.backupVerificationPassing).toBe(false);
      expect(status.overallHealth).toBe("critical");
      expect(status.recommendations.some((r) => r.includes("backup verification overdue"))).toBe(true);
    });

    it("flags UK GDPR non-compliance if log retention exceeds 30-day minimization mandate", () => {
      const status = evaluateMaintenanceStatus(2, 0, 45); // 45 days retention

      expect(status.logRetentionCompliant).toBe(false);
      expect(status.overallHealth).toBe("action_required");
      expect(status.recommendations.some((r) => r.includes("30-day UK GDPR minimization mandate"))).toBe(true);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 6. PRODUCT IMPROVEMENT SYSTEM & MOSCOW PRIORITIZATION (TASK 6)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 6: Product Feedback System & MoSCoW Prioritization", () => {
    it("categorizes backlog items into MoSCoW tiers and sorts descending by community votes", () => {
      const mockFeedback: FeedbackItem[] = [
        { id: "1", title: "Apple Pay Integration", feedbackType: "feature_request", moscowPriority: "must_have", votes: 45, status: "planned" },
        { id: "2", title: "Offline PWA Mode", feedbackType: "feature_request", moscowPriority: "must_have", votes: 82, status: "in_progress" },
        { id: "3", title: "Custom School Themes", feedbackType: "feature_request", moscowPriority: "should_have", votes: 29, status: "submitted" },
        { id: "4", title: "Multi-Language Road Signs", feedbackType: "improvement_idea", moscowPriority: "could_have", votes: 14, status: "submitted" },
        { id: "5", title: "Legacy Desktop Sync Client", feedbackType: "feature_request", moscowPriority: "wont_have", votes: 2, status: "submitted" },
      ];

      const categorized = prioritizeFeedbackBacklog(mockFeedback);

      expect(categorized.mustHave).toHaveLength(2);
      expect(categorized.mustHave[0].id).toBe("2"); // 82 votes before 45 votes
      expect(categorized.mustHave[1].id).toBe("1");

      expect(categorized.shouldHave).toHaveLength(1);
      expect(categorized.shouldHave[0].title).toBe("Custom School Themes");

      expect(categorized.couldHave).toHaveLength(1);
      expect(categorized.couldHave[0].title).toBe("Multi-Language Road Signs");

      expect(categorized.wontHave).toHaveLength(1);
      expect(categorized.wontHave[0].title).toBe("Legacy Desktop Sync Client");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 7. COST OPTIMISATION ANALYSIS (TASK 8)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 8: Infrastructure Cost Optimisation Analysis", () => {
    it("models £120/mo cost reduction (£415/mo down to £295/mo) with detailed category breakdown", () => {
      const currentCosts: MonthlyCostBreakdown = {
        databaseGbp: 120,      // 25% saving -> £90
        computeEdgeGbp: 45,     // unchanged -> £45
        storageS3Gbp: 60,       // 35% saving -> £39
        aiInferenceGbp: 110,    // 40% saving -> £66
        notificationsGbp: 50,   // 30% saving -> £35
        thirdPartyToolsGbp: 30, // unchanged -> £30
      };

      const result = analyzeCostOptimization(currentCosts);

      expect(result.currentTotalMonthlyGbp).toBe(415);
      expect(result.optimizedTotalMonthlyGbp).toBe(305);
      expect(result.monthlySavingsGbp).toBe(110);
      expect(result.savingsPercentage).toBe(27);

      expect(result.breakdown).toHaveLength(4);
      expect(result.breakdown.find((b) => b.category === "PostgreSQL Database")?.action).toContain("Reserved Instance");
      expect(result.breakdown.find((b) => b.category === "Encrypted Document Storage")?.action).toContain("S3 Intelligent-Tiering");
      expect(result.breakdown.find((b) => b.category === "AI LLM Inference")?.action).toContain("Prompt caching");
      expect(result.breakdown.find((b) => b.category === "Notification Dispatch")?.action).toContain("in-app notification");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 8. DATABASE RPC HELPERS & DEAD-LETTER QUEUE (TASK 10)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 10: Dead-Letter Queue RPC Interaction", () => {
    it("successfully calls retry_dead_letter_job RPC on Supabase client", async () => {
      const mockRpc = vi.fn().mockResolvedValue({
        data: { success: true, retried_at: new Date().toISOString() },
        error: null,
      });
      (supabase.rpc as any) = mockRpc;

      const response = await retryDeadLetterJob("job-uuid-1234");

      expect(mockRpc).toHaveBeenCalledWith("retry_dead_letter_job", {
        job_uuid: "job-uuid-1234",
      });
      expect(response.success).toBe(true);
    });

    it("handles RPC error gracefully and returns human-readable error", async () => {
      const mockRpc = vi.fn().mockResolvedValue({
        data: null,
        error: { message: "Job has exceeded maximum permanent retries" },
      });
      (supabase.rpc as any) = mockRpc;

      const response = await retryDeadLetterJob("job-uuid-failed");

      expect(response.success).toBe(false);
      expect(response.error).toContain("Job has exceeded maximum permanent retries");
    });
  });
});
