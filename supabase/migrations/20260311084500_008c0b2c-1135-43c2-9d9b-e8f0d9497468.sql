
-- Fix forum_posts: drop RESTRICTIVE policies and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Anyone can view forum posts" ON public.forum_posts;
DROP POLICY IF EXISTS "Authenticated users can create posts" ON public.forum_posts;
DROP POLICY IF EXISTS "Users can delete own posts" ON public.forum_posts;
DROP POLICY IF EXISTS "Users can update own posts" ON public.forum_posts;

CREATE POLICY "Anyone can view forum posts" ON public.forum_posts FOR SELECT TO public USING (true);
CREATE POLICY "Authenticated users can create posts" ON public.forum_posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own posts" ON public.forum_posts FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON public.forum_posts FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Fix forum_comments: drop RESTRICTIVE policies and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Anyone can view comments" ON public.forum_comments;
DROP POLICY IF EXISTS "Authenticated users can comment" ON public.forum_comments;
DROP POLICY IF EXISTS "Users can delete own comments" ON public.forum_comments;

CREATE POLICY "Anyone can view comments" ON public.forum_comments FOR SELECT TO public USING (true);
CREATE POLICY "Authenticated users can comment" ON public.forum_comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON public.forum_comments FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Create achievements table for leaderboard/gamification
CREATE TABLE public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  badge_key text NOT NULL,
  badge_label text NOT NULL,
  earned_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_key)
);

ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view achievements" ON public.achievements FOR SELECT TO public USING (true);
CREATE POLICY "System can insert achievements" ON public.achievements FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
