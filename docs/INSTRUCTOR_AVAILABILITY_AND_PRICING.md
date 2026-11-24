# VisualDrive 2.0 — Instructor Availability, Pricing & Teaching Areas Specification

**Phase**: 4.1  
**Status**: Production Ready  
**Date**: November 2026  
**Standards**: PostgreSQL Row-Level Security / DVSA National Driving Standard / UK Currency Format (GBP £)  

---

## 1. Executive Summary

Phase 4.1 delivers an enterprise-grade availability, scheduling, pricing, and coverage engine for DVSA Approved Driving Instructors (ADIs) on VisualDrive 2.0.

### Core Capabilities
- **Flexible Weekly Schedule & Shifts**: Working days with start and end times, configurable lunch break windows, and travel-time buffers (10m, 15m, 20m, 30m).
- **Blocked Dates & Annual Leave**: Instructors can block out specific calendar date ranges (e.g. Christmas, MOT/vehicle service, personal leave) with automatic conflict avoidance for pupil bookings.
- **Configurable Multi-Duration Pricing (GBP £)**: Explicit hourly rates for 1-hour, 1.5-hour, and 2-hour sessions, alongside specialized rates for Practical Test Day Hire, Refresher Lessons, and Motorway Tuition.
- **Block Lesson Packages & Intensive Deals**: Multi-hour packages (e.g. 10-Hour Beginner Block, 20-Hour Intensive Deal, Pass Plus) with automatic per-hour savings calculations.
- **Teaching Areas & Postcodes**: Coverage by UK postcode prefixes (e.g. `SW1`, `SW2`, `CR0`, `BR1`), service radius (miles), and Electric Vehicle (EV) dual-control badges.

---

## 2. Database Schema Extensions

Changes are introduced in non-destructive migration [`supabase/migrations/20261124050000_phase4_1_instructor_availability_and_pricing.sql`](file:///d:/va%20driving/supabase/migrations/20261124050000_phase4_1_instructor_availability_and_pricing.sql).

### 2.1 Profiles Table Extensions (`public.profiles`)
- `postcodes TEXT[]`: Array of covered UK postcode areas (GIN indexed).
- `coverage_radius_miles NUMERIC`: Maximum distance from instructor base.
- `languages TEXT[]`: Supported tuition languages (e.g. `['English', 'Urdu', 'Spanish']`).
- `ev_available BOOLEAN`: Indicates EV dual-control training capability.
- `min_booking_notice_hours INTEGER`: Minimum notice required before lesson start (default 24h).
- `max_advance_booking_days INTEGER`: Booking window limit (default 60 days).
- `buffer_minutes INTEGER`: Travel buffer reserved between consecutive bookings (default 15m).
- `rate_90min NUMERIC(10,2)`: Price for 1.5-hour lesson in GBP (£).
- `rate_120min NUMERIC(10,2)`: Price for 2-hour lesson in GBP (£).
- `test_day_fee NUMERIC(10,2)`: Car hire fee for practical test day in GBP (£).
- `refresher_rate NUMERIC(10,2)`: Specialized refresher lesson rate in GBP (£).
- `motorway_rate NUMERIC(10,2)`: Specialized motorway tuition rate in GBP (£).

### 2.2 Weekly Working Shifts (`public.instructor_availability`)
- `break_start TIME` & `break_end TIME`: Mid-shift break period excluded from student booking slots.
- `buffer_minutes INTEGER`: Travel buffer applied around lesson slots.

### 2.3 Blocked Dates (`public.instructor_blocked_dates`)
- `start_date DATE` & `end_date DATE`: Date range where the instructor is unavailable.
- `reason TEXT`: Informational note (e.g. "Annual Leave", "Car Maintenance").
- Constraint: `CHECK (end_date >= start_date)`.
- RLS: Public can read for scheduling queries; instructors manage their own records.

### 2.4 Lesson Packages (`public.instructor_lesson_packages`)
- `title TEXT`, `description TEXT`, `hours NUMERIC`, `price NUMERIC(10,2)`.
- `lesson_type`: `standard` | `beginner` | `refresher` | `intensive` | `pass_plus` | `motorway` | `test_prep`.
- `is_active BOOLEAN`: Allows instructors to enable or disable bundles dynamically.

---

## 3. Instructor Portal Integration

Upgraded [`src/components/InstructorAvailability.tsx`](file:///d:/va%20driving/src/components/InstructorAvailability.tsx) into a multi-tab control center within the Instructor Portal:

1. **Working Hours Tab**:
   - Visual shift editor by day of the week.
   - Lunch break selector.
   - Travel buffer selector.
   - Active/inactive toggle per shift.
2. **Holidays / Off Tab**:
   - Add blocked date period dialog.
   - List of upcoming blocked leaves with deletion support.
3. **Pricing & Packages Tab**:
   - Inputs for 1h, 1.5h, 2h rates, Refresher, Motorway, and Test Day car hire fees in GBP (£).
   - Package creator with hours, price, and category.
   - Hourly breakdown display (`£{price / hours}/hr`).
4. **Teaching Areas Tab**:
   - Postcode badge manager (add / delete postcode prefixes).
   - Service radius slider (miles).
   - EV vehicle training toggle.
   - Booking cutoff policies.

---

## 4. Public Profile & Marketplace Enhancements

1. **Instructor Profile View ([`src/pages/InstructorProfile.tsx`](file:///d:/va%20driving/src/pages/InstructorProfile.tsx))**:
   - Displays multi-duration lesson rates (1h, 1.5h, 2h).
   - Displays Test Day Vehicle Hire fee.
   - Displays EV Dual-Control tuition badge.
   - Lists active discount block packages.
   - Renders covered postcode badges in Quick Facts.
2. **Marketplace Search ([`src/pages/FindInstructors.tsx`](file:///d:/va%20driving/src/pages/FindInstructors.tsx))**:
   - Search bar searches both city names and covered postcode prefixes.
   - Displays EV status badge on search result cards.

---

## 5. Automated Test Suite Evidence

9 dedicated tests in [`src/test/instructor-availability-pricing.test.ts`](file:///d:/va%20driving/src/test/instructor-availability-pricing.test.ts) verify:
- Working hours creation with breaks and buffers.
- Blocked dates creation, validation (rejection of start > end), and deletion.
- Multi-duration rate updates (1h, 1.5h, 2h, test day hire).
- Package creation, price-per-hour calculation, and package retrieval.
- Teaching postcode updates and service radius configuration.

Full test suite: **61 tests passed across 6 test files with 100% pass rate**.
