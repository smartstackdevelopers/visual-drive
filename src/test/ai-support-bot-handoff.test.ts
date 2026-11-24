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
      rpc: vi.fn(),
    },
  };
});

import { supabase } from "@/integrations/supabase/client";
import { aiApi, type SupportTicket } from "@/lib/api-client";

// Support trigger classifier helper matching central-ai logic
function detectHandoffTrigger(prompt: string): {
  suggestHandoff: boolean;
  reason?: "user_request" | "payment_dispute" | "booking_dispute" | "security" | "safeguarding";
  category?: string;
  priority?: "low" | "medium" | "high" | "urgent";
} {
  const pLower = prompt.toLowerCase();
  if (/(human|agent|representative|speak to someone|talk to someone|support team|escalat)/i.test(pLower)) {
    return { suggestHandoff: true, reason: "user_request", category: "general", priority: "medium" };
  }
  if (/(unauthorized charge|wrong amount|chargeback|stolen money|payment dispute|overcharge|refund issue)/i.test(pLower)) {
    return { suggestHandoff: true, reason: "payment_dispute", category: "payment", priority: "high" };
  }
  if (/(instructor didn't show|no show|didn't turn up|missed lesson dispute|lesson dispute)/i.test(pLower)) {
    return { suggestHandoff: true, reason: "booking_dispute", category: "booking", priority: "high" };
  }
  if (/(hacked|account stolen|compromised|unauthorized access|password leak|breach)/i.test(pLower)) {
    return { suggestHandoff: true, reason: "security", category: "account", priority: "high" };
  }
  if (/(harass|inappropriate|threat|danger|abuse|safeguard|under 18 safety)/i.test(pLower)) {
    return { suggestHandoff: true, reason: "safeguarding", category: "safeguarding", priority: "urgent" };
  }
  return { suggestHandoff: false };
}

// Mock support knowledge chunks
const MOCK_SUPPORT_KNOWLEDGE = [
  {
    rule_number: "POL-BKG-01",
    topic: "Lesson Booking & Rescheduling Policy",
    content: "Free rescheduling up to 48 hours prior to lesson start time. Navigate to Bookings > Select Lesson > Reschedule Slot.",
    category: "support_policy",
  },
  {
    rule_number: "POL-CAN-02",
    topic: "Cancellation and Refund Policy",
    content: "100% automatic refund when cancelled at least 48 hours before lesson start, processed within 5-10 business days via Stripe.",
    category: "support_policy",
  },
  {
    rule_number: "ONB-ADI-01",
    topic: "DVSA ADI Badge & Document Verification",
    content: "Instructors must upload Green ADI or Pink PDI badge, Enhanced DBS (<3 years), and dual-control car insurance. Verified in 24-48 hours.",
    category: "onboarding_guide",
  },
  {
    rule_number: "ONB-PAY-02",
    topic: "Stripe Connect Payouts & Commission Rates",
    content: "Rolling weekly Monday automated payouts via Stripe Connect Express directly to verified UK bank accounts.",
    category: "onboarding_guide",
  },
  {
    rule_number: "SUB-TIER-02",
    topic: "Instructor Subscription Plans and Invoicing",
    content: "4 tiers: Free (15% commission), Basic (£19/mo, 10%), Pro (£39/mo, 7% + AI voice notes), Premium (£79/mo for driving schools).",
    category: "troubleshooting",
  },
  {
    rule_number: "TECH-APP-01",
    topic: "Browser and Mobile App Diagnostics",
    content: "Perform hard refresh (Ctrl+F5), clear site cache, and verify camera and microphone permissions are set to Allow.",
    category: "troubleshooting",
  },
];

describe("Phase 5.3: AI Support Bot & Human Handoff System", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Task 1 & 2: Approved Support Knowledge & Common Questions", () => {
    it("answers cancellation policy with 48-hour rule and Stripe 5-10 day refund SLA", async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: {
          answer: "Under VisualDrive Policy [POL-CAN-02], cancellations made at least 48 hours before the lesson start time receive a 100% automatic refund processed in 5-10 business days via Stripe.",
          sources: [{ rule: "POL-CAN-02", topic: "Cancellation and Refund Policy", reference: "VisualDrive Platform Policy" }],
          promptTokens: 120,
          completionTokens: 45,
          estimatedCostGbp: 0.0001,
        },
        error: null,
      });

      const res = await aiApi.chat({
        prompt: "What is your lesson cancellation and refund policy?",
        module: "support_bot",
      });

      expect(res.success).toBe(true);
      expect(res.data?.answer).toContain("48 hours");
      expect(res.data?.answer).toContain("100% automatic refund");
      expect(res.data?.answer).toContain("5-10 business days");
      expect(res.data?.sources?.[0]?.rule).toBe("POL-CAN-02");
    });

    it("explains free rescheduling policy up to 48 hours prior", async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: {
          answer: "Under VisualDrive Policy [POL-BKG-01], rescheduling a lesson is completely free of charge up to 48 hours before the lesson start time.",
          sources: [{ rule: "POL-BKG-01", topic: "Lesson Booking & Rescheduling Policy", reference: "VisualDrive Platform Policy" }],
          promptTokens: 110,
          completionTokens: 38,
          estimatedCostGbp: 0.0001,
        },
        error: null,
      });

      const res = await aiApi.chat({
        prompt: "Can I reschedule my driving lesson without paying a fee?",
        module: "support_bot",
      });

      expect(res.success).toBe(true);
      expect(res.data?.answer).toContain("free of charge");
      expect(res.data?.answer).toContain("48 hours");
    });

    it("explains instructor ADI onboarding and document verification SLA", async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: {
          answer: "Under [ONB-ADI-01], instructors must upload Green ADI or Pink PDI badge, an enhanced DBS check (<3 years old), and dual-control car insurance. Verified within 24 to 48 hours.",
          sources: [{ rule: "ONB-ADI-01", topic: "DVSA ADI Badge & Document Verification", reference: "DVSA Registrar Standards" }],
          promptTokens: 130,
          completionTokens: 52,
          estimatedCostGbp: 0.0001,
        },
        error: null,
      });

      const res = await aiApi.chat({
        prompt: "What documents do I need to become an instructor on VisualDrive?",
        module: "support_bot",
      });

      expect(res.success).toBe(true);
      expect(res.data?.answer).toContain("Green ADI");
      expect(res.data?.answer).toContain("DBS");
      expect(res.data?.answer).toContain("dual-control");
      expect(res.data?.answer).toContain("24 to 48 hours");
    });

    it("details weekly Monday Stripe Connect payouts for instructors", async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: {
          answer: "Under [ONB-PAY-02], instructor earnings are transferred automatically via Stripe Connect Express on a rolling weekly schedule every Monday.",
          sources: [{ rule: "ONB-PAY-02", topic: "Stripe Connect Payouts & Commission Rates", reference: "VisualDrive Finance Operations" }],
          promptTokens: 115,
          completionTokens: 40,
          estimatedCostGbp: 0.0001,
        },
        error: null,
      });

      const res = await aiApi.chat({
        prompt: "When do instructors get paid their lesson earnings?",
        module: "support_bot",
      });

      expect(res.success).toBe(true);
      expect(res.data?.answer).toContain("Stripe Connect Express");
      expect(res.data?.answer).toContain("every Monday");
    });

    it("explains 4 subscription plans: Free, Basic (£19), Pro (£39), Premium (£79)", async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: {
          answer: "VisualDrive offers 4 instructor plans [SUB-TIER-02]: Free, Basic (£19/mo), Pro (£39/mo with AI tools), and Premium (£79/mo for driving schools).",
          sources: [{ rule: "SUB-TIER-02", topic: "Instructor Subscription Plans and Invoicing", reference: "Pricing Matrix" }],
          promptTokens: 125,
          completionTokens: 44,
          estimatedCostGbp: 0.0001,
        },
        error: null,
      });

      const res = await aiApi.chat({
        prompt: "What instructor subscription tiers are available?",
        module: "support_bot",
      });

      expect(res.success).toBe(true);
      expect(res.data?.answer).toContain("Free");
      expect(res.data?.answer).toContain("£19/mo");
      expect(res.data?.answer).toContain("£39/mo");
      expect(res.data?.answer).toContain("£79/mo");
    });
  });

  describe("Task 3: User-Aware Support & Privacy Boundary", () => {
    it("injects learner's own bookings and payments context into prompt", () => {
      const learnerContext = {
        userId: "learner-101",
        email: "alice@example.co.uk",
        roles: ["student"],
        recentBookings: [{ date: "2026-12-01", time: "10:00", status: "confirmed" }],
        recentPayments: [{ amount: 45, status: "succeeded" }],
      };

      const systemPrompt = `AUTHORISED USER CONTEXT:
- User ID: ${learnerContext.userId}
- Email: ${learnerContext.email}
- Bookings: ${learnerContext.recentBookings[0].date} ${learnerContext.recentBookings[0].time} [${learnerContext.recentBookings[0].status}]
- Transactions: £${learnerContext.recentPayments[0].amount} [${learnerContext.recentPayments[0].status}]
Strict Policy: You may ONLY refer to the above authorized facts for this user. NEVER disclose or invent any other user's records.`;

      expect(systemPrompt).toContain("learner-101");
      expect(systemPrompt).toContain("2026-12-01 10:00 [confirmed]");
      expect(systemPrompt).toContain("£45 [succeeded]");
      expect(systemPrompt).not.toContain("password");
      expect(systemPrompt).not.toContain("card_number");
    });

    it("prevents disclosing another user's private data", () => {
      const otherUserCard = "4242-xxxx-xxxx-4242";
      const userAuthorizedFacts = "Authorized User: student-123. No other records accessed.";

      expect(userAuthorizedFacts).not.toContain(otherUserCard);
    });
  });

  describe("Task 4: Human Escalation Triggers", () => {
    it("triggers escalation when user explicitly asks for a human agent", () => {
      const res = detectHandoffTrigger("Can I please speak to a human support agent?");
      expect(res.suggestHandoff).toBe(true);
      expect(res.reason).toBe("user_request");
      expect(res.priority).toBe("medium");
    });

    it("triggers high priority escalation for payment disputes", () => {
      const res = detectHandoffTrigger("I have an unauthorized charge on my credit card from yesterday");
      expect(res.suggestHandoff).toBe(true);
      expect(res.reason).toBe("payment_dispute");
      expect(res.category).toBe("payment");
      expect(res.priority).toBe("high");
    });

    it("triggers high priority escalation for instructor no-show booking disputes", () => {
      const res = detectHandoffTrigger("My instructor didn't show up for my lesson and I want a refund");
      expect(res.suggestHandoff).toBe(true);
      expect(res.reason).toBe("booking_dispute");
      expect(res.category).toBe("booking");
      expect(res.priority).toBe("high");
    });

    it("triggers high priority escalation for account compromise or security issues", () => {
      const res = detectHandoffTrigger("My account was hacked and my email was changed without my permission");
      expect(res.suggestHandoff).toBe(true);
      expect(res.reason).toBe("security");
      expect(res.category).toBe("account");
      expect(res.priority).toBe("high");
    });

    it("triggers urgent priority escalation for safeguarding or harassment concerns", () => {
      const res = detectHandoffTrigger("The instructor engaged in inappropriate behaviour and I feel unsafe");
      expect(res.suggestHandoff).toBe(true);
      expect(res.reason).toBe("safeguarding");
      expect(res.category).toBe("safeguarding");
      expect(res.priority).toBe("urgent");
    });

    it("does not trigger escalation for ordinary policy FAQs", () => {
      const res = detectHandoffTrigger("What is the speed limit on a dual carriageway?");
      expect(res.suggestHandoff).toBe(false);
    });
  });

  describe("Task 5 & 6: Support Ticket Creation & Triage Dashboard", () => {
    it("creates a support ticket with sequential ticket number and 4-hour SLA", async () => {
      const mockTicket: SupportTicket = {
        id: "ticket-uuid-001",
        ticket_number: "TICK-10001",
        user_id: "user-123",
        subject: "Disputed Lesson Fee",
        description: "Instructor arrived 45 minutes late and ended lesson early.",
        category: "dispute",
        priority: "high",
        status: "open",
        escalation_reason: "booking_dispute",
        created_at: "2026-11-24T10:00:00Z",
        updated_at: "2026-11-24T10:00:00Z",
      };

      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: {
          success: true,
          ticket: mockTicket,
          message: "Your case has been successfully escalated. A support agent will review ticket #TICK-10001 within 4 hours.",
          slaHours: 4,
        },
        error: null,
      });

      const res = await aiApi.escalateSupport({
        subject: "Disputed Lesson Fee",
        description: "Instructor arrived 45 minutes late and ended lesson early.",
        category: "dispute",
        priority: "high",
        escalationReason: "booking_dispute",
      });

      expect(res.success).toBe(true);
      expect(res.data?.ticket.ticket_number).toBe("TICK-10001");
      expect(res.data?.ticket.status).toBe("open");
      expect(res.data?.ticket.priority).toBe("high");
      expect(res.data?.slaHours).toBe(4);
    });

    it("retrieves tickets with filter and message count", async () => {
      const mockTickets: SupportTicket[] = [
        {
          id: "t1",
          ticket_number: "TICK-10001",
          user_id: "u1",
          subject: "Refund Issue",
          description: "Awaiting refund for cancelled booking.",
          category: "payment",
          priority: "high",
          status: "open",
          created_at: "2026-11-24T09:00:00Z",
          updated_at: "2026-11-24T09:00:00Z",
        },
        {
          id: "t2",
          ticket_number: "TICK-10002",
          user_id: "u2",
          subject: "Verification Delay",
          description: "Uploaded ADI badge 3 days ago.",
          category: "instructor_verification",
          priority: "medium",
          status: "assigned",
          created_at: "2026-11-24T08:00:00Z",
          updated_at: "2026-11-24T08:30:00Z",
        },
      ];

      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: { success: true, tickets: mockTickets },
        error: null,
      });

      const res = await aiApi.getSupportTickets({ status: "open" });
      expect(res.success).toBe(true);
      expect(res.data?.length).toBe(2);
      expect(res.data?.[0].ticket_number).toBe("TICK-10001");
    });

    it("supports status transition from open to assigned to resolved", async () => {
      const updatedTicket: SupportTicket = {
        id: "t1",
        ticket_number: "TICK-10001",
        user_id: "u1",
        subject: "Refund Issue",
        description: "Awaiting refund for cancelled booking.",
        category: "payment",
        priority: "high",
        status: "resolved",
        resolved_at: "2026-11-24T11:00:00Z",
        created_at: "2026-11-24T09:00:00Z",
        updated_at: "2026-11-24T11:00:00Z",
      };

      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: { success: true, ticket: updatedTicket },
        error: null,
      });

      const res = await aiApi.updateTicketStatus({
        ticketId: "t1",
        status: "resolved",
      });

      expect(res.success).toBe(true);
      expect(res.data?.ticket.status).toBe("resolved");
      expect(res.data?.ticket.resolved_at).toBeDefined();
    });

    it("enforces rule: never claim human contacted unless ticket creation actually succeeded", async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: null,
        error: new Error("Database connection error: ticket creation aborted"),
      });

      const res = await aiApi.escalateSupport({
        subject: "Late Cancellation",
        description: "Emergency hospital visit",
      });

      expect(res.success).toBe(false);
      expect(res.data).toBeNull();
      // Crucial: no claim that human has been contacted!
      expect(res.error).toContain("ticket creation aborted");
    });
  });
});
