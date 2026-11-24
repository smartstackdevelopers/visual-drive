import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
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
      logStep("Webhook signature verified", { eventId: event.id, type: event.type });
    } catch (err: any) {
      logStep("Webhook signature verification failed", { error: err.message });
      return new Response(JSON.stringify({ error: `Invalid signature: ${err.message}` }), { status: 400 });
    }

    // 1. Idempotency Check: prevent duplicate processing of the same event
    const { data: existingEvent } = await supabaseClient
      .from("stripe_webhook_events")
      .select("id")
      .eq("id", event.id)
      .maybeSingle();

    if (existingEvent) {
      logStep("Event already processed, skipping (idempotent)", { eventId: event.id });
      return new Response(JSON.stringify({ received: true, duplicate: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Record event in idempotency table
    await supabaseClient.from("stripe_webhook_events").insert({
      id: event.id,
      type: event.type,
      payload: event.data.object as any,
    });

    // 2. Handle Relevant Events
    switch (event.type) {
      // ----------------------------------------------------
      // A. CHECKOUT SESSION COMPLETED
      // ----------------------------------------------------
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const metadata = session.metadata || {};
        logStep("Handling checkout.session.completed", { sessionId: session.id, metadata });

        // Case A1: Lesson Payment
        if (metadata.paymentType === "lesson_payment" && metadata.bookingId) {
          const bookingId = metadata.bookingId;
          const studentId = metadata.studentId;
          const instructorId = metadata.instructorId;
          const schoolId = metadata.schoolId || null;
          const totalAmount = (session.amount_total || 0) / 100;
          const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;

          logStep("Processing lesson payment completion", { bookingId, totalAmount, paymentIntentId });

          // 1. Update Booking status to confirmed and payment_status to paid
          await supabaseClient
            .from("bookings")
            .update({
              payment_status: "paid",
              status: "confirmed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", bookingId);

          // 2. Record payment in public.payments
          await supabaseClient.from("payments").insert({
            booking_id: bookingId,
            user_id: studentId,
            instructor_id: instructorId,
            school_id: schoolId,
            amount: totalAmount,
            currency: session.currency || "gbp",
            status: "succeeded",
            stripe_payment_intent_id: paymentIntentId,
            application_fee_amount: (Number(metadata.platformFeePence) || 0) / 100,
            payment_method_type: session.payment_method_types?.[0] || "card",
            metadata: {
              sessionId: session.id,
              customerEmail: session.customer_details?.email,
            },
          });

          // 3. Dispatch transactional receipt notification
          try {
            await supabaseClient.functions.invoke("send-transactional-email", {
              body: {
                templateName: "payment-receipt",
                recipientEmail: session.customer_details?.email || session.customer_email,
                templateData: {
                  bookingId,
                  amount: `£${totalAmount.toFixed(2)}`,
                  currency: "GBP",
                  status: "Paid",
                },
              },
            });
          } catch {
            // Non-blocking
          }
        }

        // Case A2: Subscription Checkout
        else if (session.mode === "subscription") {
          const customerEmail = session.customer_details?.email || session.customer_email;
          const planTier = metadata.planTier || "basic";
          const userId = metadata.userId;

          logStep("Processing subscription checkout completion", { customerEmail, planTier, userId });

          if (userId) {
            await supabaseClient
              .from("profiles")
              .update({ subscription_active: true })
              .eq("user_id", userId);

            // Record in subscriptions table
            const subscriptionId = typeof session.subscription === "string" ? session.subscription : (session.subscription as any)?.id;
            if (subscriptionId) {
              await supabaseClient.from("subscriptions").upsert(
                {
                  user_id: userId,
                  plan_tier: planTier,
                  status: "active",
                  stripe_customer_id: typeof session.customer === "string" ? session.customer : undefined,
                  stripe_subscription_id: subscriptionId,
                  updated_at: new Date().toISOString(),
                },
                { onConflict: "stripe_subscription_id" }
              );
            }
          }
        }
        break;
      }

      // ----------------------------------------------------
      // B. CHARGE REFUNDED
      // ----------------------------------------------------
      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        const paymentIntentId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        const refundAmount = (charge.amount_refunded || 0) / 100;

        logStep("Handling charge.refunded", { paymentIntentId, refundAmount });

        if (paymentIntentId) {
          // Update payments record
          await supabaseClient
            .from("payments")
            .update({
              status: "refunded",
              refund_amount: refundAmount,
              refunded_at: new Date().toISOString(),
              refund_reason: charge.refunds?.data?.[0]?.reason || "Customer requested refund",
            })
            .eq("stripe_payment_intent_id", paymentIntentId);

          // Update corresponding booking
          const { data: pmt } = await supabaseClient
            .from("payments")
            .select("booking_id")
            .eq("stripe_payment_intent_id", paymentIntentId)
            .maybeSingle();

          if (pmt?.booking_id) {
            await supabaseClient
              .from("bookings")
              .update({
                payment_status: "refunded",
                refund_status: "processed",
                refund_amount: refundAmount,
                updated_at: new Date().toISOString(),
              })
              .eq("id", pmt.booking_id);
          }
        }
        break;
      }

      // ----------------------------------------------------
      // C. SUBSCRIPTION STATUS SYNC (Created, Updated, Deleted)
      // ----------------------------------------------------
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const isActive = ["active", "trialing"].includes(sub.status);
        const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;

        logStep(`Handling ${event.type}`, { subscriptionId: sub.id, status: sub.status, isActive });

        // Update subscriptions table
        await supabaseClient
          .from("subscriptions")
          .update({
            status: sub.status,
            current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
            current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
            cancel_at_period_end: sub.cancel_at_period_end,
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_subscription_id", sub.id);

        // Fetch customer email to update profile
        try {
          const customer = await stripe.customers.retrieve(customerId);
          if (customer && !customer.deleted && (customer as Stripe.Customer).email) {
            const email = (customer as Stripe.Customer).email!;
            const { data: users } = await supabaseClient.auth.admin.listUsers();
            const matchedUser = users?.users?.find((u) => u.email === email);
            if (matchedUser) {
              await supabaseClient
                .from("profiles")
                .update({ subscription_active: isActive })
                .eq("user_id", matchedUser.id);
            }
          }
        } catch (err: any) {
          logStep("Customer sync lookup error", { error: err.message });
        }
        break;
      }

      // ----------------------------------------------------
      // D. INVOICE PAYMENT FAILED
      // ----------------------------------------------------
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Handling invoice.payment_failed", { invoiceId: invoice.id });
        if (invoice.subscription) {
          const subId = typeof invoice.subscription === "string" ? invoice.subscription : invoice.subscription.id;
          await supabaseClient
            .from("subscriptions")
            .update({ status: "past_due", updated_at: new Date().toISOString() })
            .eq("stripe_subscription_id", subId);
        }
        break;
      }

      // ----------------------------------------------------
      // E. STRIPE CONNECT ACCOUNT UPDATED
      // ----------------------------------------------------
      case "account.updated": {
        const account = event.data.object as Stripe.Account;
        logStep("Handling account.updated", {
          accountId: account.id,
          payoutsEnabled: account.payouts_enabled,
          detailsSubmitted: account.details_submitted,
        });

        await supabaseClient
          .from("profiles")
          .update({
            stripe_connect_enabled: account.payouts_enabled ?? false,
            stripe_connect_details_submitted: account.details_submitted ?? false,
          })
          .eq("stripe_connect_id", account.id);
        break;
      }

      // ----------------------------------------------------
      // F. INSTRUCTOR PAYOUT COMPLETED / FAILED
      // ----------------------------------------------------
      case "payout.paid":
      case "payout.failed": {
        const payout = event.data.object as Stripe.Payout;
        const accountId = event.account; // Connected account ID
        logStep(`Handling ${event.type}`, { payoutId: payout.id, amount: payout.amount / 100, accountId });

        if (accountId) {
          const { data: profile } = await supabaseClient
            .from("profiles")
            .select("user_id")
            .eq("stripe_connect_id", accountId)
            .maybeSingle();

          if (profile?.user_id) {
            await supabaseClient.from("instructor_payouts").insert({
              instructor_id: profile.user_id,
              stripe_payout_id: payout.id,
              stripe_connect_id: accountId,
              amount: payout.amount / 100,
              currency: payout.currency,
              status: event.type === "payout.paid" ? "paid" : "failed",
              arrival_date: payout.arrival_date ? new Date(payout.arrival_date * 1000).toISOString().slice(0, 10) : null,
            });
          }
        }
        break;
      }

      default:
        logStep("Unhandled event type acknowledged", { type: event.type });
        break;
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in webhook processing", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
