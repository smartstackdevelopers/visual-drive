import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  if (!stripeKey) {
    return new Response(JSON.stringify({ error: "STRIPE_SECRET_KEY not set" }), { status: 500 });
  }

  const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const body = await req.text();
    const sig = req.headers.get("stripe-signature");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

    let event: Stripe.Event;

    if (!webhookSecret) {
      logStep("STRIPE_WEBHOOK_SECRET is not configured");
      return new Response(JSON.stringify({ error: "Webhook secret not configured" }), { status: 500 });
    }
    if (!sig) {
      return new Response(JSON.stringify({ error: "Missing stripe-signature header" }), { status: 400 });
    }
    try {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
      logStep("Webhook signature verified");
    } catch (err) {
      logStep("Webhook signature verification failed", { error: (err as Error).message });
      return new Response(JSON.stringify({ error: "Invalid signature" }), { status: 400 });
    }

    logStep("Event received", { type: event.type, id: event.id });

    const relevantEvents = [
      "customer.subscription.created",
      "customer.subscription.updated",
      "customer.subscription.deleted",
      "checkout.session.completed",
    ];

    if (!relevantEvents.includes(event.type)) {
      logStep("Ignoring event type", { type: event.type });
      return new Response(JSON.stringify({ received: true }), { status: 200 });
    }

    let customerEmail: string | null = null;
    let isActive = false;

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as any;
      customerEmail = session.customer_email || session.customer_details?.email;
      isActive = true;
      logStep("Checkout completed", { email: customerEmail });
    } else {
      // Subscription events
      const subscription = event.data.object as any;
      const customerId = subscription.customer;
      isActive = ["active", "trialing"].includes(subscription.status);

      logStep("Subscription event", { customerId, status: subscription.status, isActive });

      // Look up customer email from Stripe
      try {
        const customer = await stripe.customers.retrieve(customerId as string);
        if (customer && !customer.deleted) {
          customerEmail = (customer as Stripe.Customer).email;
        }
      } catch (e) {
        logStep("Could not retrieve customer", { error: e.message });
      }
    }

    if (!customerEmail) {
      logStep("No customer email found, cannot update profile");
      return new Response(JSON.stringify({ received: true, warning: "no email" }), { status: 200 });
    }

    logStep("Looking up user by email", { email: customerEmail });

    // Find the user by email using the auth admin API
    const { data: users, error: usersError } = await supabaseClient.auth.admin.listUsers();
    if (usersError) {
      logStep("Error listing users", { error: usersError.message });
      return new Response(JSON.stringify({ received: true, warning: "user lookup failed" }), { status: 200 });
    }

    const matchedUser = users.users.find((u) => u.email === customerEmail);
    if (!matchedUser) {
      logStep("No matching user found for email", { email: customerEmail });
      return new Response(JSON.stringify({ received: true, warning: "no user found" }), { status: 200 });
    }

    logStep("Updating profile subscription_active", { userId: matchedUser.id, isActive });

    const { error: updateError } = await supabaseClient
      .from("profiles")
      .update({ subscription_active: isActive })
      .eq("user_id", matchedUser.id);

    if (updateError) {
      logStep("Error updating profile", { error: updateError.message });
    } else {
      logStep("Profile updated successfully", { userId: matchedUser.id, subscription_active: isActive });
    }

    return new Response(JSON.stringify({ received: true }), {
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
