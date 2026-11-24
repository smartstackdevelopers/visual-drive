import { supabase } from "@/integrations/supabase/client";

const SESSION_KEY = "conversion_session_id";

function getSessionId(): string {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export async function trackEvent(
  eventType: "page_visit" | "signup" | "first_booking",
  metadata: Record<string, unknown> = {}
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("conversion_events" as any).insert({
      event_type: eventType,
      user_id: user?.id || null,
      session_id: getSessionId(),
      metadata,
    });
  } catch {
    // silent fail – analytics should never block UX
  }
}
