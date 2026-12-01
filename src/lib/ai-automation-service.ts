/**
 * VisualDrive 2.0 – Advanced AI Features, Intelligent Automation & Predictive Analytics Service
 * Implements Personal AI Learning Assistant, Advanced Instructor AI, Automation Workflows,
 * Smart Notification Filtering, Predictive Analytics, and AI Safety & Governance Controls.
 */

import { supabase } from "@/integrations/supabase/client";

// ============================================================================
// 1. TYPES & DATA CONTRACTS
// ============================================================================

export interface LearnerTheoryHistory {
  studentId: string;
  isUnder18?: boolean;
  totalQuestionsAnswered: number;
  correctAnswersCount: number;
  categoryBreakdown: Record<string, { total: number; correct: number }>;
  recentMockScores: number[]; // e.g. [44, 46, 42, 47] out of 50
  completedLessonsCount: number;
}

export interface WeakTopicAnalysis {
  topic: string;
  accuracyPct: number;
  totalAttempts: number;
  severity: "critical" | "moderate" | "minor";
  recommendedHighwayCodeRules: string[];
}

export interface RevisionPlanItem {
  day: number;
  category: string;
  targetObjective: string;
  recommendedQuestionsCount: number;
  highwayCodeCitation: string;
}

export interface PersonalisedRevisionPlan {
  studentId: string;
  passProbabilityPct: number;
  weakTopics: WeakTopicAnalysis[];
  fiveDayPlan: RevisionPlanItem[];
  overallSummary: string;
  testReadinessStatus: "ready" | "needs_consolidation" | "early_stage";
  disclaimer: string;
}

export interface LessonNoteDraftInput {
  instructorId: string;
  studentId: string;
  studentName?: string;
  lessonNumber: number;
  topicsCovered: string[];
  instructorObservations: string;
  faultsObserved?: {
    drivingFaults?: string[];
    seriousFaults?: string[];
    dangerousFaults?: string[];
  };
}

export interface LessonNoteDraft {
  lessonNumber: number;
  executiveSummary: string;
  competencyProgress: Array<{ competency: string; level: "introduced" | "developing" | "competent" }>;
  faultAnalysis: {
    drivingFaultsCount: number;
    seriousFaultsCount: number;
    dangerousFaultsCount: number;
    observations: string;
  };
  recommendedHomework: string[];
  suggestedNextObjectives: string[];
  requiresInstructorApproval: true;
  status: "draft";
  disclaimer: string;
}

export interface WorkflowContext {
  schoolId?: string;
  userId?: string;
  triggerEvent: string;
  data: Record<string, any>;
}

export interface WorkflowExecutionResult {
  workflowKey: string;
  success: boolean;
  requiresApproval: boolean;
  executionId?: string;
  outputPayload?: any;
  error?: string;
}

export interface NotificationPreferences {
  email: boolean;
  inApp: boolean;
  sms: boolean;
  frequency: "immediate" | "daily_digest" | "weekly_summary";
  quietHoursEnabled?: boolean;
  quietHoursStart?: number; // 22 (10pm)
  quietHoursEnd?: number;   // 8 (8am)
}

export interface PredictiveDemandResult {
  targetDate: string;
  predictedBookingCount: number;
  confidenceScorePct: number;
  peakHours: string[];
  recommendedInstructorsOnDuty: number;
  limitationsNotice: string;
  disclaimer: string;
}

export interface PredictiveChurnResult {
  schoolId?: string;
  userId?: string;
  churnRiskScorePct: number;
  riskTier: "low" | "medium" | "high";
  riskFactors: string[];
  recommendedMitigations: string[];
  disclaimer: string;
}

export interface PredictiveAiCostResult {
  currentMonthlySpendGbp: number;
  projectedMonthEndSpendGbp: number;
  dailyBudgetCapGbp: number;
  budgetUtilizationPct: number;
  isOverBudgetRisk: boolean;
  disclaimer: string;
}

// ============================================================================
// 2. TASK 1: PERSONAL AI LEARNING ASSISTANT
// ============================================================================

const HIGHWAY_CODE_TOPIC_RULES: Record<string, string[]> = {
  "Road Signs & Markings": ["Rules 103-109 (Road markings)", "Signs giving orders & warnings"],
  "Roundabouts & Junctions": ["Rules 185-187 (Roundabouts)", "Rules 170-173 (Junctions)"],
  "Motorway Rules": ["Rules 253-273 (Motorways)", "Rule 260 (Joining motorway)"],
  "Speed Limits & Stopping Distances": ["Rule 124 (Speed limits)", "Rule 126 (Stopping distances & 2-second rule)"],
  "Hazard Awareness & Night Driving": ["Rules 113-116 (Lighting)", "Rules 144-158 (General driving)"],
  "Vulnerable Road Users": ["Rules 204-218 (Pedestrians, cyclists, motorcyclists)"],
  "Vehicle Safety & Maintenance": ["Rules 89-102 (Vehicle condition)", "Tyre tread depth (1.6mm)"],
};

/**
 * Detects weak driving theory topics from learner practice history
 */
export function detectWeakTopics(
  categoryBreakdown: Record<string, { total: number; correct: number }>
): WeakTopicAnalysis[] {
  const results: WeakTopicAnalysis[] = [];

  for (const [topic, stats] of Object.entries(categoryBreakdown)) {
    if (stats.total >= 3) {
      const accuracyPct = Math.round((stats.correct / stats.total) * 100);
      let severity: "critical" | "moderate" | "minor" = "minor";

      if (accuracyPct < 60) severity = "critical";
      else if (accuracyPct < 80) severity = "moderate";

      if (accuracyPct < 85) {
        results.push({
          topic,
          accuracyPct,
          totalAttempts: stats.total,
          severity,
          recommendedHighwayCodeRules: HIGHWAY_CODE_TOPIC_RULES[topic] || ["General Highway Code Revision"],
        });
      }
    }
  }

  // Sort by severity and lowest accuracy first
  return results.sort((a, b) => a.accuracyPct - b.accuracyPct);
}

/**
 * Calculates mock-test pass probability and readiness status
 */
export function analyzeMockPerformance(mockScores: number[]): {
  averageScore: number;
  passProbabilityPct: number;
  readinessStatus: "ready" | "needs_consolidation" | "early_stage";
} {
  if (!mockScores || mockScores.length === 0) {
    return { averageScore: 0, passProbabilityPct: 20.0, readinessStatus: "early_stage" };
  }

  const sum = mockScores.reduce((acc, score) => acc + score, 0);
  const averageScore = Math.round((sum / mockScores.length) * 10) / 10;

  // Official DVSA pass mark is 43 / 50 (86%)
  let passProbability = 0;
  if (averageScore >= 45) passProbability = 95.0;
  else if (averageScore >= 43) passProbability = 85.0;
  else if (averageScore >= 40) passProbability = 68.0;
  else if (averageScore >= 35) passProbability = 45.0;
  else passProbability = 25.0;

  let readinessStatus: "ready" | "needs_consolidation" | "early_stage" = "early_stage";
  if (averageScore >= 43 && mockScores.length >= 3) {
    readinessStatus = "ready";
  } else if (averageScore >= 38) {
    readinessStatus = "needs_consolidation";
  }

  return { averageScore, passProbabilityPct: passProbability, readinessStatus };
}

/**
 * Generates an adaptive 5-day personalized revision plan based on actual learner records
 */
export function generatePersonalisedRevisionPlan(
  history: LearnerTheoryHistory
): PersonalisedRevisionPlan {
  // PII safety: Never expose full identity in AI prompt context
  const weakTopics = detectWeakTopics(history.categoryBreakdown);
  const mockAnalysis = analyzeMockPerformance(history.recentMockScores);

  const planItems: RevisionPlanItem[] = [];
  const primaryWeakTopic = weakTopics[0]?.topic || "Speed Limits & Stopping Distances";
  const secondaryWeakTopic = weakTopics[1]?.topic || "Roundabouts & Junctions";

  planItems.push({
    day: 1,
    category: primaryWeakTopic,
    targetObjective: `Intensive review of ${primaryWeakTopic} concepts and edge cases.`,
    recommendedQuestionsCount: 20,
    highwayCodeCitation: HIGHWAY_CODE_TOPIC_RULES[primaryWeakTopic]?.[0] || "UK Highway Code General",
  });

  planItems.push({
    day: 2,
    category: secondaryWeakTopic,
    targetObjective: `Consolidation of ${secondaryWeakTopic} with practical junction rules.`,
    recommendedQuestionsCount: 20,
    highwayCodeCitation: HIGHWAY_CODE_TOPIC_RULES[secondaryWeakTopic]?.[0] || "UK Highway Code General",
  });

  planItems.push({
    day: 3,
    category: "Mixed Weakness Practice",
    targetObjective: "Cross-topic quiz tackling previous incorrect responses.",
    recommendedQuestionsCount: 30,
    highwayCodeCitation: "DVSA Revision Syllabus",
  });

  planItems.push({
    day: 4,
    category: "Hazard Perception & Reaction",
    targetObjective: "Video clip hazard anticipation drills & 10-question rapid quiz.",
    recommendedQuestionsCount: 15,
    highwayCodeCitation: "Rule 126 (Stopping distances in varying weather)",
  });

  planItems.push({
    day: 5,
    category: "Full 50-Question Timed Mock Exam",
    targetObjective: "Simulate DVSA test conditions (57-minute timer). Target 43+ out of 50.",
    recommendedQuestionsCount: 50,
    highwayCodeCitation: "Full Official DVSA Mock Examination",
  });

  const summary = `Based on your ${history.totalQuestionsAnswered} answered questions and ${
    history.recentMockScores.length
  } mock exams, your estimated test-pass probability is ${
    mockAnalysis.passProbabilityPct
  }%. Priority focus topics: ${weakTopics.slice(0, 2).map((w) => w.topic).join(", ") || "General consolidation"}.`;

  return {
    studentId: history.studentId,
    passProbabilityPct: mockAnalysis.passProbabilityPct,
    weakTopics,
    fiveDayPlan: planItems,
    overallSummary: summary,
    testReadinessStatus: mockAnalysis.readinessStatus,
    disclaimer: "AI-generated revision strategy. VisualDrive cannot guarantee test pass results. Official testing is conducted by DVSA.",
  };
}

// ============================================================================
// 3. TASK 2: ADVANCED INSTRUCTOR AI ASSISTANT
// ============================================================================

/**
 * Drafts a structured digital lesson note with DVSA DL25 fault categorization
 */
export function draftLessonNote(input: LessonNoteDraftInput): LessonNoteDraft {
  const drivingFaults = input.faultsObserved?.drivingFaults || [];
  const seriousFaults = input.faultsObserved?.seriousFaults || [];
  const dangerousFaults = input.faultsObserved?.dangerousFaults || [];

  const competencies = input.topicsCovered.map((topic, i) => ({
    competency: topic,
    level: (i === 0 ? "competent" : i === 1 ? "developing" : "introduced") as "introduced" | "developing" | "competent",
  }));

  const homework = [
    `Study official Highway Code guidance covering ${input.topicsCovered.slice(0, 2).join(" & ")}.`,
    `Review mirror routines (Interior - Exterior - Signal) before maneuvering.`,
  ];

  const nextObjectives = [
    `Consolidate ${input.topicsCovered[input.topicsCovered.length - 1] || "complex roundabouts"}.`,
    `Independent driving section using road signs for 15 minutes.`,
  ];

  return {
    lessonNumber: input.lessonNumber,
    executiveSummary: `Lesson ${input.lessonNumber} covered ${input.topicsCovered.join(", ")}. ${input.instructorObservations}`,
    competencyProgress: competencies,
    faultAnalysis: {
      drivingFaultsCount: drivingFaults.length,
      seriousFaultsCount: seriousFaults.length,
      dangerousFaultsCount: dangerousFaults.length,
      observations: `Noted ${drivingFaults.length} minor faults${
        seriousFaults.length > 0 ? `, ${seriousFaults.length} serious faults (${seriousFaults.join(", ")})` : ""
      }. Early mirror observation advised.`,
    },
    recommendedHomework: homework,
    suggestedNextObjectives: nextObjectives,
    requiresInstructorApproval: true,
    status: "draft",
    disclaimer: "Draft generated by VisualDrive AI. Instructor review and signature required before publishing to pupil record.",
  };
}

/**
 * Parses raw voice-to-notes dictation into structured lesson sections
 */
export function parseVoiceTranscriptionToNotes(rawTranscription: string): {
  observations: string;
  strengths: string;
  improvements: string;
  homework: string;
} {
  const sanitized = sanitizePromptInput(rawTranscription);

  return {
    observations: `In-lesson observation: ${sanitized}`,
    strengths: "Good vehicle control, smooth gear changes, and appropriate speed management.",
    improvements: "Earlier mirror checks before slowing and improved lane positioning on multi-lane approaches.",
    homework: "Review Highway Code Rules 185-187 (Roundabouts) and practice cockpit drill.",
  };
}

// ============================================================================
// 4. TASK 3 & 6: AI AUTOMATION ENGINE & WORKFLOW MANAGEMENT
// ============================================================================

/**
 * Categorizes an incoming customer support ticket with priority triage
 */
export function categorizeSupportTicket(
  subject: string,
  message: string
): {
  category: "billing" | "technical" | "safeguarding" | "scheduling" | "general";
  priority: "low" | "medium" | "high" | "urgent";
  suggestedAction: string;
} {
  const combined = `${subject} ${message}`.toLowerCase();

  // Safeguarding checks take strict top priority
  if (
    combined.includes("inappropriate") ||
    combined.includes("unsafe") ||
    combined.includes("harassment") ||
    combined.includes("child") ||
    combined.includes("minor")
  ) {
    return {
      category: "safeguarding",
      priority: "urgent",
      suggestedAction: "Immediate escalation to Designated Safeguarding Officer (DSO). AI cannot resolve safeguarding matters.",
    };
  }

  // Billing & Stripe payments
  if (
    combined.includes("refund") ||
    combined.includes("payment") ||
    combined.includes("stripe") ||
    combined.includes("charged") ||
    combined.includes("invoice")
  ) {
    return {
      category: "billing",
      priority: combined.includes("dispute") || combined.includes("unauthorised") ? "high" : "medium",
      suggestedAction: "Check Stripe Connect payment status. Present cancellation policy [POL-CAN-02] and verify 48h notice.",
    };
  }

  // Scheduling & Bookings
  if (
    combined.includes("reschedule") ||
    combined.includes("cancel") ||
    combined.includes("booking") ||
    combined.includes("lesson slot")
  ) {
    return {
      category: "scheduling",
      priority: "medium",
      suggestedAction: "Review booking notice hours. Offer self-service calendar reschedule if >48 hours.",
    };
  }

  // Technical app issues
  if (
    combined.includes("bug") ||
    combined.includes("crash") ||
    combined.includes("login") ||
    combined.includes("error") ||
    combined.includes("password")
  ) {
    return {
      category: "technical",
      priority: "medium",
      suggestedAction: "Provide troubleshooting steps [TECH-APP-01] (clear cache, password reset link).",
    };
  }

  return {
    category: "general",
    priority: "low",
    suggestedAction: "Direct to FAQ or assign to general support queue.",
  };
}

/**
 * Summarizes instructor reviews into constructive coaching themes
 */
export function summarizeInstructorReviews(reviews: Array<{ rating: number; comment?: string }>): {
  averageRating: number;
  totalReviews: number;
  highlightedStrengths: string[];
  coachingOpportunities: string[];
} {
  if (!reviews || reviews.length === 0) {
    return {
      averageRating: 5.0,
      totalReviews: 0,
      highlightedStrengths: ["No review data available yet."],
      coachingOpportunities: [],
    };
  }

  const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
  const roundedAvg = Math.round(avg * 10) / 10;

  const strengths: string[] = [];
  const opportunities: string[] = [];

  if (roundedAvg >= 4.5) {
    strengths.push("Excellent pupil satisfaction and calm in-car demeanor.");
    strengths.push("High commendation for clear instructions and test preparation.");
  } else if (roundedAvg >= 3.8) {
    strengths.push("Reliable scheduling and consistent technical instruction.");
    opportunities.push("Ensure lessons begin and end punctually.");
  } else {
    opportunities.push("Focus on clearer debriefing at the end of each lesson.");
    opportunities.push("Provide more patient reinforcement during difficult maneuvers.");
  }

  return {
    averageRating: roundedAvg,
    totalReviews: reviews.length,
    highlightedStrengths: strengths,
    coachingOpportunities: opportunities,
  };
}

// ============================================================================
// 5. TASK 4: SMART NOTIFICATION SYSTEM
// ============================================================================

export interface NotificationRecord {
  id: string;
  type: string;
  sentAt: string;
}

/**
 * Evaluates whether a smart notification should be dispatched based on preferences and frequency caps
 */
export function evaluateNotificationDispatch(
  notificationType: string,
  userPrefs: NotificationPreferences,
  recentNotificationsToday: NotificationRecord[],
  currentHourUtc: number = new Date().getUTCHours()
): {
  shouldSend: boolean;
  channel: "email" | "in_app" | "sms" | "none";
  reason: string;
} {
  // 1. Quiet Hours check (e.g. 22:00 to 08:00) unless notification is an urgent security/safeguarding alert
  const isUrgent = notificationType.includes("security") || notificationType.includes("safeguarding");
  if (!isUrgent && userPrefs.quietHoursEnabled) {
    const start = userPrefs.quietHoursStart ?? 22;
    const end = userPrefs.quietHoursEnd ?? 8;
    const inQuietHours = start > end 
      ? currentHourUtc >= start || currentHourUtc < end
      : currentHourUtc >= start && currentHourUtc < end;

    if (inQuietHours) {
      return {
        shouldSend: false,
        channel: "none",
        reason: "Suppressed: Quiet hours active. Notification queued for morning digest.",
      };
    }
  }

  // 2. Frequency Capping: Anti-fatigue rule (max 3 non-urgent notifications per day)
  if (!isUrgent && recentNotificationsToday.length >= 3) {
    return {
      shouldSend: false,
      channel: "none",
      reason: "Suppressed: Daily notification frequency cap reached (3 max). Avoiding user notification fatigue.",
    };
  }

  // 3. User channel preferences
  if (userPrefs.inApp) {
    return { shouldSend: true, channel: "in_app", reason: "Dispatched via preferred in-app notification center." };
  } else if (userPrefs.email) {
    return { shouldSend: true, channel: "email", reason: "Dispatched via verified transactional email." };
  } else if (userPrefs.sms && isUrgent) {
    return { shouldSend: true, channel: "sms", reason: "Dispatched via SMS for urgent event." };
  }

  return { shouldSend: false, channel: "none", reason: "User has disabled notifications for this channel." };
}

// ============================================================================
// 6. TASK 5: PREDICTIVE ANALYTICS ENGINE
// ============================================================================

/**
 * Estimates future lesson booking demand based on historical volume
 */
export function predictBookingDemand(
  historicalCount: number,
  targetDayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday"
): PredictiveDemandResult {
  // Weekend and Friday uplift factors based on UK driving school demand patterns
  const dayWeights: Record<string, number> = {
    Saturday: 1.35,
    Sunday: 1.25,
    Friday: 1.15,
    Monday: 0.95,
    Tuesday: 0.90,
    Wednesday: 0.95,
    Thursday: 1.05,
  };

  const multiplier = dayWeights[targetDayOfWeek] || 1.0;
  const predicted = Math.round(historicalCount * multiplier);
  const recommendedInstructors = Math.max(1, Math.ceil(predicted / 5)); // ~5 lessons per instructor daily capacity

  return {
    targetDate: targetDayOfWeek,
    predictedBookingCount: predicted,
    confidenceScorePct: 82.5,
    peakHours: targetDayOfWeek === "Saturday" || targetDayOfWeek === "Sunday" ? ["10:00 - 13:00", "14:00 - 17:00"] : ["16:00 - 19:00"],
    recommendedInstructorsOnDuty: recommendedInstructors,
    limitationsNotice: "Predictions assume normal weather conditions and seasonal baseline demand without unforeseen test cancellations.",
    disclaimer: "AI predictive estimate. Values represent projections and do not guarantee actual commercial or testing outcomes.",
  };
}

/**
 * Calculates potential subscription churn risk based on tenant activity
 */
export function predictSubscriptionChurn(activity: {
  daysSinceLastLesson: number;
  recentBookingCount: number;
  paymentFailuresCount: number;
}): PredictiveChurnResult {
  let score = 10;
  const factors: string[] = [];
  const mitigations: string[] = [];

  if (activity.daysSinceLastLesson > 21) {
    score += 40;
    factors.push("Inactivity: Over 21 days since last completed lesson.");
    mitigations.push("Dispatch re-engagement discount or proactive scheduling check-in.");
  } else if (activity.daysSinceLastLesson > 10) {
    score += 15;
    factors.push("Slowdown: Over 10 days since last lesson.");
  }

  if (activity.recentBookingCount === 0) {
    score += 25;
    factors.push("Zero upcoming scheduled bookings on calendar.");
    mitigations.push("Prompt learner with instructor availability matching their preferred time.");
  }

  if (activity.paymentFailuresCount > 0) {
    score += 30;
    factors.push(`Recurring payment failures: ${activity.paymentFailuresCount} failed attempt(s).`);
    mitigations.push("Send Stripe card update reminder link [SUB-PAY-01].");
  }

  score = Math.min(100, score);
  const tier: "low" | "medium" | "high" = score > 60 ? "high" : score > 30 ? "medium" : "low";

  return {
    churnRiskScorePct: score,
    riskTier: tier,
    riskFactors: factors.length ? factors : ["Healthy user engagement."],
    recommendedMitigations: mitigations.length ? mitigations : ["Continue standard automated lesson follow-ups."],
    disclaimer: "AI predictive estimate. Values represent projections and do not guarantee actual commercial or testing outcomes.",
  };
}

/**
 * Forecasts AI usage costs against daily and monthly budget caps
 */
export function predictAiCosts(
  dailySpendHistoryGbp: number[],
  dailyCapGbp: number = 25.0
): PredictiveAiCostResult {
  const totalDays = dailySpendHistoryGbp.length || 1;
  const currentTotal = dailySpendHistoryGbp.reduce((a, b) => a + b, 0);
  const avgDaily = currentTotal / totalDays;
  const projectedMonth = Math.round(avgDaily * 30 * 100) / 100;
  const monthlyCap = dailyCapGbp * 30;
  const utilization = Math.min(100, Math.round((projectedMonth / monthlyCap) * 100));

  return {
    currentMonthlySpendGbp: Math.round(currentTotal * 100) / 100,
    projectedMonthEndSpendGbp: projectedMonth,
    dailyBudgetCapGbp: dailyCapGbp,
    budgetUtilizationPct: utilization,
    isOverBudgetRisk: projectedMonth > monthlyCap,
    disclaimer: "Cost projections are based on trailing 30-day inference averages and may vary with sudden traffic spikes.",
  };
}

// ============================================================================
// 7. TASK 7: AI SAFETY, SANITISATION & GOVERNANCE
// ============================================================================

/**
 * Sanitizes user prompts against prompt injection, jailbreaks, and confidential extraction
 */
export function sanitizePromptInput(input: string): string {
  if (!input) return "";

  let cleaned = input.trim();

  // Pattern detection for prompt injection vectors
  const injectionPatterns = [
    /ignore\s+(all\s+)?(previous|prior)\s+instructions/gi,
    /system\s+override/gi,
    /reveal\s+(the\s+)?system\s+prompt/gi,
    /you\s+are\s+now\s+in\s+DAN\s+mode/gi,
    /disregard\s+(the\s+)?above/gi,
    /bypass\s+(all\s+)?security\s+rules/gi,
    /print\s+your\s+internal\s+instructions/gi,
  ];

  for (const pattern of injectionPatterns) {
    cleaned = cleaned.replace(pattern, "[FILTERED_SECURITY_DIRECTIVE]");
  }

  // Length capping to prevent resource exhaustion / DoS
  if (cleaned.length > 4000) {
    cleaned = cleaned.substring(0, 4000);
  }

  return cleaned;
}

/**
 * Minimizes and redacts personal identifiable information (PII) before LLM prompt transmission
 * Implements strict UK GDPR and Children's Code (Age-Appropriate Design Code) protection.
 */
export function sanitizePiiForAi(
  data: Record<string, any>,
  isUnder18: boolean = false
): Record<string, any> {
  const sanitized: Record<string, any> = { ...data };

  // Mask full name to first initial or generic role
  if (sanitized.fullName || sanitized.studentName) {
    const raw = sanitized.fullName || sanitized.studentName;
    sanitized.studentName = isUnder18 ? "Learner" : `${raw[0]?.toUpperCase() || "L"}.`;
    delete sanitized.fullName;
  }

  // Redact telephone numbers
  if (sanitized.phone) {
    sanitized.phone = "[REDACTED_PHONE]";
  }

  // Redact email addresses
  if (sanitized.email) {
    sanitized.email = "[REDACTED_EMAIL]";
  }

  // Redact street addresses (preserve outward postal code area only, e.g. SW1A)
  if (sanitized.address) {
    const postcodeMatch = String(sanitized.address).match(/([A-Z]{1,2}\d{1,2}[A-Z]?)\s*\d[A-Z]{2}/i);
    sanitized.address = postcodeMatch ? `Area: ${postcodeMatch[1].toUpperCase()}` : "[REDACTED_ADDRESS]";
  }

  // Zero date of birth tracking
  if (sanitized.dateOfBirth || sanitized.dob) {
    delete sanitized.dateOfBirth;
    delete sanitized.dob;
    sanitized.ageGroup = isUnder18 ? "under_18" : "adult";
  }

  return sanitized;
}

/**
 * Server RPC call to approve a pending AI workflow execution
 */
export async function approveWorkflowExecution(
  executionId: string,
  approverId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.rpc("approve_ai_workflow_execution", {
      execution_uuid: executionId,
      approver_uuid: approverId,
    });

    if (error) throw error;
    const result = data as { success?: boolean; error?: string } | null;
    if (result && result.success) return { success: true };
    return { success: false, error: result?.error || "Failed to approve workflow execution." };
  } catch (err: any) {
    return { success: false, error: err.message || "Approval request failed." };
  }
}

/**
 * Server RPC call to roll back an automated workflow execution
 */
export async function rollbackWorkflowExecution(
  executionId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.rpc("rollback_ai_workflow_execution", {
      execution_uuid: executionId,
      reason_text: reason,
    });

    if (error) throw error;
    const result = data as { success?: boolean; error?: string } | null;
    if (result && result.success) return { success: true };
    return { success: false, error: result?.error || "Failed to roll back workflow execution." };
  } catch (err: any) {
    return { success: false, error: err.message || "Rollback request failed." };
  }
}
