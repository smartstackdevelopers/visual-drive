
-- Test slot alerts: students save preferred centres + date windows
CREATE TABLE public.test_slot_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  centre_name text NOT NULL,
  centre_region text,
  earliest_date date NOT NULL,
  latest_date date NOT NULL,
  test_type text NOT NULL DEFAULT 'practical',
  notes text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT valid_dates CHECK (latest_date >= earliest_date)
);

ALTER TABLE public.test_slot_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students manage own alerts select"
  ON public.test_slot_alerts FOR SELECT TO authenticated
  USING (auth.uid() = student_id OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Students create own alerts"
  ON public.test_slot_alerts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students update own alerts"
  ON public.test_slot_alerts FOR UPDATE TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "Students delete own alerts"
  ON public.test_slot_alerts FOR DELETE TO authenticated
  USING (auth.uid() = student_id);

CREATE INDEX idx_test_slot_alerts_student ON public.test_slot_alerts(student_id);
CREATE INDEX idx_test_slot_alerts_centre ON public.test_slot_alerts(centre_name) WHERE active = true;

CREATE TRIGGER update_test_slot_alerts_updated_at
  BEFORE UPDATE ON public.test_slot_alerts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
