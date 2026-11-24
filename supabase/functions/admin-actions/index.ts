import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { requireAdminOrSuperAdmin, requireSuperAdmin, requireAAL2IfEnrolled } from "../_shared/rbac.ts";
import { authenticateUser } from "../_shared/auth.ts";
import { logTenantAudit } from "../_shared/tenant.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    // 1. Authenticate caller session token
    const user = await authenticateUser(req, supabase);

    // 2. Verify caller has admin or super_admin role
    await requireAdminOrSuperAdmin(user, supabase);

    // 3. Enforce MFA AAL2 assurance level if factor is enrolled
    await requireAAL2IfEnrolled(req, user, supabase);

    const { action, ...params } = await req.json();

    // 4. Enforce Super Admin role on destructive or privilege-escalating actions
    const superAdminOnlyActions = [
      "delete-user",
      "update-role",
      "delete-school",
      "update-setting",
    ];

    if (superAdminOnlyActions.includes(action)) {
      await requireSuperAdmin(user, supabase);
    }

    // Only initialize Stripe for actions that need it
    const stripeActions = ["get-payments", "get-analytics", "list-users", "refund-charge", "export-data", "get-school-stripe-sub", "cancel-school-stripe-sub", "create-school-stripe-sub"];
    const stripe = stripeActions.includes(action)
      ? new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { apiVersion: "2023-10-16" })
      : null;

    let result: any = {};

    // Helper to log admin activity
    const logActivity = async (actionName: string, targetType?: string, targetId?: string, details?: any) => {
      await supabase.from("admin_activity_log").insert({
        admin_id: user!.id,
        action: actionName,
        target_type: targetType || null,
        target_id: targetId || null,
        details: details || {},
      });
    };
    switch (action) {
      case "reset-password": {
        const { userId, newPassword } = params;
        const { error } = await supabase.auth.admin.updateUserById(userId, { password: newPassword });
        if (error) throw error;
        await logActivity("reset-password", "user", userId);
        result = { success: true };
        break;
      }

      case "list-users": {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false });
        
        const { data: roles } = await supabase.from("user_roles").select("*");
        
        // Get auth users for email
        const { data: authData } = await supabase.auth.admin.listUsers({ perPage: 1000 });

        // Get Stripe subscription data for all customers
        const allSubs = await stripe.subscriptions.list({ limit: 100, status: "all" });
        const customerEmails: Record<string, { start: number; end: number; status: string }> = {};
        for (const sub of allSubs.data) {
          const cust = typeof sub.customer === "string" ? await stripe.customers.retrieve(sub.customer) : sub.customer;
          if (cust && !cust.deleted && cust.email) {
            // Keep the most relevant (active > others)
            if (!customerEmails[cust.email] || sub.status === "active") {
              customerEmails[cust.email] = {
                start: sub.start_date,
                end: sub.current_period_end,
                status: sub.status,
              };
            }
          }
        }
        
        result = {
          profiles: profiles || [],
          roles: roles || [],
          authUsers: authData?.users?.map(u => ({
            id: u.id,
            email: u.email,
            created_at: u.created_at,
            last_sign_in_at: u.last_sign_in_at,
            subscription_start: u.email ? customerEmails[u.email]?.start || null : null,
            subscription_end: u.email ? customerEmails[u.email]?.end || null : null,
            stripe_sub_status: u.email ? customerEmails[u.email]?.status || null : null,
          })) || [],
        };
        break;
      }

      case "update-role": {
        const { userId, role } = params;
        // Delete existing role
        await supabase.from("user_roles").delete().eq("user_id", userId);
        // Insert new role
        const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
        if (error) throw error;
        await logActivity("update-role", "user", userId, { role });
        result = { success: true };
        break;
      }

      case "update-subscription": {
        const { userId, subscriptionActive } = params;
        const { error } = await supabase
          .from("profiles")
          .update({ subscription_active: subscriptionActive })
          .eq("user_id", userId);
        if (error) throw error;
        result = { success: true };
        break;
      }

      case "toggle-featured": {
        const { userId, published } = params;
        const { error } = await supabase
          .from("profiles")
          .update({ published })
          .eq("user_id", userId);
        if (error) throw error;
        result = { success: true };
        break;
      }

      case "update-profile": {
        const { userId, profileData } = params;
        const { error } = await supabase
          .from("profiles")
          .update(profileData)
          .eq("user_id", userId);
        if (error) throw error;
        result = { success: true };
        break;
      }

      case "update-email": {
        const { userId, newEmail } = params;
        const { error } = await supabase.auth.admin.updateUserById(userId, { email: newEmail });
        if (error) throw error;
        result = { success: true };
        break;
      }

      case "delete-user": {
        const { userId } = params;
        const { error } = await supabase.auth.admin.deleteUser(userId);
        if (error) throw error;
        await logActivity("delete-user", "user", userId);
        result = { success: true };
        break;
      }

      case "get-payments": {
        const charges = await stripe.charges.list({ limit: 100 });
        const invoices = await stripe.invoices.list({ limit: 100 });
        result = {
          charges: charges.data.map(c => ({
            id: c.id,
            amount: c.amount,
            currency: c.currency,
            status: c.status,
            email: c.billing_details?.email || c.receipt_email,
            created: c.created,
            paid: c.paid,
            refunded: c.refunded,
            amount_refunded: c.amount_refunded,
            failure_message: c.failure_message,
          })),
          invoices: invoices.data.map(i => ({
            id: i.id,
            amount_due: i.amount_due,
            amount_paid: i.amount_paid,
            currency: i.currency,
            status: i.status,
            customer_email: i.customer_email,
            created: i.created,
            due_date: i.due_date,
            period_end: i.period_end,
          })),
        };
        break;
      }

      case "get-analytics": {
        // Get subscription stats from Stripe
        const activeSubs = await stripe.subscriptions.list({ status: "active", limit: 100 });
        const pastDueSubs = await stripe.subscriptions.list({ status: "past_due", limit: 100 });
        const canceledSubs = await stripe.subscriptions.list({ status: "canceled", limit: 100 });
        
        // Get balance
        const balance = await stripe.balance.retrieve();
        
        // Get recent charges for revenue calculation
        const recentCharges = await stripe.charges.list({ limit: 100 });
        
        const { count: totalUsers } = await supabase.from("profiles").select("*", { count: "exact", head: true });
        // Count instructors excluding users who also have admin role
        const { data: allRoles } = await supabase.from("user_roles").select("user_id, role");
        const adminUserIds = new Set((allRoles || []).filter(r => r.role === "admin").map(r => r.user_id));
        const instructorCount = (allRoles || []).filter(r => r.role === "instructor" && !adminUserIds.has(r.user_id)).length;
        const studentCount = (allRoles || []).filter(r => r.role === "student" && !adminUserIds.has(r.user_id)).length;
        const { count: totalBookings } = await supabase.from("bookings").select("*", { count: "exact", head: true });
        
        result = {
          activeSubscriptions: activeSubs.data.length,
          pastDueSubscriptions: pastDueSubs.data.length,
          canceledSubscriptions: canceledSubs.data.length,
          balance: balance.available,
          totalRevenue: recentCharges.data.filter(c => c.paid).reduce((sum, c) => sum + c.amount, 0),
          failedPayments: recentCharges.data.filter(c => c.status === "failed").length,
          successfulPayments: recentCharges.data.filter(c => c.paid).length,
          totalUsers: totalUsers || 0,
          totalInstructors: instructorCount,
          totalStudents: studentCount,
          totalBookings: totalBookings || 0,
          recentCharges: recentCharges.data.slice(0, 10).map(c => ({
            amount: c.amount,
            created: c.created,
            paid: c.paid,
          })),
        };
        break;
      }

      case "get-support-messages": {
        const { data: messages } = await supabase
          .from("messages")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100);
        
        // Get profiles for sender/receiver names
        const userIds = new Set<string>();
        (messages || []).forEach(m => {
          userIds.add(m.sender_id);
          userIds.add(m.receiver_id);
        });
        
        const { data: profiles } = await supabase
          .from("profiles")
          .select("user_id, full_name")
          .in("user_id", Array.from(userIds));
        
        result = { messages: messages || [], profiles: profiles || [] };
        break;
      }

      case "get-reviews": {
        const { data: reviews } = await supabase
          .from("reviews")
          .select("*")
          .order("created_at", { ascending: false });
        
        const reviewUserIds = new Set<string>();
        (reviews || []).forEach(r => {
          reviewUserIds.add(r.student_id);
          reviewUserIds.add(r.instructor_id);
        });
        const { data: reviewProfiles } = await supabase
          .from("profiles")
          .select("user_id, full_name")
          .in("user_id", Array.from(reviewUserIds));
        
        result = { reviews: reviews || [], profiles: reviewProfiles || [] };
        break;
      }

      case "add-review": {
        const { reviewData } = params;
        const { error } = await supabase.from("reviews").insert(reviewData);
        if (error) throw error;
        result = { success: true };
        break;
      }

      case "update-review": {
        const { reviewId, reviewData } = params;
        const { error } = await supabase.from("reviews").update(reviewData).eq("id", reviewId);
        if (error) throw error;
        result = { success: true };
        break;
      }

      case "delete-review": {
        const { reviewId } = params;
        const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
        if (error) throw error;
        result = { success: true };
        break;
      }

      case "refund-charge": {
        const { chargeId, paymentIntentId, paymentId, amount, reason } = params;
        let pIntent = paymentIntentId;
        let cId = chargeId;
        let dbPayment: any = null;

        // If paymentId from database provided, resolve payment_intent_id
        if (paymentId) {
          const { data: pmt } = await supabase
            .from("payments")
            .select("*")
            .eq("id", paymentId)
            .maybeSingle();
          if (pmt) {
            dbPayment = pmt;
            pIntent = pmt.stripe_payment_intent_id || pIntent;
            cId = pmt.stripe_charge_id || cId;
          }
        }

        const refundParams: any = {};
        if (pIntent) {
          refundParams.payment_intent = pIntent;
        } else if (cId) {
          refundParams.charge = cId;
        } else {
          throw new Error("Either paymentIntentId, chargeId, or valid paymentId is required to process refund");
        }

        if (amount && Number(amount) > 0) {
          refundParams.amount = Math.round(Number(amount) * 100); // Amount in pence
        }
        if (reason) {
          refundParams.reason = reason === "fraudulent" ? "fraudulent" : "requested_by_customer";
        }

        const refund = await stripe!.refunds.create(refundParams);
        const refundGbp = (refund.amount || 0) / 100;

        // Sync with database payments table
        const paymentFilter = pIntent
          ? { stripe_payment_intent_id: pIntent }
          : cId
          ? { stripe_charge_id: cId }
          : { id: paymentId };

        await supabase
          .from("payments")
          .update({
            status: "refunded",
            refund_amount: refundGbp,
            refund_reason: reason || "Admin refund",
            refunded_at: new Date().toISOString(),
          })
          .match(paymentFilter);

        // If booking associated, sync booking refund status
        if (dbPayment?.booking_id) {
          await supabase
            .from("bookings")
            .update({
              payment_status: "refunded",
              refund_status: "processed",
              refund_amount: refundGbp,
              updated_at: new Date().toISOString(),
            })
            .eq("id", dbPayment.booking_id);
        }

        await logActivity("refund-charge", "payment", pIntent || cId || paymentId, {
          refundId: refund.id,
          amount: refundGbp,
          reason,
        });

        result = { success: true, refundId: refund.id, status: refund.status, amount: refundGbp };
        break;
      }

      case "send-payment-reminder": {
        const { userId, userEmail, userName } = params;
        // Store reminder as a system message to the user
        const reminderContent = `⚠️ Payment Reminder: Hi ${userName || "there"}, your subscription payment is coming up soon. Please ensure your payment method is up to date to avoid any interruption to your listing. Thank you!`;
        const { error } = await supabase.from("messages").insert({
          sender_id: user!.id,
          receiver_id: userId,
          content: reminderContent,
        });
        if (error) throw error;
        result = { success: true };
        break;
      }

      case "send-admin-message": {
        const { recipientId, content } = params;
        const { error } = await supabase.from("messages").insert({
          sender_id: user!.id,
          receiver_id: recipientId,
          content,
        });
        if (error) throw error;
        result = { success: true };
        break;
      }

      // ===== BOOKING MANAGEMENT =====
      case "get-bookings": {
        const { data: bookings } = await supabase
          .from("bookings")
          .select("*")
          .order("booking_date", { ascending: false })
          .limit(200);
        
        const bookingUserIds = new Set<string>();
        (bookings || []).forEach(b => { bookingUserIds.add(b.student_id); bookingUserIds.add(b.instructor_id); });
        const { data: bookingProfiles } = await supabase
          .from("profiles")
          .select("user_id, full_name")
          .in("user_id", Array.from(bookingUserIds));
        
        result = { bookings: bookings || [], profiles: bookingProfiles || [] };
        break;
      }

      case "update-booking-status": {
        const { bookingId, status, cancellationReason } = params;
        const updateData: any = { status };
        if (cancellationReason) updateData.cancellation_reason = cancellationReason;
        const { error } = await supabase.from("bookings").update(updateData).eq("id", bookingId);
        if (error) throw error;
        await logActivity("update-booking-status", "booking", bookingId, { status, cancellationReason });
        result = { success: true };
        break;
      }

      // ===== PLATFORM SETTINGS =====
      case "get-settings": {
        const { data: settings } = await supabase.from("platform_settings").select("*");
        result = { settings: settings || [] };
        break;
      }

      case "update-setting": {
        const { key, value } = params;
        const { error } = await supabase.from("platform_settings").upsert(
          { key, value, updated_at: new Date().toISOString() },
          { onConflict: "key" }
        );
        if (error) throw error;
        result = { success: true };
        break;
      }

      // ===== INSTRUCTOR VERIFICATION =====
      case "update-verification": {
        const { userId, verificationStatus, verificationNotes } = params;
        const { error } = await supabase
          .from("profiles")
          .update({ verification_status: verificationStatus, verification_notes: verificationNotes || null })
          .eq("user_id", userId);
        if (error) throw error;

        // If verified, permanently delete all uploaded documents for security
        if (verificationStatus === "verified") {
          // Get all docs for this instructor
          const { data: docs } = await supabase
            .from("instructor_documents")
            .select("id, file_url")
            .eq("instructor_id", userId);

          if (docs && docs.length > 0) {
            // Delete files from storage
            const filePaths = docs.map((d: any) => {
              // file_url may be a full URL or just the path
              if (d.file_url.includes("instructor-documents/")) {
                return d.file_url.split("instructor-documents/").pop()!;
              }
              return d.file_url;
            });
            await supabase.storage.from("instructor-documents").remove(filePaths);

            // Delete document records from DB
            await supabase
              .from("instructor_documents")
              .delete()
              .eq("instructor_id", userId);
          }
        }

        await logActivity("update-verification", "user", userId, { verificationStatus });
        result = { success: true };
        break;
      }

      // ===== DRIVING SCHOOL VERIFICATION =====
      case "get-schools": {
        const { data: schools } = await supabase
          .from("driving_schools")
          .select("*")
          .order("created_at", { ascending: false });
        
        const ownerIds = [...new Set((schools || []).map((s: any) => s.owner_id))];
        const { data: ownerProfiles } = await supabase
          .from("profiles")
          .select("user_id, full_name")
          .in("user_id", ownerIds);
        
        // Get auth emails
        const { data: authData } = await supabase.auth.admin.listUsers({ perPage: 1000 });
        const emailMap: Record<string, string> = {};
        (authData?.users || []).forEach((u: any) => { emailMap[u.id] = u.email || ""; });
        
        result = { schools: schools || [], profiles: ownerProfiles || [], emails: emailMap };
        break;
      }

      case "update-school-verification": {
        const { schoolId, verificationStatus: schoolVerifStatus, startTrial } = params;
        const updateData: any = { verification_status: schoolVerifStatus };
        
        // If approving and startTrial is true, set trial_ends_at to 7 days from now
        if (schoolVerifStatus === "verified" && startTrial) {
          const trialEnd = new Date();
          trialEnd.setDate(trialEnd.getDate() + 7);
          updateData.trial_ends_at = trialEnd.toISOString();
        }
        
        const { error } = await supabase
          .from("driving_schools")
          .update(updateData)
          .eq("id", schoolId);
        if (error) throw error;
        
        await logActivity("update-school-verification", "school", schoolId, { verificationStatus: schoolVerifStatus, startTrial });
        result = { success: true };
        break;
      }

      case "update-school-subscription": {
        const { schoolId, subscriptionActive, trialEndsAt } = params;
        const updateData: any = { updated_at: new Date().toISOString() };
        if (subscriptionActive !== undefined) updateData.subscription_active = subscriptionActive;
        if (trialEndsAt !== undefined) updateData.trial_ends_at = trialEndsAt;
        const { error } = await supabase
          .from("driving_schools")
          .update(updateData)
          .eq("id", schoolId);
        if (error) throw error;
        await logActivity("update-school-subscription", "school", schoolId, { subscriptionActive, trialEndsAt });
        result = { success: true };
        break;
      }

      case "get-school-stripe-sub": {
        const { ownerEmail } = params;
        if (!ownerEmail) throw new Error("Owner email required");
        const customers = await stripe!.customers.list({ email: ownerEmail, limit: 1 });
        if (customers.data.length === 0) {
          result = { found: false };
          break;
        }
        const customerId = customers.data[0].id;
        const subs = await stripe!.subscriptions.list({ customer: customerId, limit: 5, status: "all" });
        // Find the school subscription (price matches school price)
        const SCHOOL_PRICE_ID = "price_1TLZnMLrez1701WsXNhRaOpp";
        const schoolSub = subs.data.find((s: any) => s.items.data.some((i: any) => i.price.id === SCHOOL_PRICE_ID));
        if (!schoolSub) {
          // Return any active sub as fallback
          const anySub = subs.data[0];
          if (anySub) {
            result = {
              found: true,
              subscription_id: anySub.id,
              status: anySub.status,
              current_period_start: anySub.current_period_start,
              current_period_end: anySub.current_period_end,
              cancel_at_period_end: anySub.cancel_at_period_end,
              canceled_at: anySub.canceled_at,
              price_id: anySub.items.data[0]?.price?.id,
              amount: anySub.items.data[0]?.price?.unit_amount,
              currency: anySub.items.data[0]?.price?.currency,
              customer_id: customerId,
            };
          } else {
            result = { found: false, customer_id: customerId };
          }
          break;
        }
        result = {
          found: true,
          subscription_id: schoolSub.id,
          status: schoolSub.status,
          current_period_start: schoolSub.current_period_start,
          current_period_end: schoolSub.current_period_end,
          cancel_at_period_end: schoolSub.cancel_at_period_end,
          canceled_at: schoolSub.canceled_at,
          price_id: schoolSub.items.data[0]?.price?.id,
          amount: schoolSub.items.data[0]?.price?.unit_amount,
          currency: schoolSub.items.data[0]?.price?.currency,
          customer_id: customerId,
        };
        break;
      }

      case "cancel-school-stripe-sub": {
        const { subscriptionId, immediately } = params;
        if (!subscriptionId) throw new Error("Subscription ID required");
        let cancelledSub;
        if (immediately) {
          cancelledSub = await stripe!.subscriptions.cancel(subscriptionId);
        } else {
          cancelledSub = await stripe!.subscriptions.update(subscriptionId, { cancel_at_period_end: true });
        }
        await logActivity("cancel-school-stripe-sub", "school", subscriptionId, { immediately, status: cancelledSub.status });
        result = { success: true, status: cancelledSub.status };
        break;
      }

      case "create-school-stripe-sub": {
        const { ownerEmail, schoolId } = params;
        if (!ownerEmail) throw new Error("Owner email required");
        const SCHOOL_PRICE_ID = "price_1TLZnMLrez1701WsXNhRaOpp";
        // Find or create customer
        const customers = await stripe!.customers.list({ email: ownerEmail, limit: 1 });
        let customerId;
        if (customers.data.length > 0) {
          customerId = customers.data[0].id;
        } else {
          const newCust = await stripe!.customers.create({ email: ownerEmail });
          customerId = newCust.id;
        }
        // Create the subscription
        const newSub = await stripe!.subscriptions.create({
          customer: customerId,
          items: [{ price: SCHOOL_PRICE_ID }],
        });
        // Also activate in DB
        await supabase.from("driving_schools").update({ subscription_active: true, updated_at: new Date().toISOString() }).eq("id", schoolId);
        await logActivity("create-school-stripe-sub", "school", schoolId, { subscriptionId: newSub.id });
        result = { success: true, subscription_id: newSub.id, status: newSub.status };
        break;
      }

      case "update-school": {
        const { schoolId, name, description, website, phone, email, brand_color, slug, status, settings, subscription_tier, instructor_quota } = params;
        const updateData: any = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (website !== undefined) updateData.website = website;
        if (phone !== undefined) updateData.phone = phone;
        if (email !== undefined) updateData.email = email;
        if (brand_color !== undefined) updateData.brand_color = brand_color;
        if (slug !== undefined) updateData.slug = slug;
        if (status !== undefined) updateData.status = status;
        if (settings !== undefined) updateData.settings = settings;
        if (subscription_tier !== undefined) updateData.subscription_tier = subscription_tier;
        if (instructor_quota !== undefined) updateData.instructor_quota = instructor_quota;
        updateData.updated_at = new Date().toISOString();

        const { error } = await supabase
          .from("driving_schools")
          .update(updateData)
          .eq("id", schoolId);
        if (error) throw error;
        await logActivity("update-school", "school", schoolId, updateData);
        await logTenantAudit(supabase, {
          schoolId,
          actorId: user.id,
          action: "admin-update-tenant-settings",
          targetType: "school",
          targetId: schoolId,
          details: updateData,
        });
        result = { success: true };
        break;
      }

      case "delete-school": {
        const { schoolId } = params;
        // Delete school instructors first
        await supabase.from("school_instructors").delete().eq("school_id", schoolId);
        await supabase.from("school_invitations").delete().eq("school_id", schoolId);
        await supabase.from("school_course_requests").delete().eq("school_id", schoolId);
        const { error } = await supabase.from("driving_schools").delete().eq("id", schoolId);
        if (error) throw error;
        await logActivity("delete-school", "school", schoolId);
        result = { success: true };
        break;
      }

      case "get-school-instructors": {
        const { schoolId } = params;
        const { data: members } = await supabase
          .from("school_instructors")
          .select("*")
          .eq("school_id", schoolId)
          .order("joined_at", { ascending: false });
        
        const instrIds = (members || []).map((m: any) => m.instructor_id);
        const { data: profiles } = instrIds.length > 0
          ? await supabase.from("profiles").select("user_id, full_name, hourly_rate, location").in("user_id", instrIds)
          : { data: [] };
        
        result = { instructors: members || [], profiles: profiles || [] };
        break;
      }

      case "add-school-instructor": {
        const { schoolId, instructorEmail } = params;
        // Find user by email
        const { data: authData } = await supabase.auth.admin.listUsers({ perPage: 1000 });
        const targetUser = (authData?.users || []).find((u: any) => u.email === instructorEmail);
        if (!targetUser) throw new Error("No user found with that email");
        
        // Check they have instructor role
        const { data: roleCheck } = await supabase
          .from("user_roles")
          .select("id")
          .eq("user_id", targetUser.id)
          .eq("role", "instructor")
          .single();
        if (!roleCheck) throw new Error("User is not an instructor");
        
        // Check not already in this school
        const { data: existing } = await supabase
          .from("school_instructors")
          .select("id")
          .eq("school_id", schoolId)
          .eq("instructor_id", targetUser.id)
          .single();
        if (existing) throw new Error("Instructor already in this school");
        
        const { error } = await supabase.from("school_instructors").insert({
          school_id: schoolId,
          instructor_id: targetUser.id,
          status: "active",
        });
        if (error) throw error;
        await logActivity("add-school-instructor", "school", schoolId, { instructorId: targetUser.id });
        result = { success: true };
        break;
      }

      case "remove-school-instructor": {
        const { membershipId } = params;
        const { error } = await supabase.from("school_instructors").delete().eq("id", membershipId);
        if (error) throw error;
        await logActivity("remove-school-instructor", "school_instructor", membershipId);
        result = { success: true };
        break;
      }

      // ===== REPORTS / EXPORTS =====
      case "export-data": {
        const { dataType } = params;
        let rows: any[] = [];
        
        if (dataType === "users") {
          const { data: profiles } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
          const { data: roles } = await supabase.from("user_roles").select("*");
          const { data: authData } = await supabase.auth.admin.listUsers({ perPage: 1000 });
          rows = (authData?.users || []).map(au => {
            const profile = (profiles || []).find((p: any) => p.user_id === au.id);
            const userRole = (roles || []).find((r: any) => r.user_id === au.id);
            return {
              email: au.email,
              full_name: profile?.full_name || "",
              role: userRole?.role || "none",
              location: profile?.location || "",
              phone: profile?.phone || "",
              subscription_active: profile?.subscription_active || false,
              verification_status: profile?.verification_status || "unverified",
              created_at: au.created_at,
            };
          });
        } else if (dataType === "bookings") {
          const { data } = await supabase.from("bookings").select("*").order("booking_date", { ascending: false });
          rows = data || [];
        } else if (dataType === "payments") {
          const charges = await stripe.charges.list({ limit: 100 });
          rows = charges.data.map(c => ({
            id: c.id,
            amount: c.amount / 100,
            currency: c.currency,
            status: c.paid ? "succeeded" : "failed",
            email: c.billing_details?.email || c.receipt_email || "",
            date: new Date(c.created * 1000).toISOString(),
          }));
        } else if (dataType === "reviews") {
          const { data } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
          rows = data || [];
        }
        
        result = { rows };
        break;
      }

      case "get-activity-log": {
        const { data: logs } = await supabase
          .from("admin_activity_log")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200);
        
        const adminIds = new Set<string>();
        (logs || []).forEach(l => adminIds.add(l.admin_id));
        const { data: adminProfiles } = await supabase
          .from("profiles")
          .select("user_id, full_name")
          .in("user_id", Array.from(adminIds));
        
        result = { logs: logs || [], profiles: adminProfiles || [] };
        break;
      }

      case "get_email_logs": {
        const { startDate, statusFilter: sf } = params;
        let query = supabase
          .from("email_send_log")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(500);
        if (startDate) query = query.gte("created_at", startDate);
        if (sf) {
          if (sf === "failed") query = query.in("status", ["failed", "dlq"]);
          else if (sf === "suppressed") query = query.in("status", ["suppressed", "bounced", "complained"]);
          else query = query.eq("status", sf);
        }
        const { data: logs, error: logErr } = await query;
        if (logErr) throw logErr;
        result = { logs: logs || [] };
        break;
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    const status = msg.includes("Forbidden")
      ? 403
      : msg.includes("Unauthorized") || msg.includes("MFA Required") || msg.includes("authenticated")
      ? 401
      : 500;
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status,
    });
  }
});
