-- Phase 8.3: VisualDrive 2.0 Advanced AI Features, Intelligent Automation & Predictive Analytics
-- Safe, non-destructive migration. Preserves all existing tenant data.

-- ============================================================================
-- 1. AI AUTOMATION WORKFLOWS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.ai_automation_workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  workflow_key TEXT NOT NULL,
  description TEXT,
  trigger_type TEXT NOT NULL CHECK (trigger_type IN ('event', 'schedule', 'manual')),
  trigger_event TEXT,
  schedule_cron TEXT,
  conditions JSONB NOT NULL DEFAULT '{}'::jsonb,
  actions JSONB NOT NULL DEFAULT '[]'::jsonb,
  requires_human_approval BOOLEAN NOT NULL DEFAULT true,
  daily_limit INT NOT NULL DEFAULT 100,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_workflows_school ON public.ai_automation_workflows(school_id);
CREATE INDEX IF NOT EXISTS idx_ai_workflows_key ON public.ai_automation_workflows(workflow_key);
CREATE INDEX IF NOT EXISTS idx_ai_workflows_enabled ON public.ai_automation_workflows(enabled);

-- ============================================================================
-- 2. AI WORKFLOW EXECUTIONS & AUDIT LOG TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.ai_workflow_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID REFERENCES public.ai_automation_workflows(id) ON DELETE CASCADE,
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  trigger_source TEXT NOT NULL,
  input_context JSONB NOT NULL DEFAULT '{}'::jsonb,
  output_payload JSONB,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'requires_approval', 'approved', 'rejected', 'completed', 'failed', 'rolled_back')),
  error_message TEXT,
  execution_duration_ms INT,
  tokens_used INT NOT NULL DEFAULT 0,
  cost_gbp NUMERIC(8, 6) NOT NULL DEFAULT 0.000000,
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  rollback_reason TEXT,
  rolled_back_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_executions_workflow ON public.ai_workflow_executions(workflow_id);
CREATE INDEX IF NOT EXISTS idx_ai_executions_school ON public.ai_workflow_executions(school_id);
CREATE INDEX IF NOT EXISTS idx_ai_executions_status ON public.ai_workflow_executions(status);
CREATE INDEX IF NOT EXISTS idx_ai_executions_created ON public.ai_workflow_executions(created_at DESC);

-- ============================================================================
-- 3. AI PREDICTIVE METRICS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.ai_predictive_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  metric_type TEXT NOT NULL CHECK (metric_type IN (
    'demand_forecast',
    'instructor_fleet_capacity',
    'learner_test_readiness_prob',
    'subscription_churn_risk',
    'support_workload_forecast',
    'ai_cost_forecast'
  )),
  target_date DATE NOT NULL,
  predicted_value NUMERIC(10, 2) NOT NULL,
  confidence_score NUMERIC(5, 2) NOT NULL DEFAULT 85.00,
  model_version TEXT NOT NULL DEFAULT 'vd-pred-v1',
  assumptions JSONB NOT NULL DEFAULT '{}'::jsonb,
  disclaimer TEXT NOT NULL DEFAULT 'AI predictive estimate. Values represent projections and do not guarantee actual commercial or testing outcomes.',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_predictive_school_type ON public.ai_predictive_metrics(school_id, metric_type);
CREATE INDEX IF NOT EXISTS idx_ai_predictive_target_date ON public.ai_predictive_metrics(target_date);

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.ai_automation_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_workflow_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_predictive_metrics ENABLE ROW LEVEL SECURITY;

-- Workflows: Super admins have full access; school owners can manage their own school workflows
CREATE POLICY "ai_workflows_super_admin_all" ON public.ai_automation_workflows
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

CREATE POLICY "ai_workflows_school_owner_access" ON public.ai_automation_workflows
  FOR ALL TO authenticated
  USING (
    school_id IS NOT NULL AND public.can_access_tenant(school_id, auth.uid())
  );

-- Executions: Super admins full access; school members can read/approve their tenant executions
CREATE POLICY "ai_executions_super_admin_all" ON public.ai_workflow_executions
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

CREATE POLICY "ai_executions_school_owner_access" ON public.ai_workflow_executions
  FOR ALL TO authenticated
  USING (
    school_id IS NOT NULL AND public.can_access_tenant(school_id, auth.uid())
  );

-- Predictive metrics: Super admins full access; school owners read their predictions
CREATE POLICY "ai_predictive_super_admin_all" ON public.ai_predictive_metrics
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

CREATE POLICY "ai_predictive_school_owner_access" ON public.ai_predictive_metrics
  FOR SELECT TO authenticated
  USING (
    school_id IS NOT NULL AND public.can_access_tenant(school_id, auth.uid())
  );

-- ============================================================================
-- 5. RPC FUNCTIONS FOR WORKFLOW APPROVAL & ROLLBACK
-- ============================================================================

CREATE OR REPLACE FUNCTION public.approve_ai_workflow_execution(
  execution_uuid UUID,
  approver_uuid UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  exec_rec RECORD;
BEGIN
  SELECT e.id, e.school_id, e.status, w.workflow_key
  INTO exec_rec
  FROM public.ai_workflow_executions e
  JOIN public.ai_automation_workflows w ON w.id = e.workflow_id
  WHERE e.id = execution_uuid;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Execution record not found.');
  END IF;

  -- Security check: Must be owner or admin
  IF exec_rec.school_id IS NOT NULL AND NOT public.can_access_tenant(exec_rec.school_id, approver_uuid) THEN
    RAISE EXCEPTION 'Access denied: You do not have permission to approve this execution.';
  END IF;

  IF exec_rec.status NOT IN ('requires_approval', 'pending') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Execution is not awaiting approval (Current status: ' || exec_rec.status || ').');
  END IF;

  UPDATE public.ai_workflow_executions
  SET status = 'completed',
      approved_by = approver_uuid,
      approved_at = now(),
      updated_at = now()
  WHERE id = execution_uuid;

  RETURN jsonb_build_object(
    'success', true,
    'execution_id', execution_uuid,
    'status', 'completed',
    'approved_at', now()
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.rollback_ai_workflow_execution(
  execution_uuid UUID,
  reason_text TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  exec_rec RECORD;
BEGIN
  SELECT id, school_id, status
  INTO exec_rec
  FROM public.ai_workflow_executions
  WHERE id = execution_uuid;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Execution record not found.');
  END IF;

  IF exec_rec.school_id IS NOT NULL AND NOT public.can_access_tenant(exec_rec.school_id, auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: You do not have permission to roll back this execution.';
  END IF;

  UPDATE public.ai_workflow_executions
  SET status = 'rolled_back',
      rollback_reason = reason_text,
      rolled_back_at = now(),
      updated_at = now()
  WHERE id = execution_uuid;

  RETURN jsonb_build_object(
    'success', true,
    'execution_id', execution_uuid,
    'status', 'rolled_back',
    'rolled_back_at', now()
  );
END;
$$;

-- ============================================================================
-- 6. DEFAULT WORKFLOW SEED DATA (Global Platform Workflows)
-- ============================================================================

INSERT INTO public.ai_automation_workflows (
  school_id, name, workflow_key, description, trigger_type, trigger_event, conditions, actions, requires_human_approval, daily_limit, enabled
)
VALUES
  (
    NULL,
    'Smart Booking Support & Slot Optimization',
    'booking_support',
    'Detects cancelled bookings and recommends matching open slots to nearby active learners.',
    'event',
    'booking_cancelled',
    '{"min_hours_before_slot": 24}'::jsonb,
    '[{"action": "suggest_replacement_slots", "channel": "in_app"}]'::jsonb,
    false,
    150,
    true
  ),
  (
    NULL,
    'Intelligent Lesson Reminders',
    'lesson_reminder',
    'Generates personalized lesson prep checklists based on pupil''s previous lesson notes 24h prior.',
    'schedule',
    'lesson_scheduled',
    '{"advance_hours": 24}'::jsonb,
    '[{"action": "send_personalized_checklist", "channel": "notification"}]'::jsonb,
    false,
    300,
    true
  ),
  (
    NULL,
    'Adaptive Learner Revision Nudges',
    'learner_revision_reminder',
    'Identifies weak Highway Code topics and triggers revision challenges when learner theory activity dips.',
    'schedule',
    'theory_activity_check',
    '{"inactivity_days": 3, "min_weak_skills": 1}'::jsonb,
    '[{"action": "dispatch_adaptive_quiz", "channel": "in_app"}]'::jsonb,
    false,
    200,
    true
  ),
  (
    NULL,
    'Instructor Onboarding Assistance',
    'instructor_onboarding',
    'Validates uploaded DVSA ADI certificates and DBS checks, guiding new instructors through profile completion.',
    'event',
    'instructor_registered',
    '{"check_required_documents": true}'::jsonb,
    '[{"action": "generate_onboarding_guide", "channel": "email"}]'::jsonb,
    true,
    50,
    true
  ),
  (
    NULL,
    'Support Ticket Categorisation & Priority Triage',
    'support_ticket_classification',
    'Classifies incoming support queries into Billing, Technical, Safeguarding, or Policy, assigning priority.',
    'event',
    'ticket_created',
    '{}'::jsonb,
    '[{"action": "categorize_and_tag_ticket"}]'::jsonb,
    false,
    500,
    true
  ),
  (
    NULL,
    'Lesson Feedback & Review Summarisation',
    'feedback_summarisation',
    'Aggregates learner lesson ratings and feedback comments into structured instructor coaching themes.',
    'schedule',
    'weekly_feedback_digest',
    '{"min_reviews": 3}'::jsonb,
    '[{"action": "generate_coaching_digest", "channel": "instructor_dashboard"}]'::jsonb,
    true,
    100,
    true
  ),
  (
    NULL,
    'Pupil Progress Report Drafting',
    'progress_report_drafting',
    'Drafts formal learning milestone progress reports for learners and parents based on certified competencies.',
    'manual',
    'milestone_reached',
    '{"min_completed_lessons": 5}'::jsonb,
    '[{"action": "draft_progress_report"}]'::jsonb,
    true,
    100,
    true
  ),
  (
    NULL,
    'Subscription Churn Risk & Billing Support',
    'subscription_support',
    'Identifies at-risk subscriptions or recurring payment failures and generates personalized recovery guidance.',
    'event',
    'payment_failed',
    '{}'::jsonb,
    '[{"action": "send_subscription_assistance"}]'::jsonb,
    false,
    100,
    true
  )
ON CONFLICT DO NOTHING;
