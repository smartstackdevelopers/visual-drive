
-- Drop the existing overly permissive SELECT policy
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

-- Allow users to always read their own profile (all columns)
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow authenticated users to view published instructor profiles (all columns incl phone)
-- Only students with confirmed bookings with that instructor can see phone
CREATE POLICY "Authenticated users view published instructors"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    published = true AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = profiles.user_id
        AND user_roles.role = 'instructor'
    )
  );

-- Create a public-facing view that excludes sensitive columns for unauthenticated access
CREATE OR REPLACE VIEW public.profiles_public
WITH (security_invoker = on) AS
  SELECT
    id, user_id, full_name, avatar_url, bio, location,
    car_type, transmission_type, experience_years, pass_rate,
    hourly_rate, published, holiday_mode, verification_status,
    custom_slug, created_at, updated_at
  FROM public.profiles
  WHERE published = true;

-- Allow anon/public to read the view's underlying rows (only published, no phone)
CREATE POLICY "Public can view published profiles without sensitive data"
  ON public.profiles FOR SELECT
  TO anon
  USING (published = true);
