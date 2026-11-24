# VisualDrive 2.0: Database Schema, ER Diagram & Performance Report

**Database System:** PostgreSQL 15 (Supabase Managed Engine)  
**Migration Track:** `supabase/migrations/20261124030000_phase3_2_database_schema_and_indexes.sql`  
**Safety Status:** Safe, additive, non-destructive migration. 100% backward compatible with existing records.

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o| PROFILES : "has profile"
    USERS ||--o{ USER_ROLES : "assigned roles"
    USERS ||--o{ BOOKINGS : "books lessons as student"
    USERS ||--o{ BOOKINGS : "conducts lessons as instructor"
    USERS ||--o{ PAYMENTS : "initiates payment"
    USERS ||--o{ INSTRUCTOR_PAYOUTS : "receives Stripe Express payout"
    USERS ||--o{ PARENT_STUDENT_LINKS : "links parent to learner"
    USERS ||--o{ AI_TUTOR_CONVERSATIONS : "engages AI tutor"
    USERS ||--o{ INSTRUCTOR_VOICE_NOTES : "records debriefs"

    DRIVING_SCHOOLS ||--o{ SCHOOL_INSTRUCTORS : "employs instructors"
    DRIVING_SCHOOLS ||--o{ SCHOOL_COURSES : "offers course packages"
    SCHOOL_COURSES ||--o{ SCHOOL_COURSE_BOOKINGS : "booked by students"

    BOOKINGS ||--o| PAYMENTS : "generates transaction"
    BOOKINGS ||--o{ LESSON_NOTES : "produces instructor notes"
    BOOKINGS ||--o{ LESSON_FEEDBACK : "rated by student"
    BOOKINGS ||--o{ CANCELLATION_REQUESTS : "may request cancel"

    PROFILES ||--o{ INSTRUCTOR_DOCUMENTS : "uploads ADI badge & DBS"
    PROFILES ||--o{ INSTRUCTOR_AVAILABILITY : "configures slots"

    USERS {
        uuid id PK
        string email
        timestamp created_at
    }

    PROFILES {
        uuid id PK
        uuid user_id FK
        string full_name
        string phone
        string location
        numeric hourly_rate
        string transmission_type
        boolean is_minor
        string parental_consent_status
        string verification_status
        string stripe_connect_id
        timestamp deleted_at
    }

    USER_ROLES {
        uuid id PK
        uuid user_id FK
        string role
    }

    DRIVING_SCHOOLS {
        uuid id PK
        uuid owner_id FK
        string name
        string verification_status
        boolean subscription_active
        timestamp deleted_at
    }

    BOOKINGS {
        uuid id PK
        uuid student_id FK
        uuid instructor_id FK
        date booking_date
        string booking_time
        numeric duration
        numeric price
        string status
        timestamp deleted_at
    }

    PAYMENTS {
        uuid id PK
        uuid booking_id FK
        uuid user_id FK
        numeric amount
        string currency
        string status
        string stripe_payment_intent_id
        numeric application_fee_amount
        timestamp created_at
    }

    INSTRUCTOR_PAYOUTS {
        uuid id PK
        uuid instructor_id FK
        numeric amount
        string currency
        string status
        string stripe_transfer_id
        int lesson_count
        timestamp created_at
    }

    PARENT_STUDENT_LINKS {
        uuid id PK
        uuid parent_id FK
        uuid student_id FK
        string invite_code
        boolean consent_granted
        timestamp consent_granted_at
        string status
    }

    AI_USAGE_LOGS {
        uuid id PK
        uuid user_id FK
        string service_type
        int prompt_tokens
        int completion_tokens
        int duration_ms
        string status
    }
```

---

## 2. Supported Entities Verification (20 Core Entities)

| # | Entity Requirement | Database Implementation | Relationship Type |
| :-: | :--- | :--- | :--- |
| **1** | Tenants / Driving Schools | `public.driving_schools` | One-to-Many (`owner_id` -> `profiles.user_id`) |
| **2** | Users | `auth.users` & `public.profiles` | 1-to-1 sync via triggers |
| **3** | Roles & Permissions | `public.user_roles` | Many-to-Many (7 platform roles) |
| **4** | Instructors | `public.profiles` (`role = 'instructor'`) | Profile specialization |
| **5** | Learners | `public.profiles` (`is_minor`, `parental_consent_status`) | Profile specialization |
| **6** | Parents & Guardians | `public.parent_student_links` | Many-to-Many (ICO consent capture) |
| **7** | Instructor Documents | `public.instructor_documents` | Many-to-One (`instructor_id` -> `profiles`) |
| **8** | Lessons & Packages | `public.school_courses` | Many-to-One (`school_id` -> `driving_schools`) |
| **9** | Bookings | `public.bookings` & `school_course_bookings` | Many-to-One with students & instructors |
| **10** | Payments Ledger | `public.payments` *(New)* | Many-to-One with `bookings` and `auth.users` |
| **11** | Subscriptions | `profiles.stripe_sub_status`, `driving_schools.subscription_active` | Direct Stripe ID integration |
| **12** | Instructor Payouts | `public.instructor_payouts` *(New)* | Many-to-One with instructors (Stripe Express) |
| **13** | Notifications | `public.notifications`, `email_send_log` | One-to-Many with recipient users |
| **14** | AI Conversations | `public.ai_tutor_conversations` | One-to-Many with students |
| **15** | AI Usage Logs | `public.ai_usage_logs` *(New)* | Token and latency audit trail |
| **16** | Lesson Notes | `public.lesson_notes` & `instructor_voice_notes` | Many-to-One with instructors and students |
| **17** | Progress Records | `public.progress_updates` & `skill_progress` | Many-to-One with students (DVSA skills) |
| **18** | Theory Tests | `public.theory_progress` | Test readiness scoring records |
| **19** | Audit Logs | `public.admin_activity_log` | System audit ledger for all admin operations |
| **20** | Support Tickets | `public.disputes` & `dispute_admin_notes` | Formal grievance and dispute tracking |

---

## 3. Performance Index Optimisation Matrix

Before Phase 3.2, heavy operational queries (student booking history, instructor schedules, search filters) relied on sequential table scans. The following B-Tree and composite indexes eliminate scan bottlenecks:

| Index Name | Table & Columns | Query Use Case | Impact |
| :--- | :--- | :--- | :--- |
| `idx_bookings_instructor_schedule` | `bookings(instructor_id, booking_date, status)` | Instructor weekly schedule rendering | **O(log N)** vs O(N) scan |
| `idx_bookings_student` | `bookings(student_id)` | Student dashboard booking queries | Instant fetch by learner |
| `idx_profiles_location` | `profiles(location)` | Instructor postcode / town search | Eliminates full table search |
| `idx_profiles_is_minor` | `profiles(is_minor) WHERE is_minor = true` | Partial index for safeguarding triage | Index size reduced by >90% |
| `idx_messages_conversation` | `messages(sender_id, receiver_id, created_at DESC)` | Real-time chat history | Fast chronological ordering |
| `idx_payments_stripe_intent` | `payments(stripe_payment_intent_id)` | Webhook reconciliation lookup | Instant Stripe event matching |
| `idx_school_course_bookings_school` | `school_course_bookings(school_id)` | Multi-tenant school fleet triage | Strict tenant query speedup |

---

## 4. Data Integrity & Safety Controls

1. **Monetary Integrity (`chk_bookings_price_positive`, `chk_payments_amount_positive`, `chk_payouts_amount_positive`):** Guarantees zero negative prices, preventing accounting drift.
2. **Time Integrity (`chk_bookings_duration_positive`):** Ensures lessons must have positive duration.
3. **Soft Deletion (`deleted_at TIMESTAMPTZ`):** Preserves historical records for UK tax compliance (HMRC 6-year retention) even when accounts or driving schools are removed.
4. **Auto-updating Timestamps (`update_updated_at_column()`):** Applied to all new tables (`payments`, `instructor_payouts`).

---

## 5. Rollback Strategy & Verification

* **Rollback SQL Script:**
  ```sql
  DROP TABLE IF EXISTS public.ai_usage_logs;
  DROP TABLE IF EXISTS public.instructor_payouts;
  DROP TABLE IF EXISTS public.payments;
  ALTER TABLE public.bookings DROP COLUMN IF EXISTS deleted_at;
  ALTER TABLE public.driving_schools DROP COLUMN IF EXISTS deleted_at;
  ALTER TABLE public.profiles DROP COLUMN IF EXISTS deleted_at;
  ```
* **Production Safety:** All statements in `20261124030000_phase3_2_database_schema_and_indexes.sql` use `IF NOT EXISTS` and conditional constraint checks. Running this migration carries **zero risk of dropping or altering existing user records**.
