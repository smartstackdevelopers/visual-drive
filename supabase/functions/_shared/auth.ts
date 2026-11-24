/**
 * VisualDrive 2.0 — Shared Authentication & RBAC Utilities
 */

import { SupabaseClient, User } from "npm:@supabase/supabase-js@2.57.2";

export type AppRole =
  | "student"
  | "instructor"
  | "admin"
  | "school_owner"
  | "parent"
  | "support"
  | "super_admin";

/**
 * Extracts Bearer token from Request Authorization header
 */
export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return null;
  if (!authHeader.startsWith("Bearer ")) return null;
  return authHeader.substring(7).trim();
}

/**
 * Validates JWT token and returns authenticated Supabase User
 */
export async function authenticateUser(req: Request, supabase: SupabaseClient): Promise<User> {
  const token = extractBearerToken(req);
  if (!token) {
    throw new Error("Missing or malformed Authorization Bearer header");
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    throw new Error("Invalid or expired session token");
  }

  return data.user;
}

/**
 * Enforces role-based access control against public.user_roles
 */
export async function requireRoles(
  user: User,
  allowedRoles: AppRole[],
  supabase: SupabaseClient
): Promise<AppRole> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  if (error || !data || data.length === 0) {
    throw new Error("Unauthorized: User has no assigned platform roles");
  }

  const userRoles = data.map((r) => r.role as AppRole);
  const matchedRole = userRoles.find((r) => allowedRoles.includes(r));

  if (!matchedRole) {
    throw new Error(
      `Forbidden: Required role in [${allowedRoles.join(", ")}], but user possesses [${userRoles.join(", ")}]`
    );
  }

  return matchedRole;
}
