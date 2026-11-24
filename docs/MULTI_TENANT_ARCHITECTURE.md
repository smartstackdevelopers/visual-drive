# VisualDrive 2.0 — Multi-Tenant Architecture & Data Isolation Specification

**Phase**: 3.4  
**Status**: Production Ready  
**Date**: November 2026  
**Standards**: PostgreSQL Row-Level Security (RLS) / RFC 6238 TOTP / OWASP Multi-Tenancy ASVS  

---

## 1. Executive Summary

VisualDrive 2.0 is designed as a secure, shared-database, shared-schema multi-tenant platform. Multiple independent UK driving schools operate within the same infrastructure while ensuring total data segregation, zero cross-tenant visibility, and fine-grained administrative oversight.

### Core Multi-Tenant Invariants
1. **Engine-Level Isolation**: PostgreSQL Row-Level Security (RLS) enforces tenant barriers at the query planning layer. No client query or API caller can bypass RLS without explicitly possessing the `super_admin` role.
2. **Explicit Resource Attribution**: All tenant-scoped resources (`bookings`, `payments`, `ai_usage_logs`, `school_instructors`, `school_courses`, `school_course_bookings`, `tenant_activity_log`) maintain indexed foreign key links to `public.driving_schools(id)`.
3. **Safe Context Resolution**: Edge Functions extract and validate tenant headers (`x-tenant-id`, `x-school-id`) against database-backed membership. A caller cannot supply an arbitrary `school_id` to tamper with another school's data.

---

## 2. Multi-Tenant Entity & Resource Model

```mermaid
erDiagram
    DRIVING_SCHOOL ||--o{ SCHOOL_INSTRUCTOR : "employs"
    DRIVING_SCHOOL ||--o{ SCHOOL_COURSE : "offers"
    DRIVING_SCHOOL ||--o{ SCHOOL_COURSE_BOOKING : "schedules"
    DRIVING_SCHOOL ||--o{ BOOKING : "manages"
    DRIVING_SCHOOL ||--o{ PAYMENT : "collects"
    DRIVING_SCHOOL ||--o{ AI_USAGE_LOG : "consumes"
    DRIVING_SCHOOL ||--o{ TENANT_ACTIVITY_LOG : "records"
    DRIVING_SCHOOL ||--o{ INSTRUCTOR_DOCUMENT : "verifies"

    DRIVING_SCHOOL {
        uuid id PK
        uuid owner_id FK
        text name
        text slug UK
        text status
        text subscription_tier
        jsonb settings
        boolean published
    }

    BOOKING {
        uuid id PK
        uuid school_id FK
        uuid student_id FK
        uuid instructor_id FK
        date booking_date
        text status
    }

    PAYMENT {
        uuid id PK
        uuid school_id FK
        uuid booking_id FK
        uuid user_id FK
        numeric amount
        text status
    }

    TENANT_ACTIVITY_LOG {
        uuid id PK
        uuid school_id FK
        uuid actor_id FK
        text action
        jsonb details
    }
```

---

## 3. Row-Level Security (RLS) Policies

All multi-tenant tables are protected with PostgreSQL Row-Level Security defined in [`supabase/migrations/20261124040000_phase3_4_multi_tenant_isolation.sql`](file:///d:/va%20driving/supabase/migrations/20261124040000_phase3_4_multi_tenant_isolation.sql).

### 3.1 Security Definer Helper Functions
- **`public.is_school_owner(school_uuid, user_uuid)`**: Returns `true` if `user_uuid` is the registered `owner_id` of `school_uuid`.
- **`public.is_school_active_instructor(school_uuid, user_uuid)`**: Returns `true` if `user_uuid` is an active instructor in `public.school_instructors`.
- **`public.can_access_tenant(school_uuid, user_uuid)`**: Returns `true` for the school owner, active instructors, or platform `super_admin`.

### 3.2 Tenant Isolation Matrix

| Table | Operation | Policy Enforcement |
|---|---|---|
| `driving_schools` | ALL | `auth.uid() = owner_id` OR `role = 'super_admin'` |
| `driving_schools` | SELECT | Published schools visible to marketplace; private data restricted to owner, active instructors, and admins |
| `school_instructors` | ALL | Restricted to school owner OR `super_admin` |
| `school_instructors` | SELECT | Restricted to school owner, the instructor themselves, OR `super_admin` |
| `school_course_bookings` | ALL | Owner of `school_id`, assigned instructor, student driver, OR `super_admin` |
| `bookings` | SELECT | Student, instructor, school owner (when `school_id` matches), OR `admin`/`super_admin` |
| `payments` | SELECT | Paying student, instructor, school owner (when `school_id` matches), OR `admin`/`super_admin` |
| `instructor_documents` | SELECT | Instructor, school owner (only for currently active instructors of that school), OR `admin` |
| `tenant_activity_log` | SELECT | Restricted strictly to the school owner OR `super_admin` |

---

## 4. Backend Tenant Resolution & Middleware

Backend Edge Functions import the shared tenant guards in [`supabase/functions/_shared/tenant.ts`](file:///d:/va%20driving/supabase/functions/_shared/tenant.ts):

### 4.1 Request Flow
```mermaid
sequenceDiagram
    autonumber
    actor Client as School Owner (Tenant A)
    participant Edge as Supabase Edge Function
    participant TenantGuard as _shared/tenant.ts
    participant DB as PostgreSQL (RLS)

    Client->>Edge: POST /admin-actions (x-tenant-id: Tenant A)
    Edge->>TenantGuard: resolveTenantContext(req, user, supabase)
    TenantGuard->>TenantGuard: extractTenantId(req)
    TenantGuard->>DB: Query driving_schools where id = Tenant A
    DB-->>TenantGuard: School details (owner_id = Client.uid)
    TenantGuard-->>Edge: TenantContext { schoolId: Tenant A, isOwner: true }
    Edge->>DB: UPDATE driving_schools where id = Tenant A
    DB-->>Edge: Row updated (RLS passed)
    Edge->>TenantGuard: logTenantAudit(Tenant A, "update-settings")
    TenantGuard->>DB: INSERT into tenant_activity_log
    Edge-->>Client: 200 OK
```

### 4.2 Cross-Tenant Rejection Flow
If an actor from Tenant A presents `x-tenant-id: Tenant B` or includes `{ school_id: Tenant B }` in the payload:
1. `resolveTenantContext` verifies `school.owner_id === user.id` and checks `school_instructors`.
2. As the caller possesses no valid role within Tenant B, the guard immediately throws:
   ```
   403 Forbidden: Cross-tenant access denied. User 'user-a' has no verified membership in driving school 'Tenant B'.
   ```
3. Database execution is halted before any database mutation can occur.

---

## 5. Audit, Logging & Compliance

Each tenant maintains an isolated, tamper-evident activity ledger in `public.tenant_activity_log`:
- **Captured Metadata**: Actor user ID, action name, target type (e.g., `course_booking`, `instructor`, `school_settings`), target ID, IP address, user agent, and timestamp.
- **Tenant Scope**: School owners can inspect activity within their own fleet; cross-school visibility is blocked by RLS.
- **Platform Super Admin**: Can view all tenant audit streams for platform incident response and dispute resolution.

---

## 6. Automated Security Test Evidence

17 automated security unit tests in [`src/test/multi-tenant-isolation.test.ts`](file:///d:/va%20driving/src/test/multi-tenant-isolation.test.ts) execute across every build checkpoint:

- **Users Isolation**: Verified that queries for Tenant A exclude all pupil records from Tenant B.
- **Bookings Isolation**: Verified that Tenant A cannot read, query, or mutate Tenant B booking records.
- **Payments Isolation**: Verified that financial summaries and payment ledgers are segmented by `school_id`.
- **Documents Privacy**: Verified that sensitive instructor credentials (ADI badge, DBS certificates) cannot be inspected by external school owners.
- **AI Conversations & Usage**: Verified that AI tutor token usage and conversations are strictly isolated.
- **Boundary Assertion**: Verified that attempts to perform cross-tenant operations throw explicit `Cross-tenant access violation` exceptions.
- **Super Admin Exception**: Verified that Super Administrators retain multi-tenant switching capabilities.
