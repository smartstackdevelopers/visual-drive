
-- Fix: Restrict achievements SELECT to authenticated users viewing their own, or admins
DROP POLICY IF EXISTS "Anyone can view achievements" ON public.achievements;

CREATE POLICY "Users can view own achievements"
  ON public.achievements FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role));
