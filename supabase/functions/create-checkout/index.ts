import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Configured subscription price IDs
const INSTRUCTOR_BASIC_PRICE_ID = Deno.env.get("STRIPE_PRICE_INSTRUCTOR_BASIC") || "price_1TMWnZLrez1701WsBkoD5LP6"; // £8.99/mo
const INSTRUCTOR_PRO_PRICE_ID = Deno.env.get("STRIPE_PRICE_INSTRUCTOR_PRO") || "price_1TMWnZLrez1701WsProPlan"; // £18.99/mo
const INSTRUCTOR_PREMIUM_PRICE_ID = Deno.env.get("STRIPE_PRICE_INSTRUCTOR_PREMIUM") || "price_1TMWnZLrez1701WsPremPlan"; // £29.99/mo
const SCHOOL_PRICE_ID = Deno.env.get("STRIPE_PRICE_SCHOOL") || "price_1TLZnMLrez1701WsXNhRaOpp"; // £79.99/mo
const STUDENT_PRICE_ID = Deno.env.get("STRIPE_PRICE_STUDENT") || "price_1TY5LTLrez1701Wsov1rSgjZ"; // £5.99/mo Student Community Pass

const PLAN_PRICE_MAP: Record<string, string> = {
  basic: INSTRUCTOR_BASIC_PRICE_ID,
  professional: INSTRUCTOR_PRO_PRICE_ID,
  premium: INSTRUCTOR_PREMIUM_PRICE_ID,
  school: SCHOOL_PRICE_ID,
  student_pass: STUDENT_PRICE_ID,
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[CREATE-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: authData, error: authErr } = await supabaseClient.auth.getUser(token);
    if (authErr || !authData.user) throw new Error("Unauthorized user");
    const user = authData.user;
    if (!user.email) throw new Error("User email not available");

    const body = await req.json().catch(() => ({}));
    const mode = body?.mode || "subscription";
    const origin = req.headers.get("origin") || "http://localhost:8080";

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not configured");
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Look up or prepare customer
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId = customers.data.length > 0 ? customers.data[0].id : undefined;

    // ==========================================
    // 1. LESSON PAYMENT CHECKOUT (mode: "payment")
    // ==========================================
    if (mode === "payment") {
      const bookingId = body?.bookingId;
      if (!bookingId) throw new Error("bookingId is required for lesson payment");

      // Fetch authentic booking from database to guarantee security & prevent price tampering
      const { data: booking, error: bkgErr } = await supabaseClient
        .from("bookings")
        .select("id, student_id, instructor_id, price, duration, booking_date, booking_time, lesson_type, school_id, status, payment_status")
        .eq("id", bookingId)
        .single();

      if (bkgErr || !booking) throw new Error("Booking not found");
      if (booking.student_id !== user.id) throw new Error("You are not authorized to pay for this booking");
      if (booking.payment_status === "paid") throw new Error("This booking has already been paid");

      const priceNum = Number(booking.price);
      if (isNaN(priceNum) || priceNum <= 0) throw new Error("Invalid booking price");
      const unitAmountPence = Math.round(priceNum * 100);

      // Fetch Instructor Profile for Stripe Connect destination & name
      const { data: instructorProfile } = await supabaseClient
        .from("profiles")
        .select("stripe_connect_id, stripe_connect_enabled, full_name")
        .eq("user_id", booking.instructor_id)
        .maybeSingle();

      // Fetch Platform Commission rate from platform_settings (default 0% as advertised)
      const { data: settingsRow } = await supabaseClient
        .from("platform_settings")
        .select("value")
        .eq("key", "commission_rate")
        .maybeSingle();

      const commissionRate = settingsRow ? Number(settingsRow.value) : 0;
      const platformFeePence = commissionRate > 0 ? Math.round((unitAmountPence * commissionRate) / 100) : 0;

      const hasConnectedAccount = Boolean(
        instructorProfile?.stripe_connect_id && instructorProfile?.stripe_connect_enabled
      );

      logStep("Configuring lesson checkout", {
        bookingId,
        unitAmountPence,
        hasConnectedAccount,
        platformFeePence,
      });

      // Build session params
      const sessionParams: Stripe.Checkout.SessionCreateParams = {
        customer: customerId,
        customer_email: customerId ? undefined : user.email,
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "gbp",
              unit_amount: unitAmountPence,
              product_data: {
                name: `Driving Lesson (${booking.duration} hr) with ${instructorProfile?.full_name || "Instructor"}`,
                description: `${(booking.lesson_type || "Standard").toUpperCase()} lesson on ${booking.booking_date} at ${booking.booking_time}`,
              },
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${origin}/student-dashboard?tab=bookings&payment=success&booking_id=${booking.id}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/student-dashboard?tab=bookings&payment=cancelled&booking_id=${booking.id}`,
        metadata: {
          bookingId: booking.id,
          studentId: user.id,
          instructorId: booking.instructor_id,
          paymentType: "lesson_payment",
          schoolId: booking.school_id || "",
          platformFeePence: String(platformFeePence),
        },
      };

      // Add connected account transfer if instructor is connected
      if (hasConnectedAccount) {
        sessionParams.payment_intent_data = {
          application_fee_amount: platformFeePence > 0 ? platformFeePence : undefined,
          transfer_data: {
            destination: instructorProfile!.stripe_connect_id!,
          },
          metadata: {
            bookingId: booking.id,
            paymentType: "lesson_payment",
          },
        };
      }

      const session = await stripe.checkout.sessions.create(sessionParams);
      logStep("Lesson payment checkout session created", { sessionId: session.id });

      return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // ==========================================
    // 2. SUBSCRIPTION CHECKOUT (mode: "subscription")
    // ==========================================
    let priceId = INSTRUCTOR_BASIC_PRICE_ID;
    const requestedPlan = body?.planTier || "basic";

    if (body?.priceId) {
      priceId = body.priceId;
    } else if (PLAN_PRICE_MAP[requestedPlan]) {
      priceId = PLAN_PRICE_MAP[requestedPlan];
    }

    logStep("Configuring subscription checkout", { requestedPlan, priceId });

    const isSchool = requestedPlan === "school" || priceId === SCHOOL_PRICE_ID;
    const isStudent = requestedPlan === "student_pass" || priceId === STUDENT_PRICE_ID;

    const successUrl = isSchool
      ? `${origin}/school-dashboard?checkout=success`
      : isStudent
      ? `${origin}/student-dashboard?tab=test-swap&checkout=success`
      : `${origin}/instructor-dashboard?checkout=success&plan=${requestedPlan}`;

    const cancelUrl = isSchool
      ? `${origin}/school-dashboard?checkout=cancelled`
      : isStudent
      ? `${origin}/student-dashboard?tab=test-swap&checkout=cancelled`
      : `${origin}/instructor-dashboard?checkout=cancelled`;

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [{ price: priceId, quantity: 1 }],
      mode: "subscription",
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId: user.id,
        planTier: requestedPlan,
        paymentType: "subscription",
      },
    });

    logStep("Subscription checkout session created", { sessionId: session.id });

    return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
