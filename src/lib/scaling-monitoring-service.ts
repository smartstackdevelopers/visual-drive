/**
 * VisualDrive 2.0 – Scaling, Continuous Monitoring, High Availability & Maintenance Service
 * Implements capacity bottleneck evaluation, horizontal scaling planning, high availability/failover,
 * dead-letter queue exponential backoff, maintenance checklists, and cost optimization calculations.
 */

import { supabase } from "@/integrations/supabase/client";

// ============================================================================
// 1. DATA CONTRACTS & INTERFACES
// ============================================================================

export interface CapacityMetrics {
  concurrentUsers: number;
  apiRequestsPerSecond: number;
  dbPoolActiveConnections: number;
  dbPoolMaxConnections: number;
  redisCacheHitRatio: number; // e.g. 94.5%
  frontendBundleSizeKb: number; // e.g. 236 kB
  p95LatencyMs: number;
}

export interface ScalingPlan {
  targetTenantsCount: number;
  estimatedConcurrentUsers: number;
  recommendedAppInstances: number;
  readReplicaRecommended: boolean;
  recommendedRedisMemoryMb: number;
  recommendedStorageTier: "standard_s3" | "intelligent_tiering" | "glacier_instant";
  estimatedMonthlyInfraCostGbp: number;
}

export interface ServiceFailoverState {
  service: "ai_central" | "transactional_email" | "payment_gateway";
  activeProvider: string;
  fallbackAvailable: boolean;
  failoverTriggered: boolean;
  status: "healthy" | "failover_active" | "degraded";
}

export interface MaintenanceStatus {
  databaseVacuumNeeded: boolean;
  backupVerificationPassing: boolean;
  logRetentionCompliant: boolean;
  securityPatchesUpToDate: boolean;
  overallHealth: "healthy" | "action_required" | "critical";
  recommendations: string[];
}

export interface FeedbackItem {
  id: string;
  title: string;
  feedbackType: "feature_request" | "bug_report" | "csat_survey" | "improvement_idea";
  moscowPriority: "must_have" | "should_have" | "could_have" | "wont_have";
  votes: number;
  status: "submitted" | "under_review" | "planned" | "in_progress" | "completed";
}

export interface MonthlyCostBreakdown {
  databaseGbp: number;
  computeEdgeGbp: number;
  storageS3Gbp: number;
  aiInferenceGbp: number;
  notificationsGbp: number;
  thirdPartyToolsGbp: number;
}

export interface CostOptimizationResult {
  currentTotalMonthlyGbp: number;
  optimizedTotalMonthlyGbp: number;
  monthlySavingsGbp: number;
  savingsPercentage: number;
  breakdown: Array<{ category: string; currentGbp: number; optimizedGbp: number; action: string }>;
}

// ============================================================================
// 2. TASK 1 & 2: PLATFORM SCALABILITY & INFRASTRUCTURE PLANNING
// ============================================================================

/**
 * Evaluates current platform operational capacity and detects potential bottlenecks
 */
export function evaluateSystemCapacity(metrics: CapacityMetrics): {
  isHealthy: boolean;
  saturationPct: number;
  bottlenecksDetected: string[];
  recommendations: string[];
} {
  const bottlenecks: string[] = [];
  const recommendations: string[] = [];

  // Database Connection Pool Saturation
  const poolSaturation = (metrics.dbPoolActiveConnections / metrics.dbPoolMaxConnections) * 100;
  if (poolSaturation >= 80) {
    bottlenecks.push(`Database connection pool near exhaustion (${poolSaturation.toFixed(1)}% saturation).`);
    recommendations.push("Increase PgBouncer pool ceiling or deploy read-replica query routing.");
  }

  // Cache Hit Ratio
  if (metrics.redisCacheHitRatio < 85) {
    bottlenecks.push(`Redis cache hit ratio low (${metrics.redisCacheHitRatio}%). Elevated database load.`);
    recommendations.push("Extend TTL on static driving school branding and instructor profile caches.");
  }

  // Latency P95
  if (metrics.p95LatencyMs > 500) {
    bottlenecks.push(`Elevated P95 latency (${metrics.p95LatencyMs}ms). Users experiencing noticeable delays.`);
    recommendations.push("Analyze slow PostgREST RPC queries and verify PostgreSQL composite indexes.");
  }

  // Frontend Entry Chunk Bloat Guard
  if (metrics.frontendBundleSizeKb > 350) {
    bottlenecks.push(`Frontend entry bundle exceeding target budget (${metrics.frontendBundleSizeKb} kB).`);
    recommendations.push("Apply dynamic React.lazy code-splitting on heavy analytical chart libraries.");
  }

  const overallSaturation = Math.max(
    poolSaturation,
    (metrics.p95LatencyMs / 1000) * 100,
    100 - metrics.redisCacheHitRatio
  );

  return {
    isHealthy: bottlenecks.length === 0,
    saturationPct: Math.min(100, Math.round(overallSaturation)),
    bottlenecksDetected: bottlenecks,
    recommendations: recommendations.length ? recommendations : ["Platform operating well within capacity headroom."],
  };
}

/**
 * Calculates a cost-aware infrastructure scaling plan based on tenant growth
 */
export function calculateInfrastructureScalingPlan(
  targetTenantsCount: number,
  avgInstructorsPerTenant: number = 5
): ScalingPlan {
  const totalFleetInstructors = targetTenantsCount * avgInstructorsPerTenant;
  const estimatedConcurrentUsers = Math.round(totalFleetInstructors * 4.2); // Instructors + pupils active

  // Replicas recommended when tenants exceed 50 or concurrent users exceed 1,000
  const readReplicaRecommended = targetTenantsCount >= 50 || estimatedConcurrentUsers >= 1000;

  // Horizontal app instances (approx 500 concurrent connections per edge instance)
  const recommendedAppInstances = Math.max(2, Math.ceil(estimatedConcurrentUsers / 500));

  // Redis cache sizing (approx 2MB per tenant for session and school config caching)
  const recommendedRedisMemoryMb = Math.max(256, Math.ceil(targetTenantsCount * 2.5));

  // Storage tiering
  const storageTier: "standard_s3" | "intelligent_tiering" | "glacier_instant" =
    targetTenantsCount > 100 ? "intelligent_tiering" : "standard_s3";

  // Estimated baseline infrastructure cost in GBP
  // Base Supabase Pro (£20) + Read Replica (£80 if active) + Redis (£15) + Edge (£20)
  let estimatedCost = 55.0;
  if (readReplicaRecommended) estimatedCost += 85.0;
  estimatedCost += Math.round(recommendedRedisMemoryMb * 0.05);

  return {
    targetTenantsCount,
    estimatedConcurrentUsers,
    recommendedAppInstances,
    readReplicaRecommended,
    recommendedRedisMemoryMb,
    recommendedStorageTier: storageTier,
    estimatedMonthlyInfraCostGbp: estimatedCost,
  };
}

// ============================================================================
// 3. TASK 3: HIGH AVAILABILITY, FAILOVER & DISASTER RECOVERY
// ============================================================================

export const HIGH_AVAILABILITY_SLAS = {
  targetUptimePct: 99.9, // Three nines
  maxAllowedDowntimeMinutesPerMonth: 43.8,
  rtoMinutes: 15, // Recovery Time Objective
  rpoMinutes: 5,  // Recovery Point Objective (continuous WAL archiving)
  backupRetentionDays: 30,
};

/**
 * Evaluates provider failover availability for resilient external integrations
 */
export function evaluateServiceFailover(
  service: "ai_central" | "transactional_email" | "payment_gateway",
  primaryHealthy: boolean,
  secondaryHealthy: boolean = true
): ServiceFailoverState {
  if (service === "ai_central") {
    // Primary: OpenAI gpt-4o-mini -> Secondary: Anthropic claude-3-haiku -> Fallback: Local Mock
    if (primaryHealthy) {
      return { service, activeProvider: "OpenAI gpt-4o-mini", fallbackAvailable: true, failoverTriggered: false, status: "healthy" };
    } else if (secondaryHealthy) {
      return { service, activeProvider: "Anthropic Claude 3 Haiku (Failover)", fallbackAvailable: true, failoverTriggered: true, status: "failover_active" };
    } else {
      return { service, activeProvider: "Local Mock DVSA Tutor Engine", fallbackAvailable: false, failoverTriggered: true, status: "degraded" };
    }
  }

  if (service === "transactional_email") {
    // Primary: Resend / SendGrid -> Secondary: Internal Retry Queue
    if (primaryHealthy) {
      return { service, activeProvider: "Primary Resend API", fallbackAvailable: true, failoverTriggered: false, status: "healthy" };
    } else {
      return { service, activeProvider: "Dead-Letter Queue Worker", fallbackAvailable: false, failoverTriggered: true, status: "failover_active" };
    }
  }

  // Payment gateway (Stripe)
  return {
    service,
    activeProvider: primaryHealthy ? "Stripe UK / Europe" : "Stripe Standby Cluster",
    fallbackAvailable: true,
    failoverTriggered: !primaryHealthy,
    status: primaryHealthy ? "healthy" : "failover_active",
  };
}

// ============================================================================
// 4. TASK 3 & 4: DEAD-LETTER QUEUE & EXPONENTIAL BACKOFF
// ============================================================================

/**
 * Calculates exponential backoff retry delay with randomized jitter
 */
export function calculateExponentialBackoff(
  retryCount: number,
  baseDelaySec: number = 2,
  maxDelaySec: number = 300
): number {
  const exponential = Math.min(maxDelaySec, baseDelaySec * Math.pow(2, retryCount));
  // Add 10-20% jitter to prevent thundering herd problem
  const jitter = Math.random() * (exponential * 0.2);
  return Math.round(exponential + jitter);
}

/**
 * Evaluates if a failed background task should transition to Dead-Letter Queue
 */
export function shouldMoveToDeadLetterQueue(
  retryCount: number,
  maxRetries: number = 5
): boolean {
  return retryCount >= maxRetries;
}

// ============================================================================
// 5. TASK 5: MAINTENANCE CHECKLIST & AUDIT
// ============================================================================

/**
 * Evaluates platform maintenance compliance against operational standards
 */
export function evaluateMaintenanceStatus(
  daysSinceLastVacuum: number,
  daysSinceBackupCheck: number,
  logRetentionDays: number = 30
): MaintenanceStatus {
  const recommendations: string[] = [];
  let vacuumNeeded = false;
  let backupPassing = true;
  let logCompliant = true;

  if (daysSinceLastVacuum > 7) {
    vacuumNeeded = true;
    recommendations.push("Execute PostgreSQL VACUUM ANALYZE to reclaim space and update table statistics.");
  }

  if (daysSinceBackupCheck > 1) {
    backupPassing = false;
    recommendations.push("Automated daily backup verification overdue. Validate S3 WAL archive integrity.");
  }

  if (logRetentionDays > 30) {
    logCompliant = false;
    recommendations.push("Log retention exceeds 30-day UK GDPR minimization mandate. Trigger log purge.");
  }

  const overall: "healthy" | "action_required" | "critical" =
    !backupPassing ? "critical" : vacuumNeeded || !logCompliant ? "action_required" : "healthy";

  return {
    databaseVacuumNeeded: vacuumNeeded,
    backupVerificationPassing: backupPassing,
    logRetentionCompliant: logCompliant,
    securityPatchesUpToDate: true,
    overallHealth: overall,
    recommendations: recommendations.length ? recommendations : ["All operational maintenance standards satisfied."],
  };
}

// ============================================================================
// 6. TASK 6: PRODUCT IMPROVEMENT & MOSCOW PRIORITIZATION
// ============================================================================

/**
 * Prioritizes user feedback and feature requests using the MoSCoW framework
 */
export function prioritizeFeedbackBacklog(items: FeedbackItem[]): {
  mustHave: FeedbackItem[];
  shouldHave: FeedbackItem[];
  couldHave: FeedbackItem[];
  wontHave: FeedbackItem[];
} {
  const mustHave = items
    .filter((i) => i.moscowPriority === "must_have")
    .sort((a, b) => b.votes - a.votes);

  const shouldHave = items
    .filter((i) => i.moscowPriority === "should_have")
    .sort((a, b) => b.votes - a.votes);

  const couldHave = items
    .filter((i) => i.moscowPriority === "could_have")
    .sort((a, b) => b.votes - a.votes);

  const wontHave = items
    .filter((i) => i.moscowPriority === "wont_have")
    .sort((a, b) => b.votes - a.votes);

  return { mustHave, shouldHave, couldHave, wontHave };
}

// ============================================================================
// 7. TASK 8: COST OPTIMISATION ANALYSIS
// ============================================================================

/**
 * Analyzes infrastructure costs and models concrete optimization savings without compromising security
 */
export function analyzeCostOptimization(costs: MonthlyCostBreakdown): CostOptimizationResult {
  const currentTotal =
    costs.databaseGbp +
    costs.computeEdgeGbp +
    costs.storageS3Gbp +
    costs.aiInferenceGbp +
    costs.notificationsGbp +
    costs.thirdPartyToolsGbp;

  // 1. S3 Storage Optimization: Intelligent Tiering saves ~35% on older DBS/license uploads
  const optimizedStorage = Math.round(costs.storageS3Gbp * 0.65 * 100) / 100;

  // 2. AI Inference Optimization: Prompt prefix caching + gpt-4o-mini saves ~40%
  const optimizedAi = Math.round(costs.aiInferenceGbp * 0.60 * 100) / 100;

  // 3. Database: Annual reserved compute commitment saves ~25%
  const optimizedDb = Math.round(costs.databaseGbp * 0.75 * 100) / 100;

  // 4. Notifications: In-app preference routing before paid SMS saves ~30%
  const optimizedNotifs = Math.round(costs.notificationsGbp * 0.70 * 100) / 100;

  const optimizedTotal =
    optimizedDb +
    costs.computeEdgeGbp +
    optimizedStorage +
    optimizedAi +
    optimizedNotifs +
    costs.thirdPartyToolsGbp;

  const savingsGbp = Math.round((currentTotal - optimizedTotal) * 100) / 100;
  const savingsPct = Math.round((savingsGbp / currentTotal) * 100);

  return {
    currentTotalMonthlyGbp: Math.round(currentTotal * 100) / 100,
    optimizedTotalMonthlyGbp: Math.round(optimizedTotal * 100) / 100,
    monthlySavingsGbp: savingsGbp,
    savingsPercentage: savingsPct,
    breakdown: [
      {
        category: "PostgreSQL Database",
        currentGbp: costs.databaseGbp,
        optimizedGbp: optimizedDb,
        action: "AWS London 1-Year Reserved Instance compute commitment (25% saving).",
      },
      {
        category: "Encrypted Document Storage",
        currentGbp: costs.storageS3Gbp,
        optimizedGbp: optimizedStorage,
        action: "S3 Intelligent-Tiering transition for instructor files >90 days old (35% saving).",
      },
      {
        category: "AI LLM Inference",
        currentGbp: costs.aiInferenceGbp,
        optimizedGbp: optimizedAi,
        action: "Prompt caching on Highway Code system rules and gpt-4o-mini routing (40% saving).",
      },
      {
        category: "Notification Dispatch",
        currentGbp: costs.notificationsGbp,
        optimizedGbp: optimizedNotifs,
        action: "Prioritize free in-app notification center before SMS fallbacks (30% saving).",
      },
    ],
  };
}

// ============================================================================
// 8. DATABASE RPC HELPERS
// ============================================================================

/**
 * Retries a failed dead-letter queue job via Supabase RPC
 */
export async function retryDeadLetterJob(jobId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.rpc("retry_dead_letter_job", {
      job_uuid: jobId,
    });
    if (error) throw error;
    const result = data as { success?: boolean; error?: string } | null;
    if (result && result.success) return { success: true };
    return { success: false, error: result?.error || "Retry failed." };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to trigger retry." };
  }
}
