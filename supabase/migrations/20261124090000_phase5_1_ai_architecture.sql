-- Phase 5.1: AI Architecture & LLM Integration Schema
-- Tables: ai_conversations, ai_conversation_messages, ai_provider_configs, and ai_usage_logs extensions

-- 1. Extend ai_usage_logs for multi-provider cost tracking
ALTER TABLE public.ai_usage_logs
  DROP CONSTRAINT IF EXISTS ai_usage_logs_service_type_check;

ALTER TABLE public.ai_usage_logs
  ADD CONSTRAINT ai_usage_logs_service_type_check
  CHECK (service_type IN (
    'highway_code_tutor',
    'voice_to_notes',
    'elevenlabs_tts',
    'learner_tutor',
    'instructor_assistant',
    'support_bot',
    'parent_assistant',
    'admin_assistant'
  ));

ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS provider TEXT DEFAULT 'openai',
  ADD COLUMN IF NOT EXISTS estimated_cost_gbp NUMERIC(10, 6) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS conversation_id UUID;

CREATE INDEX IF NOT EXISTS idx_ai_usage_provider ON public.ai_usage_logs(provider);
CREATE INDEX IF NOT EXISTS idx_ai_usage_conv ON public.ai_usage_logs(conversation_id);


-- 2. Central AI Conversations Table (with multi-tenant isolation)
CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE SET NULL,
  module TEXT NOT NULL CHECK (module IN (
    'learner_tutor',
    'instructor_assistant',
    'support_bot',
    'parent_assistant',
    'admin_assistant',
    'highway_code_tutor'
  )),
  title TEXT NOT NULL DEFAULT 'New Conversation',
  provider TEXT NOT NULL DEFAULT 'openai',
  model_name TEXT NOT NULL DEFAULT 'gpt-4o-mini',
  system_prompt TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  retention_days INT DEFAULT 90,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_conv_user ON public.ai_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_conv_school ON public.ai_conversations(school_id);
CREATE INDEX IF NOT EXISTS idx_ai_conv_module ON public.ai_conversations(module);

ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own AI conversations" ON public.ai_conversations;
CREATE POLICY "Users can view own AI conversations"
  ON public.ai_conversations FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id OR
    (school_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.school_members sm
      WHERE sm.school_id = ai_conversations.school_id
        AND sm.user_id = auth.uid()
        AND sm.role IN ('owner', 'admin')
    )) OR
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Users can insert own AI conversations" ON public.ai_conversations;
CREATE POLICY "Users can insert own AI conversations"
  ON public.ai_conversations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own AI conversations" ON public.ai_conversations;
CREATE POLICY "Users can update own AI conversations"
  ON public.ai_conversations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own AI conversations" ON public.ai_conversations;
CREATE POLICY "Users can delete own AI conversations"
  ON public.ai_conversations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);


-- 3. AI Conversation Messages Table
CREATE TABLE IF NOT EXISTS public.ai_conversation_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('system', 'user', 'assistant')),
  content TEXT NOT NULL,
  prompt_tokens INT DEFAULT 0,
  completion_tokens INT DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_msgs_conv ON public.ai_conversation_messages(conversation_id, created_at ASC);

ALTER TABLE public.ai_conversation_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view messages from accessible conversations" ON public.ai_conversation_messages;
CREATE POLICY "Users can view messages from accessible conversations"
  ON public.ai_conversation_messages FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = ai_conversation_messages.conversation_id
        AND (
          c.user_id = auth.uid() OR
          (c.school_id IS NOT NULL AND EXISTS (
            SELECT 1 FROM public.school_members sm
            WHERE sm.school_id = c.school_id AND sm.user_id = auth.uid() AND sm.role IN ('owner', 'admin')
          )) OR
          EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin', 'super_admin'))
        )
    )
  );

DROP POLICY IF EXISTS "Users can insert messages into own conversations" ON public.ai_conversation_messages;
CREATE POLICY "Users can insert messages into own conversations"
  ON public.ai_conversation_messages FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = ai_conversation_messages.conversation_id
        AND c.user_id = auth.uid()
    )
  );


-- 4. AI Provider Configurations Table (Tenant & Platform Level)
CREATE TABLE IF NOT EXISTS public.ai_provider_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('openai', 'anthropic', 'mock')),
  default_model TEXT NOT NULL,
  available_models JSONB NOT NULL DEFAULT '[]'::jsonb,
  daily_token_limit INT NOT NULL DEFAULT 50000,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_ai_school_provider UNIQUE (school_id, provider)
);

ALTER TABLE public.ai_provider_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read active AI provider configs" ON public.ai_provider_configs;
CREATE POLICY "Users can read active AI provider configs"
  ON public.ai_provider_configs FOR SELECT TO authenticated
  USING (
    is_active = true AND (
      school_id IS NULL OR
      EXISTS (
        SELECT 1 FROM public.school_members sm
        WHERE sm.school_id = ai_provider_configs.school_id AND sm.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "School owners and admins can manage AI configs" ON public.ai_provider_configs;
CREATE POLICY "School owners and admins can manage AI configs"
  ON public.ai_provider_configs FOR ALL TO authenticated
  USING (
    (school_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.school_members sm
      WHERE sm.school_id = ai_provider_configs.school_id
        AND sm.user_id = auth.uid()
        AND sm.role IN ('owner', 'admin')
    )) OR
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('admin', 'super_admin')
    )
  );

-- Seed platform default providers
INSERT INTO public.ai_provider_configs (school_id, provider, default_model, available_models, daily_token_limit, is_active)
VALUES
  (NULL, 'openai', 'gpt-4o-mini', '["gpt-4o-mini", "gpt-4o", "gpt-3.5-turbo"]'::jsonb, 100000, true),
  (NULL, 'anthropic', 'claude-3-5-sonnet-20241022', '["claude-3-5-sonnet-20241022", "claude-3-haiku-20240307"]'::jsonb, 100000, true),
  (NULL, 'mock', 'mock-dvsa-tutor', '["mock-dvsa-tutor"]'::jsonb, 500000, true)
ON CONFLICT (school_id, provider) DO UPDATE
SET default_model = EXCLUDED.default_model,
    available_models = EXCLUDED.available_models,
    daily_token_limit = EXCLUDED.daily_token_limit;


-- 5. Helper RPC: Check User AI Quota
CREATE OR REPLACE FUNCTION public.check_ai_quota(
  p_user_id UUID,
  p_school_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_daily_limit INT := 50000;
  v_tokens_used_today INT := 0;
  v_school_limit INT;
BEGIN
  -- Determine applicable daily limit
  IF p_school_id IS NOT NULL THEN
    SELECT daily_token_limit INTO v_school_limit
    FROM public.ai_provider_configs
    WHERE school_id = p_school_id AND is_active = true
    LIMIT 1;

    IF v_school_limit IS NOT NULL THEN
      v_daily_limit := v_school_limit;
    END IF;
  END IF;

  -- Count total tokens used today by this user
  SELECT COALESCE(SUM(prompt_tokens + completion_tokens), 0) INTO v_tokens_used_today
  FROM public.ai_usage_logs
  WHERE user_id = p_user_id
    AND created_at >= (now() - interval '24 hours');

  RETURN jsonb_build_object(
    'allowed', v_tokens_used_today < v_daily_limit,
    'tokens_used_today', v_tokens_used_today,
    'daily_limit', v_daily_limit,
    'remaining_tokens', GREATEST(0, v_daily_limit - v_tokens_used_today)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_ai_quota(UUID, UUID) TO authenticated, service_role;
