/**
 * VisualDrive 2.0 – White-Label Branding, Custom Domains & Multi-School Expansion Service
 * Manages tenant branding customization, DNS verification challenge handling,
 * subscription plan entitlements, and tenant theme styling.
 */

import { supabase } from "@/integrations/supabase/client";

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
 * Update school white-label settings in database
 */
export async function updateSchoolWhiteLabelConfig(
  schoolId: string,
  config: Partial<WhiteLabelConfig>
): Promise<{ success: boolean; error?: string }> {
  try {
    const updatePayload: any = {};
    if (config.name !== undefined) updatePayload.name = config.name;
    if (config.slug !== undefined) updatePayload.slug = config.slug.toLowerCase().trim();
    if (config.logoUrl !== undefined) updatePayload.logo_url = config.logoUrl;
    if (config.brandColors !== undefined) updatePayload.brand_colors = config.brandColors;
    if (config.whiteLabelEnabled !== undefined) updatePayload.white_label_enabled = config.whiteLabelEnabled;
    if (config.businessDetails !== undefined) updatePayload.business_details = config.businessDetails;

    const { error } = await supabase
      .from("driving_schools")
      .update(updatePayload)
      .eq("id", schoolId);

    if (error) throw error;
    return { success: true };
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
    if (data && data.success) {
      return { success: true, status: data.status };
    }
    return { success: false, error: data?.error || "DNS verification check failed." };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to verify domain." };
  }
}
