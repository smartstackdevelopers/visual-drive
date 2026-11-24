-- 1. Drop the overly broad authenticated SELECT policy on profiles
DROP POLICY IF EXISTS "Authenticated users view all profiles for lookups" ON public.profiles;

-- 2. Fix conversion_events INSERT policy to prevent user_id spoofing
DROP POLICY IF EXISTS "Anyone can insert conversion events" ON public.conversion_events;

CREATE POLICY "Authenticated users insert own conversion events"
  ON public.conversion_events FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "Anonymous users insert unattributed conversion events"
  ON public.conversion_events FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);