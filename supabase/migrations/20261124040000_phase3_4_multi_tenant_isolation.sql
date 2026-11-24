-- Phase 3.4: VisualDrive 2.0 Multi-Tenant Architecture & Data Isolation
-- Safe, incremental, non-destructive migration. Preserves all existing tables and rows.

-- ============================================================================
-- 1. TENANT MANAGEMENT & CONFIGURATION ENHANCEMENTS
-- ============================================================================

-- 1.1 Add tenant configuration, slug, status, settings and billing tier to driving_schools
ALTER TABLE public.driving_schools
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS custom_domain TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'trial', 'suspended', 'cancelled')),
  ADD COLUMN IF NOT EXISTS settings JSONB NOT NULL DEFAULT '{"auto_assign": false, "cancellation_notice_hours": 24, "deposit_pct": 20, "currency": "gbp", "brand_theme": "modern"}'::jsonb,
  ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT,
  ADD COLUMN IF NOT EXISTS subscription_tier TEXT NOT NULL DEFAULT 'standard' CHECK (subscription_tier IN ('starter', 'standard', 'pro', 'enterprise')),
  ADD COLUMN IF NOT EXISTS instructor_quota INTEGER NOT NULL DEFAULT 10;

-- 1.2 Associate bookings, payments, AI usage, and profiles with tenant school_id
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.driving_schools(id) ON DELETE SET NULL;

ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.driving_schools(id) ON DELETE SET NULL;

ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.driving_schools(id) ON DELETE SET NULL;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS primary_school_id UUID REFERENCES public.driving_schools(id) ON DELETE SET NULL;

-- ============================================================================
-- 2. TENANT AUDIT LOGGING (Tenant-Specific Compliance & Audit Trail)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.tenant_activity_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  actor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. HELPER FUNCTIONS FOR TENANT MEMBERSHIP & ISOLATION
-- ============================================================================

-- 3.1 Check if a user is the owner of a specific school
CREATE OR REPLACE FUNCTION public.is_school_owner(school_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.driving_schools
    WHERE id = school_uuid AND owner_id = user_uuid
  );
$$;

-- 3.2 Check if a user is an active instructor in a specific school
CREATE OR REPLACE FUNCTION public.is_school_active_instructor(school_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.school_instructors
    WHERE school_id = school_uuid AND instructor_id = user_uuid AND status = 'active'
  );
$$;

-- 3.3 Check if user can access tenant data (Owner, active instructor, or Super Admin)
CREATE OR REPLACE FUNCTION public.can_access_tenant(school_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    -- Super Admin has global tenant oversight
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = user_uuid AND role = 'super_admin')
    -- School Owner
    OR EXISTS (SELECT 1 FROM public.driving_schools WHERE id = school_uuid AND owner_id = user_uuid)
    -- Active Instructor in this driving school
    OR EXISTS (SELECT 1 FROM public.school_instructors WHERE school_id = school_uuid AND instructor_id = user_uuid AND status = 'active')
  );
$$;

-- ============================================================================
-- 4. ROW-LEVEL SECURITY POLICIES FOR TENANT ISOLATION
-- ============================================================================

-- 4.1 Enable RLS on Tenant Activity Log
ALTER TABLE public.tenant_activity_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "School owners can view own tenant activity log" ON public.tenant_activity_log;
CREATE POLICY "School owners can view own tenant activity log"
  ON public.tenant_activity_log FOR SELECT TO authenticated
  USING (
    public.is_school_owner(school_id, auth.uid()) OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  );

DROP POLICY IF EXISTS "Authenticated users can insert audit entries for their actions" ON public.tenant_activity_log;
CREATE POLICY "Authenticated users can insert audit entries for their actions"
  ON public.tenant_activity_log FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = actor_id);

-- 4.2 Driving Schools Isolation Policies
DROP POLICY IF EXISTS "School owners can manage own schools" ON public.driving_schools;
CREATE POLICY "School owners can manage own schools"
  ON public.driving_schools FOR ALL TO authenticated
  USING (
    auth.uid() = owner_id OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  )
  WITH CHECK (
    auth.uid() = owner_id OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  );

DROP POLICY IF EXISTS "School instructors can view their school" ON public.driving_schools;
CREATE POLICY "School instructors can view their school"
  ON public.driving_schools FOR SELECT TO authenticated
  USING (
    published = true OR
    auth.uid() = owner_id OR
    public.is_school_active_instructor(id, auth.uid()) OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

-- 4.3 School Instructors Isolation Policies
DROP POLICY IF EXISTS "School owners can manage instructors" ON public.school_instructors;
CREATE POLICY "School owners can manage instructors"
  ON public.school_instructors FOR ALL TO authenticated
  USING (
    public.is_school_owner(school_id, auth.uid()) OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  )
  WITH CHECK (
    public.is_school_owner(school_id, auth.uid()) OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  );

DROP POLICY IF EXISTS "Instructors can view own membership" ON public.school_instructors;
CREATE POLICY "Instructors can view own membership"
  ON public.school_instructors FOR SELECT TO authenticated
  USING (
    auth.uid() = instructor_id OR
    public.is_school_owner(school_id, auth.uid()) OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  );

-- 4.4 School Course Bookings Isolation Policies
DROP POLICY IF EXISTS "School course bookings tenant isolation" ON public.school_course_bookings;
CREATE POLICY "School course bookings tenant isolation"
  ON public.school_course_bookings FOR ALL TO authenticated
  USING (
    public.is_school_owner(school_id, auth.uid()) OR
    assigned_instructor_id = auth.uid() OR
    student_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  )
  WITH CHECK (
    public.is_school_owner(school_id, auth.uid()) OR
    student_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  );

-- 4.5 General Bookings Tenant Isolation Policy
DROP POLICY IF EXISTS "Tenant owners can view school bookings" ON public.bookings;
CREATE POLICY "Tenant owners can view school bookings"
  ON public.bookings FOR SELECT TO authenticated
  USING (
    auth.uid() = student_id OR
    auth.uid() = instructor_id OR
    (school_id IS NOT NULL AND public.is_school_owner(school_id, auth.uid())) OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

-- 4.6 Payments Tenant Isolation Policy
DROP POLICY IF EXISTS "Tenant owners can view school payments" ON public.payments;
CREATE POLICY "Tenant owners can view school payments"
  ON public.payments FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id OR
    (school_id IS NOT NULL AND public.is_school_owner(school_id, auth.uid())) OR
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = payments.booking_id AND b.instructor_id = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

-- 4.7 Instructor Documents Tenant Privacy Policy
DROP POLICY IF EXISTS "Instructors and affiliated school owners can view docs" ON public.instructor_documents;
CREATE POLICY "Instructors and affiliated school owners can view docs"
  ON public.instructor_documents FOR SELECT TO authenticated
  USING (
    auth.uid() = instructor_id OR
    EXISTS (
      SELECT 1 FROM public.school_instructors si
      WHERE si.instructor_id = instructor_documents.instructor_id
        AND si.status = 'active'
        AND public.is_school_owner(si.school_id, auth.uid())
    ) OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

-- ============================================================================
-- 5. PERFORMANCE INDEXES FOR MULTI-TENANT QUERIES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_driving_schools_slug ON public.driving_schools(slug);
CREATE INDEX IF NOT EXISTS idx_driving_schools_status ON public.driving_schools(status);
CREATE INDEX IF NOT EXISTS idx_bookings_school_id ON public.bookings(school_id);
CREATE INDEX IF NOT EXISTS idx_payments_school_id ON public.payments(school_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_school_id ON public.ai_usage_logs(school_id);
CREATE INDEX IF NOT EXISTS idx_profiles_primary_school ON public.profiles(primary_school_id);
CREATE INDEX IF NOT EXISTS idx_tenant_activity_school ON public.tenant_activity_log(school_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tenant_activity_actor ON public.tenant_activity_log(actor_id, created_at DESC);
