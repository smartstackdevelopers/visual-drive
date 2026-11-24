-- Phase 8.4: VisualDrive 2.0 Scaling, Maintenance & Continuous Improvements
-- Safe, non-destructive migration. Preserves all existing tenant and platform records.

-- ============================================================================
-- 1. SYSTEM HEALTH TELEMETRY TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.system_health_telemetry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('operational', 'degraded', 'down', 'maintenance')),
  latency_p50_ms INT NOT NULL DEFAULT 45,
  latency_p95_ms INT NOT NULL DEFAULT 120,
  latency_p99_ms INT NOT NULL DEFAULT 240,
  db_pool_active_connections INT NOT NULL DEFAULT 15,
  db_pool_max_connections INT NOT NULL DEFAULT 60,
  redis_cache_hit_ratio NUMERIC(5, 2) NOT NULL DEFAULT 94.50,
  error_rate_pct NUMERIC(5, 2) NOT NULL DEFAULT 0.02,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_telemetry_service ON public.system_health_telemetry(service_name);
CREATE INDEX IF NOT EXISTS idx_telemetry_recorded_at ON public.system_health_telemetry(recorded_at DESC);

-- ============================================================================
-- 2. DEAD-LETTER QUEUE JOBS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.dead_letter_queue_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  retry_count INT NOT NULL DEFAULT 0,
  max_retries INT NOT NULL DEFAULT 5,
  last_error TEXT,
  status TEXT NOT NULL DEFAULT 'failed' CHECK (status IN ('pending_retry', 'retrying', 'resolved', 'dead', 'failed')),
  next_retry_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_dlq_job_type ON public.dead_letter_queue_jobs(job_type);
CREATE INDEX IF NOT EXISTS idx_dlq_status ON public.dead_letter_queue_jobs(status);
CREATE INDEX IF NOT EXISTS idx_dlq_created ON public.dead_letter_queue_jobs(created_at DESC);

-- ============================================================================
-- 3. PRODUCT FEEDBACK & FEATURE REQUEST BACKLOG TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.product_feedback_backlog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  user_role TEXT NOT NULL DEFAULT 'learner',
  feedback_type TEXT NOT NULL CHECK (feedback_type IN ('feature_request', 'bug_report', 'csat_survey', 'improvement_idea')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  moscow_priority TEXT NOT NULL DEFAULT 'should_have' CHECK (moscow_priority IN ('must_have', 'should_have', 'could_have', 'wont_have')),
  status TEXT NOT NULL DEFAULT 'under_review' CHECK (status IN ('submitted', 'under_review', 'planned', 'in_progress', 'completed', 'declined')),
  votes_count INT NOT NULL DEFAULT 1,
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_feedback_type ON public.product_feedback_backlog(feedback_type);
CREATE INDEX IF NOT EXISTS idx_feedback_priority ON public.product_feedback_backlog(moscow_priority);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON public.product_feedback_backlog(status);

-- ============================================================================
-- 4. MAINTENANCE AUDIT LOGS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.maintenance_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  maintenance_type TEXT NOT NULL CHECK (maintenance_type IN (
    'vacuum_analyze',
    'backup_verification',
    'security_patch_audit',
    'log_retention_purge',
    'index_reindex'
  )),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('in_progress', 'completed', 'failed')),
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  duration_ms INT NOT NULL DEFAULT 0,
  performed_by TEXT NOT NULL DEFAULT 'automated_cron',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_maintenance_type ON public.maintenance_audit_logs(maintenance_type);
CREATE INDEX IF NOT EXISTS idx_maintenance_created ON public.maintenance_audit_logs(created_at DESC);

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.system_health_telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dead_letter_queue_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_feedback_backlog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_audit_logs ENABLE ROW LEVEL SECURITY;

-- Telemetry & DLQ: Read/manageable by super_admin/admin, read-only for health checks
CREATE POLICY "telemetry_super_admin_all" ON public.system_health_telemetry
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

CREATE POLICY "dlq_super_admin_all" ON public.dead_letter_queue_jobs
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

CREATE POLICY "maintenance_super_admin_all" ON public.maintenance_audit_logs
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

-- Feedback Backlog: All authenticated users can create; viewable by author or super_admin
CREATE POLICY "feedback_submit_policy" ON public.product_feedback_backlog
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "feedback_read_policy" ON public.product_feedback_backlog
  FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

CREATE POLICY "feedback_manage_super_admin" ON public.product_feedback_backlog
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

-- ============================================================================
-- 6. RPC FUNCTIONS FOR OPS MANAGEMENT
-- ============================================================================

CREATE OR REPLACE FUNCTION public.retry_dead_letter_job(job_uuid UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  job_rec RECORD;
BEGIN
  -- Super admin check
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin')) THEN
    RAISE EXCEPTION 'Access denied: Only Super Administrators can retry dead-letter queue jobs.';
  END IF;

  SELECT id, job_type, retry_count, max_retries, status
  INTO job_rec
  FROM public.dead_letter_queue_jobs
  WHERE id = job_uuid;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Job not found.');
  END IF;

  UPDATE public.dead_letter_queue_jobs
  SET status = 'retrying',
      retry_count = retry_count + 1,
      next_retry_at = now()
  WHERE id = job_uuid;

  RETURN jsonb_build_object(
    'success', true,
    'job_id', job_uuid,
    'new_status', 'retrying',
    'retry_count', job_rec.retry_count + 1
  );
END;
$$;

-- Seed initial operational telemetry snapshot
INSERT INTO public.system_health_telemetry (
  service_name, status, latency_p50_ms, latency_p95_ms, latency_p99_ms, db_pool_active_connections, db_pool_max_connections, redis_cache_hit_ratio, error_rate_pct
) VALUES
  ('Core API & Database', 'operational', 42, 115, 230, 18, 60, 95.20, 0.01),
  ('Stripe Connect Gateway', 'operational', 110, 195, 340, 5, 20, 99.10, 0.00),
  ('AI Central Router', 'operational', 165, 310, 580, 8, 30, 88.40, 0.04),
  ('Email & SMS Worker', 'operational', 85, 160, 290, 4, 15, 96.80, 0.02)
ON CONFLICT DO NOTHING;

-- Seed sample feedback backlog
INSERT INTO public.product_feedback_backlog (
  user_id, user_role, feedback_type, title, description, moscow_priority, status, votes_count
) VALUES
  (NULL, 'instructor', 'feature_request', 'Add Apple Wallet pass for student appointments', 'Allow learners to add lesson bookings directly to Apple Wallet / Google Pay passes.', 'should_have', 'planned', 24),
  (NULL, 'learner', 'improvement_idea', 'Dark mode toggle for Highway Code quiz cards', 'Enhance contrast when practicing theory questions during late evening study hours.', 'could_have', 'in_progress', 18),
  (NULL, 'school_owner', 'feature_request', 'Multi-branch territory breakdown in BI reports', 'Allow filtering fleet utilization by specific DVSA test center catchment area.', 'must_have', 'under_review', 32)
ON CONFLICT DO NOTHING;
