
ALTER TABLE public.affiliate_referrals
ADD COLUMN tier text;

CREATE OR REPLACE FUNCTION public.mark_affiliate_subscribed(_user_id uuid, _tier text DEFAULT NULL)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.affiliate_referrals
  SET subscribed = true,
      subscribed_at = COALESCE(subscribed_at, now()),
      tier = COALESCE(_tier, tier)
  WHERE user_id = _user_id;
$$;
