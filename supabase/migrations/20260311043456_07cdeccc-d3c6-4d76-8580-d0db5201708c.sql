
-- Platform settings table (key-value store for admin config)
CREATE TABLE public.platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can read/write settings (via edge function with service role)
-- Public can read certain settings
CREATE POLICY "Anyone can read platform settings"
ON public.platform_settings FOR SELECT
TO public
USING (true);

-- Add verification_status to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'unverified';

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS verification_notes TEXT;
