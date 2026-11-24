
DROP VIEW IF EXISTS public.profiles_public;

CREATE VIEW public.profiles_public
WITH (security_invoker = on) AS
  SELECT
    id, user_id, full_name, avatar_url, bio, location,
    car_type, transmission_type, experience_years, pass_rate,
    hourly_rate, published, holiday_mode, verification_status,
    custom_slug, subscription_active, trial_ends_at,
    created_at, updated_at
  FROM public.profiles
  WHERE published = true;

GRANT SELECT ON public.profiles_public TO anon;
GRANT SELECT ON public.profiles_public TO authenticated;
