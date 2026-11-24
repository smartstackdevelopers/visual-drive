import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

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

function addHours(dateStr: string, timeStr: string, hours: number): string {
  const [year, month, day] = (dateStr || "2026-01-01").split("-").map(Number);
  const [h, m] = (timeStr || "09:00").split(":").map(Number);
  const totalMin = (h || 9) * 60 + (m || 0) + (hours || 2) * 60;
  const endH = Math.floor(totalMin / 60) % 24;
  const endM = totalMin % 60;
  const dayOffset = Math.floor(totalMin / 1440);
  const yStr = String(year);
  const mStr = String(month).padStart(2, "0");
  const dStr = String(day + dayOffset).padStart(2, "0");
  const hr = String(endH).padStart(2, "0");
  const min = String(endM).padStart(2, "0");
  return `${yStr}${mStr}${dStr}T${hr}${min}00`;
}

function formatTimestampUtc(date: Date = new Date()): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const token = url.searchParams.get("token");
    const role = url.searchParams.get("role") || "instructor";

    if (!token || !/^[a-f0-9]{32,}$/i.test(token)) {
      return new Response("Missing or invalid token", {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "text/plain" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Resolve user from per-user feed token
    const { data: tokenProfile } = await supabase
      .from("profiles")
      .select("user_id, full_name, phone")
      .eq("calendar_feed_token", token)
      .maybeSingle();

    if (!tokenProfile?.user_id) {
      return new Response("Invalid or expired calendar feed token", {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "text/plain" },
      });
    }
    const userId = tokenProfile.user_id as string;

    // Fetch bookings with relevant fields
    const filterCol = role === "student" ? "student_id" : "instructor_id";
    const { data: bookings, error } = await supabase
      .from("bookings")
      .select(`
        id,
        booking_date,
        booking_time,
        duration,
        price,
        status,
        payment_status,
        lesson_type,
        student_name,
        notes,
        pickup_location,
        pickup_postcode,
        pickup_notes,
        student_id,
        instructor_id,
        created_at,
        updated_at
      `)
      .eq(filterCol, userId)
      .in("status", ["confirmed", "pending", "completed"])
      .order("booking_date", { ascending: true });

    if (error) {
      console.error("Error fetching bookings:", error);
      return new Response("Error fetching bookings", {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "text/plain" },
      });
    }

    // Fetch counterparty profile names
    const counterpartyIds = role === "student"
      ? [...new Set((bookings || []).map(b => b.instructor_id))]
      : [...new Set((bookings || []).map(b => b.student_id))];

    const { data: counterparties } = counterpartyIds.length > 0
      ? await supabase.from("profiles").select("user_id, full_name, phone").in("user_id", counterpartyIds)
      : { data: [] };

    const counterpartyMap = new Map((counterparties || []).map(c => [c.user_id, c]));

    const calName = role === "instructor"
      ? `${tokenProfile.full_name || "Instructor"} - VisualDrive Driving Lessons`
      : `${tokenProfile.full_name || "Student"} - VisualDrive Driving Lessons`;

    const nowUtc = formatTimestampUtc();

    // Build standard RFC 5545 iCal stream with Europe/London VTIMEZONE (GMT/BST)
    const lines: string[] = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//VisualDrive UK//Calendar Feed//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${escapeIcal(calName)}`,
      "X-WR-TIMEZONE:Europe/London",
      "BEGIN:VTIMEZONE",
      "TZID:Europe/London",
      "X-LIC-LOCATION:Europe/London",
      "BEGIN:DAYLIGHT",
      "TZNAME:BST",
      "TZOFFSETFROM:+0000",
      "TZOFFSETTO:+0100",
      "DTSTART:19700329T010000",
      "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
      "END:DAYLIGHT",
      "BEGIN:STANDARD",
      "TZNAME:GMT",
      "TZOFFSETFROM:+0100",
      "TZOFFSETTO:+0000",
      "DTSTART:19701025T020000",
      "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
      "END:STANDARD",
      "END:VTIMEZONE",
    ];

    for (const b of bookings || []) {
      const dtStart = formatIcalDate(b.booking_date, b.booking_time);
      const dtEnd = addHours(b.booking_date, b.booking_time, Number(b.duration) || 2);
      const counter = role === "student"
        ? counterpartyMap.get(b.instructor_id)
        : counterpartyMap.get(b.student_id);

      const otherPartyName = counter?.full_name || (role === "student" ? "Driving Instructor" : b.student_name || "Student");
      const lessonTypeFormatted = (b.lesson_type || "Standard Driving Lesson")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c: string) => c.toUpperCase());

      const summary = role === "instructor"
        ? `Driving Lesson: ${b.student_name || "Student"} (${lessonTypeFormatted})`
        : `Driving Lesson with ${otherPartyName}`;

      const statusBadge = b.status === "confirmed" ? "CONFIRMED" : b.status === "completed" ? "COMPLETED" : "TENTATIVE";
      const paymentStatusText = b.payment_status === "paid" ? "Paid (£)" : "Unpaid / Due";

      const locationParts = [b.pickup_location, b.pickup_postcode].filter(Boolean);
      const fullLocation = locationParts.join(", ");

      const descLines: string[] = [
        `Lesson Type: ${lessonTypeFormatted}`,
        `Duration: ${b.duration} hours`,
        `Price: £${b.price} (${paymentStatusText})`,
        `Status: ${b.status?.toUpperCase()}`,
        role === "instructor" ? `Student: ${b.student_name || "Student"}` : `Instructor: ${otherPartyName}`,
      ];

      if (counter?.phone) {
        descLines.push(`Contact: ${counter.phone}`);
      }
      if (b.pickup_postcode) {
        descLines.push(`Postcode: ${b.pickup_postcode}`);
      }
      if (b.pickup_notes) {
        descLines.push(`Pickup Instructions: ${b.pickup_notes}`);
      }
      if (b.notes) {
        descLines.push(`Notes: ${b.notes}`);
      }
      descLines.push("Managed by VisualDrive UK - https://visualdrive.co.uk");

      lines.push("BEGIN:VEVENT");
      lines.push(`UID:booking-${b.id}@visualdrive.co.uk`);
      lines.push(`DTSTAMP:${nowUtc}`);
      lines.push(`DTSTART;TZID=Europe/London:${dtStart}`);
      lines.push(`DTEND;TZID=Europe/London:${dtEnd}`);
      lines.push(`SUMMARY:${escapeIcal(summary)}`);
      lines.push(`DESCRIPTION:${escapeIcal(descLines.join("\n"))}`);
      if (fullLocation) {
        lines.push(`LOCATION:${escapeIcal(fullLocation)}`);
      }
      lines.push(`STATUS:${statusBadge}`);
      lines.push("CLASS:PUBLIC");
      lines.push("TRANSP:OPAQUE");
      lines.push("END:VEVENT");
    }

    lines.push("END:VCALENDAR");

    return new Response(lines.join("\r\n"), {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="visualdrive-lessons.ics"',
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (err) {
    console.error("Calendar feed error:", err);
    return new Response("Internal error generating calendar feed", {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "text/plain" },
    });
  }
});
