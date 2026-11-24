
CREATE POLICY "Admins can delete forum posts"
  ON public.forum_posts FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete forum comments"
  ON public.forum_comments FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
