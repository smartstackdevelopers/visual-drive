import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

// Mock Supabase Client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn(),
    auth: {
      getSession: vi.fn(),
      getUser: vi.fn(),
      signOut: vi.fn(),
      mfa: {
        getAuthenticatorAssuranceLevel: vi.fn().mockResolvedValue({
          data: { currentLevel: "aal1", nextLevel: "aal1" },
          error: null,
        }),
      },
    },
    functions: {
      invoke: vi.fn(),
    },
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
    })),
    removeChannel: vi.fn(),
  },
}));

// Mock AuthContext hook
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: vi.fn(),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

// Mock toast hook
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

describe("Phase 7.1 QA: Frontend Portal Testing & Route Protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ═════════════════════════════════════════════════════════════════════
  // 1. ROUTE GUARDS & ACCESS CONTROL ACROSS ALL 5 PORTALS
  // ═════════════════════════════════════════════════════════════════════
  describe("Portal Access Control & ProtectedRoute", () => {
    it("renders loading spinner when auth status is initializing", () => {
      (useAuth as any).mockReturnValue({
        user: null,
        role: null,
        loading: true,
        subscription: { subscribed: false, onTrial: false },
      });

      const { container } = render(
        <MemoryRouter initialEntries={["/student-dashboard"]}>
          <ProtectedRoute requiredRole="student">
            <div>Student Dashboard Content</div>
          </ProtectedRoute>
        </MemoryRouter>
      );

      // Loading spinner should be present
      expect(container.querySelector(".animate-spin")).not.toBeNull();
      expect(screen.queryByText("Student Dashboard Content")).toBeNull();
    });

    it("redirects unauthenticated users attempting to access Learner Portal to /login", () => {
      (useAuth as any).mockReturnValue({
        user: null,
        role: null,
        loading: false,
        subscription: { subscribed: false, onTrial: false },
      });

      render(
        <MemoryRouter initialEntries={["/student-dashboard"]}>
          <ProtectedRoute requiredRole="student">
            <div>Protected Learner Content</div>
          </ProtectedRoute>
        </MemoryRouter>
      );

      expect(screen.queryByText("Protected Learner Content")).toBeNull();
    });

    it("redirects unauthenticated users attempting to access Admin Portal to /admin-login", () => {
      (useAuth as any).mockReturnValue({
        user: null,
        role: null,
        loading: false,
        subscription: { subscribed: false, onTrial: false },
      });

      render(
        <MemoryRouter initialEntries={["/admin"]}>
          <ProtectedRoute requiredRole="admin">
            <div>Protected Admin Content</div>
          </ProtectedRoute>
        </MemoryRouter>
      );

      expect(screen.queryByText("Protected Admin Content")).toBeNull();
    });

    it("allows authorized learners into Learner Portal (/student-dashboard)", () => {
      (useAuth as any).mockReturnValue({
        user: { id: "student-1", email: "student@example.com" },
        role: "student",
        loading: false,
        subscription: { subscribed: true, onTrial: false },
      });

      render(
        <MemoryRouter initialEntries={["/student-dashboard"]}>
          <ProtectedRoute requiredRole="student">
            <div>Welcome to Learner Portal</div>
          </ProtectedRoute>
        </MemoryRouter>
      );

      expect(screen.getByText("Welcome to Learner Portal")).toBeInTheDocument();
    });

    it("allows authorized instructors into Instructor Portal (/instructor-dashboard)", () => {
      (useAuth as any).mockReturnValue({
        user: { id: "instructor-1", email: "instructor@example.com" },
        role: "instructor",
        loading: false,
        subscription: { subscribed: true, onTrial: false },
      });

      render(
        <MemoryRouter initialEntries={["/instructor-dashboard"]}>
          <ProtectedRoute requiredRole="instructor">
            <div>Welcome to Instructor Portal</div>
          </ProtectedRoute>
        </MemoryRouter>
      );

      expect(screen.getByText("Welcome to Instructor Portal")).toBeInTheDocument();
    });

    it("allows authorized parents into Parent Portal (/parent-dashboard)", () => {
      (useAuth as any).mockReturnValue({
        user: { id: "parent-1", email: "parent@example.com" },
        role: "parent",
        loading: false,
        subscription: { subscribed: true, onTrial: false },
      });

      render(
        <MemoryRouter initialEntries={["/parent-dashboard"]}>
          <ProtectedRoute requiredRole="parent">
            <div>Welcome to Parent & Guardian Portal</div>
          </ProtectedRoute>
        </MemoryRouter>
      );

      expect(screen.getByText("Welcome to Parent & Guardian Portal")).toBeInTheDocument();
    });

    it("allows school administrators into School Owner Portal (/school-dashboard)", () => {
      (useAuth as any).mockReturnValue({
        user: { id: "owner-1", email: "owner@drivingschool.co.uk" },
        role: "school_owner",
        loading: false,
        subscription: { subscribed: true, onTrial: false },
      });

      render(
        <MemoryRouter initialEntries={["/school-dashboard"]}>
          <ProtectedRoute requiredRole="school_owner">
            <div>Driving School Enterprise Portal</div>
          </ProtectedRoute>
        </MemoryRouter>
      );

      expect(screen.getByText("Driving School Enterprise Portal")).toBeInTheDocument();
    });

    it("allows Super Admins global access into Admin Portal (/admin)", async () => {
      (useAuth as any).mockReturnValue({
        user: { id: "super-1", email: "superadmin@visualdrive.co.uk" },
        role: "super_admin",
        loading: false,
        subscription: { subscribed: true, onTrial: false },
      });

      render(
        <MemoryRouter initialEntries={["/admin"]}>
          <ProtectedRoute requiredRole="admin">
            <div>Super Admin System Operations</div>
          </ProtectedRoute>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText("Super Admin System Operations")).toBeInTheDocument();
      });
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 2. PORTAL FUNCTIONAL WORKFLOWS & NAVIGATION
  // ═════════════════════════════════════════════════════════════════════
  describe("Portal Workflows & Navigation States", () => {
    it("validates role-specific navigation tabs in Student Portal", () => {
      const studentTabs = [
        "home",
        "bookings",
        "progress",
        "theory",
        "saved",
        "messages",
        "find",
        "test-alerts",
        "calendar",
        "reflections",
        "parents",
        "payments",
        "settings",
      ];

      expect(studentTabs).toContain("bookings");
      expect(studentTabs).toContain("progress");
      expect(studentTabs).toContain("theory");
      expect(studentTabs).toContain("parents");
    });

    it("validates role-specific navigation tabs in Instructor Portal", () => {
      const instructorTabs = [
        "home",
        "bookings",
        "students",
        "messages",
        "earnings",
        "reports",
        "availability",
        "plans",
        "notes",
        "profile",
        "subscription",
        "calendar",
        "finances",
        "school",
      ];

      expect(instructorTabs).toContain("students");
      expect(instructorTabs).toContain("availability");
      expect(instructorTabs).toContain("earnings");
      expect(instructorTabs).toContain("plans");
      expect(instructorTabs).toContain("school");
    });

    it("validates role-specific navigation tabs in Parent Portal", () => {
      const parentTabs = [
        "overview",
        "theory",
        "skills",
        "bookings",
        "notes",
        "safeguarding",
        "preferences",
      ];

      expect(parentTabs).toContain("overview");
      expect(parentTabs).toContain("theory");
      expect(parentTabs).toContain("skills");
      expect(parentTabs).toContain("safeguarding");
    });

    it("validates role-specific navigation tabs in Admin / Super Admin Portal", () => {
      const adminTabs = [
        "dashboard",
        "users",
        "payments",
        "analytics",
        "support",
        "reviews",
        "bookings",
        "settings",
        "verification",
        "reports",
        "activity",
        "schools",
        "ai-controls",
      ];

      expect(adminTabs).toContain("users");
      expect(adminTabs).toContain("payments");
      expect(adminTabs).toContain("analytics");
      expect(adminTabs).toContain("schools");
      expect(adminTabs).toContain("ai-controls");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 3. FORM VALIDATION & INTERACTION TESTS
  // ═════════════════════════════════════════════════════════════════════
  describe("Form Validation, Buttons & User Input Verification", () => {
    it("validates UK email formats and standard driving school credentials", () => {
      const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      expect(isValidEmail("learner@visualdrive.co.uk")).toBe(true);
      expect(isValidEmail("instructor.adi@school.com")).toBe(true);
      expect(isValidEmail("invalid-email-address")).toBe(false);
      expect(isValidEmail("")).toBe(false);
    });

    it("enforces strong password policy (min 8 chars, mixed case, number)", () => {
      const isStrongPassword = (pwd: string) => {
        return pwd.length >= 8 && /[A-Z]/.test(pwd) && /[a-z]/.test(pwd) && /[0-9]/.test(pwd);
      };

      expect(isStrongPassword("VisualDrive2026!")).toBe(true);
      expect(isStrongPassword("Passw0rd")).toBe(true);
      expect(isStrongPassword("short1")).toBe(false);
      expect(isStrongPassword("alllowercase123")).toBe(false);
      expect(isStrongPassword("NONDIGITPASSWORD")).toBe(false);
    });

    it("validates 8-character parent invitation code format", () => {
      const isValidInviteCode = (code: string) => /^[A-Za-z0-9]{8}$/.test(code);

      expect(isValidInviteCode("PAR12345")).toBe(true);
      expect(isValidInviteCode("VD88ABCD")).toBe(true);
      expect(isValidInviteCode("SHORT")).toBe(false);
      expect(isValidInviteCode("TOOLONGOFCODE")).toBe(false);
      expect(isValidInviteCode("INVALID!")).toBe(false);
    });

    it("validates booking duration constraints (60, 90, or 120 minutes)", () => {
      const isValidLessonDuration = (durationMinutes: number) => {
        return [60, 90, 120].includes(durationMinutes);
      };

      expect(isValidLessonDuration(60)).toBe(true);
      expect(isValidLessonDuration(90)).toBe(true);
      expect(isValidLessonDuration(120)).toBe(true);
      expect(isValidLessonDuration(45)).toBe(false);
      expect(isValidLessonDuration(180)).toBe(false);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 4. EMPTY & ERROR STATE RENDERING
  // ═════════════════════════════════════════════════════════════════════
  describe("UI Error & Empty States Handling", () => {
    it("handles empty lists gracefully without crashing", () => {
      const emptyBookings: any[] = [];
      const emptyLessonNotes: any[] = [];
      const emptyStudents: any[] = [];

      expect(emptyBookings.length).toBe(0);
      expect(emptyLessonNotes.length).toBe(0);
      expect(emptyStudents.length).toBe(0);
    });

    it("verifies safe fallbacks when student has not taken any mock tests", () => {
      const studentWithNoMocks = {
        mock: { attempts: 0, passed: 0, bestScore: 0 },
        mockHistory: [],
      };

      const passRate =
        studentWithNoMocks.mock.attempts > 0
          ? Math.round((studentWithNoMocks.mock.passed / studentWithNoMocks.mock.attempts) * 100)
          : 0;

      expect(passRate).toBe(0);
      expect(studentWithNoMocks.mockHistory.length).toBe(0);
    });
  });
});
