# VisualDrive 2.0: Calendar Integration & Notifications (Phase 4.4)

## Overview
Phase 4.4 completes the end-to-end calendar synchronization and automated multi-channel notification infrastructure for **VisualDrive 2.0**, tailored specifically for UK driving schools, instructors, learners, and parents.

---

## 1. Calendar Integration Architecture

### A. Google Calendar API (OAuth 2.0 & REST)
- **Scopes**: `https://www.googleapis.com/auth/calendar.events` (events management).
- **Synchronization Flow**:
  - `calendar-sync` edge function handles OAuth token exchange and auto-refresh when tokens near expiration.
  - Generates calendar events with title: `Driving Lesson: [Learner Name] ([Lesson Type])`.
  - Includes exact location, pickup postcodes, instructor notes, and direct links.
  - Stores the external Google event ID in `public.booking_calendar_events` (`external_event_id`).
  - Rescheduling updates existing event via `PATCH`, preventing duplicate event generation.
  - Cancellations trigger `DELETE` on the Google Calendar endpoint.

### B. Microsoft Calendar Integration (Microsoft Graph API)
- **Scopes**: `Calendars.ReadWrite offline_access User.Read`.
- **Synchronization Flow**:
  - Direct integration with Office 365, Outlook.com, and Microsoft Live calendars via `https://graph.microsoft.com/v1.0/me/events`.
  - Automatic token refresh via `https://login.microsoftonline.com/common/oauth2/v2.0/token`.
  - Timezone set explicitly to `Europe/London` with automatic BST/GMT transitions.
  - Rescheduling updates the event and cancellation removes it.

### C. Apple Calendar & Universal Live Feed (RFC 5545 iCalendar)
- **Endpoint**: `/functions/v1/calendar-feed?token={calendar_feed_token}&role={instructor|student}`
- **Protocols**: `https://` and `webcal://` for 1-click mobile subscription on iOS/macOS.
- **UK Timezone Engine**:
  - Incorporates full RFC 5545 `VTIMEZONE` block defining British Summer Time (BST, UTC+1, `Europe/London`) and Greenwich Mean Time (GMT, UTC+0).
  - Escapes special characters (newlines, semicolons, commas, backslashes).
  - Includes rich lesson metadata: student name, instructor contact, pickup postcode, lesson type, and payment status in GBP (£).

---

## 2. Notification Engine & Reminder Scheduler

### A. Automated Reminder Windows
- **24-Hour Reminder**: Evaluates bookings starting between 22 and 26 hours in the future.
- **2-Hour Reminder**: Evaluates bookings starting between 90 and 150 minutes in the future.
- **Duplicate Prevention**:
  - Uses `public.lesson_reminder_logs` with a unique constraint on `(booking_id, user_id, reminder_type, channel)`.
  - Guarantees no duplicate emails, SMS, or in-app alerts are sent for the same lesson window.

### B. Multi-Channel Support
1. **Transactional Email**: Handled via React Email templates in UK English.
2. **In-App Notifications**: Stored in `public.notifications` and surfaced via dashboard notification bell.
3. **SMS Alerts**: Configurable for UK mobile numbers (+44).
4. **WhatsApp Messages**: Direct messaging channel support for instant schedule updates.

### C. UK English Transactional Email Templates
- `booking-confirmation`: Sent to student and instructor on booking creation.
- `booking-status-change`: Sent when booking status updates (e.g. pending to confirmed).
- `booking-rescheduled`: Sent to student and instructor with old vs new date/time highlights.
- `booking-cancellation`: Sent when a lesson is cancelled with reason and refund info.
- `payment-confirmation`: Official receipt in GBP (£) with booking details and receipt number.
- `lesson-reminder`: Formatted 24-hour and 2-hour lesson reminders.
- `calendar-sync-error`: Action-required email prompting reconnection if OAuth token expires.

---

## 3. Parent / Guardian Consent & Notification Routing
- In compliance with the **UK ICO Children's Code** and GDPR guidelines:
  - Parent notifications are sent only when `parent_student_links.parental_consent_status = 'granted'`.
  - Learners retain control via the `parent_updates_enabled` preference toggle.
  - Linked parents receive in-app and email updates on confirmations, reschedules, and 24h reminders.

---

## 4. Database Schema Extensions (`20261124080000_phase4_4_calendar_and_notifications.sql`)

1. `public.user_calendar_connections`:
   - Stores OAuth tokens, refresh tokens, expiration timestamps, sync statuses, and errors.
   - Enforces unique `(user_id, provider)` and RLS policies for owner access.
2. `public.booking_calendar_events`:
   - Maps internal `booking_id` to external `external_event_id` and provider.
   - Enforces unique `(booking_id, provider, user_id)`.
3. `public.notification_preferences`:
   - Per-user toggles for 24h reminders, 2h reminders, email, SMS, WhatsApp, and parent updates.
4. `public.lesson_reminder_logs`:
   - Tracks sent reminders for idempotency and duplicate delivery prevention.

---

## 5. Automated Verification & Test Results
- **Test Suite**: `src/test/calendar-notifications.test.ts` (16 tests passed).
- **Total Test Suite**: 9 test suites, **102 tests passed** (100% pass rate).
- **Production Build**: Clean Vite build in 23.19s with 0 errors.
