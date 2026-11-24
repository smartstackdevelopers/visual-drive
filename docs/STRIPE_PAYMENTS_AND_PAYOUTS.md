# VisualDrive 2.0 — Phase 4.3: Stripe Payments & Instructor Payouts

## 1. Executive Summary & Security Compliance

VisualDrive 2.0 provides an end-to-end, multi-tenant payment and payouts infrastructure using Stripe in GBP (£).

### Strict Security Rules Enforced:
1. **Zero Cardholder Data Storage**: Card numbers, expiration dates, and CVVs are handled exclusively by Stripe Elements and Stripe Checkout. No cardholder data ever touches application servers or database tables.
2. **Secrets Isolation**: `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are managed strictly within Supabase Edge Function environment secrets and are never exposed to client-side bundles.
3. **Stripe Test Mode**: Development and automated test suites operate strictly in Stripe Test Mode (`sk_test_...` / `pk_test_...`).
4. **Webhook Signature Verification**: Every incoming webhook event must pass cryptographic signature verification via `stripe.webhooks.constructEvent(body, sig, webhookSecret)`.
5. **Idempotency Protection**: Every processed event is recorded in `public.stripe_webhook_events` to prevent double-charging or duplicate event handling upon Stripe retries.

---

## 2. Stripe Checkout & Lesson Payments

- **Edge Function**: `supabase/functions/create-checkout/index.ts`
- **Supported Modes**:
  1. `mode: "payment"`: For student lesson bookings.
     - Looked up securely from `public.bookings` using the server-side client to prevent frontend price tampering.
     - Units converted strictly to integer pence: `unitAmountPence = Math.round(booking.price * 100)`.
     - Currency: `gbp` (£).
     - Success & Cancel Redirects:
       - Success: `${origin}/student-dashboard?tab=bookings&payment=success&booking_id=${booking.id}`
       - Cancel: `${origin}/student-dashboard?tab=bookings&payment=cancelled&booking_id=${booking.id}`
  2. `mode: "subscription"`: For recurring SaaS subscriptions.
     - Configured plans:
       - Basic: `price_1TMWnZLrez1701WsBkoD5LP6` (£8.99/mo)
       - Professional: `price_1TMWnZLrez1701WsProPlan` (£18.99/mo)
       - Premium: `price_1TMWnZLrez1701WsPremPlan` (£29.99/mo)
       - School: `price_1TLZnMLrez1701WsXNhRaOpp` (£79.99/mo)
       - Student Community Pass: `price_1TY5LTLrez1701Wsov1rSgjZ` (£5.99/mo)

---

## 3. Stripe Connect & Instructor Payouts

- **Edge Function**: `supabase/functions/stripe-connect/index.ts`
- **Account Type**: Stripe Express UK individual accounts (`country: "GB"`, `business_type: "individual"`, `mcc: "8299"`).
- **Capabilities Requested**: `card_payments` and `transfers`.
- **Supported Actions**:
  1. `onboard`: Generates custom account onboarding link with return and refresh URLs.
  2. `check-status`: Retrieves account status, updates `profiles.stripe_connect_enabled` and `profiles.stripe_connect_details_submitted`.
  3. `get-balance`: Retrieves instructor's live available and pending balances in GBP (£) via `stripe.balance.retrieve({ stripeAccount: accountId })`.
  4. `dashboard-link`: Generates single sign-on link to the Stripe Express Dashboard.

---

## 4. Payment Distribution & Commercial Rules

- **Platform Commission**:
  - VisualDrive 2.0 operates with **0% commission** on lesson fees for subscribed instructors (`commission_rate: 0` in `platform_settings`). Instructors retain 100% of their hourly rates.
  - When a non-zero commission rate is configured in `platform_settings`, the platform automatically deducts `application_fee_amount = Math.round((price * commission_rate) / 100)`.
- **Direct Destination Transfer**:
  - For instructors with verified connected accounts, lesson checkout applies destination transfers:
    ```typescript
    payment_intent_data: {
      application_fee_amount: platformFeePence > 0 ? platformFeePence : undefined,
      transfer_data: { destination: instructorProfile.stripe_connect_id }
    }
    ```

---

## 5. Refunds & Reconciliation

- **Admin Refund Engine**: `supabase/functions/admin-actions/index.ts` (`action: "refund-charge"`)
- **Supported Controls**:
  - Full and partial refunds (`amount` in GBP converted to integer pence).
  - Identification by `paymentIntentId`, `chargeId`, or database `paymentId`.
  - Reason tracking (`requested_by_customer`, `duplicate`, `fraudulent`).
- **State Synchronization**:
  - Synchronizes `public.payments` (`status = 'refunded'`, `refund_amount`, `refund_reason`, `refunded_at = now()`).
  - Synchronizes `public.bookings` (`payment_status = 'refunded'`, `refund_status = 'processed'`, `refund_amount`).

---

## 6. Webhook Architecture & Idempotency

- **Edge Function**: `supabase/functions/stripe-webhook/index.ts`
- **Idempotency**: Checked against `public.stripe_webhook_events`. Duplicates return `{ received: true, duplicate: true }` without re-executing business logic.
- **Handled Events**:
  - `checkout.session.completed`: Dispatches lesson payment or subscription activation.
  - `charge.refunded`: Synchronizes refund records in database.
  - `customer.subscription.created | updated | deleted`: Synchronizes subscription status with `public.subscriptions` and `profiles.subscription_active`.
  - `invoice.payment_failed`: Marks subscription as `past_due`.
  - `account.updated`: Synchronizes instructor Connected account capabilities (`payouts_enabled`).
  - `payout.paid | failed`: Records payout entries in `public.instructor_payouts`.

---

## 7. Frontend Portals

1. **Learner Portal** (`src/pages/StudentDashboard.tsx`):
   - Added direct "Pay with Stripe" button on pending/unpaid bookings.
   - Live URL payment response listeners (`?payment=success` and `?payment=cancelled`).
   - "Payments & Receipts" tab displaying payment history, VAT invoices, and refund badges.
2. **Instructor Portal** (`src/components/StripeConnectPayoutsCard.tsx`):
   - Displays live available balance and pending balance in GBP (£).
   - Direct button to Stripe Express Dashboard.
   - Payout status indicators ("Payouts Active", "Pending Verification", "Not Connected").
3. **Admin Panel** (`src/pages/AdminPanel.tsx`):
   - Payment history ledger with filter options (`all`, `succeeded`, `failed`, `refunded`).
   - One-click refund modal calling the secured admin refund endpoint.

---

## 8. Verification & Quality Assurance Report

- **Test Suite**: `src/test/stripe-payments-payouts.test.ts` (13 tests) + 7 existing suites.
- **Results**: **8 test files, 86 passed, 0 failed** (`npx.cmd vitest run`).
- **Production Build**: `npm.cmd run build` compiled **0 errors** in 38.8s.
- **Server Health**: Dev server responding with `HTTP/1.1 200 OK` on `http://localhost:8080/`.
