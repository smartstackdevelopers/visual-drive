# VisualDrive 2.0 — Frontend Architecture & Design System Documentation

**Target:** VisualDrive 2.0 UK AI-Powered Driving School SaaS  
**Stack:** Vite + React 18 (TypeScript) + Tailwind CSS + Radix UI + shadcn/ui + Framer Motion + Capacitor  
**Design Standard:** Modern UK SaaS Enterprise (Plus Jakarta Sans / Sora / Manrope / JetBrains Mono)  
**Location:** `D:\va driving`

---

## 1. Architectural Overview & Component Hierarchy

The frontend follows a **Feature-Oriented Layered Architecture** with strict type safety and modular components:

```
src/
├── assets/                    # Static branding, hero graphics, badges, SVG icons
├── components/                # Reusable presentation and domain components
│   ├── dashboard/             # Shared dashboard shell, cards, headers, metrics
│   │   ├── DashboardShell.tsx # Master layout for all 5 authenticated portals
│   │   ├── PageHeader.tsx     # Reusable headers with breadcrumbs, badges, CTAs
│   │   ├── SectionCard.tsx    # Standardized card container with flush table mode
│   │   └── StatCard.tsx       # KPI tile with trend indicators and accent themes
│   ├── redesign/              # UK SaaS landing page bento-grid & marketing modules
│   ├── ui/                    # Base UI component primitives (shadcn/ui + Radix)
│   │   ├── button.tsx         # Enhanced buttons (default, outline, premium, subtle, success)
│   │   ├── badge.tsx          # Status badges (success, warning, info, purple, brand)
│   │   ├── card.tsx           # Standardized card wrapper with smooth hover states
│   │   ├── table.tsx          # High-contrast tabular grid with uppercase monospace headers
│   │   ├── dialog.tsx         # Accessible modal system with glassmorphic backdrop
│   │   ├── dropdown-menu.tsx  # Sleek action menus with subtle blur and rounded corners
│   │   ├── input.tsx          # Form inputs with smooth focus ring animations
│   │   └── StatusState.tsx    # Unified Loading, Error, Empty & Success state components
│   ├── Navbar.tsx             # Public topbar with dynamic multi-role dashboard routing
│   ├── Footer.tsx             # UK compliance & legal navigation links
│   └── ProtectedRoute.tsx     # RBAC client route guard protecting portal access
├── contexts/                  # React Contexts (AuthContext for GoTrue auth & role state)
├── hooks/                     # Custom hooks (useSEO, useToast, usePushNotifications)
├── integrations/              # Supabase JavaScript client client-side singleton
├── lib/                       # Utility helpers (cn, conversion-tracker, formatters)
├── pages/                     # Routed views (Public marketing + 5 Role Dashboards)
└── test/                      # Vitest test suites and mock setup
```

---

## 2. Integrated Design System & Semantic Design Tokens

### A. Typography Hierarchy
- **Display Headings (`font-display`):** `Sora`, `ui-sans-serif`, `sans-serif` (weight: 700/800, tight tracking: `-0.035em`)
- **Body & Paragraphs (`font-body`):** `Manrope`, `ui-sans-serif`, `sans-serif` (weight: 400/500/600, tracking: `-0.011em`)
- **Eyebrows & Technical Badges (`font-mono`):** `JetBrains Mono`, `monospace` (weight: 500/600, uppercase, letter-spacing: `0.18em–0.3em`)

### B. Semantic Color Palette (`tailwind.config.ts` & `src/index.css`)

| Token | Light Mode HSL | Dark Mode HSL | UK SaaS Purpose |
| :--- | :--- | :--- | :--- |
| `--primary` | `215 90% 38%` (#0a55b8) | `208 100% 55%` | Corporate British Navy / Primary Action |
| `--accent` | `210 90% 48%` (#1670d8) | `208 100% 60%` | Interactive Vivid Blue / Highlights |
| `--success` | `152 69% 40%` | `152 65% 45%` | Test Pass Green / ADI Verified / Booking Confirmed |
| `--warning` | `38 92% 50%` | `38 90% 55%` | DVSA Amber / Pending Actions / Expiring Trial |
| `--destructive` | `0 78% 50%` | `0 78% 50%` | Cancelled Bookings / Withdrawn Consent / Errors |
| `--card` | `0 0% 100%` | `240 30% 11%` | Elevated card surfaces |
| `--border` | `215 30% 91%` | `240 25% 20%` | Subtle border separators |

### C. Depth, Shadows & Border Radii
- **Base Border Radius:** `var(--radius)` = `0.875rem` (`14px`)
- **Card Radius:** `rounded-2xl` (`16px`) for primary dashboard containers
- **Button Radius:** `rounded-xl` (`12px`) for actions; `rounded-full` for status pills
- **Shadow System:**
  - `shadow-card-sm`: `0 1px 2px 0 rgba(0, 0, 0, 0.05)`
  - `shadow-card-md`: `0 4px 14px -2px rgba(0, 0, 0, 0.06)`
  - `shadow-card-hover`: `0 14px 34px -4px rgba(10, 85, 184, 0.12)`
  - `shadow-glow`: `0 0 24px -4px hsl(var(--primary) / 0.35)`
  - `shadow-glass`: `0 8px 32px 0 rgba(0, 0, 0, 0.08)`

---

## 3. Reusable UI Components Catalog

### 1. Button Variants (`src/components/ui/button.tsx`)
- `default`: High-contrast primary action with subtle shadow and active scale.
- `premium`: UK navy/blue gradient with subtle glow for high-value actions (e.g., "Upgrade to Pro", "Book Driving Test").
- `subtle`: Low-prominence primary surface (`bg-primary/10 text-primary border border-primary/15`).
- `success`: Emerald green action button for approvals, passes, and confirmations.
- `outline`: Clean border-border button with soft hover transition.
- `destructive`, `secondary`, `ghost`, `link`: Fully supported with consistent focus rings.

### 2. Badge Variants (`src/components/ui/badge.tsx`)
- `default`: Primary solid badge.
- `success`: Green emerald badge for "Confirmed", "Test Ready", "Consent Granted".
- `warning`: Amber badge for "In Training", "Pending Verification", "Expiring Soon".
- `info`: Sky blue badge for "Scheduled", "In Progress", "Mock Theory".
- `purple`: Violet badge for "Intensive Course", "Specialist Training".
- `brand`: UK Navy badge with subtle border for verified roles.

### 3. Unified Status States (`src/components/ui/StatusState.tsx`)
- `<LoadingState message="Loading..." subtext="..." />`: Pulsing ring spinner with centered typography.
- `<ErrorState title="..." message="..." onRetry={...} />`: Destructive alert icon with automatic retry button.
- `<EmptyStateView icon={...} title="..." description="..." actionLabel="..." onAction={...} />`: Dashed border container with primary call-to-action.
- `<SuccessState title="..." message="..." actionLabel="..." />`: Green confirmation badge for completed workflows.

### 4. Page Header & Breadcrumbs (`src/components/dashboard/PageHeader.tsx`)
- Renders hierarchical breadcrumbs (`Dashboard > Learner Overview`).
- Displays optional status badges or DVSA indicators alongside page titles.
- Provides right-aligned action buttons on desktop, wrapping cleanly on mobile devices.

---

## 4. Shared Portal Layout Architecture (`DashboardShell.tsx`)

All 5 user portals now share the standardized `DashboardShell`:
1. **Student Dashboard (`/student-dashboard`):** Learner test readiness, booked hours, DVSA skills checklist, theory practice.
2. **Instructor Dashboard (`/instructor-dashboard`):** Diary, schedule, student management, Stripe Connect payouts, voice notes.
3. **Driving School Dashboard (`/school-dashboard`):** Multi-instructor fleet oversight, franchise fees, courses.
4. **Parent Portal (`/parent-dashboard`):** Linked learner progress, lesson history, instructor voice notes, UK ICO Children's Code consent controls.
5. **Super Admin / Admin Panel (`/admin`):** Platform analytics, ADI badge verifications, dispute resolutions, role management, audit logs.

### Features Provided by `DashboardShell`:
- Collapsible desktop sidebar with brand monogram and active workspace indication.
- Mobile slide-over drawer with backdrop blur.
- Sticky topbar with search field, real-time `NotificationsBell`, and `DarkModeToggle`.
- User initials avatar with role label pill.
- Smooth page transitions powered by `framer-motion`.

---

## 5. Responsive Design Standards

- **Mobile (< 768px):** Navigation tucks into slide-over drawer; action headers stack vertically; wide tables wrap inside smooth horizontal scroll areas or convert into stacked cards.
- **Tablet (768px – 1024px):** 2-column grid arrangements for metric cards and feedback logs.
- **Desktop (1024px+):** Fixed 260px sidebar with expansive `max-w-7xl` centered content viewports.
