import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  if (!stripeKey) {
    return new Response(JSON.stringify({ error: "STRIPE_SECRET_KEY is not configured" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }

  const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: authData, error: authError } = await supabaseClient.auth.getUser(token);
    if (authError || !authData.user) throw new Error("Unauthorized");

    const user = authData.user;
    const body = await req.json().catch(() => ({}));
    const action = body.action || "onboard";
    const origin = req.headers.get("origin") || "https://visualdrive.co.uk";

    // Fetch existing profile
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("stripe_connect_id, stripe_connect_enabled, stripe_connect_details_submitted, full_name, phone")
      .eq("user_id", user.id)
      .single();

    let accountId = profile?.stripe_connect_id;

    if (action === "onboard") {
      if (!accountId) {
        // Create a new Express connected account in the UK
        const account = await stripe.accounts.create({
          type: "express",
          country: "GB",
          email: user.email,
          business_type: "individual",
          capabilities: {
            card_payments: { requested: true },
            transfers: { requested: true },
          },
          business_profile: {
            mcc: "8299", // Educational services / Driving instruction
            name: profile?.full_name || "Driving Instructor",
            product_description: "UK Driving Instruction Services",
          },
        });

        accountId = account.id;

        await supabaseClient
          .from("profiles")
          .update({
            stripe_connect_id: accountId,
            stripe_connect_details_submitted: false,
            stripe_connect_enabled: false,
          })
          .eq("user_id", user.id);
      }

      // Create onboarding account link
      const accountLink = await stripe.accountLinks.create({
        account: accountId,
        refresh_url: `${origin}/instructor-dashboard?tab=earnings&stripe_refresh=true`,
        return_url: `${origin}/instructor-dashboard?tab=earnings&stripe_success=true`,
        type: "account_onboarding",
      });

      return new Response(JSON.stringify({ url: accountLink.url, accountId }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    if (action === "check-status") {
      if (!accountId) {
        return new Response(JSON.stringify({ connected: false, payoutsEnabled: false }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      const account = await stripe.accounts.retrieve(accountId);
      const payoutsEnabled = account.payouts_enabled ?? false;
      const detailsSubmitted = account.details_submitted ?? false;

      await supabaseClient
        .from("profiles")
        .update({
          stripe_connect_enabled: payoutsEnabled,
          stripe_connect_details_submitted: detailsSubmitted,
        })
        .eq("user_id", user.id);

      return new Response(
        JSON.stringify({
          connected: true,
          payoutsEnabled,
          detailsSubmitted,
          accountId,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    if (action === "get-balance") {
      if (!accountId) {
        return new Response(JSON.stringify({ available: 0, pending: 0, currency: "gbp" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      const balance = await stripe.balance.retrieve({ stripeAccount: accountId });
      const availableGbp = balance.available.find((b: any) => b.currency === "gbp")?.amount ?? 0;
      const pendingGbp = balance.pending.find((b: any) => b.currency === "gbp")?.amount ?? 0;

      return new Response(
        JSON.stringify({
          available: availableGbp / 100,
          pending: pendingGbp / 100,
          currency: "gbp",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    if (action === "dashboard-link") {
      if (!accountId) throw new Error("No connected Stripe account");
      const loginLink = await stripe.accounts.createLoginLink(accountId);

      return new Response(JSON.stringify({ url: loginLink.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    return new Response(JSON.stringify({ error: `Unknown action ${action}` }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
