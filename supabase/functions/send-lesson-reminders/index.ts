import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface Booking {
  id: string;
  student_id: string;
  instructor_id: string;
  booking_date: string;
  booking_time: string;
  duration: number;
  price: number;
  student_name: string | null;
  pickup_location: string | null;
  pickup_postcode: string | null;
  lesson_type: string | null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !supabaseServiceKey) {
    return new Response(JSON.stringify({ error: "Server configuration error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const bearer = (req.headers.get("Authorization") || "").replace("Bearer ", "").trim();
  const cronSecret = Deno.env.get("CRON_SECRET");
  if (bearer !== supabaseServiceKey && (!cronSecret || bearer !== cronSecret)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const now = new Date();

  // Define 24h window (22 - 26h ahead) and 2h window (1.5 - 2.5h ahead)
  const windows: Array<{ type: "24h" | "2h"; minMs: number; maxMs: number }> = [
    { type: "24h", minMs: 22 * 60 * 60 * 1000, maxMs: 26 * 60 * 60 * 1000 },
    { type: "2h", minMs: 90 * 60 * 1000, maxMs: 150 * 60 * 1000 },
  ];

  let totalProcessed = 0;
  let totalSent = 0;
  const deliverySummary: Record<string, any>[] = [];

  // Get all confirmed upcoming bookings for next 2 days
  const futureCutoff = new Date(now.getTime() + 36 * 60 * 60 * 1000).toISOString().split("T")[0];
  const pastCutoff = now.toISOString().split("T")[0];

  const { data: rawBookings, error: bErr } = await supabase
    .from("bookings")
    .select("id, student_id, instructor_id, booking_date, booking_time, duration, price, student_name, pickup_location, pickup_postcode, lesson_type")
    .eq("status", "confirmed")
    .gte("booking_date", pastCutoff)
    .lte("booking_date", futureCutoff);

  if (bErr) {
    console.error("Failed to query bookings:", bErr);
    return new Response(JSON.stringify({ error: "Query failed", details: bErr.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const bookings: Booking[] = rawBookings || [];
  totalProcessed = bookings.length;

  if (!bookings.length) {
    return new Response(
      JSON.stringify({ processed: 0, sent: 0, message: "No upcoming bookings found within range" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Pre-load profiles for instructors & students
  const userIds = [...new Set([...bookings.map(b => b.student_id), ...bookings.map(b => b.instructor_id)])];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("user_id, full_name, phone")
    .in("user_id", userIds);

  const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));

  // Pre-load notification preferences
  const { data: prefs } = await supabase
    .from("notification_preferences")
    .select("*")
    .in("user_id", userIds);

  const prefMap = new Map((prefs || []).map(p => [p.user_id, p]));

  // Pre-load parent-student links
  const studentIds = [...new Set(bookings.map(b => b.student_id))];
  const { data: parentLinks } = await supabase
    .from("parent_student_links")
    .select("student_id, parent_id, parent_full_name")
    .in("student_id", studentIds);

  const parentMap = new Map((parentLinks || []).map(pl => [pl.student_id, pl]));

  // Process each booking against reminder windows
  for (const booking of bookings) {
    const [h, m] = (booking.booking_time || "09:00").split(":").map(Number);
    const lessonStart = new Date(booking.booking_date);
    lessonStart.setHours(h || 9, m || 0, 0, 0);

    const msUntilLesson = lessonStart.getTime() - now.getTime();

    for (const win of windows) {
      if (msUntilLesson >= win.minMs && msUntilLesson <= win.maxMs) {
        const studentProfile = profileMap.get(booking.student_id);
        const instructorProfile = profileMap.get(booking.instructor_id);
        const studentPref = prefMap.get(booking.student_id) || {
          email_reminders: true,
          in_app_notifications: true,
          reminder_24h: true,
          reminder_2h: true,
          parent_updates_enabled: true,
        };
        const instructorPref = prefMap.get(booking.instructor_id) || {
          email_reminders: true,
          in_app_notifications: true,
          reminder_24h: true,
          reminder_2h: true,
        };

        const windowEnabledStudent = win.type === "24h" ? studentPref.reminder_24h : studentPref.reminder_2h;
        const windowEnabledInstructor = win.type === "24h" ? instructorPref.reminder_24h : instructorPref.reminder_2h;

        const formattedDate = new Date(booking.booking_date).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });

        const locationStr = [booking.pickup_location, booking.pickup_postcode].filter(Boolean).join(", ") || "Designated pickup location";

        // 1. Send Student Reminder
        if (windowEnabledStudent && studentPref.email_reminders) {
          // Idempotency check via lesson_reminder_logs
          const { data: existingLog } = await supabase
            .from("lesson_reminder_logs")
            .select("id")
            .eq("booking_id", booking.id)
            .eq("user_id", booking.student_id)
            .eq("reminder_type", win.type)
            .eq("channel", "email")
            .maybeSingle();

          if (!existingLog) {
            const { data: studentUser } = await supabase.auth.admin.getUserById(booking.student_id);
            if (studentUser?.user?.email) {
              const idempotencyKey = `reminder-${booking.id}-${win.type}-student`;
              await supabase.functions.invoke("send-transactional-email", {
                body: {
                  templateName: "lesson-reminder",
                  recipientEmail: studentUser.user.email,
                  idempotencyKey,
                  templateData: {
                    recipientName: studentProfile?.full_name || booking.student_name || "Learner",
                    studentName: studentProfile?.full_name || booking.student_name || "Learner",
                    instructorName: instructorProfile?.full_name || "Your Instructor",
                    date: formattedDate,
                    time: booking.booking_time,
                    duration: String(booking.duration || 2),
                    pickupLocation: locationStr,
                    reminderWindow: win.type === "24h" ? "in 24 hours" : "in 2 hours",
                  },
                },
              });

              // Log delivery
              await supabase.from("lesson_reminder_logs").insert({
                booking_id: booking.id,
                user_id: booking.student_id,
                reminder_type: win.type,
                channel: "email",
                status: "sent",
              });

              totalSent++;
              deliverySummary.push({ bookingId: booking.id, recipient: "student", type: win.type, channel: "email" });
            }
          }
        }

        // Student In-App Notification
        if (studentPref.in_app_notifications) {
          const { data: inAppLog } = await supabase
            .from("lesson_reminder_logs")
            .select("id")
            .eq("booking_id", booking.id)
            .eq("user_id", booking.student_id)
            .eq("reminder_type", win.type)
            .eq("channel", "in_app")
            .maybeSingle();

          if (!inAppLog) {
            await supabase.from("notifications").insert({
              user_id: booking.student_id,
              type: "lesson_reminder",
              title: `Lesson Reminder (${win.type})`,
              message: `Your driving lesson with ${instructorProfile?.full_name || "your instructor"} is scheduled for ${formattedDate} at ${booking.booking_time}.`,
              link: "/student",
              read: false,
            });

            await supabase.from("lesson_reminder_logs").insert({
              booking_id: booking.id,
              user_id: booking.student_id,
              reminder_type: win.type,
              channel: "in_app",
              status: "sent",
            });
          }
        }

        // 2. Send Instructor Reminder
        if (windowEnabledInstructor && instructorPref.email_reminders) {
          const { data: existingInstLog } = await supabase
            .from("lesson_reminder_logs")
            .select("id")
            .eq("booking_id", booking.id)
            .eq("user_id", booking.instructor_id)
            .eq("reminder_type", win.type)
            .eq("channel", "email")
            .maybeSingle();

          if (!existingInstLog) {
            const { data: instUser } = await supabase.auth.admin.getUserById(booking.instructor_id);
            if (instUser?.user?.email) {
              const idempotencyKey = `reminder-${booking.id}-${win.type}-instructor`;
              await supabase.functions.invoke("send-transactional-email", {
                body: {
                  templateName: "lesson-reminder",
                  recipientEmail: instUser.user.email,
                  idempotencyKey,
                  templateData: {
                    recipientName: instructorProfile?.full_name || "Instructor",
                    studentName: studentProfile?.full_name || booking.student_name || "Learner",
                    instructorName: instructorProfile?.full_name || "Instructor",
                    date: formattedDate,
                    time: booking.booking_time,
                    duration: String(booking.duration || 2),
                    pickupLocation: locationStr,
                    reminderWindow: win.type === "24h" ? "in 24 hours" : "in 2 hours",
                  },
                },
              });

              await supabase.from("lesson_reminder_logs").insert({
                booking_id: booking.id,
                user_id: booking.instructor_id,
                reminder_type: win.type,
                channel: "email",
                status: "sent",
              });

              totalSent++;
              deliverySummary.push({ bookingId: booking.id, recipient: "instructor", type: win.type, channel: "email" });
            }
          }
        }

        // Instructor In-App Notification
        if (instructorPref.in_app_notifications) {
          const { data: instInAppLog } = await supabase
            .from("lesson_reminder_logs")
            .select("id")
            .eq("booking_id", booking.id)
            .eq("user_id", booking.instructor_id)
            .eq("reminder_type", win.type)
            .eq("channel", "in_app")
            .maybeSingle();

          if (!instInAppLog) {
            await supabase.from("notifications").insert({
              user_id: booking.instructor_id,
              type: "lesson_reminder",
              title: `Upcoming Lesson (${win.type})`,
              message: `Lesson with ${studentProfile?.full_name || booking.student_name || "Learner"} on ${formattedDate} at ${booking.booking_time}. Location: ${locationStr}.`,
              link: "/instructor",
              read: false,
            });

            await supabase.from("lesson_reminder_logs").insert({
              booking_id: booking.id,
              user_id: booking.instructor_id,
              reminder_type: win.type,
              channel: "in_app",
              status: "sent",
            });
          }
        }

        // 3. Parent / Guardian Notification (if linked and consent granted)
        const parentLink = parentMap.get(booking.student_id);
        if (parentLink?.parent_id && studentPref.parent_updates_enabled) {
          const { data: parentLog } = await supabase
            .from("lesson_reminder_logs")
            .select("id")
            .eq("booking_id", booking.id)
            .eq("user_id", parentLink.parent_id)
            .eq("reminder_type", win.type)
            .maybeSingle();

          if (!parentLog) {
            // Parent In-App Notification
            await supabase.from("notifications").insert({
              user_id: parentLink.parent_id,
              type: "parent_lesson_reminder",
              title: `Learner Lesson Reminder (${win.type})`,
              message: `${studentProfile?.full_name || booking.student_name || "Your child"} has a driving lesson scheduled for ${formattedDate} at ${booking.booking_time} with ${instructorProfile?.full_name || "their instructor"}.`,
              link: "/parent",
              read: false,
            });

            await supabase.from("lesson_reminder_logs").insert({
              booking_id: booking.id,
              user_id: parentLink.parent_id,
              reminder_type: win.type,
              channel: "in_app",
              status: "sent",
            });

            totalSent++;
          }
        }
      }
    }
  }

  return new Response(
    JSON.stringify({
      processed: totalProcessed,
      sent: totalSent,
      summary: deliverySummary,
      timestamp: new Date().toISOString(),
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
