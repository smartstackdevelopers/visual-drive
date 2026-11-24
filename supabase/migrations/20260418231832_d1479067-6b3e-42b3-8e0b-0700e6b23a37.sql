
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS waitlisted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS waitlist_joined_at timestamptz;

INSERT INTO public.platform_settings (key, value)
VALUES ('platform_launched', 'false'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Allow admins to update platform settings
DROP POLICY IF EXISTS "Admins can update platform settings" ON public.platform_settings;
CREATE POLICY "Admins can update platform settings"
ON public.platform_settings
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can insert platform settings" ON public.platform_settings;
CREATE POLICY "Admins can insert platform settings"
ON public.platform_settings
FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Admin function to launch the platform: grants 7-day trial to all waitlisted instructors,
-- marks platform as launched, clears the waitlist flag for those users.
CREATE OR REPLACE FUNCTION public.launch_platform_grant_trials()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  granted_count int;
BEGIN
  IF NOT has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Only admins can launch the platform';
  END IF;

  UPDATE public.profiles
  SET trial_ends_at = now() + interval '7 days',
      waitlisted = false,
      updated_at = now()
  WHERE waitlisted = true
    AND EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = profiles.user_id
        AND ur.role = 'instructor'::app_role
    );
  GET DIAGNOSTICS granted_count = ROW_COUNT;

  INSERT INTO public.platform_settings (key, value)
  VALUES ('platform_launched', 'true'::jsonb)
  ON CONFLICT (key) DO UPDATE SET value = 'true'::jsonb, updated_at = now();

  RETURN jsonb_build_object('granted', granted_count);
END;
$$;
