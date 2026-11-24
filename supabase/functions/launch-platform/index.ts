import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    // Verify caller is admin
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabase.auth.getUser(token);
    const caller = userData.user;
    if (!caller) throw new Error("Not authenticated");

    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleData) throw new Error("Unauthorized: admin role required");

    // Snapshot waitlisted instructors BEFORE the RPC
    const { data: waitlisted } = await supabase
      .from("profiles")
      .select("user_id, full_name")
      .eq("waitlisted", true);

    const targets: Array<{ user_id: string; name: string; email: string }> = [];

    if (waitlisted && waitlisted.length > 0) {
      // Look up auth emails for each user_id
      const userIds = new Set(waitlisted.map((p) => p.user_id));
      const { data: authList } = await supabase.auth.admin.listUsers({ perPage: 1000 });
      const emailById = new Map<string, string>();
      (authList?.users || []).forEach((u: any) => {
        if (u.id && u.email) emailById.set(u.id, u.email);
      });

      waitlisted.forEach((p) => {
        const email = emailById.get(p.user_id);
        if (email && userIds.has(p.user_id)) {
          targets.push({
            user_id: p.user_id,
            name: (p.full_name || "").split(" ")[0] || "",
            email,
          });
        }
      });
    }

    // Run the RPC to grant trials & flip the launched flag
    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "launch_platform_grant_trials"
    );
    if (rpcError) throw rpcError;
    const granted = (rpcResult as any)?.granted ?? 0;

    // Send launch emails
    let emailsSent = 0;
    await Promise.all(
      targets.map(async (t) => {
        try {
          const { error } = await supabase.functions.invoke("send-transactional-email", {
            body: {
              templateName: "platform-launched",
              recipientEmail: t.email,
              idempotencyKey: `platform-launched-${t.user_id}`,
              templateData: { name: t.name },
            },
          });
          if (!error) emailsSent++;
        } catch (e) {
          console.error("Launch email failed", t.email, e);
        }
      })
    );

    return new Response(
      JSON.stringify({ success: true, granted, emailsSent }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (e: any) {
    console.error("launch-platform error", e);
    return new Response(
      JSON.stringify({ error: e.message || "Launch failed" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
    );
  }
});
