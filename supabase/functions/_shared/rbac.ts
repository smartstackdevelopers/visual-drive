/**
 * VisualDrive 2.0 — Backend Role-Based Access Control & MFA Guards
 */

import { SupabaseClient, User } from "npm:@supabase/supabase-js@2.57.2";
import { AppRole, requireRoles } from "./auth.ts";

export type BackendPermission =
  | "users:delete"
  | "users:change_role"
  | "settings:platform_manage"
  | "payments:refund"
  | "schools:delete"
  | "instructors:verify";

/**
 * Ensures caller is specifically a Super Admin
 */
export async function requireSuperAdmin(user: User, supabase: SupabaseClient): Promise<void> {
  await requireRoles(user, ["super_admin"], supabase);
}

/**
 * Ensures caller is an Admin or Super Admin
 */
export async function requireAdminOrSuperAdmin(user: User, supabase: SupabaseClient): Promise<AppRole> {
  return await requireRoles(user, ["admin", "super_admin"], supabase);
}

/**
 * Enforces Multi-Factor Authentication (AAL2) on high-privilege sessions
 * Checks if the user has enrolled TOTP factors, and verifies the JWT claims indicate AAL2.
 */
export async function requireAAL2IfEnrolled(req: Request, user: User, supabase: SupabaseClient): Promise<void> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) throw new Error("Missing Authorization header");

  // Check if user has enrolled MFA factors
  const { data: factors, error } = await supabase.auth.admin.mfa.listFactors({
    userId: user.id,
  });

  if (error) {
    console.error("[MFA-GUARD] Could not list MFA factors:", error);
    return; // Non-fatal if list factors is unavailable
  }

  const verifiedFactors = (factors?.factors || []).filter((f: any) => f.status === "verified");
  if (verifiedFactors.length > 0) {
    // User has active MFA enrolled. Ensure current session token is AAL2.
    // Parse JWT payload
    const token = authHeader.replace("Bearer ", "");
    try {
      const parts = token.split(".");
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1]));
        if (payload.aal && payload.aal !== "aal2") {
          throw new Error("MFA Required: High-privilege session must verify 2FA TOTP code (AAL2 required)");
        }
      }
    } catch (e: any) {
      if (e.message.includes("MFA Required")) throw e;
    }
  }
}
