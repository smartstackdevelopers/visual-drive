DROP VIEW IF EXISTS public.profiles_public;
CREATE VIEW public.profiles_public
WITH (security_invoker = off) AS
SELECT id, user_id, full_name, avatar_url, bio, location, car_type,
       transmission_type, experience_years, pass_rate, hourly_rate,
       published, holiday_mode, verification_status, custom_slug,
       subscription_active, trial_ends_at, created_at, updated_at, gender
FROM public.profiles
WHERE published = true
  AND holiday_mode = false
  AND verification_status = 'verified'
  AND (subscription_active = true OR (trial_ends_at IS NOT NULL AND trial_ends_at > now()));

GRANT SELECT ON public.profiles_public TO anon, authenticated;