
-- Create a safe view for authenticated user lookups (all users, no sensitive fields)
CREATE VIEW public.profiles_safe
WITH (security_invoker = on) AS
  SELECT
    id, user_id, full_name, avatar_url, bio, location,
    car_type, transmission_type, experience_years, pass_rate,
    hourly_rate, published, holiday_mode, verification_status,
    custom_slug, subscription_active, trial_ends_at,
    created_at, updated_at
  FROM public.profiles;

GRANT SELECT ON public.profiles_safe TO authenticated;
