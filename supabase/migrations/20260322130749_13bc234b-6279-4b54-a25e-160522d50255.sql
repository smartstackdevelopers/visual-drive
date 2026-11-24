
ALTER TABLE public.theory_progress 
ADD COLUMN IF NOT EXISTS wrong_answers jsonb NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS daily_challenge jsonb NOT NULL DEFAULT '{"lastDate": null, "scores": [], "bestStreak": 0}'::jsonb,
ADD COLUMN IF NOT EXISTS speed_round_best integer NOT NULL DEFAULT 0;
