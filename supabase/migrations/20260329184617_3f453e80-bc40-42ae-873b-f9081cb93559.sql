
-- Add explicit UPDATE deny policy on instructor-documents storage bucket
CREATE POLICY "Instructors can update own docs"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'instructor-documents' AND (storage.foldername(name))[1] = (auth.uid())::text)
  WITH CHECK (bucket_id = 'instructor-documents' AND (storage.foldername(name))[1] = (auth.uid())::text);

-- Tighten user_roles SELECT policy to authenticated only
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
