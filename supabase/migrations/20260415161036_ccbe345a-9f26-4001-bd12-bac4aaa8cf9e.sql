DROP VIEW IF EXISTS public.profiles_public;
DROP VIEW IF EXISTS public.profiles_safe;

CREATE VIEW public.profiles_public AS
SELECT
  id, user_id, full_name, avatar_url, bio, location, car_type, transmission_type,
  experience_years, pass_rate, hourly_rate, published, holiday_mode,
  verification_status, custom_slug, subscription_active, trial_ends_at,
  created_at, updated_at, gender
FROM public.profiles;

CREATE VIEW public.profiles_safe AS
SELECT
  id, user_id, full_name, avatar_url, bio, location, car_type, transmission_type,
  experience_years, pass_rate, hourly_rate, published, holiday_mode,
  verification_status, custom_slug, subscription_active, trial_ends_at,
  created_at, updated_at, gender
FROM public.profiles;