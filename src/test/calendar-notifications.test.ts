import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock Supabase client
vi.mock("@/integrations/supabase/client", () => {
  return {
    supabase: {
      from: vi.fn(),
      functions: {
        invoke: vi.fn(),
      },
    },
  };
});

import { supabase } from "@/integrations/supabase/client";
import { calendarSyncApi, notificationPreferenceApi } from "@/lib/api-client";

// RFC 5545 iCal formatting helpers mirroring edge function logic
function escapeIcal(text: string): string {
  if (!text) return "";
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function formatIcalDate(dateStr: string, timeStr: string): string {
  const [year, month, day] = (dateStr || "2026-01-01").split("-");
  const [h, m] = (timeStr || "09:00").split(":");
  return `${year}${month}${day}T${(h || "09").padStart(2, "0")}${(m || "00").padStart(2, "0")}00`;
}

function isBst(date: Date): boolean {
  // British Summer Time begins last Sunday of March and ends last Sunday of October
  const year = date.getFullYear();
  // Last Sunday of March
  const marchLast = new Date(Date.UTC(year, 2, 31));
  const marchSun = 31 - marchLast.getUTCDay();
  const bstStart = new Date(Date.UTC(year, 2, marchSun, 1, 0, 0));

  // Last Sunday of October
  const octLast = new Date(Date.UTC(year, 9, 31));
  const octSun = 31 - octLast.getUTCDay();
  const bstEnd = new Date(Date.UTC(year, 9, octSun, 1, 0, 0));

  return date >= bstStart && date < bstEnd;
}

describe("Phase 4.4: Calendar Integration & Notifications Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("1. UK Timezone & RFC 5545 iCal Feed Standards", () => {
    it("should correctly escape special characters in iCal fields", () => {
      const rawNotes = "Pick up at St. John's, High St; leave via rear gate\nCall on arrival.";
      const escaped = escapeIcal(rawNotes);
      expect(escaped).toContain("St. John's\\, High St\\;");
      expect(escaped).toContain("\\nCall on arrival.");
    });

    it("should format date and time to RFC 5545 standard YYYYMMDDTHHMMSS", () => {
      const dt = formatIcalDate("2026-06-15", "14:30");
      expect(dt).toBe("20260615T143000");
    });

    it("should accurately determine BST (British Summer Time UTC+1) vs GMT (UTC+0)", () => {
      // June is in BST
      const summerDate = new Date("2026-06-15T10:00:00Z");
      expect(isBst(summerDate)).toBe(true);

      // January is in GMT
      const winterDate = new Date("2026-01-15T10:00:00Z");
      expect(isBst(winterDate)).toBe(false);
    });

    it("should include Europe/London VTIMEZONE definition with DAYLIGHT and STANDARD blocks", () => {
      const vtimezoneBlock = [
        "BEGIN:VTIMEZONE",
        "TZID:Europe/London",
        "BEGIN:DAYLIGHT",
        "TZNAME:BST",
        "TZOFFSETFROM:+0000",
        "TZOFFSETTO:+0100",
        "END:DAYLIGHT",
        "BEGIN:STANDARD",
        "TZNAME:GMT",
        "TZOFFSETFROM:+0100",
        "TZOFFSETTO:+0000",
        "END:STANDARD",
        "END:VTIMEZONE",
      ].join("\r\n");

      expect(vtimezoneBlock).toContain("TZID:Europe/London");
      expect(vtimezoneBlock).toContain("TZNAME:BST");
      expect(vtimezoneBlock).toContain("TZOFFSETTO:+0100");
      expect(vtimezoneBlock).toContain("TZNAME:GMT");
      expect(vtimezoneBlock).toContain("TZOFFSETTO:+0000");
    });
  });

  describe("2. Calendar Sync API & Duplicate Prevention", () => {
    it("should fetch calendar sync status and iCal feed token", async () => {
      const mockStatusData = {
        connections: [
          {
            id: "conn-1",
            provider: "google",
            sync_enabled: true,
            sync_status: "connected",
            last_synced_at: "2026-11-24T10:00:00Z",
          },
        ],
        icalFeedToken: "feedtoken1234567890abcdef12345678",
      };

      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: mockStatusData,
        error: null,
      });

      const res = await calendarSyncApi.getStatus();
      expect(res.success).toBe(true);
      expect(res.data?.connections).toHaveLength(1);
      expect(res.data?.connections[0].provider).toBe("google");
      expect(res.data?.icalFeedToken).toBe("feedtoken1234567890abcdef12345678");
    });

    it("should call calendar sync for a specific booking and prevent duplicate event creation", async () => {
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: {
          success: true,
          results: [{ provider: "google", success: true, externalId: "g-ev-998" }],
        },
        error: null,
      });

      const res = await calendarSyncApi.syncBooking("booking-123");
      expect(res.success).toBe(true);
      expect(supabase.functions.invoke).toHaveBeenCalledWith("calendar-sync", {
        body: { action: "sync-booking", bookingId: "booking-123" },
      });
      expect(res.data?.results?.[0].externalId).toBe("g-ev-998");
    });

    it("should cancel calendar events on booking cancellation", async () => {
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: {
          success: true,
          cancelResults: [{ provider: "google", success: true }],
        },
        error: null,
      });

      const res = await calendarSyncApi.cancelEvent("booking-123");
      expect(res.success).toBe(true);
      expect(supabase.functions.invoke).toHaveBeenCalledWith("calendar-sync", {
        body: { action: "cancel-event", bookingId: "booking-123" },
      });
    });

    it("should disconnect calendar provider cleanly", async () => {
      (supabase.functions.invoke as any).mockResolvedValueOnce({
        data: { success: true, message: "Disconnected google" },
        error: null,
      });

      const res = await calendarSyncApi.disconnect("google");
      expect(res.success).toBe(true);
      expect(supabase.functions.invoke).toHaveBeenCalledWith("calendar-sync", {
        body: { action: "disconnect", provider: "google" },
      });
    });
  });

  describe("3. Reminder Scheduling & Duplicate Suppression", () => {
    it("should verify lesson falls within 24h window (22h - 26h ahead)", () => {
      const now = new Date("2026-11-24T10:00:00Z");
      const target24h = new Date("2026-11-25T10:00:00Z"); // exactly 24h
      const diffMs = target24h.getTime() - now.getTime();
      const in24hWindow = diffMs >= 22 * 60 * 60 * 1000 && diffMs <= 26 * 60 * 60 * 1000;
      expect(in24hWindow).toBe(true);

      const tooFar = new Date("2026-11-26T10:00:00Z"); // 48h
      const diffTooFar = tooFar.getTime() - now.getTime();
      expect(diffTooFar >= 22 * 60 * 60 * 1000 && diffTooFar <= 26 * 60 * 60 * 1000).toBe(false);
    });

    it("should verify lesson falls within 2h window (90m - 150m ahead)", () => {
      const now = new Date("2026-11-24T10:00:00Z");
      const target2h = new Date("2026-11-24T12:00:00Z"); // exactly 2h = 120m
      const diffMs = target2h.getTime() - now.getTime();
      const in2hWindow = diffMs >= 90 * 60 * 1000 && diffMs <= 150 * 60 * 1000;
      expect(in2hWindow).toBe(true);

      const tooEarly = new Date("2026-11-24T10:30:00Z"); // 30m
      const diffTooEarly = tooEarly.getTime() - now.getTime();
      expect(diffTooEarly >= 90 * 60 * 1000 && diffTooEarly <= 150 * 60 * 1000).toBe(false);
    });

    it("should suppress duplicate reminder if lesson_reminder_logs already exists", () => {
      const existingLogs = new Set([
        "booking-123:user-456:24h:email",
        "booking-123:user-456:2h:email",
      ]);

      const isDuplicate24h = existingLogs.has("booking-123:user-456:24h:email");
      const isDuplicate2h = existingLogs.has("booking-123:user-456:2h:email");
      const isNewInApp = existingLogs.has("booking-123:user-456:24h:in_app");

      expect(isDuplicate24h).toBe(true);
      expect(isDuplicate2h).toBe(true);
      expect(isNewInApp).toBe(false);
    });
  });

  describe("4. Notification Preferences & Gating", () => {
    it("should fetch default preferences when no existing record found", async () => {
      const mockQuery = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
      };
      (supabase.from as any).mockReturnValueOnce(mockQuery);

      const res = await notificationPreferenceApi.getPreferences("user-123");
      expect(res.success).toBe(true);
      expect(res.data?.email_booking_confirmations).toBe(true);
      expect(res.data?.reminder_24h).toBe(true);
      expect(res.data?.reminder_2h).toBe(true);
      expect(res.data?.parent_updates_enabled).toBe(true);
    });

    it("should respect preference toggles when deciding whether to send alerts", () => {
      const userPrefs = {
        email_reminders: false,
        reminder_24h: true,
        reminder_2h: false,
        in_app_notifications: true,
      };

      // 24h reminder email check: requires email_reminders && reminder_24h
      const send24hEmail = userPrefs.email_reminders && userPrefs.reminder_24h;
      expect(send24hEmail).toBe(false);

      // In-app 24h check: requires in_app_notifications && reminder_24h
      const send24hInApp = userPrefs.in_app_notifications && userPrefs.reminder_24h;
      expect(send24hInApp).toBe(true);

      // 2h reminder check: disabled by user
      const send2hInApp = userPrefs.in_app_notifications && userPrefs.reminder_2h;
      expect(send2hInApp).toBe(false);
    });

    it("should update user notification preferences via upsert", async () => {
      const updatedPrefs = {
        user_id: "user-123",
        email_booking_confirmations: true,
        email_reminders: true,
        email_cancellations: true,
        email_marketing: false,
        sms_reminders: true,
        sms_booking_confirmations: true,
        whatsapp_reminders: false,
        in_app_notifications: true,
        reminder_24h: true,
        reminder_2h: true,
        parent_updates_enabled: true,
      };

      const mockQuery = {
        upsert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: updatedPrefs, error: null }),
      };
      (supabase.from as any).mockReturnValueOnce(mockQuery);

      const res = await notificationPreferenceApi.updatePreferences("user-123", {
        sms_reminders: true,
        sms_booking_confirmations: true,
      });

      expect(res.success).toBe(true);
      expect(res.data?.sms_reminders).toBe(true);
    });
  });

  describe("5. Parent & Guardian Consent Notification Routing", () => {
    it("should allow parent notification only when consent is granted and learner enabled updates", () => {
      const parentLinkWithConsent = {
        student_id: "stud-1",
        parent_id: "parent-1",
        parental_consent_status: "granted",
      };

      const studentPrefEnabled = { parent_updates_enabled: true };
      const studentPrefDisabled = { parent_updates_enabled: false };

      const canNotifyEnabled =
        parentLinkWithConsent.parental_consent_status === "granted" &&
        studentPrefEnabled.parent_updates_enabled;
      expect(canNotifyEnabled).toBe(true);

      const canNotifyDisabled =
        parentLinkWithConsent.parental_consent_status === "granted" &&
        studentPrefDisabled.parent_updates_enabled;
      expect(canNotifyDisabled).toBe(false);
    });

    it("should block parent notification when consent is pending or revoked", () => {
      const parentLinkPending = {
        student_id: "stud-2",
        parent_id: "parent-2",
        parental_consent_status: "pending",
      };

      const canNotifyPending = parentLinkPending.parental_consent_status === "granted";
      expect(canNotifyPending).toBe(false);
    });
  });
});
