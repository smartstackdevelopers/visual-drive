
-- Community cancellation board
CREATE TABLE public.cancellation_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  posted_by uuid NOT NULL,
  centre_name text NOT NULL,
  centre_region text,
  slot_date date NOT NULL,
  slot_time text,
  test_type text NOT NULL DEFAULT 'practical',
  source text NOT NULL DEFAULT 'spotted', -- 'spotted' or 'cancelled'
  notes text,
  claimed boolean NOT NULL DEFAULT false,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '48 hours'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_cancellation_slots_centre ON public.cancellation_slots(centre_name);
CREATE INDEX idx_cancellation_slots_date ON public.cancellation_slots(slot_date);
CREATE INDEX idx_cancellation_slots_active ON public.cancellation_slots(claimed, expires_at);

ALTER TABLE public.cancellation_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view active slots"
ON public.cancellation_slots FOR SELECT TO authenticated
USING (expires_at > now());

CREATE POLICY "Authenticated users can post slots"
ON public.cancellation_slots FOR INSERT TO authenticated
WITH CHECK (auth.uid() = posted_by);

CREATE POLICY "Posters can update own slots"
ON public.cancellation_slots FOR UPDATE TO authenticated
USING (auth.uid() = posted_by);

CREATE POLICY "Posters can delete own slots"
ON public.cancellation_slots FOR DELETE TO authenticated
USING (auth.uid() = posted_by);

-- Notify matching students when a new slot is posted
CREATE OR REPLACE FUNCTION public.notify_matching_slot_alerts()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, link)
  SELECT DISTINCT a.student_id,
    'cancellation_slot',
    'New slot at ' || NEW.centre_name,
    NEW.test_type || ' test on ' || to_char(NEW.slot_date, 'DD Mon YYYY')
      || COALESCE(' at ' || NEW.slot_time, '')
      || ' — posted by another learner.',
    '/student-dashboard?section=cancellations'
  FROM public.test_slot_alerts a
  WHERE a.active = true
    AND a.centre_name = NEW.centre_name
    AND NEW.slot_date BETWEEN a.earliest_date AND a.latest_date
    AND a.test_type = NEW.test_type
    AND a.student_id <> NEW.posted_by;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_notify_matching_slot_alerts
AFTER INSERT ON public.cancellation_slots
FOR EACH ROW EXECUTE FUNCTION public.notify_matching_slot_alerts();
