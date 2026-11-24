
-- Affiliates table
CREATE TABLE public.affiliates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  email text,
  notes text,
  active boolean NOT NULL DEFAULT true,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage affiliates"
ON public.affiliates FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER affiliates_updated_at
BEFORE UPDATE ON public.affiliates
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Affiliate referrals table
CREATE TABLE public.affiliate_referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  user_id uuid NOT NULL UNIQUE,
  subscribed boolean NOT NULL DEFAULT false,
  subscribed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_affiliate_referrals_affiliate ON public.affiliate_referrals(affiliate_id);

ALTER TABLE public.affiliate_referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage referrals"
ON public.affiliate_referrals FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view own referral"
ON public.affiliate_referrals FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- RPC for new signups to attach to an affiliate by code
CREATE OR REPLACE FUNCTION public.attach_affiliate_referral(_code text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_affiliate_id uuid;
  v_user uuid := auth.uid();
BEGIN
  IF v_user IS NULL OR _code IS NULL OR length(trim(_code)) = 0 THEN
    RETURN false;
  END IF;

  SELECT id INTO v_affiliate_id FROM public.affiliates
    WHERE code = upper(trim(_code)) AND active = true LIMIT 1;

  IF v_affiliate_id IS NULL THEN
    RETURN false;
  END IF;

  INSERT INTO public.affiliate_referrals (affiliate_id, user_id)
  VALUES (v_affiliate_id, v_user)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN true;
END;
$$;

-- Service-role helper to mark a referral as subscribed
CREATE OR REPLACE FUNCTION public.mark_affiliate_subscribed(_user_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.affiliate_referrals
  SET subscribed = true,
      subscribed_at = COALESCE(subscribed_at, now())
  WHERE user_id = _user_id;
$$;
