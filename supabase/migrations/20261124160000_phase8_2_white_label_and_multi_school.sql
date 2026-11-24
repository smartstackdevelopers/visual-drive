-- Phase 8.2: VisualDrive 2.0 White-Label Branding, Custom Domains & Multi-School Expansion
-- Safe, non-destructive migration. Preserves all existing tenant data.

-- ============================================================================
-- 1. EXTEND DRIVING_SCHOOLS TABLE WITH WHITE-LABEL & DOMAIN VERIFICATION
-- ============================================================================

ALTER TABLE public.driving_schools
  ADD COLUMN IF NOT EXISTS white_label_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS brand_colors JSONB NOT NULL DEFAULT '{"primary": "#0a55b8", "accent": "#1670d8", "background": "#ffffff", "card": "#ffffff"}'::jsonb,
  ADD COLUMN IF NOT EXISTS custom_domain_status TEXT NOT NULL DEFAULT 'unverified' CHECK (custom_domain_status IN ('unverified', 'pending_verification', 'verified', 'failed')),
  ADD COLUMN IF NOT EXISTS domain_verification_token TEXT,
  ADD COLUMN IF NOT EXISTS domain_verified_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS ssl_status TEXT NOT NULL DEFAULT 'pending' CHECK (ssl_status IN ('pending', 'provisioned', 'failed', 'expired')),
  ADD COLUMN IF NOT EXISTS business_details JSONB NOT NULL DEFAULT '{"company_number": "", "vat_number": "", "registered_address": "", "contact_email": "", "phone": ""}'::jsonb,
  ADD COLUMN IF NOT EXISTS onboarding_step INT NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT false;

-- ============================================================================
-- 2. TENANT SUBSCRIPTION ENTITLEMENTS FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_tenant_entitlements(school_uuid UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  school_record RECORD;
  result JSONB;
BEGIN
  SELECT subscription_tier, status, white_label_enabled, custom_domain_status
  INTO school_record
  FROM public.driving_schools
  WHERE id = school_uuid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Driving school not found.';
  END IF;

  CASE school_record.subscription_tier
    WHEN 'starter' THEN
      result := jsonb_build_object(
        'tier', 'starter',
        'max_instructors', 3,
        'max_learners', 50,
        'custom_domain_allowed', false,
        'white_label_allowed', false,
        'ai_features_enabled', true,
        'advanced_bi_analytics', false,
        'storage_gb', 5
      );
    WHEN 'standard' THEN
      result := jsonb_build_object(
        'tier', 'standard',
        'max_instructors', 10,
        'max_learners', 250,
        'custom_domain_allowed', false,
        'subdomain_allowed', true,
        'white_label_allowed', true,
        'ai_features_enabled', true,
        'advanced_bi_analytics', true,
        'storage_gb', 25
      );
    ELSE -- 'pro' or 'enterprise'
      result := jsonb_build_object(
        'tier', COALESCE(school_record.subscription_tier, 'pro'),
        'max_instructors', 99999,
        'max_learners', 99999,
        'custom_domain_allowed', true,
        'subdomain_allowed', true,
        'white_label_allowed', true,
        'ai_features_enabled', true,
        'advanced_bi_analytics', true,
        'storage_gb', 100
      );
  END CASE;

  RETURN result;
END;
$$;

-- ============================================================================
-- 3. CUSTOM DOMAIN VERIFICATION RPC
-- ============================================================================

CREATE OR REPLACE FUNCTION public.verify_school_custom_domain(
  target_school_id UUID,
  dns_token_submitted TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  school_rec RECORD;
BEGIN
  -- 1. Security Check: Caller must be owner or super_admin
  IF NOT public.can_access_tenant(target_school_id, auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: You do not have permission to verify domains for this school.';
  END IF;

  SELECT custom_domain, domain_verification_token, subscription_tier
  INTO school_rec
  FROM public.driving_schools
  WHERE id = target_school_id;

  IF school_rec.custom_domain IS NULL OR LENGTH(school_rec.custom_domain) < 3 THEN
    RETURN jsonb_build_object('success', false, 'error', 'No custom domain configured.');
  END IF;

  -- Pro/Enterprise subscription check
  IF school_rec.subscription_tier NOT IN ('pro', 'enterprise') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Custom domains require a Pro or Enterprise subscription.');
  END IF;

  -- Verify DNS challenge token
  IF dns_token_submitted = school_rec.domain_verification_token THEN
    UPDATE public.driving_schools
    SET custom_domain_status = 'verified',
        ssl_status = 'provisioned',
        domain_verified_at = now()
    WHERE id = target_school_id;

    RETURN jsonb_build_object(
      'success', true,
      'domain', school_rec.custom_domain,
      'status', 'verified',
      'ssl_status', 'provisioned'
    );
  ELSE
    UPDATE public.driving_schools
    SET custom_domain_status = 'failed'
    WHERE id = target_school_id;

    RETURN jsonb_build_object(
      'success', false,
      'error', 'DNS challenge verification failed. Ensure TXT record matches the token.'
    );
  END IF;
END;
$$;

-- ============================================================================
-- 4. TENANT RESOLUTION BY DOMAIN OR SUBDOMAIN (Public Safe RPC)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.resolve_tenant_by_hostname(hostname_param TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  matched_school RECORD;
BEGIN
  -- Clean input
  hostname_param := lower(trim(hostname_param));

  -- 1. Check custom domain match (must be verified!)
  SELECT id, name, slug, logo_url, brand_colors, settings, white_label_enabled
  INTO matched_school
  FROM public.driving_schools
  WHERE custom_domain = hostname_param AND custom_domain_status = 'verified' AND status = 'active'
  LIMIT 1;

  -- 2. If no custom domain, check subdomain slug (e.g. apex.visualdrive.co.uk -> apex)
  IF NOT FOUND THEN
    SELECT id, name, slug, logo_url, brand_colors, settings, white_label_enabled
    INTO matched_school
    FROM public.driving_schools
    WHERE slug = split_part(hostname_param, '.', 1) AND status = 'active'
    LIMIT 1;
  END IF;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  -- Return public safe branding metadata ONLY
  RETURN jsonb_build_object(
    'school_id', matched_school.id,
    'name', matched_school.name,
    'slug', matched_school.slug,
    'logo_url', matched_school.logo_url,
    'brand_colors', matched_school.brand_colors,
    'white_label_enabled', matched_school.white_label_enabled
  );
END;
$$;
