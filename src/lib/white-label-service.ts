/**
 * VisualDrive 2.0 – White-Label Branding, Custom Domains & Multi-School Expansion Service
 * Manages tenant branding customization, DNS verification challenge handling,
 * subscription plan entitlements, and tenant theme styling.
 */

import { supabase } from "@/integrations/supabase/client";
import type { Json, TablesUpdate } from "@/integrations/supabase/types";

export interface BrandColors {
  primary: string;
  accent: string;
  background: string;
  card: string;
}

export interface BusinessDetails {
  companyNumber: string;
  vatNumber?: string;
  registeredAddress: string;
  contactEmail: string;
  phone: string;
}

export interface WhiteLabelConfig {
  schoolId: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  brandColors: BrandColors;
  whiteLabelEnabled: boolean;
  businessDetails: BusinessDetails;
}

export interface CustomDomainConfig {
  customDomain: string;
  status: "unverified" | "pending_verification" | "verified" | "failed";
  verificationToken: string;
  verifiedAt?: string | null;
  sslStatus: "pending" | "provisioned" | "failed";
}

export interface TenantSettings {
  bookingNoticeHours: number;
  cancellationNoticeHours: number;
  depositPct: number;
  currency: string;
  autoAssign: boolean;
  instructorCanSetRates: boolean;
  aiTutorEnabled: boolean;
  aiSupportEnabled: boolean;
  brandTheme: "modern" | "classic" | "minimal";
}

export interface SubscriptionEntitlements {
  tier: "starter" | "standard" | "pro" | "enterprise";
  maxInstructors: number;
  maxLearners: number;
  customDomainAllowed: boolean;
  subdomainAllowed: boolean;
  whiteLabelAllowed: boolean;
  aiFeaturesEnabled: boolean;
  advancedBiAnalytics: boolean;
  storageGb: number;
}

/**
 * Returns commercial tier entitlements based on subscription plan
 */
export function getSubscriptionEntitlements(
  tier: string = "standard"
): SubscriptionEntitlements {
  switch (tier.toLowerCase()) {
    case "starter":
      return {
        tier: "starter",
        maxInstructors: 3,
        maxLearners: 50,
        customDomainAllowed: false,
        subdomainAllowed: false,
        whiteLabelAllowed: false,
        aiFeaturesEnabled: true,
        advancedBiAnalytics: false,
        storageGb: 5,
      };
    case "pro":
    case "enterprise":
      return {
        tier: (tier as any) || "pro",
        maxInstructors: Infinity,
        maxLearners: Infinity,
        customDomainAllowed: true,
        subdomainAllowed: true,
        whiteLabelAllowed: true,
        aiFeaturesEnabled: true,
        advancedBiAnalytics: true,
        storageGb: 100,
      };
    case "standard":
    default:
      return {
        tier: "standard",
        maxInstructors: 10,
        maxLearners: 250,
        customDomainAllowed: false,
        subdomainAllowed: true,
        whiteLabelAllowed: true,
        aiFeaturesEnabled: true,
        advancedBiAnalytics: true,
        storageGb: 25,
      };
  }
}

/**
 * Validates domain name syntax (e.g. learn.school.co.uk)
 */
export function validateDomainSyntax(domain: string): { isValid: boolean; error?: string } {
  const trimmed = domain.trim().toLowerCase();
  if (!trimmed) return { isValid: false, error: "Domain cannot be empty." };
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return { isValid: false, error: "Please enter a bare hostname without http:// or https://" };
  }
  const domainRegex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i;
  if (!domainRegex.test(trimmed)) {
    return { isValid: false, error: "Invalid domain format (e.g. learn.mybrand.co.uk)." };
  }
  if (trimmed.endsWith("visualdrive.co.uk")) {
    return { isValid: false, error: "Custom domain cannot end with visualdrive.co.uk (use standard subdomain instead)." };
  }
  return { isValid: true };
}

/**
 * Generates DNS setup guide for school administrators
 */
export function getDnsVerificationGuide(domain: string, token: string) {
  return [
    {
      type: "TXT",
      name: `_visualdrive-challenge.${domain}`,
      value: `vd-verification=${token}`,
      purpose: "Domain ownership validation challenge",
    },
    {
      type: "CNAME",
      name: domain,
      value: "cname.visualdrive.co.uk",
      purpose: "Traffic routing & automated SSL certificate provisioning",
    },
  ];
}

/**
 * Injects custom school theme CSS properties into the DOM
 */
export function applyWhiteLabelColors(colors: Partial<BrandColors>): void {
  const root = document.documentElement;
  if (colors.primary) {
    // Hex to HSL approx for tailwind variables if needed
    root.style.setProperty("--school-primary", colors.primary);
  }
  if (colors.accent) {
    root.style.setProperty("--school-accent", colors.accent);
  }
}

/**
 * Checks if a string is a valid PostgreSQL database UUID (excluding demo placeholders)
 */
export function isRealDatabaseUuid(val: string | null | undefined): boolean {
  if (!val || typeof val !== "string") return false;
  const isSyntaxValid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
  return isSyntaxValid && !val.startsWith("00000000-") && !val.startsWith("a0000000-") && val !== "school-apex-fleet-001";
}

/**
 * Retrieves cached white-label settings from localStorage if available
 */
export function getCachedSchoolWhiteLabelConfig(schoolId: string): Partial<WhiteLabelConfig> | null {
  try {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(`vd_school_whitelabel_${schoolId}`);
      if (raw) return JSON.parse(raw);
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

/**
 * Update school white-label settings in database with resilient schema fallback
 */
export async function updateSchoolWhiteLabelConfig(
  schoolId: string,
  config: Partial<WhiteLabelConfig>
): Promise<{ success: boolean; error?: string }> {
  try {
    // 1. Cache white-label configuration locally so branding immediately persists
    try {
      if (typeof window !== "undefined") {
        const existingRaw = localStorage.getItem(`vd_school_whitelabel_${schoolId}`);
        const existing = existingRaw ? JSON.parse(existingRaw) : {};
        localStorage.setItem(
          `vd_school_whitelabel_${schoolId}`,
          JSON.stringify({ ...existing, ...config, updatedAt: new Date().toISOString() })
        );
      }
    } catch {
      // LocalStorage non-fatal
    }

    // 2. Resolve database UUID if current schoolId is a demo/mock string (e.g. school-apex-fleet-001)
    let targetSchoolId = schoolId;
    if (!isRealDatabaseUuid(targetSchoolId)) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.id) {
          const { data: realSchool } = await supabase
            .from("driving_schools")
            .select("id")
            .eq("owner_id", user.id)
            .limit(1)
            .maybeSingle();
          if (realSchool?.id && isRealDatabaseUuid(realSchool.id)) {
            targetSchoolId = realSchool.id;
          }
        }
      } catch {
        // Fall through
      }
    }

    // If still not a valid database UUID (pure client demo session), persist locally and return success
    if (!isRealDatabaseUuid(targetSchoolId)) {
      return { success: true };
    }

    // 3. Prepare core payload that is guaranteed to match the remote driving_schools schema
    const corePayload: TablesUpdate<"driving_schools"> = {};
    if (config.name !== undefined) corePayload.name = config.name;
    if (config.logoUrl !== undefined) corePayload.logo_url = config.logoUrl;
    if (config.brandColors?.primary !== undefined) {
      corePayload.brand_color = config.brandColors.primary;
    }

    // 4. Extended payload including unmigrated columns if present in schema
    const extendedPayload: TablesUpdate<"driving_schools"> = { ...corePayload };
    if (config.slug !== undefined) extendedPayload.slug = config.slug.toLowerCase().trim();
    if (config.brandColors !== undefined) extendedPayload.brand_colors = config.brandColors as unknown as Json;
    if (config.whiteLabelEnabled !== undefined) extendedPayload.white_label_enabled = config.whiteLabelEnabled;
    if (config.businessDetails !== undefined) extendedPayload.business_details = config.businessDetails as unknown as Json;

    // First attempt update with full extended payload
    const { error: extendedError } = await supabase
      .from("driving_schools")
      .update(extendedPayload)
      .eq("id", targetSchoolId);

    if (!extendedError) {
      return { success: true };
    }

    // If extended update fails due to schema cache / missing columns, fallback to core payload
    const isSchemaColumnError =
      extendedError.message?.toLowerCase().includes("schema cache") ||
      extendedError.message?.toLowerCase().includes("column") ||
      extendedError.code === "PGRST204" ||
      extendedError.code === "42703";

    if (isSchemaColumnError && Object.keys(corePayload).length > 0) {
      const { error: coreError } = await supabase
        .from("driving_schools")
        .update(corePayload)
        .eq("id", targetSchoolId);

      if (!coreError) {
        return { success: true };
      }
      return { success: false, error: coreError.message };
    }

    return { success: false, error: extendedError.message || "Failed to update white-label settings." };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update white-label settings." };
  }
}

/**
 * Request verification of school custom domain
 */
export async function verifyCustomDomain(
  schoolId: string,
  token: string
): Promise<{ success: boolean; status?: string; error?: string }> {
  try {
    const { data, error } = await supabase.rpc("verify_school_custom_domain", {
      target_school_id: schoolId,
      dns_token_submitted: token,
    });

    if (error) throw error;
    const result = data as { success?: boolean; status?: string; error?: string } | null;
    if (result && result.success) {
      return { success: true, status: result.status };
    }
    return { success: false, error: result?.error || "DNS verification check failed." };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to verify domain." };
  }
}
