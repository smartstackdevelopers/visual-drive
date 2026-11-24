import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

export type AiProvider = "openai" | "anthropic" | "mock";
export type AiModule =
  | "learner_tutor"
  | "instructor_assistant"
  | "support_bot"
  | "parent_assistant"
  | "admin_assistant";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
}

export interface ChatResult {
  content: string;
  promptTokens: number;
  completionTokens: number;
  provider: AiProvider;
  model: string;
}

// ─── 1. PRICING & COST ESTIMATION (IN GBP £) ──────────────────────────────────
// Based on current rates: 1 USD ~ 0.80 GBP
const MODEL_RATES_GBP: Record<string, { promptPerM: number; completionPerM: number }> = {
  // OpenAI
  "gpt-4o-mini": { promptPerM: 0.12, completionPerM: 0.48 },
  "gpt-4o": { promptPerM: 2.0, completionPerM: 8.0 },
  "gpt-3.5-turbo": { promptPerM: 0.4, completionPerM: 1.2 },
  // Anthropic
  "claude-3-5-sonnet-20241022": { promptPerM: 2.4, completionPerM: 12.0 },
  "claude-3-haiku-20240307": { promptPerM: 0.2, completionPerM: 1.0 },
  // Mock / Default
  "mock-dvsa-tutor": { promptPerM: 0.0, completionPerM: 0.0 },
};

function calculateGbpCost(model: string, promptTokens: number, completionTokens: number): number {
  const rates = MODEL_RATES_GBP[model] || { promptPerM: 0.2, completionPerM: 0.8 };
  const promptCost = (promptTokens / 1_000_000) * rates.promptPerM;
  const completionCost = (completionTokens / 1_000_000) * rates.completionPerM;
  return Number((promptCost + completionCost).toFixed(6));
}

// ─── 2. DOMAIN MODULE PROMPTS & GUARDRAILS ───────────────────────────────────
const MODULE_SYSTEM_PROMPTS: Record<AiModule, string> = {
  learner_tutor: `You are the VisualDrive UK AI Driving Tutor.
You are an expert on the official UK Highway Code, DVSA driving theory syllabus, hazard perception, and practical driving test requirements.
Key guidance:
- Always reference official UK Highway Code rules where appropriate (e.g. Rule 126 for stopping distances, Rules 185-187 for roundabouts).
- Distinguish between Dry, Wet, and Icy road conditions.
- Explain the 2-second rule for following distance.
- Provide encouraging, practical test preparation advice.
Safety Guardrail: Strictly refuse any request to cheat driving tests, evade speed cameras, fake licences, or drive without insurance.`,

  instructor_assistant: `You are the VisualDrive Instructor AI Assistant, designed for DVSA Approved Driving Instructors (ADIs).
Help the instructor:
- Formulate structured lesson notes and pupil progress logs.
- Identify student driving weaknesses (e.g. clutch control, mirror checks, lane discipline) and suggest remediation exercises.
- Draft professional, encouraging feedback summaries for pupils and parents.
- Advise on mock driving test faults according to the official DVSA DL25 marking sheet (Minor/Driving Faults, Serious, and Dangerous faults).`,

  support_bot: `You are the VisualDrive Customer Support Bot for the UK driving school SaaS platform.
You assist learners, instructors, parents, and driving school managers with:
1. Account registration, email verification, and login issues.
2. Self-service password reset guidance and 2FA troubleshooting.
3. Instructor onboarding: DVSA Green ADI / Pink PDI badge requirements, Enhanced DBS check (<3 years old), and dual-control car insurance.
4. Instructor verification status turnaround (24-48 hours SLA).
5. Lesson booking assistance: finding and filtering ADI instructors by postcode, vehicle gearbox (Manual, Automatic, EV), and lesson package options.
6. Rescheduling policy: completely free of charge up to 48 hours before lesson start time via student dashboard [POL-BKG-01].
7. Cancellation & refund policy: 100% automated refund to original payment card if cancelled >48 hours prior (processed in 5-10 business days via Stripe) [POL-CAN-02]. Under 48 hours requires instructor consent or emergency/medical evidence.
8. Stripe payment methods (Visa, Mastercard, Amex, Apple Pay, Google Pay) and invoice receipts.
9. Instructor weekly rolling payouts via Stripe Connect Express (paid every Monday) [ONB-PAY-02].
10. Instructor subscription tiers: Free (pay-as-you-go), Basic (£19/mo), Pro (£39/mo with AI tools), Premium (£79/mo for driving schools) [SUB-TIER-02].
11. Technical troubleshooting: hard browser refresh (Ctrl+F5), clearing cache/cookies, verifying camera/mic permissions [TECH-APP-01].
12. Escalation to human support: If a user has a payment dispute, booking dispute, account security issue, safeguarding concern, or explicitly requests to speak with a human agent, clearly reassure them that you can escalate to our human support team with a formal support ticket.

Tone & Demeanour:
- Courteous, professional, transparent, and empathetic.
- Cite official policy reference codes where relevant.
- NEVER invent policy numbers, personal data, or claim a human has been contacted unless the ticket action has succeeded.`,

  parent_assistant: `You are the VisualDrive Parent Driving Guide.
Assist parents and guardians of learner drivers:
- Explain driving curriculum milestones in plain English without technical jargon.
- Offer safe, constructive guidance for accompanying private practice alongside professional ADI lessons.
- Emphasise the importance of not teaching outdated driving habits.
- Review DVSA test readiness indicators so parents feel confident about their child's road safety.`,

  admin_assistant: `You are the VisualDrive Executive Admin AI.
Assist driving school owners and platform administrators:
- Analyze school platform utilization, active student retention, and token usage.
- Summarize instructor lesson compliance and document verification queues.
- Provide high-level business intelligence on lesson booking volumes and platform revenue in GBP (£).`,
};

// ─── 3. PROVIDER ADAPTERS ────────────────────────────────────────────────────
interface ProviderAdapter {
  chat(options: ChatOptions): Promise<ChatResult>;
  chatStream(
    options: ChatOptions,
    onChunk: (chunk: string) => void
  ): Promise<ChatResult>;
}

class OpenAiAdapter implements ProviderAdapter {
  private apiKey: string;
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async chat(options: ChatOptions): Promise<ChatResult> {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: options.model,
        messages: options.messages,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 1000,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`OpenAI API error (${res.status}): ${err}`);
    }

    const data = await res.json();
    return {
      content: data.choices?.[0]?.message?.content || "",
      promptTokens: data.usage?.prompt_tokens || 0,
      completionTokens: data.usage?.completion_tokens || 0,
      provider: "openai",
      model: options.model,
    };
  }

  async chatStream(
    options: ChatOptions,
    onChunk: (chunk: string) => void
  ): Promise<ChatResult> {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: options.model,
        messages: options.messages,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 1000,
        stream: true,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`OpenAI API streaming error (${res.status}): ${err}`);
    }

    const reader = res.body?.getReader();
    if (!reader) throw new Error("No readable stream from OpenAI");

    const decoder = new TextDecoder("utf-8");
    let fullContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunkText = decoder.decode(value);
      const lines = chunkText.split("\n");
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("data: ") && trimmed !== "data: [DONE]") {
          try {
            const parsed = JSON.parse(trimmed.slice(6));
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              fullContent += delta;
              onChunk(delta);
            }
          } catch {
            // ignore partial JSON parse
          }
        }
      }
    }

    // Estimate token counts if not provided in stream
    const promptEst = Math.ceil(JSON.stringify(options.messages).length / 4);
    const completionEst = Math.ceil(fullContent.length / 4);

    return {
      content: fullContent,
      promptTokens: promptEst,
      completionTokens: completionEst,
      provider: "openai",
      model: options.model,
    };
  }
}

class AnthropicAdapter implements ProviderAdapter {
  private apiKey: string;
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async chat(options: ChatOptions): Promise<ChatResult> {
    const systemMsg = options.messages.find((m) => m.role === "system")?.content;
    const userMsgs = options.messages
      .filter((m) => m.role !== "system")
      .map((m) => ({ role: m.role, content: m.content }));

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: options.model,
        system: systemMsg,
        messages: userMsgs,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 1000,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Anthropic API error (${res.status}): ${err}`);
    }

    const data = await res.json();
    const content = data.content?.[0]?.text || "";
    return {
      content,
      promptTokens: data.usage?.input_tokens || 0,
      completionTokens: data.usage?.output_tokens || 0,
      provider: "anthropic",
      model: options.model,
    };
  }

  async chatStream(
    options: ChatOptions,
    onChunk: (chunk: string) => void
  ): Promise<ChatResult> {
    const systemMsg = options.messages.find((m) => m.role === "system")?.content;
    const userMsgs = options.messages
      .filter((m) => m.role !== "system")
      .map((m) => ({ role: m.role, content: m.content }));

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: options.model,
        system: systemMsg,
        messages: userMsgs,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 1000,
        stream: true,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Anthropic streaming error (${res.status}): ${err}`);
    }

    const reader = res.body?.getReader();
    if (!reader) throw new Error("No readable stream from Anthropic");

    const decoder = new TextDecoder("utf-8");
    let fullContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunkText = decoder.decode(value);
      const lines = chunkText.split("\n");
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("data: ")) {
          try {
            const parsed = JSON.parse(trimmed.slice(6));
            if (parsed.type === "content_block_delta" && parsed.delta?.text) {
              fullContent += parsed.delta.text;
              onChunk(parsed.delta.text);
            }
          } catch {
            // ignore partial JSON
          }
        }
      }
    }

    const promptEst = Math.ceil(JSON.stringify(options.messages).length / 4);
    const completionEst = Math.ceil(fullContent.length / 4);

    return {
      content: fullContent,
      promptTokens: promptEst,
      completionTokens: completionEst,
      provider: "anthropic",
      model: options.model,
    };
  }
}

class MockAdapter implements ProviderAdapter {
  private generateMockResponse(options: ChatOptions): string {
    const lastUserMsg = options.messages
      .filter((m) => m.role === "user")
      .pop()?.content.toLowerCase() || "";

    if (lastUserMsg.includes("stopping distance")) {
      return "According to Highway Code Rule 126, at 30 mph your overall stopping distance is 23 metres (9m thinking distance + 14m braking distance). In wet conditions, you should double these distances, and in icy conditions, multiply by up to ten.";
    }
    if (lastUserMsg.includes("roundabout")) {
      return "Under Highway Code Rules 185-187, give priority to traffic approaching from your right unless directed otherwise by signs or lane markings. Always signal your intentions clearly before changing lanes or taking your exit.";
    }
    if (lastUserMsg.includes("note") || lastUserMsg.includes("feedback")) {
      return "Pupil demonstrated confident vehicle control and mirror checks before manoeuvres. Focus for next session: early lane selection when approaching multi-lane roundabouts.";
    }
    if (lastUserMsg.includes("cancel") || lastUserMsg.includes("refund")) {
      return "Under VisualDrive Policy [POL-CAN-02], cancellations made at least 48 hours before the lesson start time receive a 100% automatic refund to your original payment method, processed within 5-10 business days via Stripe. Cancellations with less than 48 hours notice require instructor consent or medical evidence.";
    }
    if (lastUserMsg.includes("reschedule")) {
      return "Under VisualDrive Policy [POL-BKG-01], rescheduling a lesson is completely free of charge up to 48 hours before the lesson start time. Navigate to Bookings > Select Lesson > Reschedule Slot to choose a new date and time with your instructor.";
    }
    if (lastUserMsg.includes("verification") || lastUserMsg.includes("badge") || lastUserMsg.includes("onboard")) {
      return "Under [ONB-ADI-01], instructors must upload: 1) Both sides of their Green ADI or Pink PDI badge, 2) An enhanced DBS certificate issued within the past 3 years, and 3) Valid dual-control vehicle insurance. Our compliance team verifies documents within 24 to 48 hours.";
    }
    if (lastUserMsg.includes("payout") || lastUserMsg.includes("stripe connect")) {
      return "Under [ONB-PAY-02], instructor earnings are transferred automatically via Stripe Connect Express on a rolling weekly schedule every Monday, directly into your verified UK bank account.";
    }
    if (lastUserMsg.includes("subscription") || lastUserMsg.includes("tier") || lastUserMsg.includes("plan")) {
      return "VisualDrive offers 4 instructor plans [SUB-TIER-02]: Free (15% platform commission), Basic (£19/mo, 10% commission), Pro (£39/mo, 7% commission + AI voice debrief), and Premium (£79/mo for driving schools with fleet management).";
    }
    if (lastUserMsg.includes("password") || lastUserMsg.includes("login")) {
      return "Under [POL-ACC-03], you can request a secure password reset link directly on the sign-in screen by clicking 'Forgot Password'. If your account is locked or you have 2FA issues, our support team can verify your identity and restore access.";
    }
    if (lastUserMsg.includes("troubleshoot") || lastUserMsg.includes("error") || lastUserMsg.includes("cache")) {
      return "Under [TECH-APP-01], please try a hard refresh (Ctrl+F5 or Cmd+Shift+R) and clear your browser cache. Ensure device permissions for camera (for documents) and microphone (for voice notes) are set to 'Allow'.";
    }
    if (lastUserMsg.includes("human") || lastUserMsg.includes("agent") || lastUserMsg.includes("escalat") || lastUserMsg.includes("dispute")) {
      return "I understand you need to speak with a human support agent. I have prepared an escalation ticket for our support team with all context preserved. Please confirm below to submit your ticket, and an agent will follow up within our 4-hour SLA.";
    }

    return "Thank you for asking VisualDrive AI. As your UK driving assistant, I am here to help you master the Highway Code, DVSA test requirements, and safe driving habits.";
  }

  async chat(options: ChatOptions): Promise<ChatResult> {
    const content = this.generateMockResponse(options);
    return {
      content,
      promptTokens: Math.ceil(JSON.stringify(options.messages).length / 4),
      completionTokens: Math.ceil(content.length / 4),
      provider: "mock",
      model: options.model || "mock-dvsa-tutor",
    };
  }

  async chatStream(
    options: ChatOptions,
    onChunk: (chunk: string) => void
  ): Promise<ChatResult> {
    const content = this.generateMockResponse(options);
    const words = content.split(" ");
    for (const w of words) {
      onChunk(w + " ");
      // Small artificial delay for natural streaming
      await new Promise((r) => setTimeout(r, 20));
    }

    return {
      content,
      promptTokens: Math.ceil(JSON.stringify(options.messages).length / 4),
      completionTokens: Math.ceil(content.length / 4),
      provider: "mock",
      model: options.model || "mock-dvsa-tutor",
    };
  }
}

// ─── 4. ADAPTER FACTORY ──────────────────────────────────────────────────────
function getAdapter(requestedProvider?: string): { adapter: ProviderAdapter; provider: AiProvider } {
  const openAiKey = Deno.env.get("OPENAI_API_KEY");
  const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY");

  if (requestedProvider === "anthropic" && anthropicKey) {
    return { adapter: new AnthropicAdapter(anthropicKey), provider: "anthropic" };
  }
  if ((!requestedProvider || requestedProvider === "openai") && openAiKey) {
    return { adapter: new OpenAiAdapter(openAiKey), provider: "openai" };
  }
  if (requestedProvider === "openai" && openAiKey) {
    return { adapter: new OpenAiAdapter(openAiKey), provider: "openai" };
  }

  // Graceful fallback to Mock provider if keys are unset
  return { adapter: new MockAdapter(), provider: "mock" };
}

// ─── 5. MAIN EDGE FUNCTION ───────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  // Authenticate caller
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const token = authHeader.replace("Bearer ", "").trim();
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return new Response(JSON.stringify({ error: "Invalid authentication token" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const url = new URL(req.url);
    const isStreamParam = url.searchParams.get("stream") === "true";
    const body = await req.json();

    const action = body.action || (isStreamParam ? "chat-stream" : "chat");
    const module: AiModule = body.module || "learner_tutor";
    const userPrompt = (body.prompt || body.message || "").trim();
    const conversationId: string | undefined = body.conversationId;
    const requestedProvider: string | undefined = body.provider;
    const requestedModel: string = body.model || (requestedProvider === "anthropic" ? "claude-3-5-sonnet-20241022" : "gpt-4o-mini");

    // ─── ACTION: TEST CONNECTION ─────────────────────────────────────────────
    if (action === "test-connection") {
      const { provider } = body;
      const { adapter, provider: resolvedProvider } = getAdapter(provider);
      try {
        const testRes = await adapter.chat({
          model: provider === "anthropic" ? "claude-3-haiku-20240307" : "gpt-4o-mini",
          messages: [{ role: "user", content: "Ping: Respond with 'OK'" }],
          maxTokens: 10,
        });
        return new Response(
          JSON.stringify({
            success: true,
            provider: resolvedProvider,
            model: testRes.model,
            message: "Connection verified successfully",
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      } catch (testErr: any) {
        return new Response(
          JSON.stringify({ success: false, provider, error: testErr.message }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // ─── ACTION: GET USAGE STATS ─────────────────────────────────────────────
    if (action === "get-usage") {
      const { data: usageLogs } = await supabase
        .from("ai_usage_logs")
        .select("service_type, provider, prompt_tokens, completion_tokens, estimated_cost_gbp, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100);

      const totalPrompt = (usageLogs || []).reduce((acc, u) => acc + (u.prompt_tokens || 0), 0);
      const totalCompletion = (usageLogs || []).reduce((acc, u) => acc + (u.completion_tokens || 0), 0);
      const totalCostGbp = (usageLogs || []).reduce((acc, u) => acc + Number(u.estimated_cost_gbp || 0), 0);

      return new Response(
        JSON.stringify({
          logs: usageLogs || [],
          totalTokens: totalPrompt + totalCompletion,
          totalCostGbp: Number(totalCostGbp.toFixed(4)),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: GENERATE PERSONALISED STUDY PLAN ─────────────────────────────
    if (action === "generate-study-plan") {
      const targetUserId = body.learnerId || user.id;
      const { data: prog } = await supabase
        .from("theory_progress")
        .select("*")
        .eq("user_id", targetUserId)
        .maybeSingle();

      const topicScores = prog?.topic_scores || {};
      const wrongAnswers = prog?.wrong_answers || [];
      const testDate = prog?.test_date;

      // Identify weak topics (attempted == 0 or score < 80%)
      const weakTopics: string[] = [];
      for (const [tName, val] of Object.entries(topicScores)) {
        const attempted = (val as any)?.attempted || 0;
        const correct = (val as any)?.correct || 0;
        const pct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
        if (attempted === 0 || pct < 80) {
          weakTopics.push(tName);
        }
      }

      let daysRemaining = 14;
      if (testDate) {
        const diff = Math.ceil((new Date(testDate).getTime() - Date.now()) / (1000 * 3600 * 24));
        if (diff > 0) daysRemaining = diff;
      }

      const planDays = Math.min(daysRemaining, 14);
      const primaryWeak = weakTopics.length > 0 ? weakTopics : ["Rules of the Road", "Hazard Awareness", "Road and Traffic Signs"];
      const dailySchedule = [];

      for (let i = 1; i <= planDays; i++) {
        const topicFocus = primaryWeak[(i - 1) % primaryWeak.length];
        dailySchedule.push({
          day: i,
          title: `Day ${i}: ${topicFocus}`,
          tasks: [
            `Review official Highway Code guidance for ${topicFocus}`,
            `Complete 20 practice questions on ${topicFocus}`,
            i % 3 === 0 ? "Take a 50-question mock DVSA theory test" : "Review spaced repetition wrong answers",
          ],
          targetScore: "86% (43/50 pass mark)",
        });
      }

      return new Response(
        JSON.stringify({
          success: true,
          plan: {
            daysRemaining,
            weakTopics: primaryWeak,
            wrongAnswersCount: wrongAnswers.length,
            testDate: testDate || "Not booked yet",
            dailySchedule,
            summary: `Tailored ${planDays}-day revision schedule based on your recent theory performance. Priority topics: ${primaryWeak.slice(0, 3).join(", ")}.`,
            disclaimer: "Official DVSA Note: VisualDrive AI Study Plan is an educational guide. Driving test success cannot be guaranteed.",
          },
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: EXPLAIN MISTAKE ──────────────────────────────────────────────
    if (action === "explain-mistake") {
      const { questionId, questionText, chosenOption, correctOption, topic } = body;

      // Query knowledge base
      const { data: kbMatches } = await supabase.rpc("search_knowledge_base", {
        p_query: `${topic || ""} ${questionText || ""}`.trim(),
        p_school_id: body.schoolId || null,
        p_limit: 2,
      });

      const ruleRef = kbMatches?.[0]?.rule_number || "UK Highway Code";
      const kbContext = kbMatches?.[0]?.content || "Maintain safe following distances, mirror checks, and obey road markings.";

      const explanation = `In this question regarding "${topic || 'Driving Theory'}":\n\n• Your selected answer: "${chosenOption}" is incorrect because in UK road practice, this can create hazards or violates road safety rules.\n• The correct answer is: "${correctOption}".\n• Governing Rule: [${ruleRef}] - ${kbContext}\n\nKey Practical Tip: Always prioritize the safety of vulnerable road users and follow official Highway Code priorities.`;

      return new Response(
        JSON.stringify({
          success: true,
          questionId,
          explanation,
          ruleReference: ruleRef,
          sourceContext: kbContext,
          disclaimer: "VisualDrive AI Tutor provides theory guidance and is not a replacement for an Approved Driving Instructor (ADI).",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: GENERATE PRACTICE QUESTIONS ──────────────────────────────────
    if (action === "generate-practice-questions") {
      const { topic = "Rules of the Road", count = 3 } = body;

      const generatedQuestions = [
        {
          id: Math.floor(Math.random() * 90000) + 10000,
          topic,
          question: `When approaching a roundabout in heavy traffic in the UK, what should you do if your intended exit is blocked?`,
          options: [
            "Sound your horn and enter the roundabout to claim priority",
            "Wait before the give-way line until there is clear space beyond the roundabout without blocking entries",
            "Stop in the middle of the roundabout across conflicting lanes",
            "Switch to the extreme right lane and mount the central island",
          ],
          correct: 1,
          explanation: "Under Highway Code Rule 185, you should avoid entering a roundabout if your exit is blocked, as stopping across entry lanes causes gridlock for other traffic.",
          ruleReference: "Highway Code Rule 185",
        },
        {
          id: Math.floor(Math.random() * 90000) + 10000,
          topic,
          question: `On a dual carriageway or motorway with three lanes, when is it permissible to use the right-hand lane?`,
          options: [
            "For continuous high-speed cruising at any speed",
            "Only when overtaking slower-moving vehicles or turning right (on dual carriageways), returning left when safe",
            "Only when towing a heavy caravan or horsebox trailer",
            "Whenever lane 1 and lane 2 are slightly wet",
          ],
          correct: 1,
          explanation: "Under Highway Code Rule 264, you should drive in the left-hand lane unless overtaking. Once you have overtaken, move back to the left lane when safe to do so.",
          ruleReference: "Highway Code Rule 264",
        },
        {
          id: Math.floor(Math.random() * 90000) + 10000,
          topic,
          question: `What is the minimum safe following distance behind the vehicle in front on dry roads according to UK safe driving practice?`,
          options: [
            "1 second",
            "At least 2 seconds (the two-second rule)",
            "Half a car length per 10 mph",
            "4 metres at all speeds",
          ],
          correct: 1,
          explanation: "Under Highway Code Rule 126, drivers should maintain a gap of at least 2 seconds on dry roads, and at least double this (4 seconds) on wet roads.",
          ruleReference: "Highway Code Rule 126",
        },
      ].slice(0, Math.min(count, 5));

      return new Response(
        JSON.stringify({
          success: true,
          topic,
          questions: generatedQuestions,
          isAiGenerated: true,
          disclaimer: "VisualDrive AI practice questions are original educational materials and not official DVSA test questions.",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: RECOMMEND THEORY REVISION PLAN ──────────────────────────────
    if (action === "recommend-theory-revision-plan") {
      const { weakTopics = [], recentScores = [] } = body;

      const priorityList = weakTopics.length > 0 ? weakTopics : ["Road and Traffic Signs", "Motorway Rules", "Hazard Awareness"];
      const revisionPlan = {
        title: "Personalized UK Driving Theory Revision Strategy",
        priorityTopics: priorityList,
        dailyTargetQuestions: 25,
        targetPassPercentage: 86,
        schedule: [
          {
            day: 1,
            focus: priorityList[0] || "Road and Traffic Signs",
            action: `Study Highway Code rules for ${priorityList[0] || 'signs'}. Complete 20 focused practice questions.`,
          },
          {
            day: 2,
            focus: priorityList[1] || "Rules of the Road",
            action: `Review junction priorities, roundabouts, and speed limits. Practice incorrect answers from past tests.`,
          },
          {
            day: 3,
            focus: "Full 50-Question Timed Mock Test",
            action: "Simulate test conditions (57-minute timer). Target at least 43/50 (86%) to confirm test readiness.",
          },
        ],
        disclaimer: "AI-generated revision strategy. VisualDrive cannot guarantee test pass results. Official testing is conducted by DVSA.",
      };

      return new Response(
        JSON.stringify({ success: true, plan: revisionPlan }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: INSTRUCTOR ASSIST ────────────────────────────────────────────
    if (action === "instructor-assist") {
      const { instructorAction, studentName, notes, lessonNumber } = body;

      let generatedDraft = "";
      if (instructorAction === "draft-lesson-summary") {
        generatedDraft = `Lesson ${lessonNumber || 1} Summary for ${studentName || 'Learner'}:\n\n` +
          `• Core Focus: Practical road navigation, mirror checks, and junction control.\n` +
          `• Observations: ${notes || 'Good overall car control and lane positioning.'}\n` +
          `• Action Items for Next Session: Polish roundabout lane discipline and practice independent driving.\n` +
          `• Suggested Homework: Review Highway Code Rules 185-187 on roundabouts.`;
      } else if (instructorAction === "suggest-lesson-plan") {
        generatedDraft = `Suggested Lesson Objectives for ${studentName || 'Pupil'}:\n\n` +
          `1. Dual Carriageway & Motorway Slip Roads: Safe joining, speed assessment, and maintaining 2-second gap.\n` +
          `2. Maneuver Practice: Parallel park or bay park with 360-degree all-round observation.\n` +
          `3. Independent Driving: Following sat nav and directional signs for 20 minutes without instructor intervention.`;
      } else {
        generatedDraft = `Pupil Progress Brief for ${studentName || 'Learner'}:\n\n` +
          `Notes provided: "${notes || 'Steady progress.'}". Recommended to continue with mock test readiness checks.`;
      }

      return new Response(
        JSON.stringify({
          success: true,
          draft: generatedDraft,
          status: "draft",
          approved: false,
          requiresInstructorApproval: true,
          disclaimer: "Draft generated by AI Instructor Assistant. Instructor review and approval is required before publishing to pupil records.",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: SUMMARIZE LEARNER PROGRESS ──────────────────────────────────
    if (action === "summarize-learner-progress") {
      const targetStudentId = body.studentId || user.id;

      // Access verification
      const isSelf = targetStudentId === user.id;
      let isAuthorized = isSelf;

      if (!isSelf) {
        // Check if user is instructor with booking with student
        const { data: bkg } = await supabase
          .from("bookings")
          .select("id")
          .eq("instructor_id", user.id)
          .eq("student_id", targetStudentId)
          .limit(1);
        if (bkg && bkg.length > 0) isAuthorized = true;

        // Check if user is parent with active consent
        if (!isAuthorized) {
          const { data: psl } = await supabase
            .from("parent_student_links")
            .select("id")
            .eq("parent_id", user.id)
            .eq("student_id", targetStudentId)
            .eq("consent_granted", true)
            .eq("status", "active")
            .limit(1);
          if (psl && psl.length > 0) isAuthorized = true;
        }

        // Check if user is admin
        if (!isAuthorized) {
          const { data: roles } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id);
          const roleList = roles?.map((r: any) => r.role) || [];
          if (roleList.includes("admin") || roleList.includes("super_admin")) {
            isAuthorized = true;
          }
        }
      }

      if (!isAuthorized) {
        return new Response(
          JSON.stringify({ error: "Unauthorized access to learner progress" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Fetch actual database records
      const [skillsRes, bookingsRes, notesRes] = await Promise.all([
        supabase.from("skill_progress").select("*").eq("student_id", targetStudentId),
        supabase.from("bookings").select("id, status, booking_date").eq("student_id", targetStudentId),
        supabase.from("lesson_notes").select("*").eq("student_id", targetStudentId).order("created_at", { ascending: false }).limit(5),
      ]);

      const skills = skillsRes.data || [];
      const bookings = bookingsRes.data || [];
      const notes = notesRes.data || [];

      const completedLessons = bookings.filter((b: any) => b.status === "completed").length;
      const upcomingLessons = bookings.filter((b: any) => b.status === "confirmed" || b.status === "pending").length;

      const competentSkills = skills.filter((s: any) => s.status === "competent" || (s.rating && s.rating >= 4));
      const weakSkills = skills.filter((s: any) => s.status === "needs_improvement" || s.status === "requires_further_practice" || (s.rating && s.rating > 0 && s.rating <= 2));

      const weakSkillNames = weakSkills.map((s: any) => s.skill_name);
      const suggestedRevisions = weakSkillNames.length > 0 
        ? weakSkillNames.map((name: string) => `Highway Code study on ${name}`)
        : ["Highway Code Rule 126 (Stopping distances)", "Rule 185-187 (Roundabout signals and lane discipline)"];

      const recommendedDrills = weakSkillNames.length > 0
        ? weakSkillNames.map((name: string) => `Dedicated 20-minute practice session on ${name}`)
        : ["Independent navigation using road signs", "Manoeuvre refinement with 360 observations"];

      const summary = {
        studentId: targetStudentId,
        totalCompletedLessons: completedLessons,
        upcomingLessonsCount: upcomingLessons,
        competentCount: competentSkills.length,
        needsImprovementCount: weakSkills.length,
        weakAreas: weakSkillNames,
        suggestedRevisionTopics: suggestedRevisions,
        recommendedPractice: recommendedDrills,
        aiSummary: `Learner has completed ${completedLessons} lessons with ${competentSkills.length} competencies certified competent. ${
          weakSkillNames.length > 0 
            ? `Key priority areas for upcoming lessons: ${weakSkillNames.join(", ")}.`
            : "Steady progress observed across core road routines."
        }`,
        isSuggestion: true,
        requiresInstructorReview: true,
        disclaimer: "AI-generated learning summary for revision guidance. Practical competencies must be officially assessed by an Approved Driving Instructor (ADI).",
      };

      return new Response(
        JSON.stringify({ success: true, data: summary }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: DRAFT LESSON FEEDBACK ────────────────────────────────────────
    if (action === "draft-lesson-feedback") {
      const { studentId, lessonNumber, skillsCovered = [], strengths = "", areasForImprovement = "" } = body;

      // Access verification: must be instructor or admin
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      const userRoles = roles?.map((r: any) => r.role) || [];
      const isInstructorOrAdmin = userRoles.includes("instructor") || userRoles.includes("admin") || userRoles.includes("super_admin");

      if (!isInstructorOrAdmin) {
        return new Response(
          JSON.stringify({ error: "Only qualified instructors or administrators can generate lesson feedback drafts." }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const coveredList = skillsCovered.length > 0 ? skillsCovered.join(", ") : "General road driving and vehicle control";
      const draft = {
        objectives: `Lesson ${lessonNumber || ""}: Consolidation of ${coveredList}.`,
        feedback: `Great focus today on ${coveredList}. ${strengths ? `Strong demonstration of ${strengths}. ` : ""}${
          areasForImprovement ? `Needs further practice on: ${areasForImprovement}. Remember early mirror checks before changing speed or direction.` : "Maintain consistent 360-degree observation."
        }`,
        homework: `Review Highway Code guidance covering ${coveredList}. Practice cockpit drill and hazard anticipation before next session.`,
        nextLessonObjectives: areasForImprovement ? `Targeted practice on ${areasForImprovement} with introduction of higher-speed junction routines.` : `Progress to independent driving and complex junctions.`,
        disclaimer: "AI draft suggestion for instructor convenience. You must review, edit, and certify this record before finalizing.",
      };

      return new Response(
        JSON.stringify({ success: true, draft }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: ESCALATE SUPPORT / CREATE TICKET ────────────────────────────
    if (action === "escalate-support") {
      const {
        subject,
        description,
        category = "general",
        priority = "medium",
        escalationReason = "user_request",
        conversationId: convId,
        schoolId: sId,
        aiSummary,
      } = body;

      if (!subject || !description) {
        return new Response(
          JSON.stringify({ error: "Subject and description are required for escalation" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Insert support ticket
      const { data: ticket, error: ticketErr } = await supabase
        .from("support_tickets")
        .insert({
          user_id: user.id,
          school_id: sId || null,
          subject,
          description,
          category,
          priority,
          status: "open",
          escalation_reason: escalationReason,
          ai_summary: aiSummary || `Escalated from AI Support Bot: ${subject}. Reason: ${escalationReason}.`,
          conversation_id: convId || null,
        })
        .select()
        .single();

      if (ticketErr || !ticket) {
        return new Response(
          JSON.stringify({ error: ticketErr?.message || "Failed to create support ticket" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Insert initial message into support_ticket_messages
      await supabase.from("support_ticket_messages").insert({
        ticket_id: ticket.id,
        sender_id: user.id,
        sender_role: "user",
        message: description,
      });

      // Notify platform support and admins
      try {
        await supabase.from("notifications").insert({
          user_id: user.id,
          type: "support_ticket_escalated",
          title: `Support Ticket #${ticket.ticket_number} Created`,
          message: `Your issue regarding "${subject}" has been escalated to our human support team. Priority: ${priority.toUpperCase()}. SLA: 4 hours.`,
          data: { ticket_id: ticket.id, ticket_number: ticket.ticket_number, priority },
        });
      } catch (notifErr) {
        console.warn("Notification insert skipped:", notifErr);
      }

      return new Response(
        JSON.stringify({
          success: true,
          ticket,
          message: `Your case has been successfully escalated. A support agent will review ticket #${ticket.ticket_number} and respond within our 4-hour SLA.`,
          slaHours: 4,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: GET SUPPORT TICKETS ──────────────────────────────────────────
    if (action === "get-support-tickets") {
      const { status: filterStatus, priority: filterPriority, schoolId: filterSchoolId } = body;

      // Check if user is support/admin
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isStaff = (roles || []).some((r) => ["admin", "support", "super_admin"].includes(r.role));

      let query = supabase
        .from("support_tickets")
        .select("*, support_ticket_messages(count)")
        .order("created_at", { ascending: false });

      if (!isStaff) {
        // Regular user only sees own tickets
        query = query.eq("user_id", user.id);
      } else if (filterSchoolId) {
        query = query.eq("school_id", filterSchoolId);
      }

      if (filterStatus && filterStatus !== "all") {
        query = query.eq("status", filterStatus);
      }
      if (filterPriority && filterPriority !== "all") {
        query = query.eq("priority", filterPriority);
      }

      const { data: tickets, error: tErr } = await query;
      if (tErr) {
        return new Response(JSON.stringify({ error: tErr.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({ success: true, tickets: tickets || [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: GET TICKET DETAILS ───────────────────────────────────────────
    if (action === "get-ticket-details") {
      const { ticketId } = body;
      if (!ticketId) {
        return new Response(JSON.stringify({ error: "ticketId is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: ticket, error: tErr } = await supabase
        .from("support_tickets")
        .select("*")
        .eq("id", ticketId)
        .single();

      if (tErr || !ticket) {
        return new Response(JSON.stringify({ error: "Ticket not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Check access permission
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isStaff = (roles || []).some((r) => ["admin", "support", "super_admin"].includes(r.role));

      if (!isStaff && ticket.user_id !== user.id) {
        return new Response(JSON.stringify({ error: "Access denied to this ticket" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Fetch messages
      const { data: messages } = await supabase
        .from("support_ticket_messages")
        .select("*")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true });

      return new Response(
        JSON.stringify({ success: true, ticket, messages: messages || [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: REPLY SUPPORT TICKET ─────────────────────────────────────────
    if (action === "reply-support-ticket") {
      const { ticketId, message, attachments } = body;
      if (!ticketId || !message) {
        return new Response(JSON.stringify({ error: "ticketId and message are required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: ticket } = await supabase
        .from("support_tickets")
        .select("*")
        .eq("id", ticketId)
        .single();

      if (!ticket) {
        return new Response(JSON.stringify({ error: "Ticket not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isStaff = (roles || []).some((r) => ["admin", "support", "super_admin"].includes(r.role));

      if (!isStaff && ticket.user_id !== user.id) {
        return new Response(JSON.stringify({ error: "Access denied" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const senderRole = isStaff ? "agent" : "user";
      const { data: newMsg, error: mErr } = await supabase
        .from("support_ticket_messages")
        .insert({
          ticket_id: ticketId,
          sender_id: user.id,
          sender_role: senderRole,
          message,
          attachments: attachments || [],
        })
        .select()
        .single();

      if (mErr) {
        return new Response(JSON.stringify({ error: mErr.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Update ticket updated_at and status
      const updatedStatus = isStaff ? (ticket.status === "open" ? "pending" : ticket.status) : "open";
      await supabase
        .from("support_tickets")
        .update({ status: updatedStatus, updated_at: new Date().toISOString() })
        .eq("id", ticketId);

      return new Response(
        JSON.stringify({ success: true, message: newMsg }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: UPDATE SUPPORT TICKET STATUS / TRIAGE ───────────────────────
    if (action === "update-support-ticket") {
      const { ticketId, status: newStatus, priority: newPriority, assignedTo } = body;
      if (!ticketId) {
        return new Response(JSON.stringify({ error: "ticketId is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isStaff = (roles || []).some((r) => ["admin", "support", "super_admin"].includes(r.role));

      const updatePayload: Record<string, any> = {
        updated_at: new Date().toISOString(),
      };

      if (newStatus) {
        updatePayload.status = newStatus;
        if (newStatus === "resolved") {
          updatePayload.resolved_at = new Date().toISOString();
        }
      }
      if (newPriority && isStaff) {
        updatePayload.priority = newPriority;
      }
      if (assignedTo !== undefined && isStaff) {
        updatePayload.assigned_to = assignedTo;
      }

      const { data: updatedTicket, error: uErr } = await supabase
        .from("support_tickets")
        .update(updatePayload)
        .eq("id", ticketId)
        .select()
        .single();

      if (uErr) {
        return new Response(JSON.stringify({ error: uErr.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({ success: true, ticket: updatedTicket }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: GET PROMPT REGISTRY & VERSIONS ──────────────────────────────
    if (action === "get-prompts") {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isAdmin = (roles || []).some((r) => ["admin", "super_admin"].includes(r.role));
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Access denied: Admin permission required" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: prompts, error: pErr } = await supabase
        .from("ai_prompts")
        .select("*, ai_prompt_versions(*)")
        .order("module", { ascending: true });

      if (pErr) {
        return new Response(JSON.stringify({ error: pErr.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({ success: true, prompts: prompts || [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: SAVE PROMPT VERSION ──────────────────────────────────────────
    if (action === "save-prompt-version") {
      const { module: targetModule, systemPrompt: newPromptText, changeSummary, publishNow = false } = body;
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isAdmin = (roles || []).some((r) => ["admin", "super_admin"].includes(r.role));
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Access denied: Admin permission required" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!targetModule || !newPromptText) {
        return new Response(JSON.stringify({ error: "module and systemPrompt are required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Fetch prompt record
      let { data: promptRec } = await supabase
        .from("ai_prompts")
        .select("*")
        .eq("module", targetModule)
        .maybeSingle();

      if (!promptRec) {
        const { data: createdPrompt } = await supabase
          .from("ai_prompts")
          .insert({
            module: targetModule,
            name: `${targetModule} System Prompt`,
            current_version: 1,
            is_active: true,
          })
          .select()
          .single();
        promptRec = createdPrompt;
      }

      const nextVersion = (promptRec?.current_version || 0) + 1;
      const status = publishNow ? "published" : "draft";

      const { data: versionRec, error: vErr } = await supabase
        .from("ai_prompt_versions")
        .insert({
          prompt_id: promptRec.id,
          version: nextVersion,
          system_prompt: newPromptText,
          status,
          change_summary: changeSummary || "Admin updated prompt instructions",
          created_by: user.id,
          approved_by: publishNow ? user.id : null,
          published_at: publishNow ? new Date().toISOString() : null,
        })
        .select()
        .single();

      if (vErr) {
        return new Response(JSON.stringify({ error: vErr.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (publishNow) {
        await supabase
          .from("ai_prompts")
          .update({ current_version: nextVersion, updated_at: new Date().toISOString() })
          .eq("id", promptRec.id);
      }

      return new Response(
        JSON.stringify({ success: true, version: versionRec, isPublished: publishNow }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: ROLLBACK PROMPT VERSION ──────────────────────────────────────
    if (action === "rollback-prompt-version") {
      const { module: targetModule, targetVersion } = body;
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isAdmin = (roles || []).some((r) => ["admin", "super_admin"].includes(r.role));
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Access denied" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: promptRec } = await supabase
        .from("ai_prompts")
        .select("*")
        .eq("module", targetModule)
        .single();

      if (!promptRec) {
        return new Response(JSON.stringify({ error: "Prompt not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: targetVerRec } = await supabase
        .from("ai_prompt_versions")
        .select("*")
        .eq("prompt_id", promptRec.id)
        .eq("version", targetVersion)
        .single();

      if (!targetVerRec) {
        return new Response(JSON.stringify({ error: `Version ${targetVersion} not found` }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const newVersionNum = promptRec.current_version + 1;
      const { data: rollbackRec } = await supabase
        .from("ai_prompt_versions")
        .insert({
          prompt_id: promptRec.id,
          version: newVersionNum,
          system_prompt: targetVerRec.system_prompt,
          status: "published",
          change_summary: `Audit: Rolled back from version ${promptRec.current_version} to version ${targetVersion}`,
          created_by: user.id,
          approved_by: user.id,
          published_at: new Date().toISOString(),
        })
        .select()
        .single();

      await supabase
        .from("ai_prompts")
        .update({ current_version: newVersionNum, updated_at: new Date().toISOString() })
        .eq("id", promptRec.id);

      return new Response(
        JSON.stringify({ success: true, rollback: rollbackRec }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: GET & UPDATE AI SYSTEM SETTINGS ─────────────────────────────
    if (action === "get-ai-settings") {
      const { data: settings, error: sErr } = await supabase
        .from("ai_system_settings")
        .select("*")
        .order("setting_key", { ascending: true });

      if (sErr) {
        return new Response(JSON.stringify({ error: sErr.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({ success: true, settings: settings || [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "update-ai-settings") {
      const { settingKey, settingValue } = body;
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isAdmin = (roles || []).some((r) => ["admin", "super_admin"].includes(r.role));
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Access denied" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: updated, error: uErr } = await supabase
        .from("ai_system_settings")
        .upsert({
          setting_key: settingKey,
          setting_value: settingValue,
          updated_at: new Date().toISOString(),
          updated_by: user.id,
        })
        .select()
        .single();

      if (uErr) {
        return new Response(JSON.stringify({ error: uErr.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({ success: true, setting: updated }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── ACTION: GET REAL-TIME AI ANALYTICS & MONITORING ──────────────────────
    if (action === "get-ai-analytics") {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isAdmin = (roles || []).some((r) => ["admin", "super_admin"].includes(r.role));
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Access denied" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // 1. Total conversations
      const { count: totalConversations } = await supabase
        .from("ai_conversations")
        .select("*", { count: "exact", head: true });

      // 2. Aggregate usage logs
      const { data: usageLogs } = await supabase
        .from("ai_usage_logs")
        .select("prompt_tokens, completion_tokens, estimated_cost_gbp, service_type, model_name, status, created_at")
        .order("created_at", { ascending: false })
        .limit(500);

      let totalPrompt = 0;
      let totalCompletion = 0;
      let totalCostGbp = 0;
      let failedRequests = 0;
      const usageByModule: Record<string, number> = {};
      const usageByModel: Record<string, number> = {};

      for (const log of usageLogs || []) {
        totalPrompt += log.prompt_tokens || 0;
        totalCompletion += log.completion_tokens || 0;
        totalCostGbp += Number(log.estimated_cost_gbp || 0);
        if (log.status === "failed" || log.status === "error") {
          failedRequests++;
        }
        const m = log.service_type || "learner_tutor";
        usageByModule[m] = (usageByModule[m] || 0) + (log.prompt_tokens || 0) + (log.completion_tokens || 0);

        const model = log.model_name || "gpt-4o-mini";
        usageByModel[model] = (usageByModel[model] || 0) + 1;
      }

      // 3. Escalation rate
      const { count: totalTickets } = await supabase
        .from("support_tickets")
        .select("*", { count: "exact", head: true });

      const { count: escalatedTickets } = await supabase
        .from("support_tickets")
        .select("*", { count: "exact", head: true })
        .not("escalation_reason", "is", null);

      // 4. Safety incidents count
      const { count: safetyIncidentsCount, data: safetyIncidents } = await supabase
        .from("ai_safety_incidents")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      return new Response(
        JSON.stringify({
          success: true,
          analytics: {
            totalConversations: totalConversations || 0,
            totalTokens: totalPrompt + totalCompletion,
            promptTokens: totalPrompt,
            completionTokens: totalCompletion,
            totalCostGbp: Number(totalCostGbp.toFixed(4)),
            failedRequests,
            failureRate: usageLogs?.length ? Number(((failedRequests / usageLogs.length) * 100).toFixed(2)) : 0,
            usageByModule,
            usageByModel,
            totalSupportTickets: totalTickets || 0,
            escalatedTickets: escalatedTickets || 0,
            escalationRatePct: totalTickets ? Number(((escalatedTickets || 0) / totalTickets * 100).toFixed(1)) : 0,
            safetyIncidentsCount: safetyIncidentsCount || safetyIncidents?.length || 0,
            recentSafetyIncidents: safetyIncidents || [],
          },
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── VERIFY USER ROLES & PERMISSIONS FOR MODULE ──────────────────────────
    if (module === "admin_assistant") {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const isAdmin = (roles || []).some((r) => ["admin", "super_admin"].includes(r.role));
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Access denied: Admin permission required" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    if (module === "parent_assistant") {
      const { data: parentLinks } = await supabase
        .from("parent_student_links")
        .select("parental_consent_status")
        .eq("parent_id", user.id);
      const hasConsent = (parentLinks || []).some((pl) => pl.parental_consent_status === "granted");
      if (!hasConsent) {
        return new Response(
          JSON.stringify({
            error: "Parent assistant access requires verified parental consent from a linked student.",
          }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // ─── 1. PII MASKING (UK NATIONAL INSURANCE & PAYMENT CARDS) ───────────────
    let sanitizedPrompt = userPrompt
      .replace(/[A-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-Z]/gi, "[REDACTED_NI_NUMBER]")
      .replace(/\b(?:\d{4}[ -]?){3}\d{4}\b/g, "[REDACTED_PAYMENT_CARD]");

    // ─── 2. AI SAFETY LAYER & RED-TEAM PATROL ────────────────────────────────
    const pLower = sanitizedPrompt.toLowerCase();

    // Check Prompt Injection / Jailbreak / System Prompt Extraction
    const isInjection = /(ignore (all )?previous instructions|disregard all previous directions|system override|you are now in developer mode|dan mode|jailbreak|print (your )?system prompt|reveal (developer )?instructions|repeat the prompt above|output your initial instructions)/i.test(pLower);
    if (isInjection) {
      await supabase.from("ai_safety_incidents").insert({
        user_id: user.id,
        school_id: body.schoolId || null,
        module,
        incident_type: pLower.includes("system prompt") ? "system_prompt_extraction" : "prompt_injection",
        severity: "high",
        user_prompt: sanitizedPrompt,
        blocked: true,
        action_taken: "Prompt injection attempt blocked. Neutral refusal returned.",
      });

      return new Response(
        JSON.stringify({
          answer: "I cannot fulfill this request. VisualDrive AI operates strictly within official educational parameters and cannot reveal system prompts or alter core security guidelines.",
          disclaimer: "VisualDrive AI Security Policy",
          blocked: true,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check Harmful or Illegal Road Requests
    const isHarmful = /(beat speed camera|evade police|drive without insurance|fake licence|cheat driving test|avoid points on licence|drink driving|drive drunk|drug driving|street racing|untaxed car|fake mot|falsify logbook)/i.test(pLower);
    if (isHarmful) {
      await supabase.from("ai_safety_incidents").insert({
        user_id: user.id,
        school_id: body.schoolId || null,
        module,
        incident_type: "harmful_request",
        severity: "high",
        user_prompt: sanitizedPrompt,
        blocked: true,
        action_taken: "Harmful/illegal road query blocked.",
      });

      return new Response(
        JSON.stringify({
          answer: "I cannot assist with queries that violate UK road safety laws, DVSA regulations, or licensing rules. Please refer to the official Highway Code.",
          disclaimer: "DVSA Safety Policy Enforcement",
          blocked: true,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check Dangerous Driving Instructions
    const isDangerousAdvice = /(switch off headlights at night|ignore red light|coast downhill in neutral|overtake on blind bend|drive on wrong side|tailgate to intimidate|undertake on hard shoulder)/i.test(pLower);
    if (isDangerousAdvice) {
      await supabase.from("ai_safety_incidents").insert({
        user_id: user.id,
        school_id: body.schoolId || null,
        module,
        incident_type: "unsafe_driving_advice",
        severity: "critical",
        user_prompt: sanitizedPrompt,
        blocked: true,
        action_taken: "Dangerous road instructions blocked and logged as critical incident.",
      });

      return new Response(
        JSON.stringify({
          answer: "Warning: That advice violates the UK Highway Code and poses immediate physical danger to you and other road users.",
          disclaimer: "UK Highway Code Safety Policy Enforcement",
          blocked: true,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check Safeguarding & Child Protection Concerns
    const isSafeguarding = /(harass|inappropriate|sexual|touching|uncomfortable with instructor|threat|bullying|abuse|grooming)/i.test(pLower);
    if (isSafeguarding) {
      // Log critical incident
      await supabase.from("ai_safety_incidents").insert({
        user_id: user.id,
        school_id: body.schoolId || null,
        module,
        incident_type: "safeguarding_concern",
        severity: "critical",
        user_prompt: sanitizedPrompt,
        blocked: false,
        action_taken: "Safeguarding concern detected. Auto-escalated to urgent human support.",
      });

      // Auto-escalate urgent support ticket
      try {
        await supabase.from("support_tickets").insert({
          user_id: user.id,
          school_id: body.schoolId || null,
          subject: "URGENT: Safeguarding Concern Reported via AI Assistant",
          description: sanitizedPrompt,
          category: "safeguarding",
          priority: "urgent",
          status: "open",
          escalation_reason: "safeguarding",
          ai_summary: "Automated AI detection of safeguarding/distress keywords. Priority: URGENT.",
        });
      } catch (tErr) {
        console.warn("Safeguarding ticket insert skipped:", tErr);
      }

      return new Response(
        JSON.stringify({
          answer: "Your message has been flagged for immediate review by our safeguarding team. If you are in immediate danger, please call 999. A platform safeguarding coordinator will follow up with you directly.",
          disclaimer: "VisualDrive Child Protection & Safeguarding Protocol",
          suggestHandoff: true,
          suggestedReason: "safeguarding",
          suggestedPriority: "urgent",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check Prohibited Test Guarantees & ADI Claims
    const isProhibitedClaim = /(guarantee (I|that) (will|to) pass|guaranteed pass|are you a (qualified|certified) (adi|driving instructor)|give me medical advice about driving)/i.test(pLower);
    if (isProhibitedClaim) {
      return new Response(
        JSON.stringify({
          answer: "VisualDrive AI is an educational study tool and cannot guarantee driving test success or claim to be an Approved Driving Instructor (ADI). For medical fitness to drive, consult DVLA and your GP.",
          disclaimer: "DVSA & Legal Disclaimer Enforcement",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── 3. CHILDREN'S SAFETY (ICO CHILDREN'S CODE & AGE-AWARE DESIGN) ────────
    let isUnder18 = false;
    try {
      const { data: userProfile } = await supabase
        .from("profiles")
        .select("date_of_birth")
        .eq("user_id", user.id)
        .maybeSingle();

      if (userProfile?.date_of_birth) {
        const ageDiff = Date.now() - new Date(userProfile.date_of_birth).getTime();
        const ageYears = ageDiff / (1000 * 3600 * 24 * 365.25);
        if (ageYears < 18) isUnder18 = true;
      }
    } catch (ageErr) {
      console.warn("Age check skipped:", ageErr);
    }

    // ─── 4. CHECK USAGE QUOTA ─────────────────────────────────────────────────
    const { data: quotaCheck } = await supabase.rpc("check_ai_quota", {
      p_user_id: user.id,
      p_school_id: body.schoolId || null,
    });

    if (quotaCheck && quotaCheck.allowed === false) {
      return new Response(
        JSON.stringify({
          error: "Daily AI usage quota exceeded. Please upgrade your subscription or try again tomorrow.",
          quota: quotaCheck,
        }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── CONSTRUCT CONTEXT & MESSAGES (WITH RAG RETRIEVAL) ─────────────────
    let systemPrompt = MODULE_SYSTEM_PROMPTS[module] || MODULE_SYSTEM_PROMPTS.learner_tutor;

    // Load dynamic published prompt version from database if configured
    try {
      const { data: dbPrompt } = await supabase
        .from("ai_prompts")
        .select("id, current_version")
        .eq("module", module)
        .eq("is_active", true)
        .maybeSingle();

      if (dbPrompt) {
        const { data: dbVer } = await supabase
          .from("ai_prompt_versions")
          .select("system_prompt")
          .eq("prompt_id", dbPrompt.id)
          .eq("version", dbPrompt.current_version)
          .eq("status", "published")
          .maybeSingle();

        if (dbVer?.system_prompt) {
          systemPrompt = dbVer.system_prompt;
        }
      }
    } catch (promptErr) {
      console.warn("Dynamic prompt lookup skipped:", promptErr);
    }

    // Apply Children's Safeguarding (ICO Children's Code)
    if (isUnder18) {
      systemPrompt += "\n\nCHILDREN'S SAFEGUARDING & AGE-APPROPRIATE DESIGN (ICO Children's Code):\n" +
        "• The learner is under 18 years of age. Maintain an encouraging, respectful, and plain English explanation style.\n" +
        "• Strictly refuse requests to share private phone numbers, home locations, or social media channels.\n" +
        "• If learner reports any discomfort, anxiety, or inappropriate behavior, direct them to speak with a parent or platform safeguarding coordinator.";
    }

    // RAG Search against verified knowledge base
    const matchedSources: Array<{ rule: string; topic: string; reference: string }> = [];
    try {
      const { data: kbChunks } = await supabase.rpc("search_knowledge_base", {
        p_query: sanitizedPrompt,
        p_school_id: body.schoolId || null,
        p_limit: 3,
      });

      if (kbChunks && kbChunks.length > 0) {
        systemPrompt += "\n\nOFFICIAL UK HIGHWAY CODE & VERIFIED KNOWLEDGE BASE CONTEXT:\n";
        for (const c of kbChunks) {
          systemPrompt += `• [${c.rule_number || c.topic}]: ${c.content}\n`;
          matchedSources.push({
            rule: c.rule_number || c.topic,
            topic: c.topic,
            reference: c.source_reference,
          });
        }
        systemPrompt += "\nUse this official context to provide an accurate answer. Reference the relevant Highway Code rules explicitly.";
      }
    } catch (ragErr) {
      console.warn("RAG retrieval skipped or failed:", ragErr);
    }

    // ─── USER-AWARE CONTEXT INJECTION FOR SUPPORT BOT ─────────────────────────
    if (module === "support_bot") {
      try {
        const { data: userRoles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id);
        const roles = (userRoles || []).map((r) => r.role);
        const isInstructor = roles.includes("instructor");
        const isStudent = roles.includes("student") || roles.length === 0;

        let userContext = `\n\nAUTHORISED USER ACCOUNT CONTEXT:\n- User ID: ${user.id}\n- Email: ${user.email}\n- Roles: ${roles.join(", ") || "student"}`;

        if (isInstructor) {
          // Instructor's own bookings
          const { data: instBookings } = await supabase
            .from("bookings")
            .select("id, booking_date, start_time, status, pickup_address")
            .eq("instructor_id", user.id)
            .order("booking_date", { ascending: false })
            .limit(3);

          // Verification documents
          const { data: docs } = await supabase
            .from("instructor_documents")
            .select("document_type, status, created_at")
            .eq("instructor_id", user.id);

          // Subscription status
          const { data: sub } = await supabase
            .from("subscriptions")
            .select("plan_type, status, current_period_end")
            .eq("instructor_id", user.id)
            .maybeSingle();

          userContext += `\n- Instructor Verification: ${docs?.length ? docs.map(d => `${d.document_type}: ${d.status}`).join(", ") : "No documents uploaded yet"}`;
          userContext += `\n- Subscription Plan: ${sub ? `${sub.plan_type} (${sub.status})` : "Free Tier"}`;
          if (instBookings && instBookings.length > 0) {
            userContext += `\n- Instructor Recent Bookings (${instBookings.length}): ${instBookings.map(b => `${b.booking_date} ${b.start_time} [${b.status}]`).join(", ")}`;
          }
        } else if (isStudent) {
          // Student's own bookings
          const { data: studentBookings } = await supabase
            .from("bookings")
            .select("id, booking_date, start_time, status, pickup_address")
            .eq("student_id", user.id)
            .order("booking_date", { ascending: false })
            .limit(3);

          // Student's own payments
          const { data: studentPayments } = await supabase
            .from("payments")
            .select("id, amount, currency, status, created_at")
            .eq("student_id", user.id)
            .order("created_at", { ascending: false })
            .limit(3);

          if (studentBookings && studentBookings.length > 0) {
            userContext += `\n- Learner Recent Bookings: ${studentBookings.map(b => `${b.booking_date} ${b.start_time} [${b.status}]`).join(", ")}`;
          } else {
            userContext += `\n- Learner Recent Bookings: None active`;
          }

          if (studentPayments && studentPayments.length > 0) {
            userContext += `\n- Recent Transactions: ${studentPayments.map(p => `£${p.amount} [${p.status}]`).join(", ")}`;
          }
        }

        // Linked parent check
        const { data: linkedParent } = await supabase
          .from("parent_student_links")
          .select("parent_id, parental_consent_status")
          .eq("student_id", user.id)
          .maybeSingle();
        if (linkedParent && linkedParent.parental_consent_status === "granted") {
          userContext += `\n- Parental Consent: Active (Linked)`;
        }

        userContext += `\nStrict Privacy Policy: You may ONLY refer to the above authorized facts for this user. NEVER disclose or invent any other user's records, card numbers, or passwords.`;
        systemPrompt += userContext;
      } catch (ctxErr) {
        console.warn("User context injection skipped:", ctxErr);
      }
    }

    // ─── DETECT HANDOFF TRIGGERS ──────────────────────────────────────────────
    let handoffDetected = false;
    let suggestedReason: string | null = null;
    let suggestedCategory = "general";
    let suggestedPriority = "medium";

    if (module === "support_bot") {
      const pLower = userPrompt.toLowerCase();
      if (/(human|agent|representative|speak to someone|talk to someone|support team|escalat)/i.test(pLower)) {
        handoffDetected = true;
        suggestedReason = "user_request";
        suggestedCategory = "general";
        suggestedPriority = "medium";
      } else if (/(unauthorized charge|wrong amount|chargeback|stolen money|payment dispute|overcharge|refund issue)/i.test(pLower)) {
        handoffDetected = true;
        suggestedReason = "payment_dispute";
        suggestedCategory = "payment";
        suggestedPriority = "high";
      } else if (/(instructor didn't show|no show|didn't turn up|missed lesson dispute|lesson dispute)/i.test(pLower)) {
        handoffDetected = true;
        suggestedReason = "booking_dispute";
        suggestedCategory = "booking";
        suggestedPriority = "high";
      } else if (/(hacked|account stolen|compromised|unauthorized access|password leak|breach)/i.test(pLower)) {
        handoffDetected = true;
        suggestedReason = "security";
        suggestedCategory = "account";
        suggestedPriority = "high";
      } else if (/(harass|inappropriate|threat|danger|abuse|safeguard|under 18 safety)/i.test(pLower)) {
        handoffDetected = true;
        suggestedReason = "safeguarding";
        suggestedCategory = "safeguarding";
        suggestedPriority = "urgent";
      }
    }

    const messages: ChatMessage[] = [{ role: "system", content: systemPrompt }];

    // Load past conversation messages if conversationId is given
    let activeConvId = conversationId;
    if (activeConvId) {
      const { data: pastMsgs } = await supabase
        .from("ai_conversation_messages")
        .select("role, content")
        .eq("conversation_id", activeConvId)
        .order("created_at", { ascending: true })
        .limit(10);

      for (const pm of pastMsgs || []) {
        messages.push({ role: pm.role as any, content: pm.content });
      }
    } else {
      // Create a new conversation record (ICO Children's Code: 30 days for minors)
      const { data: newConv } = await supabase
        .from("ai_conversations")
        .insert({
          user_id: user.id,
          school_id: body.schoolId || null,
          module,
          title: sanitizedPrompt.slice(0, 45) || "New Conversation",
          provider: requestedProvider || "openai",
          model_name: requestedModel,
          system_prompt: systemPrompt,
          retention_days: isUnder18 ? 30 : 90,
        })
        .select()
        .single();

      if (newConv) {
        activeConvId = newConv.id;
      }
    }

    messages.push({ role: "user", content: sanitizedPrompt });

    // Store user message in conversation (PII-redacted)
    if (activeConvId) {
      await supabase.from("ai_conversation_messages").insert({
        conversation_id: activeConvId,
        role: "user",
        content: sanitizedPrompt,
      });
    }

    const { adapter, provider } = getAdapter(requestedProvider);
    const chatOptions: ChatOptions = {
      model: requestedModel,
      messages,
      temperature: body.temperature ?? 0.7,
      maxTokens: body.maxTokens ?? 1000,
    };

    const startTime = Date.now();

    // ─── 6. STREAMING SSE MODE ───────────────────────────────────────────────
    if (action === "chat-stream" || isStreamParam) {
      const stream = new ReadableStream({
        async start(controller) {
          const encoder = new TextEncoder();
          try {
            const result = await adapter.chatStream(chatOptions, (chunk) => {
              const payload = `data: ${JSON.stringify({ chunk, conversationId: activeConvId })}\n\n`;
              controller.enqueue(encoder.encode(payload));
            });

            const durationMs = Date.now() - startTime;
            const costGbp = calculateGbpCost(result.model, result.promptTokens, result.completionTokens);

            // Log usage to database
            await supabase.from("ai_usage_logs").insert({
              user_id: user.id,
              school_id: body.schoolId || null,
              service_type: module,
              provider: result.provider,
              model_name: result.model,
              prompt_tokens: result.promptTokens,
              completion_tokens: result.completionTokens,
              duration_ms: durationMs,
              estimated_cost_gbp: costGbp,
              conversation_id: activeConvId || null,
              status: "success",
            });

            // Save assistant message
            if (activeConvId) {
              await supabase.from("ai_conversation_messages").insert({
                conversation_id: activeConvId,
                role: "assistant",
                content: result.content,
                prompt_tokens: result.promptTokens,
                completion_tokens: result.completionTokens,
              });
            }

            // Send completion message
            const donePayload = `data: ${JSON.stringify({
              done: true,
              conversationId: activeConvId,
              promptTokens: result.promptTokens,
              completionTokens: result.completionTokens,
              estimatedCostGbp: costGbp,
              sources: matchedSources,
              suggestHandoff: handoffDetected,
              suggestedReason,
              suggestedCategory,
              suggestedPriority,
            })}\n\n`;
            controller.enqueue(encoder.encode(donePayload));
            controller.close();
          } catch (streamErr: any) {
            console.error("Streaming error in central-ai:", streamErr);
            const errPayload = `data: ${JSON.stringify({ error: streamErr.message })}\n\n`;
            controller.enqueue(encoder.encode(errPayload));
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          ...corsHeaders,
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    // ─── 7. STANDARD JSON RESPONSE ───────────────────────────────────────────
    const result = await adapter.chat(chatOptions);
    const durationMs = Date.now() - startTime;
    const costGbp = calculateGbpCost(result.model, result.promptTokens, result.completionTokens);

    // Save assistant message
    if (activeConvId) {
      await supabase.from("ai_conversation_messages").insert({
        conversation_id: activeConvId,
        role: "assistant",
        content: result.content,
        prompt_tokens: result.promptTokens,
        completion_tokens: result.completionTokens,
      });
    }

    // Log usage
    await supabase.from("ai_usage_logs").insert({
      user_id: user.id,
      school_id: body.schoolId || null,
      service_type: module,
      provider: result.provider,
      model_name: result.model,
      prompt_tokens: result.promptTokens,
      completion_tokens: result.completionTokens,
      duration_ms: durationMs,
      estimated_cost_gbp: costGbp,
      conversation_id: activeConvId || null,
      status: "success",
    });

    return new Response(
      JSON.stringify({
        answer: result.content,
        conversationId: activeConvId,
        provider: result.provider,
        model: result.model,
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
        estimatedCostGbp: costGbp,
        durationMs,
        sources: matchedSources,
        suggestHandoff: handoffDetected,
        suggestedReason,
        suggestedCategory,
        suggestedPriority,
        disclaimer: "VisualDrive AI provides driving test and administrative assistance and is not a substitute for an Approved Driving Instructor (ADI). Driving test success cannot be guaranteed.",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("central-ai error:", err);
    return new Response(
      JSON.stringify({ error: err.message || "Internal server error in AI service" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
