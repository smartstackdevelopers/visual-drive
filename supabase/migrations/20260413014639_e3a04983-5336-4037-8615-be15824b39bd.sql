
-- Add school_owner to app_role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'school_owner';

-- Add email column to driving_schools
ALTER TABLE public.driving_schools ADD COLUMN IF NOT EXISTS email text;

-- Create school_invitations table
CREATE TABLE public.school_invitations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id uuid NOT NULL REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  instructor_email text NOT NULL,
  instructor_id uuid,
  status text NOT NULL DEFAULT 'pending',
  invited_by uuid NOT NULL,
  message text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.school_invitations ENABLE ROW LEVEL SECURITY;

-- School owners can view invitations for their school
CREATE POLICY "School owners can view invitations"
  ON public.school_invitations FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.driving_schools
    WHERE driving_schools.id = school_invitations.school_id
    AND driving_schools.owner_id = auth.uid()
  ));

-- School owners can create invitations
CREATE POLICY "School owners can create invitations"
  ON public.school_invitations FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.driving_schools
    WHERE driving_schools.id = school_invitations.school_id
    AND driving_schools.owner_id = auth.uid()
  ));

-- School owners can delete invitations
CREATE POLICY "School owners can delete invitations"
  ON public.school_invitations FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.driving_schools
    WHERE driving_schools.id = school_invitations.school_id
    AND driving_schools.owner_id = auth.uid()
  ));

-- Instructors can view invitations sent to them (matched by email from auth.users)
CREATE POLICY "Instructors can view own invitations"
  ON public.school_invitations FOR SELECT
  USING (instructor_id = auth.uid());

-- Instructors can update invitation status (accept/decline)
CREATE POLICY "Instructors can respond to invitations"
  ON public.school_invitations FOR UPDATE
  USING (instructor_id = auth.uid());

-- Trigger for updated_at
CREATE TRIGGER update_school_invitations_updated_at
  BEFORE UPDATE ON public.school_invitations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
