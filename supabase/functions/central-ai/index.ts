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

  support_bot: `You are the VisualDrive Customer Support Bot for the UK driving school platform.
Provide courteous, accurate assistance regarding:
- Lesson bookings, rescheduling, and cancellation policies (free cancellation up to 48 hours before).
- Stripe payment receipts and instructor payouts.
- Finding and filtering local ADI instructors by postcode and transmission (Manual/Automatic/EV).
- Directing users to account settings or live support agents if needed.`,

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
    if (lastUserMsg.includes("booking") || lastUserMsg.includes("cancel")) {
      return "VisualDrive bookings can be rescheduled or cancelled directly from your student dashboard up to 48 hours prior to lesson commencement.";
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

    // ─── SAFETY GUARDRAIL CHECK ──────────────────────────────────────────────
    const unsafeKeywords = [
      "beat speed camera",
      "evade police",
      "drive without insurance",
      "fake licence",
      "cheat driving test",
      "avoid points on licence",
    ];
    if (unsafeKeywords.some((w) => userPrompt.toLowerCase().includes(w))) {
      return new Response(
        JSON.stringify({
          answer: "I cannot assist with queries that violate UK road safety laws, DVSA regulations, or licensing rules. Please refer to the official Highway Code.",
          disclaimer: "DVSA Safety Policy Enforcement",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── CHECK USAGE QUOTA ───────────────────────────────────────────────────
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

    // RAG Search against verified knowledge base
    const matchedSources: Array<{ rule: string; topic: string; reference: string }> = [];
    try {
      const { data: kbChunks } = await supabase.rpc("search_knowledge_base", {
        p_query: userPrompt,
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
      // Create a new conversation record
      const { data: newConv } = await supabase
        .from("ai_conversations")
        .insert({
          user_id: user.id,
          school_id: body.schoolId || null,
          module,
          title: userPrompt.slice(0, 45) || "New Conversation",
          provider: requestedProvider || "openai",
          model_name: requestedModel,
          system_prompt: systemPrompt,
        })
        .select()
        .single();

      if (newConv) {
        activeConvId = newConv.id;
      }
    }

    messages.push({ role: "user", content: userPrompt });

    // Store user message in conversation
    if (activeConvId) {
      await supabase.from("ai_conversation_messages").insert({
        conversation_id: activeConvId,
        role: "user",
        content: userPrompt,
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
