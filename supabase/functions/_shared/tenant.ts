/**
 * VisualDrive 2.0 — Multi-Tenant Resolution & Data Isolation Guards
 */

import { SupabaseClient, User } from "npm:@supabase/supabase-js@2.57.2";

export type TenantMembershipRole = "owner" | "instructor" | "student" | "super_admin";

export interface TenantSettings {
  auto_assign?: boolean;
  cancellation_notice_hours?: number;
  deposit_pct?: number;
  currency?: string;
  brand_theme?: string;
  [key: string]: any;
}

export interface TenantContext {
  schoolId: string;
  name: string;
  ownerId: string;
  roleInTenant: TenantMembershipRole;
  status: "active" | "trial" | "suspended" | "cancelled";
  subscriptionTier: "starter" | "standard" | "pro" | "enterprise";
  settings: TenantSettings;
  isOwner: boolean;
}

export interface TenantAuditEntry {
  schoolId: string;
  actorId: string;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Extracts tenant identification from HTTP headers, query parameters, or request body
 */
export function extractTenantId(req: Request, body?: any): string | null {
  // 1. Header checks
  const headerTenant = req.headers.get("x-tenant-id") || req.headers.get("x-school-id");
  if (headerTenant && headerTenant.trim().length > 0) {
    return headerTenant.trim();
  }

  // 2. Query parameter checks
  try {
    const url = new URL(req.url);
    const paramTenant =
      url.searchParams.get("tenant_id") ||
      url.searchParams.get("school_id") ||
      url.searchParams.get("schoolId");
    if (paramTenant && paramTenant.trim().length > 0) {
      return paramTenant.trim();
    }
  } catch {
    // Ignore URL parse failure
  }

  // 3. Request body checks
  if (body && typeof body === "object") {
    const bodyTenant = body.school_id || body.schoolId || body.tenant_id || body.tenantId;
    if (typeof bodyTenant === "string" && bodyTenant.trim().length > 0) {
      return bodyTenant.trim();
    }
  }

  return null;
}

/**
 * Resolves authenticated tenant context and enforces strict cross-tenant isolation
 */
export async function resolveTenantContext(
  req: Request,
  user: User,
  supabase: SupabaseClient,
  body?: any,
  options: { required?: boolean } = { required: true }
): Promise<TenantContext | null> {
  const requestedTenantId = extractTenantId(req, body);

  // Check if caller is super_admin (global platform oversight)
  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const roles = (roleRows || []).map((r) => r.role);
  const isSuperAdmin = roles.includes("super_admin");

  let targetSchoolId: string | null = requestedTenantId;

  // If no tenant is explicitly requested, auto-discover primary tenant for this user
  if (!targetSchoolId) {
    // Check if user owns a driving school
    const { data: ownedSchool } = await supabase
      .from("driving_schools")
      .select("id")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (ownedSchool) {
      targetSchoolId = ownedSchool.id;
    } else {
      // Check if user is an instructor in a school
      const { data: instructorMembership } = await supabase
        .from("school_instructors")
        .select("school_id")
        .eq("instructor_id", user.id)
        .eq("status", "active")
        .maybeSingle();

      if (instructorMembership) {
        targetSchoolId = instructorMembership.school_id;
      }
    }
  }

  if (!targetSchoolId) {
    if (options.required) {
      throw new Error("Missing tenant context: No driving school associated with this request");
    }
    return null;
  }

  // Fetch school details
  const { data: school, error: schoolErr } = await supabase
    .from("driving_schools")
    .select("*")
    .eq("id", targetSchoolId)
    .maybeSingle();

  if (schoolErr || !school) {
    throw new Error(`Tenant not found: Driving school '${targetSchoolId}' does not exist`);
  }

  // Determine membership role and enforce isolation
  let roleInTenant: TenantMembershipRole | null = null;

  if (isSuperAdmin) {
    roleInTenant = "super_admin";
  } else if (school.owner_id === user.id) {
    roleInTenant = "owner";
  } else {
    // Check active instructor membership
    const { data: instructorRow } = await supabase
      .from("school_instructors")
      .select("id")
      .eq("school_id", targetSchoolId)
      .eq("instructor_id", user.id)
      .eq("status", "active")
      .maybeSingle();

    if (instructorRow) {
      roleInTenant = "instructor";
    } else {
      // Check student affiliation
      const { data: studentBooking } = await supabase
        .from("school_course_bookings")
        .select("id")
        .eq("school_id", targetSchoolId)
        .eq("student_id", user.id)
        .maybeSingle();

      if (studentBooking) {
        roleInTenant = "student";
      }
    }
  }

  // Reject unauthorized cross-tenant access attempts
  if (!roleInTenant) {
    throw new Error(
      `Forbidden: Cross-tenant access denied. User '${user.id}' has no verified membership in driving school '${targetSchoolId}'.`
    );
  }

  return {
    schoolId: school.id,
    name: school.name,
    ownerId: school.owner_id,
    roleInTenant,
    status: school.status || "active",
    subscriptionTier: school.subscription_tier || "standard",
    settings: school.settings || {},
    isOwner: school.owner_id === user.id || isSuperAdmin,
  };
}

/**
 * Enforces that caller is either the owner of target school or platform super_admin
 */
export async function validateTenantOwnership(
  schoolId: string,
  user: User,
  supabase: SupabaseClient
): Promise<void> {
  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const isSuperAdmin = (roleRows || []).some((r) => r.role === "super_admin");
  if (isSuperAdmin) return;

  const { data: school, error } = await supabase
    .from("driving_schools")
    .select("owner_id")
    .eq("id", schoolId)
    .maybeSingle();

  if (error || !school) {
    throw new Error(`School not found: '${schoolId}'`);
  }

  if (school.owner_id !== user.id) {
    throw new Error(
      `Forbidden: Cross-tenant modification denied. Caller does not own driving school '${schoolId}'.`
    );
  }
}

/**
 * Writes an audit record to public.tenant_activity_log for compliance & security monitoring
 */
export async function logTenantAudit(
  supabase: SupabaseClient,
  entry: TenantAuditEntry
): Promise<void> {
  try {
    await supabase.from("tenant_activity_log").insert({
      school_id: entry.schoolId,
      actor_id: entry.actorId,
      action: entry.action,
      target_type: entry.targetType || null,
      target_id: entry.targetId || null,
      details: entry.details || {},
      ip_address: entry.ipAddress || null,
      user_agent: entry.userAgent || null,
    });
  } catch (err) {
    console.error("[TENANT-AUDIT] Failed to record tenant audit log:", err);
  }
}
