-- Add referral & position columns to waitlist_signups
ALTER TABLE public.waitlist_signups
  ADD COLUMN IF NOT EXISTS referral_code text UNIQUE,
  ADD COLUMN IF NOT EXISTS referred_by text,
  ADD COLUMN IF NOT EXISTS position bigint;

-- Sequence for waitlist position numbers
CREATE SEQUENCE IF NOT EXISTS public.waitlist_position_seq START WITH 1;

-- Function to generate a unique short referral code
CREATE OR REPLACE FUNCTION public.generate_waitlist_referral_code()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  new_code text;
  attempt int := 0;
BEGIN
  LOOP
    new_code := upper(substring(md5(gen_random_uuid()::text || clock_timestamp()::text) FROM 1 FOR 7));
    IF NOT EXISTS (SELECT 1 FROM public.waitlist_signups WHERE referral_code = new_code) THEN
      RETURN new_code;
    END IF;
    attempt := attempt + 1;
    IF attempt > 10 THEN
      RAISE EXCEPTION 'Could not generate unique referral code';
    END IF;
  END LOOP;
END;
$$;

-- Trigger: auto-assign referral_code + position on insert
CREATE OR REPLACE FUNCTION public.set_waitlist_defaults()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.referral_code IS NULL THEN
    NEW.referral_code := public.generate_waitlist_referral_code();
  END IF;
  IF NEW.position IS NULL THEN
    NEW.position := nextval('public.waitlist_position_seq');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS waitlist_set_defaults ON public.waitlist_signups;
CREATE TRIGGER waitlist_set_defaults
  BEFORE INSERT ON public.waitlist_signups
  FOR EACH ROW
  EXECUTE FUNCTION public.set_waitlist_defaults();

-- Backfill existing rows: assign referral codes + positions in order of created_at
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT id FROM public.waitlist_signups WHERE position IS NULL ORDER BY created_at ASC LOOP
    UPDATE public.waitlist_signups
      SET position = nextval('public.waitlist_position_seq'),
          referral_code = COALESCE(referral_code, public.generate_waitlist_referral_code())
      WHERE id = r.id;
  END LOOP;
END $$;

-- Public stats function (does NOT expose any PII)
CREATE OR REPLACE FUNCTION public.get_waitlist_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'total', (SELECT COUNT(*) FROM public.waitlist_signups),
    'instructors', (SELECT COUNT(*) FROM public.waitlist_signups WHERE source = 'pre_launch_instructor'),
    'schools', (SELECT COUNT(*) FROM public.waitlist_signups WHERE source = 'pre_launch_school'),
    'founding_spots_total', 500,
    'founding_spots_left', GREATEST(0, 500 - (SELECT COUNT(*) FROM public.waitlist_signups))
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_waitlist_stats() TO anon, authenticated;

-- Public referral count by code (no PII)
CREATE OR REPLACE FUNCTION public.get_waitlist_referral_count(_code text)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::int FROM public.waitlist_signups WHERE referred_by = _code;
$$;

GRANT EXECUTE ON FUNCTION public.get_waitlist_referral_count(text) TO anon, authenticated;