
CREATE TABLE public.theory_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  topic_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  mock_scores jsonb NOT NULL DEFAULT '{"attempts":0,"passed":0,"bestScore":0,"lastAttempt":null}'::jsonb,
  streak jsonb NOT NULL DEFAULT '{"count":0,"lastDate":null}'::jsonb,
  test_date text,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.theory_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own theory progress"
  ON public.theory_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own theory progress"
  ON public.theory_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own theory progress"
  ON public.theory_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);
