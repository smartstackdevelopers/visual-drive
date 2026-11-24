ALTER TABLE public.theory_progress 
ADD COLUMN IF NOT EXISTS mock_history jsonb NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS flagged_questions jsonb NOT NULL DEFAULT '[]'::jsonb;