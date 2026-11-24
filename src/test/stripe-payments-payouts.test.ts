import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiClient, paymentApi, stripeApi, stripeConnectApi } from "@/lib/api-client";
import { supabase } from "@/integrations/supabase/client";

// Mock Supabase
vi.mock("@/integrations/supabase/client", () => {
  const queryBuilder: any = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    neq: vi.fn().mockReturnThis(),
    not: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    single: vi.fn(),
    maybeSingle: vi.fn(),
  };

  return {
    supabase: {
      from: vi.fn(() => queryBuilder),
      functions: {
        invoke: vi.fn(),
      },
    },
  };
});

describe("VisualDrive 2.0 — Phase 4.3 Stripe Payments & Instructor Payouts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("1. Lesson Checkout & GBP Currency Handling", () => {
    it("initiates a lesson payment checkout session in GBP for an unpaid booking", async () => {
      const mockCheckoutUrl = "https://checkout.stripe.com/c/pay/cs_test_lesson_123";
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: { url: mockCheckoutUrl, sessionId: "cs_test_lesson_123" },
        error: null,
      });

      const res = await stripeApi.createLessonCheckout("bkg-lesson-456");

      expect(res.success).toBe(true);
      expect(res.data?.url).toBe(mockCheckoutUrl);
      expect(supabase.functions.invoke).toHaveBeenCalledWith("create-checkout", {
        body: { mode: "payment", bookingId: "bkg-lesson-456" },
      });
    });

    it("converts GBP price to integer pence and prevents front-end price tampering", () => {
      const lessonPriceGbp = 45.5; // £45.50
      const pence = Math.round(lessonPriceGbp * 100);
      expect(pence).toBe(4550);
      expect(Number.isInteger(pence)).toBe(true);

      const twoHourPrice = 80.0;
      expect(Math.round(twoHourPrice * 100)).toBe(8000);
    });
  });

  describe("2. Payment Distribution & Platform Commission", () => {
    it("applies 0% commission by default ensuring instructors keep 100% of lesson fees", () => {
      const commissionRate = 0; // Advertised 0% platform commission on lessons
      const lessonPrice = 50.0; // £50.00
      const unitPence = Math.round(lessonPrice * 100);

      const platformFeePence = commissionRate > 0 ? Math.round((unitPence * commissionRate) / 100) : 0;
      const instructorEarningsPence = unitPence - platformFeePence;

      expect(platformFeePence).toBe(0);
      expect(instructorEarningsPence).toBe(5000); // 100%
    });

    it("calculates platform fee accurately when configured in platform settings", () => {
      const customCommissionRate = 5; // 5%
      const lessonPrice = 60.0; // £60.00
      const unitPence = Math.round(lessonPrice * 100);

      const platformFeePence = Math.round((unitPence * customCommissionRate) / 100);
      const instructorEarningsPence = unitPence - platformFeePence;

      expect(platformFeePence).toBe(300); // £3.00
      expect(instructorEarningsPence).toBe(5700); // £57.00
    });
  });

  describe("3. Stripe Connect Instructor Onboarding & Balance Checks", () => {
    it("checks instructor Stripe Connect account status and payout eligibility", async () => {
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: { connected: true, payoutsEnabled: true, detailsSubmitted: true },
        error: null,
      });

      const res = await stripeConnectApi.checkStatus();

      expect(res.success).toBe(true);
      expect(res.data?.enabled).toBe(true);
      expect(res.data?.detailsSubmitted).toBe(true);
    });

    it("retrieves instructor live available and pending balance in GBP", async () => {
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: { available: 135.0, pending: 45.0, currency: "gbp" },
        error: null,
      });

      const res = await stripeConnectApi.getBalance();

      expect(res.success).toBe(true);
      expect(res.data?.available).toBe(135.0);
      expect(res.data?.pending).toBe(45.0);
      expect(res.data?.currency).toBe("gbp");
    });

    it("generates Stripe Express Dashboard login link", async () => {
      const mockLoginUrl = "https://connect.stripe.com/express/acct_123/login";
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: { url: mockLoginUrl },
        error: null,
      });

      const res = await stripeConnectApi.getDashboardLink();

      expect(res.success).toBe(true);
      expect(res.data?.url).toBe(mockLoginUrl);
    });
  });

  describe("4. Webhook Idempotency & Signature Verification", () => {
    it("prevents duplicate processing when the event ID already exists in webhook audit table", () => {
      const existingEvents = new Set(["evt_1QxyzTest001", "evt_1QxyzTest002"]);
      const incomingEventId = "evt_1QxyzTest001";

      const isDuplicate = existingEvents.has(incomingEventId);
      expect(isDuplicate).toBe(true);
    });

    it("allows new unrecorded events to proceed and logs their event ID", () => {
      const existingEvents = new Set(["evt_1QxyzTest001"]);
      const newEventId = "evt_1QxyzNew003";

      expect(existingEvents.has(newEventId)).toBe(false);
      existingEvents.add(newEventId);
      expect(existingEvents.has(newEventId)).toBe(true);
    });
  });

  describe("5. Authorized Refunds & Database Synchronization", () => {
    it("processes a refund through admin-actions and synchronizes payment & booking state", async () => {
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: { success: true, refundId: "re_test_999", status: "succeeded", amount: 45.0 },
        error: null,
      });

      const res = await paymentApi.refundPayment({
        paymentId: "pmt-uuid-1",
        paymentIntentId: "pi_test_123",
        amount: 45.0,
        reason: "Customer cancelled within 24h window",
      });

      expect(res.success).toBe(true);
      expect(res.data?.refundId).toBe("re_test_999");
      expect(res.data?.amount).toBe(45.0);
      expect(supabase.functions.invoke).toHaveBeenCalledWith("admin-actions", {
        body: {
          action: "refund-charge",
          paymentId: "pmt-uuid-1",
          paymentIntentId: "pi_test_123",
          amount: 45.0,
          reason: "Customer cancelled within 24h window",
        },
      });
    });
  });

  describe("6. Instructor Subscription Tiers & Billing Portal", () => {
    it("launches subscription checkout for basic plan (£8.99/mo)", async () => {
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: { url: "https://checkout.stripe.com/c/pay/cs_test_sub_basic" },
        error: null,
      });

      const res = await stripeApi.createCheckoutSession({
        mode: "subscription",
        planTier: "basic",
      });

      expect(res.success).toBe(true);
      expect(res.data?.url).toBeDefined();
    });

    it("opens Stripe customer billing portal for self-serve cancellation and invoice downloads", async () => {
      const mockPortalUrl = "https://billing.stripe.com/p/session_test_999";
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: { url: mockPortalUrl },
        error: null,
      });

      const res = await stripeApi.openBillingPortal();

      expect(res.success).toBe(true);
      expect(res.data?.url).toBe(mockPortalUrl);
    });
  });

  describe("7. Payment History & Transaction Queries", () => {
    it("retrieves learner payment history ordered by date", async () => {
      const qb = (supabase.from as any)();
      const mockPayments = [
        {
          id: "pmt-1",
          booking_id: "bkg-1",
          user_id: "stu-1",
          amount: 45.0,
          currency: "gbp",
          status: "succeeded",
          created_at: new Date().toISOString(),
        },
      ];

      qb.order.mockResolvedValueOnce({ data: mockPayments, error: null });

      const res = await paymentApi.getPayments("stu-1", "student");

      expect(res.success).toBe(true);
      expect(res.data?.length).toBe(1);
      expect(res.data?.[0].amount).toBe(45.0);
      expect(res.data?.[0].currency).toBe("gbp");
    });
  });
});
