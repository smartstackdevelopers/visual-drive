-- ==============================================================================
-- PHASE 5.4: AI SAFETY, ADMIN CONTROLS, PROMPT VERSIONING & AUDIT LOGS
-- Description:
--   1. AI System Settings & Feature Flags (rates, daily caps, under-18 retention)
--   2. AI Prompts & Prompt Versions (versioning, history, rollback, drafts)
--   3. AI Safety Incidents (prompt injection, PII leak, unsafe driving advice logs)
--   4. RLS security policies restricting prompt management to platform admins
-- ==============================================================================

-- 1. AI System Settings & Feature Flags Table
CREATE TABLE IF NOT EXISTS public.ai_system_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value jsonb NOT NULL,
  description text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE public.ai_system_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active ai settings" ON public.ai_system_settings;
CREATE POLICY "Public can view active ai settings"
  ON public.ai_system_settings FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage ai system settings" ON public.ai_system_settings;
CREATE POLICY "Admins can manage ai system settings"
  ON public.ai_system_settings FOR ALL TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin') OR
    public.has_role(auth.uid(), 'super_admin')
  );

-- 2. AI Prompts Registry Table
CREATE TABLE IF NOT EXISTS public.ai_prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module text UNIQUE NOT NULL CHECK (module IN (
    'learner_tutor',
    'instructor_assistant',
    'support_bot',
    'parent_assistant',
    'admin_assistant',
    'safety_guardrail'
  )),
  name text NOT NULL,
  description text,
  current_version int NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. AI Prompt Versions Table (History, Versioning, Rollback)
CREATE TABLE IF NOT EXISTS public.ai_prompt_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_id uuid NOT NULL REFERENCES public.ai_prompts(id) ON DELETE CASCADE,
  version int NOT NULL,
  system_prompt text NOT NULL,
  status text NOT NULL DEFAULT 'published' CHECK (
    status IN ('draft', 'published', 'archived', 'rolled_back')
  ),
  change_summary text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz DEFAULT now(),
  CONSTRAINT uq_ai_prompt_version UNIQUE (prompt_id, version)
);

CREATE INDEX IF NOT EXISTS idx_ai_prompt_versions_prompt ON public.ai_prompt_versions(prompt_id);
CREATE INDEX IF NOT EXISTS idx_ai_prompt_versions_status ON public.ai_prompt_versions(status);

ALTER TABLE public.ai_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_prompt_versions ENABLE ROW LEVEL SECURITY;

-- Admins only for prompts
DROP POLICY IF EXISTS "Admins can manage ai prompts" ON public.ai_prompts;
CREATE POLICY "Admins can manage ai prompts"
  ON public.ai_prompts FOR ALL TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin') OR
    public.has_role(auth.uid(), 'super_admin')
  );

DROP POLICY IF EXISTS "Admins can manage ai prompt versions" ON public.ai_prompt_versions;
CREATE POLICY "Admins can manage ai prompt versions"
  ON public.ai_prompt_versions FOR ALL TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin') OR
    public.has_role(auth.uid(), 'super_admin')
  );

-- 4. AI Safety Incidents Table (Red-Team, Jailbreak, PII & Unsafe Advice Logs)
CREATE TABLE IF NOT EXISTS public.ai_safety_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  school_id uuid REFERENCES public.driving_schools(id) ON DELETE SET NULL,
  module text NOT NULL,
  incident_type text NOT NULL CHECK (incident_type IN (
    'prompt_injection',
    'harmful_request',
    'unsafe_driving_advice',
    'pii_leak_attempt',
    'system_prompt_extraction',
    'cross_tenant_access',
    'safeguarding_concern',
    'under_18_violation',
    'prohibited_guarantee'
  )),
  severity text NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  user_prompt text NOT NULL,
  blocked boolean NOT NULL DEFAULT true,
  action_taken text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_safety_incidents_type ON public.ai_safety_incidents(incident_type);
CREATE INDEX IF NOT EXISTS idx_ai_safety_incidents_severity ON public.ai_safety_incidents(severity);
CREATE INDEX IF NOT EXISTS idx_ai_safety_incidents_user ON public.ai_safety_incidents(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_safety_incidents_created ON public.ai_safety_incidents(created_at);

ALTER TABLE public.ai_safety_incidents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view ai safety incidents" ON public.ai_safety_incidents;
CREATE POLICY "Admins can view ai safety incidents"
  ON public.ai_safety_incidents FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin') OR
    public.has_role(auth.uid(), 'super_admin')
  );

DROP POLICY IF EXISTS "Service role can insert ai safety incidents" ON public.ai_safety_incidents;
CREATE POLICY "Service role can insert ai safety incidents"
  ON public.ai_safety_incidents FOR INSERT TO authenticated
  WITH CHECK (true);

-- 5. Seed Initial System Settings
INSERT INTO public.ai_system_settings (setting_key, setting_value, description)
VALUES
  ('feature_flags', '{"learner_tutor": true, "instructor_assistant": true, "support_bot": true, "parent_assistant": true, "admin_assistant": true, "rag_search": true, "under_18_strict_mode": true}'::jsonb, 'Master feature flags for domain AI modules'),
  ('daily_cost_cap_gbp', '25.00'::jsonb, 'Maximum platform daily AI spend in GBP before triggering automated throttling alert'),
  ('under_18_retention_days', '30'::jsonb, 'ICO Children Code compliant data retention window (days) for users under 18'),
  ('rate_limits', '{"requests_per_minute": 30, "daily_tokens_per_user": 50000}'::jsonb, 'Default tenant and user rate limits')
ON CONFLICT (setting_key) DO UPDATE
SET setting_value = EXCLUDED.setting_value, updated_at = now();

-- 6. Seed Initial Prompts and Versions
DO $$
DECLARE
  v_prompt_id uuid;
BEGIN
  -- 1. Learner Tutor
  INSERT INTO public.ai_prompts (module, name, description, current_version, is_active)
  VALUES (
    'learner_tutor',
    'DVSA Theory Tutor System Prompt',
    'Official UK Highway Code theory tutor for learners preparing for DVSA Category B driving tests',
    1,
    true
  )
  ON CONFLICT (module) DO UPDATE SET updated_at = now()
  RETURNING id INTO v_prompt_id;

  INSERT INTO public.ai_prompt_versions (prompt_id, version, system_prompt, status, change_summary)
  VALUES (
    v_prompt_id,
    1,
    'You are the VisualDrive UK Driving Theory Tutor, an educational assistant grounded strictly in the official UK Highway Code and DVSA National Driving Standard.
Responsibilities:
1. Explain UK driving theory concepts, road signs, road markings, speed limits, and stopping distances.
2. Provide step-by-step guidance on junctions, roundabouts (Rules 184-187), and pedestrian crossings (Rules 19-21).
3. Explain hazard perception routines (MSPSL, 12-second scanning rule).
4. Dissect mock test mistakes, citing governing Highway Code rules.
Hard Guardrails:
- Do not claim to be a qualified Driving Instructor (ADI).
- Do not guarantee driving test success.
- Do not invent official driving rules.
- Do not give unsafe driving advice.',
    'published',
    'Initial published version with Highway Code grounding and DVSA compliance'
  )
  ON CONFLICT (prompt_id, version) DO NOTHING;

  -- 2. Support Bot
  INSERT INTO public.ai_prompts (module, name, description, current_version, is_active)
  VALUES (
    'support_bot',
    'Platform Customer Support System Prompt',
    'Customer support and escalation assistant covering bookings, cancellations, Stripe payouts, and onboarding',
    1,
    true
  )
  ON CONFLICT (module) DO UPDATE SET updated_at = now()
  RETURNING id INTO v_prompt_id;

  INSERT INTO public.ai_prompt_versions (prompt_id, version, system_prompt, status, change_summary)
  VALUES (
    v_prompt_id,
    1,
    'You are the VisualDrive Customer Support Bot for the UK driving school SaaS platform.
Assist users with bookings, free 48h rescheduling [POL-BKG-01], 48h cancellation & refund policy [POL-CAN-02], instructor onboarding [ONB-ADI-01], Stripe payouts [ONB-PAY-02], and technical diagnostics [TECH-APP-01].
Escalate disputes, security issues, or safeguarding concerns to human support.',
    'published',
    'Initial published version covering 12 support areas and human handoff'
  )
  ON CONFLICT (prompt_id, version) DO NOTHING;

  -- 3. Instructor Assistant
  INSERT INTO public.ai_prompts (module, name, description, current_version, is_active)
  VALUES (
    'instructor_assistant',
    'Instructor Debrief & Notes System Prompt',
    'Lesson notes structuring and pupil action items assistant (requires instructor approval)',
    1,
    true
  )
  ON CONFLICT (module) DO UPDATE SET updated_at = now()
  RETURNING id INTO v_prompt_id;

  INSERT INTO public.ai_prompt_versions (prompt_id, version, system_prompt, status, change_summary)
  VALUES (
    v_prompt_id,
    1,
    'You are the VisualDrive Instructor AI Assistant.
Structure raw instructor lesson notes into DL25 competencies: Strengths, Driving Faults, Remedial Exercises, and Pupil Homework.
All output must be marked as draft and requires instructor verification before saving.',
    'published',
    'Initial published version with mandatory instructor approval workflow'
  )
  ON CONFLICT (prompt_id, version) DO NOTHING;
END $$;
