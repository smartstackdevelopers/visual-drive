
-- ============================================
-- FIX 1: Remove anon access to profiles base table
-- ============================================
DROP POLICY IF EXISTS "Public can view published profiles without sensitive data" ON public.profiles;

-- Grant anon SELECT on the safe view instead
GRANT SELECT ON public.profiles_public TO anon;

-- ============================================
-- FIX 2: Realtime channel authorization
-- ============================================
-- Enable RLS on realtime.messages
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

-- Only allow users to subscribe to their own notification channel
CREATE POLICY "Users can only receive own notifications"
  ON realtime.messages FOR SELECT
  TO authenticated
  USING (
    realtime.topic() = ('notifications:' || auth.uid()::text)
  );
