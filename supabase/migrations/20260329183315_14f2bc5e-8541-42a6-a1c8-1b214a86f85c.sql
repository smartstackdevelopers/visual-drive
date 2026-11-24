
-- 1. Fix achievements: restrict INSERT to service_role only
DROP POLICY IF EXISTS "System can insert achievements" ON public.achievements;
CREATE POLICY "Only service role can insert achievements"
  ON public.achievements FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

-- 2. Fix profiles views: recreate as SECURITY DEFINER views
DROP VIEW IF EXISTS public.profiles_public;
DROP VIEW IF EXISTS public.profiles_safe;

CREATE VIEW public.profiles_public
WITH (security_invoker = false)
AS SELECT
  id, user_id, full_name, avatar_url, bio, location,
  car_type, transmission_type, experience_years, pass_rate,
  hourly_rate, published, holiday_mode, verification_status,
  custom_slug, subscription_active, trial_ends_at, created_at, updated_at
FROM profiles
WHERE published = true;

CREATE VIEW public.profiles_safe
WITH (security_invoker = false)
AS SELECT
  id, user_id, full_name, avatar_url, bio, location,
  car_type, transmission_type, experience_years, pass_rate,
  hourly_rate, published, holiday_mode, verification_status,
  custom_slug, subscription_active, trial_ends_at, created_at, updated_at
FROM profiles;

-- Grant SELECT on views to all roles
GRANT SELECT ON public.profiles_public TO anon, authenticated;
GRANT SELECT ON public.profiles_safe TO authenticated;

-- 3. Add explicit admin-only UPDATE/DELETE policies on user_roles
CREATE POLICY "Only admins can update roles"
  ON public.user_roles FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can delete roles"
  ON public.user_roles FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
