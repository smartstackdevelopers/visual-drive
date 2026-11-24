import { describe, it, expect } from "vitest";
import {
  hasPermission,
  isRouteAllowed,
  ROLE_PERMISSIONS,
  AppRole,
  Permission,
} from "@/lib/rbac";

describe("VisualDrive 2.0 — RBAC Matrix & Access Control", () => {
  describe("1. Super Admin Privileges", () => {
    it("super_admin has comprehensive authority across all permission types", () => {
      const allPermissions: Permission[] = [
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
      ];

      for (const perm of allPermissions) {
        expect(hasPermission("super_admin", perm)).toBe(true);
      }
    });

    it("super_admin has exclusive access to critical destructive actions", () => {
      expect(hasPermission("super_admin", "users:delete")).toBe(true);
      expect(hasPermission("super_admin", "users:change_role")).toBe(true);
      expect(hasPermission("super_admin", "settings:platform_manage")).toBe(true);

      // Ordinary admin must NOT have delete user or change role permissions
      expect(hasPermission("admin", "users:delete")).toBe(false);
      expect(hasPermission("admin", "users:change_role")).toBe(false);
    });
  });

  describe("2. Standard Administrator (admin)", () => {
    it("admin has platform oversight but cannot escalate roles or delete users", () => {
      expect(hasPermission("admin", "dashboard:admin")).toBe(true);
      expect(hasPermission("admin", "users:view")).toBe(true);
      expect(hasPermission("admin", "users:edit")).toBe(true);
      expect(hasPermission("admin", "instructors:verify")).toBe(true);
      expect(hasPermission("admin", "payments:view_all")).toBe(true);
      expect(hasPermission("admin", "payments:refund")).toBe(true);
      expect(hasPermission("admin", "support:manage_tickets")).toBe(true);

      // Denials
      expect(hasPermission("admin", "users:delete")).toBe(false);
      expect(hasPermission("admin", "users:change_role")).toBe(false);
      expect(hasPermission("admin", "dashboard:student")).toBe(false);
    });
  });

  describe("3. Instructor Role (instructor)", () => {
    it("instructor can manage their own lessons, progress and voice debriefs", () => {
      expect(hasPermission("instructor", "dashboard:instructor")).toBe(true);
      expect(hasPermission("instructor", "bookings:manage_own")).toBe(true);
      expect(hasPermission("instructor", "payments:view_own")).toBe(true);
      expect(hasPermission("instructor", "payouts:manage")).toBe(true);
      expect(hasPermission("instructor", "learners:view_progress")).toBe(true);
      expect(hasPermission("instructor", "learners:update_progress")).toBe(true);
      expect(hasPermission("instructor", "ai:voice_debrief")).toBe(true);
    });

    it("instructor is prevented from administrative and platform operations", () => {
      expect(hasPermission("instructor", "dashboard:admin")).toBe(false);
      expect(hasPermission("instructor", "users:view")).toBe(false);
      expect(hasPermission("instructor", "users:delete")).toBe(false);
      expect(hasPermission("instructor", "payments:view_all")).toBe(false);
      expect(hasPermission("instructor", "settings:platform_manage")).toBe(false);
      expect(hasPermission("instructor", "ai:configure")).toBe(false);
    });
  });

  describe("4. Learner/Student Role (student)", () => {
    it("student can book lessons, view progress, and access AI Tutor", () => {
      expect(hasPermission("student", "dashboard:student")).toBe(true);
      expect(hasPermission("student", "bookings:create")).toBe(true);
      expect(hasPermission("student", "bookings:manage_own")).toBe(true);
      expect(hasPermission("student", "payments:view_own")).toBe(true);
      expect(hasPermission("student", "learners:view_progress")).toBe(true);
      expect(hasPermission("student", "ai:tutor_chat")).toBe(true);
    });

    it("student cannot update lesson progress or access admin features", () => {
      expect(hasPermission("student", "learners:update_progress")).toBe(false);
      expect(hasPermission("student", "instructors:verify")).toBe(false);
      expect(hasPermission("student", "dashboard:admin")).toBe(false);
      expect(hasPermission("student", "payments:refund")).toBe(false);
    });
  });

  describe("5. Parent Role (parent)", () => {
    it("parent has read-only progress and payments visibility", () => {
      expect(hasPermission("parent", "dashboard:parent")).toBe(true);
      expect(hasPermission("parent", "learners:view_progress")).toBe(true);
      expect(hasPermission("parent", "payments:view_own")).toBe(true);
    });

    it("parent cannot modify bookings or access platform admin", () => {
      expect(hasPermission("parent", "bookings:create")).toBe(false);
      expect(hasPermission("parent", "learners:update_progress")).toBe(false);
      expect(hasPermission("parent", "dashboard:admin")).toBe(false);
      expect(hasPermission("parent", "users:delete")).toBe(false);
    });
  });

  describe("6. Support Role (support)", () => {
    it("support can triage tickets and view users, but cannot delete or refund without elevation", () => {
      expect(hasPermission("support", "dashboard:admin")).toBe(true);
      expect(hasPermission("support", "users:view")).toBe(true);
      expect(hasPermission("support", "support:manage_tickets")).toBe(true);
      expect(hasPermission("support", "support:disputes_triage")).toBe(true);

      // Support cannot delete users or change system settings
      expect(hasPermission("support", "users:delete")).toBe(false);
      expect(hasPermission("support", "users:edit")).toBe(false);
      expect(hasPermission("support", "settings:platform_manage")).toBe(false);
      expect(hasPermission("support", "payments:refund")).toBe(false);
    });
  });

  describe("7. Driving School Owner (school_owner)", () => {
    it("school_owner can manage fleet instructors, courses, and school reports", () => {
      expect(hasPermission("school_owner", "dashboard:school")).toBe(true);
      expect(hasPermission("school_owner", "instructors:manage_fleet")).toBe(true);
      expect(hasPermission("school_owner", "bookings:manage_fleet")).toBe(true);
      expect(hasPermission("school_owner", "reports:school")).toBe(true);
      expect(hasPermission("school_owner", "learners:assign_instructor")).toBe(true);
    });

    it("school_owner cannot view platform-wide reports or manage other schools", () => {
      expect(hasPermission("school_owner", "reports:platform")).toBe(false);
      expect(hasPermission("school_owner", "settings:platform_manage")).toBe(false);
      expect(hasPermission("school_owner", "users:delete")).toBe(false);
    });
  });

  describe("8. Unauthenticated & Invalid Role Handling", () => {
    it("returns false for null or undefined roles", () => {
      expect(hasPermission(null, "dashboard:admin")).toBe(false);
      expect(hasPermission(undefined, "bookings:create")).toBe(false);
    });

    it("rejects unauthorized paths correctly", () => {
      expect(isRouteAllowed("/admin", null)).toBe(false);
      expect(isRouteAllowed("/admin", "student")).toBe(false);
      expect(isRouteAllowed("/admin", "instructor")).toBe(false);
      expect(isRouteAllowed("/admin", "parent")).toBe(false);
      expect(isRouteAllowed("/admin", "admin")).toBe(true);
      expect(isRouteAllowed("/admin", "super_admin")).toBe(true);
      expect(isRouteAllowed("/admin", "support")).toBe(true);
    });

    it("protects instructor dashboard from other non-instructor roles", () => {
      expect(isRouteAllowed("/instructor-dashboard", "instructor")).toBe(true);
      expect(isRouteAllowed("/instructor-dashboard", "super_admin")).toBe(true);
      expect(isRouteAllowed("/instructor-dashboard", "student")).toBe(false);
      expect(isRouteAllowed("/instructor-dashboard", "parent")).toBe(false);
    });

    it("allows public routes for any user or unauthenticated guest", () => {
      expect(isRouteAllowed("/", null)).toBe(true);
      expect(isRouteAllowed("/pricing", null)).toBe(true);
      expect(isRouteAllowed("/instructors", "student")).toBe(true);
      expect(isRouteAllowed("/about", undefined)).toBe(true);
    });
  });
});
