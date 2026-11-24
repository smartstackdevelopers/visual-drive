/**
 * VisualDrive 2.0 — Centralized Role-Based Access Control (RBAC) Matrix
 * Defines permissions, role hierarchies, and route security policies.
 */

export type AppRole =
  | "super_admin"
  | "admin"
  | "support"
  | "school_owner"
  | "instructor"
  | "student"
  | "parent";

export type Permission =
  // Dashboard & Portals
  | "dashboard:super_admin"
  | "dashboard:admin"
  | "dashboard:school"
  | "dashboard:instructor"
  | "dashboard:student"
  | "dashboard:parent"
  // User Management
  | "users:view"
  | "users:edit"
  | "users:change_role"
  | "users:delete"
  // Instructor Verifications
  | "instructors:verify"
  | "instructors:manage_fleet"
  // Learners & Progress
  | "learners:view_progress"
  | "learners:assign_instructor"
  | "learners:update_progress"
  // Bookings & Lessons
  | "bookings:create"
  | "bookings:manage_own"
  | "bookings:manage_fleet"
  | "bookings:manage_all"
  // Payments & Payouts
  | "payments:view_own"
  | "payments:view_all"
  | "payments:refund"
  | "payouts:manage"
  // Reports & Analytics
  | "reports:platform"
  | "reports:school"
  | "reports:instructor"
  // AI Services
  | "ai:configure"
  | "ai:tutor_chat"
  | "ai:voice_debrief"
  // Support & Settings
  | "support:manage_tickets"
  | "support:disputes_triage"
  | "settings:platform_manage";

/**
 * Enterprise Permission Matrix mapping roles to their authorized capabilities
 */
export const ROLE_PERMISSIONS: Record<AppRole, Permission[]> = {
  super_admin: [
    "dashboard:super_admin",
    "dashboard:admin",
    "dashboard:school",
    "dashboard:instructor",
    "dashboard:student",
    "dashboard:parent",
    "users:view",
    "users:edit",
    "users:change_role",
    "users:delete",
    "instructors:verify",
    "instructors:manage_fleet",
    "learners:view_progress",
    "learners:assign_instructor",
    "learners:update_progress",
    "bookings:create",
    "bookings:manage_own",
    "bookings:manage_fleet",
    "bookings:manage_all",
    "payments:view_own",
    "payments:view_all",
    "payments:refund",
    "payouts:manage",
    "reports:platform",
    "reports:school",
    "reports:instructor",
    "ai:configure",
    "ai:tutor_chat",
    "ai:voice_debrief",
    "support:manage_tickets",
    "support:disputes_triage",
    "settings:platform_manage",
  ],

  admin: [
    "dashboard:admin",
    "users:view",
    "users:edit",
    "instructors:verify",
    "learners:view_progress",
    "bookings:manage_all",
    "payments:view_all",
    "payments:refund",
    "reports:platform",
    "ai:configure",
    "support:manage_tickets",
    "support:disputes_triage",
    "settings:platform_manage",
  ],

  support: [
    "dashboard:admin",
    "users:view",
    "learners:view_progress",
    "bookings:manage_all",
    "payments:view_all",
    "support:manage_tickets",
    "support:disputes_triage",
  ],

  school_owner: [
    "dashboard:school",
    "instructors:manage_fleet",
    "learners:view_progress",
    "learners:assign_instructor",
    "bookings:manage_fleet",
    "reports:school",
  ],

  instructor: [
    "dashboard:instructor",
    "bookings:manage_own",
    "payments:view_own",
    "payouts:manage",
    "reports:instructor",
    "learners:view_progress",
    "learners:update_progress",
    "ai:voice_debrief",
  ],

  student: [
    "dashboard:student",
    "bookings:create",
    "bookings:manage_own",
    "payments:view_own",
    "learners:view_progress",
    "ai:tutor_chat",
  ],

  parent: [
    "dashboard:parent",
    "learners:view_progress",
    "payments:view_own",
  ],
};

/**
 * Checks if a specific role possesses a permission
 */
export function hasPermission(role: AppRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  const permissions = ROLE_PERMISSIONS[role];
  return Boolean(permissions && permissions.includes(permission));
}

/**
 * Route protection mapping
 */
export const ROUTE_ROLE_REQUIREMENTS: Record<string, AppRole[]> = {
  "/admin": ["super_admin", "admin", "support"],
  "/school-dashboard": ["school_owner", "super_admin"],
  "/instructor-dashboard": ["instructor", "super_admin"],
  "/student-dashboard": ["student", "super_admin"],
  "/parent-dashboard": ["parent", "super_admin"],
};

export function isRouteAllowed(path: string, role: AppRole | null | undefined): boolean {
  const matchingKey = Object.keys(ROUTE_ROLE_REQUIREMENTS).find((route) =>
    path.startsWith(route)
  );
  if (!matchingKey) return true; // public route
  if (!role) return false;
  return ROUTE_ROLE_REQUIREMENTS[matchingKey].includes(role);
}
