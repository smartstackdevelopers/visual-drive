-- Phase 8.1: VisualDrive 2.0 Advanced Analytics & Business Intelligence Engine
-- Safe, non-destructive migration. Preserves all existing tables and data.

-- ============================================================================
-- 1. COMPOSITE PERFORMANCE INDEXES FOR REAL-TIME ANALYTICS
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_bookings_analytics 
  ON public.bookings(booking_date, status, price);

CREATE INDEX IF NOT EXISTS idx_bookings_school_analytics 
  ON public.bookings(school_id, booking_date, status);

CREATE INDEX IF NOT EXISTS idx_payments_analytics 
  ON public.payments(created_at, status, amount);

CREATE INDEX IF NOT EXISTS idx_ai_usage_analytics 
  ON public.ai_usage_logs(created_at, service_type, prompt_tokens, completion_tokens);

-- ============================================================================
-- 2. SECURE RPC: PLATFORM-WIDE BI METRICS (Super Admin Exclusive)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_platform_bi_metrics(
  start_date TIMESTAMP WITH TIME ZONE DEFAULT (now() - interval '30 days'),
  end_date TIMESTAMP WITH TIME ZONE DEFAULT now()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller_role TEXT;
  result JSONB;
BEGIN
  -- 1. Security Check: Only super_admin or admin can execute platform-wide BI
  SELECT role INTO caller_role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1;
  IF caller_role NOT IN ('super_admin', 'admin') THEN
    RAISE EXCEPTION 'Access denied: Requires administrative privileges.';
  END IF;

  SELECT jsonb_build_object(
    'period', jsonb_build_object(
      'start_date', start_date,
      'end_date', end_date
    ),
    'platform_counts', jsonb_build_object(
      'total_schools', (SELECT COUNT(*) FROM public.driving_schools),
      'active_schools', (SELECT COUNT(*) FROM public.driving_schools WHERE status = 'active'),
      'total_instructors', (SELECT COUNT(*) FROM public.profiles WHERE role = 'instructor'),
      'total_learners', (SELECT COUNT(*) FROM public.profiles WHERE role = 'student'),
      'active_subscribers', (SELECT COUNT(*) FROM public.driving_schools WHERE subscription_tier IN ('standard', 'pro', 'enterprise'))
    ),
    'booking_metrics', (
      SELECT jsonb_build_object(
        'total_bookings', COUNT(*),
        'completed_lessons', COUNT(*) FILTER (WHERE status = 'completed'),
        'confirmed_lessons', COUNT(*) FILTER (WHERE status = 'confirmed'),
        'cancelled_lessons', COUNT(*) FILTER (WHERE status = 'cancelled'),
        'cancellation_rate_pct', ROUND(
          (COUNT(*) FILTER (WHERE status = 'cancelled')::NUMERIC / NULLIF(COUNT(*), 0) * 100), 2
        )
      )
      FROM public.bookings
      WHERE created_at BETWEEN start_date AND end_date
    ),
    'revenue_metrics', (
      SELECT jsonb_build_object(
        'gross_merchandise_value', COALESCE(SUM(amount) FILTER (WHERE status = 'succeeded'), 0.00),
        'platform_commissions', COALESCE(SUM(application_fee_amount) FILTER (WHERE status = 'succeeded'), 0.00),
        'total_refunds', COALESCE(SUM(amount) FILTER (WHERE status = 'refunded'), 0.00),
        'failed_payments_count', COUNT(*) FILTER (WHERE status = 'failed'),
        'successful_payments_count', COUNT(*) FILTER (WHERE status = 'succeeded')
      )
      FROM public.payments
      WHERE created_at BETWEEN start_date AND end_date
    ),
    'ai_intelligence', (
      SELECT jsonb_build_object(
        'total_requests', COUNT(*),
        'total_prompt_tokens', COALESCE(SUM(prompt_tokens), 0),
        'total_completion_tokens', COALESCE(SUM(completion_tokens), 0),
        'estimated_cost_gbp', ROUND(
          (COALESCE(SUM(prompt_tokens), 0) * 0.0000015 + COALESCE(SUM(completion_tokens), 0) * 0.000006)::NUMERIC, 4
        ),
        'avg_latency_ms', ROUND(AVG(duration_ms)::NUMERIC, 0)
      )
      FROM public.ai_usage_logs
      WHERE created_at BETWEEN start_date AND end_date
    )
  ) INTO result;

  RETURN result;
END;
$$;

-- ============================================================================
-- 3. SECURE RPC: TENANT-LEVEL SCHOOL BI ANALYTICS (School Owner & Super Admin)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_school_bi_analytics(
  target_school_id UUID,
  start_date TIMESTAMP WITH TIME ZONE DEFAULT (now() - interval '30 days'),
  end_date TIMESTAMP WITH TIME ZONE DEFAULT now()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  can_access BOOLEAN;
  result JSONB;
BEGIN
  -- 1. Security Check: School owner or super_admin
  can_access := public.can_access_tenant(target_school_id, auth.uid());
  IF NOT can_access THEN
    RAISE EXCEPTION 'Access denied: You do not have permission to view analytics for this driving school.';
  END IF;

  SELECT jsonb_build_object(
    'school_id', target_school_id,
    'period', jsonb_build_object('start_date', start_date, 'end_date', end_date),
    'summary', (
      SELECT jsonb_build_object(
        'total_bookings', COUNT(*),
        'completed_lessons', COUNT(*) FILTER (WHERE status = 'completed'),
        'cancelled_lessons', COUNT(*) FILTER (WHERE status = 'cancelled'),
        'cancellation_rate_pct', ROUND(
          (COUNT(*) FILTER (WHERE status = 'cancelled')::NUMERIC / NULLIF(COUNT(*), 0) * 100), 2
        ),
        'gross_revenue', COALESCE(SUM(price) FILTER (WHERE status IN ('completed', 'confirmed')), 0.00),
        'total_hours_taught', COALESCE(SUM(duration) FILTER (WHERE status = 'completed'), 0)
      )
      FROM public.bookings
      WHERE school_id = target_school_id AND created_at BETWEEN start_date AND end_date
    ),
    'instructor_performance', (
      SELECT COALESCE(jsonb_agg(inst), '[]'::jsonb)
      FROM (
        SELECT 
          b.instructor_id,
          p.full_name AS instructor_name,
          COUNT(*) AS total_lessons,
          COUNT(*) FILTER (WHERE b.status = 'completed') AS completed_lessons,
          COALESCE(SUM(b.price) FILTER (WHERE b.status IN ('completed', 'confirmed')), 0.00) AS total_earnings,
          ROUND(AVG(r.rating)::NUMERIC, 1) AS average_rating
        FROM public.bookings b
        LEFT JOIN public.profiles p ON p.id = b.instructor_id
        LEFT JOIN public.reviews r ON r.instructor_id = b.instructor_id
        WHERE b.school_id = target_school_id AND b.created_at BETWEEN start_date AND end_date
        GROUP BY b.instructor_id, p.full_name
        ORDER BY completed_lessons DESC
      ) inst
    )
  ) INTO result;

  RETURN result;
END;
$$;
