# VisualDrive 2.0: Backend Architecture & API Specification

**Platform:** VisualDrive 2.0 (UK AI-Powered Driving School SaaS)  
**Backend Architecture:** Serverless Edge Functions (Deno / TypeScript) + Managed PostgreSQL 15 with Row-Level Security (RLS)  
**Authentication & Authorization:** Supabase Auth (JWT Bearer) + 7-Role Granular RBAC  
**Regulatory Standards:** UK DVSA Approved Driving Instructor (ADI) Compliance, UK GDPR / Data Protection Act 2018, UK ICO Children's Code (Age Appropriate Design Code)

---

## 1. High-Level Backend Topology

```mermaid
flowchart TD
    subgraph Client Layer
        Web[Vite + React 18 Web App]
        Mobile[Capacitor iOS & Android App]
    end

    subgraph API Gateway & Edge Runtime
        Gateway[Supabase API Gateway / Kong]
        Config[supabase/config.toml Function Registry]
    end

    subgraph Serverless Edge Functions [Deno TypeScript]
        AdminActions["admin-actions (37 Action Controller)"]
        AIHighwayTutor["ai-highway-code-tutor (RAG & Safety Guard)"]
        VoiceDebrief["voice-to-notes (Whisper Lesson Summariser)"]
        StripeConnect["stripe-connect (Express Onboarding & Payouts)"]
        Checkout["create-checkout & customer-portal"]
        Webhooks["stripe-webhook (Subscription Lifecycle)"]
        EmailSystem["send-transactional-email & process-email-queue"]
        SharedUtil["_shared (cors, response, auth, validation)"]
    end

    subgraph Data & Persistence Layer [PostgreSQL 15]
        Profiles["profiles & profiles_public"]
        Roles["user_roles (7-Role Enterprise RBAC)"]
        Bookings["bookings & cancellation_requests"]
        Schools["driving_schools & school_instructors"]
        ParentLinks["parent_student_links (ICO Consent)"]
        RPCs["claim_parent_invite & export_my_user_data"]
        Storage["Storage Buckets (avatars, instructor-documents)"]
    end

    Client Layer --> Gateway
    Gateway --> Config
    Gateway --> Serverless Edge Functions
    Gateway --> Data & Persistence Layer
    Serverless Edge Functions --> Data & Persistence Layer
```

---

## 2. Directory & Module Organisation

```
supabase/
├── config.toml                              # Central function declaration & JWT settings
├── migrations/                              # 70+ sequential SQL schema migrations
│   ├── ...
│   └── 20261124000000_sprint1_roles_and_parent_consent.sql
└── functions/
    ├── _shared/                             # Universal shared backend modules
    │   ├── cors.ts                          # Standard CORS headers & pre-flight handler
    │   ├── response.ts                      # Universal jsonSuccess & jsonError envelope
    │   ├── auth.ts                          # Bearer token extractor & RBAC validator
    │   ├── validation.ts                    # UK postcode, phone, and string sanitizer
    │   ├── types.ts                         # Universal pagination and domain interfaces
    │   ├── email-templates/                 # Marketing and platform notification templates
    │   └── transactional-email-templates/   # System transactional emails (receipts, bookings)
    ├── admin-actions/                       # Super Admin & School Admin controller (37 actions)
    ├── ai-highway-code-tutor/               # Curated UK Highway Code AI guidance
    ├── voice-to-notes/                      # Instructor speech debrief to structured lesson notes
    ├── stripe-connect/                      # Stripe Express onboarding, status & dashboard link
    ├── create-checkout/                     # Subscription & lesson booking payment sessions
    ├── customer-portal/                     # Stripe customer self-service billing portal
    ├── check-subscription/                  # Instructor solo listing subscription checker
    ├── check-student-subscription/          # Student community pass checker
    ├── stripe-webhook/                      # Stripe webhook ingestion & database synchroniser
    ├── send-transactional-email/            # Resend email dispatcher
    ├── process-email-queue/                 # Background queue consumer (verify_jwt = true)
    ├── calendar-feed/                       # Dynamic iCal / .ics calendar sync for instructors
    ├── notify-cancellation/                 # Cancellation broadcast notifications
    ├── notify-user/                         # In-app notification dispatcher
    ├── send-lesson-reminders/               # Scheduled 24h & 2h lesson reminder worker
    ├── check-trial-expiry/                  # 7-day instructor trial warning worker
    ├── deactivate-expired-trials/           # Automated trial expiration enforcement
    ├── elevenlabs-tts/                      # High-fidelity audio speech synthesis
    ├── launch-platform/                     # Pre-launch waitlist to public migration
    ├── handle-email-suppression/            # Bounce/complaint suppression handler
    ├── handle-email-unsubscribe/            # One-click email unsubscribe handler
    └── preview-transactional-email/         # Template rendering preview sandbox
```

---

## 3. Role-Based Access Control (RBAC) Matrix

VisualDrive 2.0 implements 7 enterprise platform roles stored in `public.user_roles`:

| Role Name | Scope | Accessible Routes / Services | RLS Enforcement Rule |
| :--- | :--- | :--- | :--- |
| **`super_admin`** | Entire Platform | Super Admin Center, all tenants, disputes, full data export | Bypasses standard tenant filters; full write access via service-role |
| **`admin`** | Operations | School approvals, instructor document verification, billing triage | Operations triage only |
| **`support`** | Help Desk | Support message threads, review moderation, dispute mediation | Read-only across user records; write on tickets/disputes |
| **`school_owner`** | Driving School | Fleet schedule, course packages, instructor fleet invitations | Multi-tenant isolation scoped to `school_id = owner_school.id` |
| **`instructor`** | ADI Professional | Schedule, availability, lesson notes, earnings, Stripe Express | Scoped to `instructor_id = auth.uid()` |
| **`student`** | Learner Driver | Find instructors, bookings, payments, theory progress, AI tutor | Scoped to `student_id = auth.uid()` |
| **`parent`** | Guardian | Linked learner schedule, DVSA test readiness, feedback notes | Read-only scoped to active links in `parent_student_links` |

---

## 4. API Endpoint Inventory (By User Role)

### A. Super Admin & Platform Operations (`admin-actions`)
* `POST /functions/v1/admin-actions { action: "list-users" }` — Full paginated user directory with role filters.
* `POST /functions/v1/admin-actions { action: "update-role" }` — Delegate or revoke any of the 7 system roles.
* `POST /functions/v1/admin-actions { action: "update-verification" }` — Approve or reject ADI badge/DBS credentials.
* `POST /functions/v1/admin-actions { action: "get-analytics" }` — High-density platform metrics, MRR, and booking volume.
* `POST /functions/v1/admin-actions { action: "get-schools" }` — Multi-tenant driving school registry.
* `POST /functions/v1/admin-actions { action: "update-setting" }` — Update platform fees, AI Highway Code status, and disclaimers.

### B. Instructor Endpoints
* `POST /functions/v1/stripe-connect { action: "onboard" }` — Creates UK Stripe Express connected account.
* `POST /functions/v1/stripe-connect { action: "check-status" }` — Synchronizes payout and bank verification status.
* `POST /functions/v1/voice-to-notes` — Audio debrief to structured lesson notes (strengths, faults, parent SMS).
* `GET /functions/v1/calendar-feed?token=...` — Live iCal calendar feed subscription.
* `POST /functions/v1/create-checkout { priceId: "..." }` — £8.99/mo Instructor Solo subscription.

### C. Learner Endpoints
* `POST /functions/v1/ai-highway-code-tutor` — Highway Code queries with DVSA disclaimers and safety guards.
* `POST /rest/v1/rpc/export_my_user_data` — One-click JSON data archive export under UK GDPR Article 20.
* `POST /rest/v1/bookings` — Conflict-checked booking creation with 30-min buffer protection.

### D. Parent Endpoints
* `POST /rest/v1/rpc/claim_parent_invite` — Claims 6-character learner invite code, recording ICO digital consent.
* `GET /rest/v1/bookings?select=...` — Read-only access to linked minor's lesson schedule.
* `GET /rest/v1/lesson_notes?select=...` — Read-only access to instructor feedback and debriefs.

---

## 5. Standardized Response Format

All modern VisualDrive 2.0 edge functions return a predictable envelope defined in `supabase/functions/_shared/response.ts`:

```json
{
  "success": true,
  "data": {
    "bookingId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "status": "confirmed"
  },
  "error": null,
  "meta": {
    "timestamp": "2026-11-24T07:45:00.000Z",
    "version": "2.0.0"
  }
}
```

Error response:
```json
{
  "success": false,
  "data": null,
  "error": {
    "message": "Invalid or expired session token",
    "code": "ERR_401",
    "details": null
  },
  "meta": {
    "timestamp": "2026-11-24T07:45:00.000Z",
    "version": "2.0.0"
  }
}
```

---

## 6. Security & Rate-Limiting Controls

1. **Bearer Token Verification:** Authorization headers are validated through Supabase GoTrue with signature verification.
2. **Service Role Isolation:** The `SUPABASE_SERVICE_ROLE_KEY` is restricted strictly to backend Edge Functions. It is never exposed in client bundles or public repositories.
3. **Storage RLS Policies:**
   * `avatars`: Public read, write restricted to file owner (`auth.uid() = foldername`).
   * `instructor-documents`: Private read, write restricted to file owner and verified Super Admins via signed URLs.
4. **Rate Limiting:**
   * Frontend: Client-side booking limiter (max 5 requests per 10 minutes) in `RequestLessonDialog.tsx`.
   * Edge Functions: Supabase Kong gateway rate limiting protects edge invocations from volumetric abuse.
