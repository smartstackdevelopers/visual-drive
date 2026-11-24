CREATE OR REPLACE FUNCTION public.generate_waitlist_referral_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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