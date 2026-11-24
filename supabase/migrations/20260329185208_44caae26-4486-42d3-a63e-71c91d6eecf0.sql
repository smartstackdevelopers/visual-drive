
-- Create separate table for dispute admin notes (admin-only access)
CREATE TABLE public.dispute_admin_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id uuid NOT NULL REFERENCES public.disputes(id) ON DELETE CASCADE,
  notes text NOT NULL DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(dispute_id)
);

ALTER TABLE public.dispute_admin_notes ENABLE ROW LEVEL SECURITY;

-- Only admins can read
CREATE POLICY "Admins can view dispute admin notes"
  ON public.dispute_admin_notes FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can insert
CREATE POLICY "Admins can insert dispute admin notes"
  ON public.dispute_admin_notes FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can update
CREATE POLICY "Admins can update dispute admin notes"
  ON public.dispute_admin_notes FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Migrate existing admin_notes data
INSERT INTO public.dispute_admin_notes (dispute_id, notes)
SELECT id, admin_notes FROM public.disputes WHERE admin_notes IS NOT NULL AND admin_notes <> '';

-- Drop admin_notes column from disputes
ALTER TABLE public.disputes DROP COLUMN admin_notes;
