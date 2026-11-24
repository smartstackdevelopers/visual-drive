import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function escapeIcal(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function formatIcalDate(dateStr: string, timeStr: string): string {
  const [h, m] = timeStr.split(":");
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}${month}${day}T${h.padStart(2, "0")}${(m || "00").padStart(2, "0")}00`;
}

function addHours(dateStr: string, timeStr: string, hours: number): string {
  const [h, m] = timeStr.split(":").map(Number);
  const d = new Date(dateStr);
  d.setHours(h + hours, m || 0, 0);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hr = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${year}${month}${day}T${hr}${min}00`;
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

    // Resolve user from per-user feed token (set on profiles via trigger)
    const { data: tokenProfile } = await supabase
      .from("profiles")
      .select("user_id")
      .eq("calendar_feed_token", token)
      .maybeSingle();

    if (!tokenProfile?.user_id) {
      return new Response("Invalid token", {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "text/plain" },
      });
    }
    const userId = tokenProfile.user_id as string;

    // Fetch bookings
    const filterCol = role === "student" ? "student_id" : "instructor_id";
    const { data: bookings, error } = await supabase
      .from("bookings")
      .select("id, booking_date, booking_time, duration, price, status, student_name, notes, pickup_location, instructor_id, student_id")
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

    // Fetch profile name
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("user_id", userId)
      .single();

    const calName = role === "instructor"
      ? `${profile?.full_name || "Instructor"} - Driving Lessons`
      : `${profile?.full_name || "Student"} - Driving Lessons`;

    // Build iCal
    let ical = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Visual Drive//Calendar//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${escapeIcal(calName)}`,
      "X-WR-TIMEZONE:Europe/London",
    ];

    for (const b of bookings || []) {
      const dtStart = formatIcalDate(b.booking_date, b.booking_time);
      const dtEnd = addHours(b.booking_date, b.booking_time, b.duration);
      const summary = role === "instructor"
        ? `Lesson: ${b.student_name || "Student"}`
        : `Driving Lesson`;
      const statusText = b.status === "confirmed" ? "✓ Confirmed" : b.status === "pending" ? "⏳ Pending" : "✓ Completed";

      let description = `Status: ${statusText}\\nDuration: ${b.duration}h\\nPrice: £${b.price}`;
      if (b.notes) description += `\\nNotes: ${escapeIcal(b.notes)}`;

      const location = b.pickup_location ? escapeIcal(b.pickup_location) : "";

      ical.push("BEGIN:VEVENT");
      ical.push(`UID:${b.id}@visualdrive.co.uk`);
      ical.push(`DTSTART;TZID=Europe/London:${dtStart}`);
      ical.push(`DTEND;TZID=Europe/London:${dtEnd}`);
      ical.push(`SUMMARY:${escapeIcal(summary)}`);
      ical.push(`DESCRIPTION:${description}`);
      if (location) ical.push(`LOCATION:${location}`);
      ical.push(`STATUS:${b.status === "confirmed" ? "CONFIRMED" : "TENTATIVE"}`);
      ical.push("END:VEVENT");
    }

    ical.push("END:VCALENDAR");

    return new Response(ical.join("\r\n"), {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="visual-drive-calendar.ics"`,
      },
    });
  } catch (err) {
    console.error("Calendar feed error:", err);
    return new Response("Internal error", {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "text/plain" },
    });
  }
});
