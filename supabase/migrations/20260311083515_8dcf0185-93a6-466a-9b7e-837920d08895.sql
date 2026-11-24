CREATE POLICY "Admins can delete documents"
ON public.instructor_documents
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete storage objects"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'instructor-documents' AND has_role(auth.uid(), 'admin'::app_role));