-- Phase 4.4: Calendar Integration & Notifications Schema
-- Tables: user_calendar_connections, booking_calendar_events, notification_preferences, lesson_reminder_logs

-- 1. User Calendar Connections (Google, Microsoft Graph, Apple / iCal)
CREATE TABLE IF NOT EXISTS public.user_calendar_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('google', 'microsoft', 'apple', 'ical')),
  access_token TEXT,
  refresh_token TEXT,
  token_expires_at TIMESTAMPTZ,
  calendar_id TEXT DEFAULT 'primary',
  sync_enabled BOOLEAN NOT NULL DEFAULT true,
  sync_status TEXT NOT NULL DEFAULT 'connected' CHECK (sync_status IN ('connected', 'syncing', 'error', 'disconnected')),
  last_synced_at TIMESTAMPTZ,
  sync_error TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_user_calendar_provider UNIQUE(user_id, provider)
);

CREATE INDEX IF NOT EXISTS idx_calendar_conn_user ON public.user_calendar_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_calendar_conn_provider ON public.user_calendar_connections(provider);

ALTER TABLE public.user_calendar_connections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own calendar connections" ON public.user_calendar_connections;
CREATE POLICY "Users can view own calendar connections"
  ON public.user_calendar_connections FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own calendar connections" ON public.user_calendar_connections;
CREATE POLICY "Users can insert own calendar connections"
  ON public.user_calendar_connections FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own calendar connections" ON public.user_calendar_connections;
CREATE POLICY "Users can update own calendar connections"
  ON public.user_calendar_connections FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own calendar connections" ON public.user_calendar_connections;
CREATE POLICY "Users can delete own calendar connections"
  ON public.user_calendar_connections FOR DELETE TO authenticated
  USING (auth.uid() = user_id);


-- 2. Booking Calendar Events (Links local bookings to external provider event IDs)
CREATE TABLE IF NOT EXISTS public.booking_calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('google', 'microsoft', 'ical')),
  external_event_id TEXT NOT NULL,
  external_calendar_id TEXT DEFAULT 'primary',
  event_url TEXT,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_error TEXT,
  CONSTRAINT uq_booking_provider_user UNIQUE(booking_id, provider, user_id)
);

CREATE INDEX IF NOT EXISTS idx_bce_booking ON public.booking_calendar_events(booking_id);
CREATE INDEX IF NOT EXISTS idx_bce_user ON public.booking_calendar_events(user_id);

ALTER TABLE public.booking_calendar_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own booking calendar events" ON public.booking_calendar_events;
CREATE POLICY "Users can view own booking calendar events"
  ON public.booking_calendar_events FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own booking calendar events" ON public.booking_calendar_events;
CREATE POLICY "Users can manage own booking calendar events"
  ON public.booking_calendar_events FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);


-- 3. Notification Preferences (Configurable channels, 24h & 2h reminders, parent alerts)
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email_booking_confirmations BOOLEAN NOT NULL DEFAULT true,
  email_reminders BOOLEAN NOT NULL DEFAULT true,
  email_cancellations BOOLEAN NOT NULL DEFAULT true,
  email_marketing BOOLEAN NOT NULL DEFAULT false,
  sms_reminders BOOLEAN NOT NULL DEFAULT false,
  sms_booking_confirmations BOOLEAN NOT NULL DEFAULT false,
  whatsapp_reminders BOOLEAN NOT NULL DEFAULT false,
  in_app_notifications BOOLEAN NOT NULL DEFAULT true,
  reminder_24h BOOLEAN NOT NULL DEFAULT true,
  reminder_2h BOOLEAN NOT NULL DEFAULT true,
  parent_updates_enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own notification preferences" ON public.notification_preferences;
CREATE POLICY "Users can view own notification preferences"
  ON public.notification_preferences FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own notification preferences" ON public.notification_preferences;
CREATE POLICY "Users can insert own notification preferences"
  ON public.notification_preferences FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own notification preferences" ON public.notification_preferences;
CREATE POLICY "Users can update own notification preferences"
  ON public.notification_preferences FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);


-- 4. Lesson Reminder Logs (Idempotency and duplicate prevention)
CREATE TABLE IF NOT EXISTS public.lesson_reminder_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reminder_type TEXT NOT NULL CHECK (reminder_type IN ('24h', '2h', '1h', 'custom')),
  channel TEXT NOT NULL CHECK (channel IN ('email', 'sms', 'whatsapp', 'in_app')),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'suppressed')),
  error_message TEXT,
  CONSTRAINT uq_reminder_delivery UNIQUE(booking_id, user_id, reminder_type, channel)
);

CREATE INDEX IF NOT EXISTS idx_reminder_logs_booking ON public.lesson_reminder_logs(booking_id);
CREATE INDEX IF NOT EXISTS idx_reminder_logs_user ON public.lesson_reminder_logs(user_id);

ALTER TABLE public.lesson_reminder_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own reminder logs" ON public.lesson_reminder_logs;
CREATE POLICY "Users can view own reminder logs"
  ON public.lesson_reminder_logs FOR SELECT TO authenticated
  USING (auth.uid() = user_id);


-- 5. Helper Function: Get or Create Notification Preferences
CREATE OR REPLACE FUNCTION public.get_or_create_notification_preferences(p_user_id UUID)
RETURNS public.notification_preferences
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pref public.notification_preferences;
BEGIN
  SELECT * INTO v_pref FROM public.notification_preferences WHERE user_id = p_user_id;
  IF NOT FOUND THEN
    INSERT INTO public.notification_preferences (user_id)
    VALUES (p_user_id)
    ON CONFLICT (user_id) DO NOTHING;

    SELECT * INTO v_pref FROM public.notification_preferences WHERE user_id = p_user_id;
  END IF;
  RETURN v_pref;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_or_create_notification_preferences(UUID) TO authenticated, service_role;
