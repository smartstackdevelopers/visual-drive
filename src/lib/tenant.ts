/**
 * VisualDrive 2.0 — Frontend Multi-Tenant Utilities & Isolation Enforcers
 */

export type TenantStatus = "active" | "trial" | "suspended" | "cancelled";
export type TenantTier = "starter" | "standard" | "pro" | "enterprise";

export interface TenantSettings {
  auto_assign: boolean;
  cancellation_notice_hours: number;
  deposit_pct: number;
  currency: string;
  brand_theme?: string;
  allow_instant_booking?: boolean;
}

export interface TenantMetadata {
  id: string;
  name: string;
  slug: string | null;
  status: TenantStatus;
  subscriptionTier: TenantTier;
  ownerId: string;
  brandColor: string | null;
  logoUrl: string | null;
  settings: TenantSettings;
  verificationStatus: string;
  published: boolean;
}

/**
 * Generates tenant isolation headers for API requests
 */
export function createTenantHeaders(schoolId?: string | null): Record<string, string> {
  const headers: Record<string, string> = {};
  if (schoolId) {
    headers["x-tenant-id"] = schoolId;
    headers["x-school-id"] = schoolId;
  }
  return headers;
}

/**
 * Verifies if the current user possesses permission to access a target school tenant
 */
export function isTenantAccessible(
  authorizedSchoolIds: string[],
  targetSchoolId: string,
  isSuperAdmin = false
): boolean {
  if (isSuperAdmin) return true;
  if (!targetSchoolId) return false;
  return authorizedSchoolIds.includes(targetSchoolId);
}

/**
 * Asserts cross-tenant boundaries, throwing an error if cross-tenant pollution is attempted
 */
export function assertTenantBoundary(
  sourceTenantId: string,
  targetTenantId: string,
  isSuperAdmin = false
): void {
  if (isSuperAdmin) return;
  if (sourceTenantId !== targetTenantId) {
    throw new Error(
      `Cross-tenant access violation: Cannot operate on Tenant '${targetTenantId}' from Tenant '${sourceTenantId}'`
    );
  }
}

/**
 * Formats a driving school name into a valid, safe URL slug
 */
export function formatTenantSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * In-memory client-side defense filter ensuring no cross-tenant records leak in multi-fleet components
 */
export function filterResourcesByTenant<T extends { school_id?: string | null }>(
  items: T[],
  activeTenantId: string
): T[] {
  if (!activeTenantId) return [];
  return items.filter((item) => item.school_id === activeTenantId);
}
