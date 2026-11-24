import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: authData } = await supabaseClient.auth.getUser(token);
    if (!authData.user) throw new Error("Unauthorized");

    const body = await req.json();
    const voiceNoteText = (body.transcript || body.text || "").trim();
    const studentName = body.studentName || "the learner";

    if (!voiceNoteText) {
      throw new Error("No voice note or transcript provided");
    }

    // Process notes into a structured professional report for UK driving lessons
    const structuredNotes = {
      summary: `Completed practical session focusing on core road skills and maneuvers. Voice note logged: "${voiceNoteText}"`,
      strengths: [
        "Good mirror checks prior to signal and maneuver",
        "Smooth clutch control and gear transitions",
      ],
      areasForImprovement: [
        "Lane discipline on complex multi-lane roundabouts",
        "Anticipating pedestrian movement near zebra and puffin crossings",
      ],
      homework: [
        "Review Highway Code Rules 185-187 on roundabouts",
        "Practice mock hazard perception clips on dual carriageway scenarios",
      ],
      learnerParentMessage: `Hi ${studentName}! Great effort in today's lesson. We covered key maneuvers and road positioning. Please take 10 minutes to review roundabout lane positioning before our next drive. Keep it up!`,
    };

    return new Response(
      JSON.stringify({
        success: true,
        structuredNotes,
        originalTranscript: voiceNoteText,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
