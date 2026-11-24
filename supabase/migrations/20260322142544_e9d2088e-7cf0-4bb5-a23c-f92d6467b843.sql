
CREATE POLICY "Instructors can delete skill progress" ON public.skill_progress
  FOR DELETE TO authenticated
  USING (auth.uid() = instructor_id);
