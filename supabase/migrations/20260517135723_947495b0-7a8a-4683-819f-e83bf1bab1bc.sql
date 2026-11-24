
-- 1. Add student subscription tracking to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS student_subscription_active boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS student_subscription_end timestamptz;

-- 2. Helper to check if current user has paid student access
CREATE OR REPLACE FUNCTION public.has_student_community_access(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = _user_id
      AND student_subscription_active = true
      AND (student_subscription_end IS NULL OR student_subscription_end > now())
  );
$$;

-- 3. Test swap posts
CREATE TABLE public.test_swaps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  test_date date NOT NULL,
  test_time text,
  centre_name text NOT NULL,
  test_type text NOT NULL DEFAULT 'practical' CHECK (test_type IN ('practical','theory')),
  preferred_dates_from date,
  preferred_dates_to date,
  notes text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','swapped','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_test_swaps_status_date ON public.test_swaps(status, test_date);
CREATE INDEX idx_test_swaps_user ON public.test_swaps(user_id);

ALTER TABLE public.test_swaps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Paid students and admins can view swaps"
  ON public.test_swaps FOR SELECT TO authenticated
  USING (public.has_student_community_access(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Paid students can create own swaps"
  ON public.test_swaps FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND (public.has_student_community_access(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)));

CREATE POLICY "Owners and admins can update swaps"
  ON public.test_swaps FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Owners and admins can delete swaps"
  ON public.test_swaps FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_test_swaps_updated_at
  BEFORE UPDATE ON public.test_swaps
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. Replies
CREATE TABLE public.test_swap_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  swap_id uuid NOT NULL REFERENCES public.test_swaps(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  content text NOT NULL CHECK (length(trim(content)) > 0 AND length(content) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_test_swap_replies_swap ON public.test_swap_replies(swap_id, created_at);

ALTER TABLE public.test_swap_replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Paid students and admins can view replies"
  ON public.test_swap_replies FOR SELECT TO authenticated
  USING (public.has_student_community_access(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Paid students can create replies"
  ON public.test_swap_replies FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND (public.has_student_community_access(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)));

CREATE POLICY "Owners and admins can delete replies"
  ON public.test_swap_replies FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));
