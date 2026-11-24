import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const INSTRUCTOR_PRICE_ID = "price_1TMWnZLrez1701WsBkoD5LP6";
const SCHOOL_PRICE_ID = "price_1TLZnMLrez1701WsXNhRaOpp";

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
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

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      logStep("No Stripe customer found");
      await supabaseClient.from("profiles").update({ subscription_active: false }).eq("user_id", user.id);
      return new Response(JSON.stringify({ subscribed: false }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });

    const hasActiveSub = subscriptions.data.length > 0;
    let subscriptionEnd = null;

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];
      logStep("Subscription data", { 
        id: subscription.id, 
        current_period_end: subscription.current_period_end,
        type: typeof subscription.current_period_end 
      });
      try {
        const endTimestamp = subscription.current_period_end;
        if (typeof endTimestamp === 'number') {
          subscriptionEnd = new Date(endTimestamp * 1000).toISOString();
        } else if (typeof endTimestamp === 'string') {
          subscriptionEnd = new Date(endTimestamp).toISOString();
        }
      } catch (e) {
        logStep("Could not parse subscription end date, continuing without it");
      }
      logStep("Active subscription found", { subscriptionId: subscription.id, endDate: subscriptionEnd });
    } else {
      logStep("No active subscription found");
    }

    // Sync subscription status to profile
    await supabaseClient
      .from("profiles")
      .update({ subscription_active: hasActiveSub })
      .eq("user_id", user.id);
    logStep("Profile subscription_active synced", { hasActiveSub });

    // Mark affiliate referral as subscribed (if attributed) with the right tier
    if (hasActiveSub) {
      const priceId = subscriptions.data[0]?.items?.data?.[0]?.price?.id;
      let tier: string | null = null;
      if (priceId === INSTRUCTOR_PRICE_ID) tier = "instructor";
      else if (priceId === SCHOOL_PRICE_ID) tier = "school";
      if (tier) {
        await supabaseClient.rpc("mark_affiliate_subscribed", { _user_id: user.id, _tier: tier });
      }
    }

    // Send subscription renewal reminder if renewing within 3 days
    if (hasActiveSub && subscriptionEnd) {
      const endDate = new Date(subscriptionEnd);
      const now = new Date();
      const daysLeft = Math.ceil((endDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));

      if (daysLeft > 0 && daysLeft <= 3) {
        const idempotencyKey = `sub-reminder-${user.id}-${subscriptionEnd}`;
        const { data: existingLog } = await supabaseClient
          .from('email_send_log')
          .select('id')
          .eq('message_id', idempotencyKey)
          .maybeSingle();

        if (!existingLog) {
          const { data: profile } = await supabaseClient
            .from('profiles')
            .select('full_name')
            .eq('user_id', user.id)
            .maybeSingle();

          const formattedDate = endDate.toLocaleDateString('en-GB', {
            day: 'numeric', month: 'long', year: 'numeric',
          });

          await supabaseClient.functions.invoke('send-transactional-email', {
            body: {
              templateName: 'subscription-reminder',
              recipientEmail: user.email,
              idempotencyKey,
              templateData: {
                name: profile?.full_name || undefined,
                expiryDate: formattedDate,
                daysLeft,
              },
            },
          });
          logStep("Subscription renewal reminder sent", { daysLeft });
        }
      }
    }

    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      subscription_end: subscriptionEnd,
    }), {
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
