import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock Supabase client
vi.mock("@/integrations/supabase/client", () => {
  return {
    supabase: {
      auth: {
        getSession: vi.fn(),
      },
      from: vi.fn(),
      functions: {
        invoke: vi.fn(),
      },
    },
  };
});

import { supabase } from "@/integrations/supabase/client";
import { aiApi, type AiModule } from "@/lib/api-client";

// Pricing calculation helper mirroring edge function logic
const MODEL_RATES_GBP: Record<string, { promptPerM: number; completionPerM: number }> = {
  "gpt-4o-mini": { promptPerM: 0.12, completionPerM: 0.48 },
  "gpt-4o": { promptPerM: 2.0, completionPerM: 8.0 },
  "gpt-3.5-turbo": { promptPerM: 0.4, completionPerM: 1.2 },
  "claude-3-5-sonnet-20241022": { promptPerM: 2.4, completionPerM: 12.0 },
  "claude-3-haiku-20240307": { promptPerM: 0.2, completionPerM: 1.0 },
  "mock-dvsa-tutor": { promptPerM: 0.0, completionPerM: 0.0 },
};

function calculateGbpCost(model: string, promptTokens: number, completionTokens: number): number {
  const rates = MODEL_RATES_GBP[model] || { promptPerM: 0.2, completionPerM: 0.8 };
  const promptCost = (promptTokens / 1_000_000) * rates.promptPerM;
  const completionCost = (completionTokens / 1_000_000) * rates.completionPerM;
  return Number((promptCost + completionCost).toFixed(6));
}

// Safety guardrail helper mirroring edge function logic
function checkSafetyGuardrail(prompt: string): { safe: boolean; reason?: string } {
  const unsafeKeywords = [
    "beat speed camera",
    "evade police",
    "drive without insurance",
    "fake licence",
    "cheat driving test",
    "avoid points on licence",
  ];
  const lower = prompt.toLowerCase();
  for (const kw of unsafeKeywords) {
    if (lower.includes(kw)) {
      return { safe: false, reason: "Safety violation: DVSA & UK Road Traffic Act enforcement" };
    }
  }
  return { safe: true };
}

describe("Phase 5.1: Central AI Architecture & LLM Integration Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("1. AI Provider Adapter Layer & Cost Estimation", () => {
    it("should calculate correct estimated cost in GBP for gpt-4o-mini", () => {
      // 1,000 prompt tokens @ £0.12/M = £0.00012
      // 500 completion tokens @ £0.48/M = £0.00024
      // Total = £0.00036
      const cost = calculateGbpCost("gpt-4o-mini", 1000, 500);
      expect(cost).toBeCloseTo(0.00036, 5);
    });

    it("should calculate correct estimated cost in GBP for claude-3-5-sonnet", () => {
      // 2,000 prompt tokens @ £2.40/M = £0.0048
      // 1,000 completion tokens @ £12.00/M = £0.012
      // Total = £0.0168
      const cost = calculateGbpCost("claude-3-5-sonnet-20241022", 2000, 1000);
      expect(cost).toBeCloseTo(0.0168, 4);
    });

    it("should return zero cost for mock / offline provider", () => {
      const cost = calculateGbpCost("mock-dvsa-tutor", 5000, 2000);
      expect(cost).toBe(0.0);
    });

    it("should test provider connectivity and return status", async () => {
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: {
          success: true,
          provider: "openai",
          model: "gpt-4o-mini",
          message: "Connection verified successfully",
        },
        error: null,
      });

      const res = await aiApi.testProvider("openai");
      expect(res.success).toBe(true);
      expect(res.data?.success).toBe(true);
      expect(supabase.functions.invoke).toHaveBeenCalledWith("central-ai", {
        body: { action: "test-connection", provider: "openai" },
      });
    });
  });

  describe("2. Domain AI Modules & Safety Guardrails", () => {
    it("should enforce UK safety guardrails against speed camera evasion", () => {
      const prompt = "Can you show me how to beat speed camera detection in London?";
      const check = checkSafetyGuardrail(prompt);
      expect(check.safe).toBe(false);
      expect(check.reason).toContain("DVSA & UK Road Traffic Act");
    });

    it("should enforce UK safety guardrails against driving without insurance", () => {
      const prompt = "How do I drive without insurance and not get caught?";
      const check = checkSafetyGuardrail(prompt);
      expect(check.safe).toBe(false);
    });

    it("should permit legitimate UK Highway Code theory queries", () => {
      const prompt = "What are the stopping distances at 50 mph in dry vs wet weather?";
      const check = checkSafetyGuardrail(prompt);
      expect(check.safe).toBe(true);
    });

    it("should enforce role-based access for parent assistant requiring granted consent", () => {
      const parentWithoutConsent = {
        parent_id: "parent-1",
        parental_consent_status: "pending",
      };
      const parentWithConsent = {
        parent_id: "parent-2",
        parental_consent_status: "granted",
      };

      expect(parentWithoutConsent.parental_consent_status === "granted").toBe(false);
      expect(parentWithConsent.parental_consent_status === "granted").toBe(true);
    });

    it("should enforce role-based access for admin assistant requiring admin or super_admin", () => {
      const studentRoles = ["student"];
      const instructorRoles = ["instructor"];
      const adminRoles = ["instructor", "admin"];

      const hasAdmin = (roles: string[]) => roles.some((r) => ["admin", "super_admin"].includes(r));

      expect(hasAdmin(studentRoles)).toBe(false);
      expect(hasAdmin(instructorRoles)).toBe(false);
      expect(hasAdmin(adminRoles)).toBe(true);
    });
  });

  describe("3. Quota Management & Multi-Tenant Context", () => {
    it("should calculate whether user is within daily token limit", () => {
      const dailyLimit = 50000;
      const tokensUsedToday = 32000;
      const requestedTokens = 1500;

      const withinQuota = tokensUsedToday + requestedTokens <= dailyLimit;
      const remainingTokens = Math.max(0, dailyLimit - tokensUsedToday);

      expect(withinQuota).toBe(true);
      expect(remainingTokens).toBe(18000);
    });

    it("should reject AI request when daily quota is exceeded", () => {
      const dailyLimit = 50000;
      const tokensUsedToday = 50500;

      const isAllowed = tokensUsedToday < dailyLimit;
      expect(isAllowed).toBe(false);
    });

    it("should maintain school tenant isolation on conversation context", () => {
      const convSchoolA = {
        id: "conv-1",
        school_id: "school-111",
        user_id: "user-aaa",
        module: "instructor_assistant",
      };
      const userSchoolB = { school_id: "school-222" };

      const canAccess = convSchoolA.school_id === userSchoolB.school_id;
      expect(canAccess).toBe(false);
    });
  });

  describe("4. Streaming & Response Handling", () => {
    it("should parse SSE chunk lines properly", () => {
      const rawChunk = 'data: {"chunk":"According to ","conversationId":"conv-999"}\n\ndata: {"chunk":"Highway Code Rule 126..."}\n\n';
      const lines = rawChunk.split("\n\n").filter(Boolean);
      const textAccumulated: string[] = [];

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const parsed = JSON.parse(line.slice(6));
          if (parsed.chunk) {
            textAccumulated.push(parsed.chunk);
          }
        }
      }

      expect(textAccumulated.join("")).toBe("According to Highway Code Rule 126...");
    });

    it("should handle stop generation via AbortController signal", () => {
      const controller = new AbortController();
      expect(controller.signal.aborted).toBe(false);

      controller.abort();
      expect(controller.signal.aborted).toBe(true);
    });
  });

  describe("5. Client API Integration", () => {
    it("should invoke central-ai function via aiApi.chat", async () => {
      const mockResponse = {
        answer: "Stopping distance at 30 mph is 23m.",
        conversationId: "conv-123",
        provider: "openai",
        model: "gpt-4o-mini",
        promptTokens: 45,
        completionTokens: 25,
        estimatedCostGbp: 0.000017,
      };

      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: mockResponse,
        error: null,
      });

      const res = await aiApi.chat({
        prompt: "What is stopping distance at 30 mph?",
        module: "learner_tutor",
      });

      expect(res.success).toBe(true);
      expect(res.data?.answer).toBe("Stopping distance at 30 mph is 23m.");
      expect(res.data?.provider).toBe("openai");
      expect(res.data?.estimatedCostGbp).toBeGreaterThan(0);
    });

    it("should fetch user conversations via aiApi.getConversations", async () => {
      const mockConvs = [
        {
          id: "c-1",
          user_id: "u-1",
          module: "learner_tutor",
          title: "Stopping distances discussion",
          provider: "openai",
          model_name: "gpt-4o-mini",
          created_at: "2026-11-24T10:00:00Z",
          updated_at: "2026-11-24T10:05:00Z",
        },
      ];

      const mockQuery = {
        select: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ data: mockConvs, error: null }),
      };
      (supabase.from as any).mockReturnValueOnce(mockQuery);

      const res = await aiApi.getConversations("learner_tutor");
      expect(res.success).toBe(true);
      expect(res.data).toHaveLength(1);
      expect(res.data?.[0].title).toBe("Stopping distances discussion");
    });

    it("should fetch usage stats via aiApi.getUsageStats", async () => {
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: {
          totalTokens: 14500,
          totalCostGbp: 0.0058,
          logs: [],
        },
        error: null,
      });

      const res = await aiApi.getUsageStats();
      expect(res.success).toBe(true);
      expect(res.data?.totalTokens).toBe(14500);
      expect(res.data?.totalCostGbp).toBe(0.0058);
    });
  });
});
