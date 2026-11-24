import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Curated UK Highway Code & DVSA Curriculum Knowledge Base
const HIGHWAY_CODE_KNOWLEDGE: Record<string, string> = {
  "stopping_distances": "Rule 126: At 20 mph = 12m (6m thinking + 6m braking). At 30 mph = 23m (9m thinking + 14m braking). At 40 mph = 36m (12m thinking + 24m braking). At 50 mph = 53m (15m thinking + 38m braking). At 60 mph = 73m (18m thinking + 55m braking). At 70 mph = 96m (21m thinking + 75m braking). In wet weather, double these distances. In icy conditions, multiply by up to ten.",
  "roundabouts": "Rule 185-187: Give priority to traffic approaching from your right unless directed otherwise. Signal left when turning left, signal right when taking an exit to the right, and do not signal until after passing the exit before the one you want when going straight ahead.",
  "speed_limits": "Rule 124: Built-up areas with street lighting: 30 mph (unless signs show 20 mph). Single carriageways: 60 mph for cars. Dual carriageways and motorways: 70 mph for cars. Note that vans or vehicles towing trailers have lower limits (50 on single, 60 on dual).",
  "pedestrian_crossings": "Zebra crossings: Drivers MUST give way once a pedestrian has stepped onto the crossing. Pelican crossings: Controlled by lights with a flashing amber phase — you must give way to pedestrians already on the crossing. Puffin crossings: Sensors detect when pedestrians are crossing; there is no flashing amber phase. Toucan crossings: Shared by cyclists and pedestrians.",
  "box_junctions": "Rule 174: Yellow criss-cross lines. You MUST NOT enter the box until your exit road or lane is clear. However, you may enter the box and wait when you want to turn right, and are only stopped from doing so by oncoming traffic, or by other vehicles waiting to turn right.",
  "motorways": "Rules 253-273: You MUST stay in the left-hand lane unless overtaking. Smart motorways: A red 'X' above a lane means it is closed — driving in it is illegal and subject to points and a fine. If you break down, exit at the next junction or pull into an Emergency Refuge Area (ERA) and call 999.",
  "show_me_tell_me": "Tell me questions: Checking brake fluid reservoir, tyre pressure (using pressure gauge and manufacturer handbook), checking oil level with dipstick, engine coolant level. Show me questions: Operating horn, clearing front/rear windscreen, switching on dipped headlights, demisting windows while driving.",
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
    const query = (body.query || "").trim();
    const mode = body.mode || "chat"; // "chat", "mock_quiz", "study_plan"

    if (!query && mode === "chat") {
      throw new Error("No query provided");
    }

    // Safety checks against dangerous/illegal driving queries
    const unsafeKeywords = ["beat speed camera", "evade police", "drive without insurance", "fake licence", "cheat test"];
    if (unsafeKeywords.some((w) => query.toLowerCase().includes(w))) {
      return new Response(
        JSON.stringify({
          answer: "I cannot assist with activities that violate UK traffic laws, endanger road safety, or breach DVSA licensing requirements. Always comply with the UK Road Traffic Act and Highway Code.",
          disclaimer: "DVSA Safety Policy Enforcement",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    let responseAnswer = "";
    const lower = query.toLowerCase();

    // RAG / Knowledge retrieval match
    let retrievedContext = "";
    for (const [key, text] of Object.entries(HIGHWAY_CODE_KNOWLEDGE)) {
      if (lower.includes(key) || lower.includes(key.replace("_", " "))) {
        retrievedContext += `\n[Official UK Highway Code]: ${text}\n`;
      }
    }

    if (mode === "mock_quiz") {
      responseAnswer = `Here is a DVSA Mock Theory Question:\n\n**Question:** When driving on a dual carriageway in wet conditions, what should your following distance be?\n\n- A) 2 seconds\n- B) 4 seconds\n- C) 10 seconds\n- D) 1 second\n\n**Correct Answer: B (4 seconds)**.\n*Explanation:* The standard following distance in dry conditions is 2 seconds (the 2-second rule). The Highway Code Rule 126 states that in wet weather, stopping and following distances double to at least 4 seconds.`;
    } else if (retrievedContext) {
      responseAnswer = `Based on the official UK Highway Code:\n\n${retrievedContext}\n\nKey Practical Tip for your Driving Test:\nMake sure you check your interior mirror before changing speed or direction, and always give clear signals well in advance.`;
    } else {
      responseAnswer = `In the UK, road safety guidelines follow the official Highway Code and DVSA standards.\n\nRegarding "${query}":\n- Always maintain appropriate following distances (2-second rule in dry, 4-second in wet conditions).\n- Scan for vulnerable road users (cyclists, pedestrians, motorcyclists) especially at junctions.\n- Observe speed limits and road markings strictly to avoid test faults.\n\nWould you like a mock test question on this topic or an explanation of specific UK road signs?`;
    }

    return new Response(
      JSON.stringify({
        answer: responseAnswer,
        disclaimer: "Official DVSA Note: VisualDrive AI Tutor provides theory guidance and is not a replacement for a DVSA Approved Driving Instructor (ADI).",
        timestamp: new Date().toISOString(),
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
