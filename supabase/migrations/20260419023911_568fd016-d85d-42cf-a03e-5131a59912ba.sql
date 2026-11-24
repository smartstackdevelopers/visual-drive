-- Clean up the debug row
DELETE FROM public.waitlist_signups WHERE email = 'testdebug@example.com';

-- Public RPC to join the waitlist. Inserts a row and returns the new
-- referral_code + position so the frontend can show share UI.
-- Uses SECURITY DEFINER so anon users don't need SELECT on the table.
CREATE OR REPLACE FUNCTION public.join_waitlist(
  _full_name text,
  _email text,
  _phone text DEFAULT NULL,
  _location text DEFAULT NULL,
  _source text DEFAULT 'pre_launch_instructor',
  _referred_by text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(_email));
  v_name text := trim(_full_name);
  v_existing record;
  v_new record;
BEGIN
  IF v_name = '' OR v_email = '' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Name and email are required');
  END IF;

  -- Already on the list? Return their existing code/position so the share UI still works.
  SELECT referral_code, position INTO v_existing
  FROM public.waitlist_signups WHERE email = v_email LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'ok', true,
      'already', true,
      'referral_code', v_existing.referral_code,
      'position', v_existing.position
    );
  END IF;

  INSERT INTO public.waitlist_signups (full_name, email, phone, location, source, referred_by)
  VALUES (
    v_name,
    v_email,
    NULLIF(trim(coalesce(_phone, '')), ''),
    NULLIF(trim(coalesce(_location, '')), ''),
    coalesce(_source, 'pre_launch_instructor'),
    NULLIF(trim(coalesce(_referred_by, '')), '')
  )
  RETURNING referral_code, position INTO v_new;

  RETURN jsonb_build_object(
    'ok', true,
    'already', false,
    'referral_code', v_new.referral_code,
    'position', v_new.position
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.join_waitlist(text, text, text, text, text, text) TO anon, authenticated;