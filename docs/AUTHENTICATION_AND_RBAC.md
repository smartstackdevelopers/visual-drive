# VisualDrive 2.0 — Authentication, RBAC & Multi-Factor Authentication (MFA) Specification

**Phase**: 3.3  
**Status**: Production Ready  
**Date**: November 2026  
**Standard**: OWASP ASVS 4.0 Level 2 / RFC 6238 TOTP / RFC 7519 JWT  

---

## 1. Executive Summary

VisualDrive 2.0 enforces a defence-in-depth security model across all client interfaces and serverless Edge Functions. The platform implements:
- **Centralised Role-Based Access Control (RBAC)** across 7 distinct roles.
- **Mandatory RFC 6238 Time-based One-Time Password (TOTP) Multi-Factor Authentication** for administrative roles (`admin`, `super_admin`).
- **Authenticator Assurance Level 2 (AAL2)** enforcement on high-privilege sessions and destructive backend operations.
- **Zero Client-Trust Backend Guards**: All Edge Functions independently authenticate JWT signatures and verify database-backed user roles rather than trusting client claims.

---

## 2. Platform Role Hierarchy

VisualDrive 2.0 recognises seven explicit platform roles stored in `public.user_roles`:

```mermaid
flowchart TD
    SA["Super Admin (super_admin)"]
    ADM["Platform Admin (admin)"]
    SUP["Support Specialist (support)"]
    SO["Driving School Owner (school_owner)"]
    INS["Driving Instructor (instructor)"]
    STU["Learner / Student (student)"]
    PAR["Parent / Sponsor (parent)"]

    SA --> ADM
    SA --> SUP
    ADM --> SO
    SO --> INS
    INS --> STU
    PAR -.->|Monitors| STU
```

| Role | Scope | MFA Mandate | Primary Focus |
|---|---|---|---|
| `super_admin` | Global Platform | **Mandatory (TOTP / AAL2)** | Full system control, role assignments, user deletion, global platform settings, financial reconciliation. |
| `admin` | Operations | **Mandatory (TOTP / AAL2)** | Platform operations, instructor verification, dispute triage, refunds, bookings oversight. |
| `support` | Tier-1 / Tier-2 Support | Optional | Ticket triage, dispute investigation, read-only user and booking access. |
| `school_owner` | Tenant Fleet | Optional | Driving school instructor roster, fleet scheduling, student assignments, school earnings. |
| `instructor` | Autonomous Professional | Optional | Lesson calendar, diary management, pupil progress grading, student voice debriefs, payout requests. |
| `student` | Learner Driver | Optional | Booking lessons, viewing test readiness, paying instructor, AI theory tutor. |
| `parent` | Sponsor / Guardian | Optional | Read-only lesson attendance, road progress tracking, payment sponsorship. |

---

## 3. Central Permission Matrix

The application codebase defines 31 granular permissions in [`src/lib/rbac.ts`](file:///d:/va%20driving/src/lib/rbac.ts):

| Permission | `super_admin` | `admin` | `support` | `school_owner` | `instructor` | `student` | `parent` |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Dashboards** | | | | | | | |
| `dashboard:super_admin` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `dashboard:admin` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `dashboard:school` | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| `dashboard:instructor` | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| `dashboard:student` | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| `dashboard:parent` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **User Management** | | | | | | | |
| `users:view` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `users:edit` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `users:change_role` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `users:delete` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Instructor Operations** | | | | | | | |
| `instructors:verify` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `instructors:manage_fleet`| ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **Learners & Progress** | | | | | | | |
| `learners:view_progress` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `learners:assign_instructor`| ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| `learners:update_progress`| ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Bookings & Lessons** | | | | | | | |
| `bookings:create` | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| `bookings:manage_own` | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ |
| `bookings:manage_fleet` | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| `bookings:manage_all` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Payments & Payouts** | | | | | | | |
| `payments:view_own` | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| `payments:view_all` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `payments:refund` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `payouts:manage` | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Reports & Analytics** | | | | | | | |
| `reports:platform` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `reports:school` | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| `reports:instructor` | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **AI Services** | | | | | | | |
| `ai:configure` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `ai:tutor_chat` | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| `ai:voice_debrief` | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Support & Settings** | | | | | | | |
| `support:manage_tickets`| ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `support:disputes_triage`| ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `settings:platform_manage`| ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

---

## 4. Multi-Factor Authentication (MFA) Implementation

### 4.1 Authenticator Assurance Levels (AAL)
VisualDrive 2.0 follows the Supabase Auth MFA specification:
- **AAL1**: Session established using password or single credential factor.
- **AAL2**: Session elevated through RFC 6238 TOTP verification code.

### 4.2 Mandatory Administrative Policy
For all users assigned `admin` or `super_admin`:
1. On password entry, the system evaluates `supabase.auth.mfa.getAuthenticatorAssuranceLevel()`.
2. **If already enrolled (`nextLevel === 'aal2'`)**:
   - The user is prompted with the 6-digit TOTP challenge (`mfa_challenge`).
   - Access to `/admin` is locked until `supabase.auth.mfa.verify()` elevates session to `aal2`.
3. **If not yet enrolled (`nextLevel === 'aal1'`)**:
   - The user is guided through mandatory TOTP enrollment (`mfa_enroll`).
   - Displays QR code SVG and Base32 secret key.
   - User scans code with Google Authenticator, Authy, Microsoft Authenticator, or 1Password.
   - User inputs test code to confirm synchronization before gaining portal access.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrator
    participant UI as AdminLogin.tsx
    participant Auth as Supabase Auth (GoTrue)
    participant Edge as Edge Function (admin-actions)

    Admin->>UI: Enter email & password
    UI->>Auth: signInWithPassword(email, password)
    Auth-->>UI: Session token (AAL1)
    UI->>Auth: getAuthenticatorAssuranceLevel()
    alt MFA Factor Enrolled (nextLevel == aal2)
        UI->>Auth: challenge(factorId)
        Auth-->>UI: Challenge ID
        UI->>Admin: Display 6-digit TOTP prompt
        Admin->>UI: Input 6-digit code
        UI->>Auth: verify(factorId, challengeId, code)
        Auth-->>UI: Elevated Session Token (AAL2)
    else First Time Login (nextLevel == aal1)
        UI->>Auth: enroll(factorType: 'totp')
        Auth-->>UI: QR Code + Secret Key
        UI->>Admin: Display QR Code & Secret
        Admin->>UI: Input 6-digit confirmation code
        UI->>Auth: challenge() + verify()
        Auth-->>UI: Factor Activated + AAL2 Token
    end
    UI->>Admin: Redirect to /admin
    Admin->>Edge: Destructive action (delete-user)
    Edge->>Edge: requireAdminOrSuperAdmin()
    Edge->>Edge: requireAAL2IfEnrolled()
    Edge->>Edge: requireSuperAdmin()
    Edge-->>Admin: Action executed (200 OK)
```

---

## 5. Backend Authorization Guards

All Edge Functions leverage shared security helpers in [`supabase/functions/_shared/rbac.ts`](file:///d:/va%20driving/supabase/functions/_shared/rbac.ts) and [`supabase/functions/_shared/auth.ts`](file:///d:/va%20driving/supabase/functions/_shared/auth.ts):

### 5.1 Guard Functions
- **`authenticateUser(req, supabase)`**: Parses the Bearer token and verifies user identity via Supabase Auth.
- **`requireRoles(user, allowedRoles, supabase)`**: Queries `public.user_roles` to verify the caller holds at least one authorised role.
- **`requireAdminOrSuperAdmin(user, supabase)`**: Restricts execution to `admin` or `super_admin`.
- **`requireSuperAdmin(user, supabase)`**: Restricts execution exclusively to `super_admin`.
- **`requireAAL2IfEnrolled(req, user, supabase)`**: Checks whether the caller has enrolled MFA factors. If yes, inspects the JWT payload claims for `aal: "aal2"`. Rejects with `401 Unauthorized` if unverified.

### 5.2 Super Admin Exclusivity on Destructive Actions
Inside [`supabase/functions/admin-actions/index.ts`](file:///d:/va%20driving/supabase/functions/admin-actions/index.ts), the following operations strictly require `super_admin`:
1. `delete-user`: Permanently deletes an identity from `auth.users`.
2. `update-role`: Changes user platform privileges (prevents privilege escalation).
3. `delete-school`: Permanently purges a driving school tenant.
4. `update-setting`: Modifies platform-wide configuration settings.

---

## 6. Frontend Route Security

[`src/components/ProtectedRoute.tsx`](file:///d:/va%20driving/src/components/ProtectedRoute.tsx) guards routes using:
1. **Authentication Check**: Redirects unauthenticated visitors to `/login`.
2. **Account Completeness Check**: Verifies profile and role assignment.
3. **MFA Assurance Verification**: Verifies `aal === 'aal2'` for admins before permitting navigation into administrative sub-routes.
4. **Role Routing**: Automatically redirects users to their appropriate home portal if they attempt to access another role's dashboard.

---

## 7. Automated Test Suite

16 automated unit tests in [`src/test/security-rbac.test.ts`](file:///d:/va%20driving/src/test/security-rbac.test.ts) cover:
- Super admin full capability verification.
- Admin privilege escalation prevention (e.g. inability to delete users).
- Role segregation for instructors, learners, parents, and support staff.
- Boundary rejection for unauthenticated visitors.
- Route accessibility matrix tests.
