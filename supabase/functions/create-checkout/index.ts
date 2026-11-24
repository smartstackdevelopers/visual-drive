import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const INSTRUCTOR_PRICE_ID = "price_1TMWnZLrez1701WsBkoD5LP6"; // £8.99/mo
const SCHOOL_PRICE_ID = "price_1TLZnMLrez1701WsXNhRaOpp"; // £79.99/mo
const STUDENT_PRICE_ID = "price_1TY5LTLrez1701Wsov1rSgjZ"; // £5.99/mo Student Community Pass
const ALLOWED_PRICES = [INSTRUCTOR_PRICE_ID, SCHOOL_PRICE_ID, STUDENT_PRICE_ID];

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    logStep("Function started");

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { email: user.email });

    // Parse optional priceId from body
    let priceId = INSTRUCTOR_PRICE_ID;
    try {
      const body = await req.json();
      if (body?.priceId && ALLOWED_PRICES.includes(body.priceId)) {
        priceId = body.priceId;
      }
    } catch {
      // No body or invalid JSON — use default instructor price
    }
    logStep("Using price", { priceId });

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { apiVersion: "2025-08-27.basil" });

    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Existing customer found", { customerId });
    }

    const origin = req.headers.get("origin") || "http://localhost:3000";
    const isSchool = priceId === SCHOOL_PRICE_ID;
    const isStudent = priceId === STUDENT_PRICE_ID;
    const successUrl = isSchool
      ? `${origin}/school-dashboard?checkout=success`
      : isStudent
      ? `${origin}/student-dashboard?tab=test-swap&checkout=success`
      : `${origin}/instructor-dashboard?checkout=success`;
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
    });

    logStep("Checkout session created", { sessionId: session.id });

    return new Response(JSON.stringify({ url: session.url }), {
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
