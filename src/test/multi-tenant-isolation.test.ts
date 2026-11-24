import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createTenantHeaders,
  isTenantAccessible,
  assertTenantBoundary,
  formatTenantSlug,
  filterResourcesByTenant,
  TenantMetadata,
  TenantSettings,
} from "@/lib/tenant";

describe("VisualDrive 2.0 — Phase 3.4 Multi-Tenant Security & Isolation", () => {
  const TENANT_A_ID = "school-1111-aaaa-1111-aaaaaaaaaaaa";
  const TENANT_B_ID = "school-2222-bbbb-2222-bbbbbbbbbbbb";
  const USER_A_OWNER_ID = "user-owner-school-a";
  const USER_B_OWNER_ID = "user-owner-school-b";
  const SUPER_ADMIN_ID = "user-super-admin";

  const schoolA: TenantMetadata = {
    id: TENANT_A_ID,
    name: "Red Driving Academy London",
    slug: "red-driving-academy-london",
    status: "active",
    subscriptionTier: "pro",
    ownerId: USER_A_OWNER_ID,
    brandColor: "#dc2626",
    logoUrl: "https://cdn.visualdrive.co.uk/schools/red.png",
    settings: {
      auto_assign: true,
      cancellation_notice_hours: 48,
      deposit_pct: 25,
      currency: "gbp",
      brand_theme: "modern",
    },
    verificationStatus: "verified",
    published: true,
  };

  const schoolB: TenantMetadata = {
    id: TENANT_B_ID,
    name: "Apex Driving School Manchester",
    slug: "apex-driving-school-manchester",
    status: "active",
    subscriptionTier: "starter",
    ownerId: USER_B_OWNER_ID,
    brandColor: "#2563eb",
    logoUrl: "https://cdn.visualdrive.co.uk/schools/apex.png",
    settings: {
      auto_assign: false,
      cancellation_notice_hours: 24,
      deposit_pct: 10,
      currency: "gbp",
      brand_theme: "classic",
    },
    verificationStatus: "verified",
    published: true,
  };

  describe("1. Tenant Identification & Header Isolation", () => {
    it("generates correct isolation headers for API requests", () => {
      const headers = createTenantHeaders(TENANT_A_ID);
      expect(headers["x-tenant-id"]).toBe(TENANT_A_ID);
      expect(headers["x-school-id"]).toBe(TENANT_A_ID);
    });

    it("handles omitted tenant gracefully by providing empty headers", () => {
      const headers = createTenantHeaders(null);
      expect(headers).toEqual({});
    });

    it("formats clean, collision-safe slugs for driving schools", () => {
      expect(formatTenantSlug("Red Driving Academy (London & Essex)!"))
        .toBe("red-driving-academy-london-essex");
      expect(formatTenantSlug("  Apex   Driving  School  "))
        .toBe("apex-driving-school");
    });
  });

  describe("2. Cross-Tenant Data Isolation", () => {
    describe("2.1 Users & Profiles Isolation", () => {
      const mockPupils = [
        { id: "pupil-1", full_name: "Alice Smith", school_id: TENANT_A_ID },
        { id: "pupil-2", full_name: "Bob Jones", school_id: TENANT_A_ID },
        { id: "pupil-3", full_name: "Charlie Brown", school_id: TENANT_B_ID },
      ];

      it("Tenant A query only retrieves Tenant A users and excludes Tenant B users", () => {
        const tenantAUsers = filterResourcesByTenant(mockPupils, TENANT_A_ID);
        expect(tenantAUsers).toHaveLength(2);
        expect(tenantAUsers.every((u) => u.school_id === TENANT_A_ID)).toBe(true);
        expect(tenantAUsers.some((u) => u.id === "pupil-3")).toBe(false);
      });

      it("Tenant B query only retrieves Tenant B users and excludes Tenant A users", () => {
        const tenantBUsers = filterResourcesByTenant(mockPupils, TENANT_B_ID);
        expect(tenantBUsers).toHaveLength(1);
        expect(tenantBUsers[0].id).toBe("pupil-3");
      });
    });

    describe("2.2 Bookings Isolation", () => {
      const mockBookings = [
        { id: "book-1", student_id: "pupil-1", school_id: TENANT_A_ID, price: 45 },
        { id: "book-2", student_id: "pupil-2", school_id: TENANT_A_ID, price: 90 },
        { id: "book-3", student_id: "pupil-3", school_id: TENANT_B_ID, price: 50 },
      ];

      it("Tenant A cannot access Tenant B bookings", () => {
        const tenantABookings = filterResourcesByTenant(mockBookings, TENANT_A_ID);
        expect(tenantABookings).toHaveLength(2);
        expect(tenantABookings.map((b) => b.id)).toEqual(["book-1", "book-2"]);
        expect(tenantABookings.find((b) => b.id === "book-3")).toBeUndefined();
      });

      it("prevents cross-tenant booking modification attempts", () => {
        expect(() => {
          assertTenantBoundary(TENANT_A_ID, TENANT_B_ID, false);
        }).toThrow(/Cross-tenant access violation/);
      });
    });

    describe("2.3 Payments & Financial Transactions Isolation", () => {
      const mockPayments = [
        { id: "pay-1", amount: 45.0, school_id: TENANT_A_ID, status: "succeeded" },
        { id: "pay-2", amount: 90.0, school_id: TENANT_A_ID, status: "succeeded" },
        { id: "pay-3", amount: 50.0, school_id: TENANT_B_ID, status: "succeeded" },
      ];

      it("Tenant A cannot view or aggregate Tenant B payments", () => {
        const tenantAPayments = filterResourcesByTenant(mockPayments, TENANT_A_ID);
        const tenantATotal = tenantAPayments.reduce((acc, p) => acc + p.amount, 0);

        expect(tenantAPayments).toHaveLength(2);
        expect(tenantATotal).toBe(135.0);
        // Ensure Tenant B payment (50.0) is not included
        expect(tenantAPayments.some((p) => p.id === "pay-3")).toBe(false);
      });

      it("Tenant B revenue ledger strictly contains only Tenant B transactions", () => {
        const tenantBPayments = filterResourcesByTenant(mockPayments, TENANT_B_ID);
        expect(tenantBPayments).toHaveLength(1);
        expect(tenantBPayments[0].amount).toBe(50.0);
      });
    });

    describe("2.4 Instructor Documents & Credentials Privacy", () => {
      const mockDocuments = [
        { id: "doc-1", instructor_id: "inst-a1", doc_type: "adi_badge", school_id: TENANT_A_ID },
        { id: "doc-2", instructor_id: "inst-a2", doc_type: "dbs_certificate", school_id: TENANT_A_ID },
        { id: "doc-3", instructor_id: "inst-b1", doc_type: "adi_badge", school_id: TENANT_B_ID },
      ];

      it("Tenant A owner cannot access sensitive instructor documents of Tenant B", () => {
        const tenantADocs = filterResourcesByTenant(mockDocuments, TENANT_A_ID);
        expect(tenantADocs).toHaveLength(2);
        expect(tenantADocs.some((d) => d.id === "doc-3")).toBe(false);
      });

      it("blocks cross-tenant document viewing requests", () => {
        expect(() => {
          assertTenantBoundary(TENANT_A_ID, TENANT_B_ID);
        }).toThrow(/Cross-tenant access violation/);
      });
    });

    describe("2.5 AI Conversations & Usage Logs Isolation", () => {
      const mockAiLogs = [
        { id: "ai-1", school_id: TENANT_A_ID, tokens: 450, service: "highway_code_tutor" },
        { id: "ai-2", school_id: TENANT_A_ID, tokens: 620, service: "voice_to_notes" },
        { id: "ai-3", school_id: TENANT_B_ID, tokens: 1200, service: "highway_code_tutor" },
      ];

      it("Tenant A cannot view AI conversations or token logs from Tenant B", () => {
        const tenantALogs = filterResourcesByTenant(mockAiLogs, TENANT_A_ID);
        expect(tenantALogs).toHaveLength(2);
        expect(tenantALogs.some((l) => l.id === "ai-3")).toBe(false);
      });
    });
  });

  describe("3. Tenant Switching & Boundary Enforcement", () => {
    it("denies access when user attempts to access an unauthorized tenant", () => {
      const userAuthorizedTenants = [TENANT_A_ID];

      // Accessing Tenant A is permitted
      expect(isTenantAccessible(userAuthorizedTenants, TENANT_A_ID, false)).toBe(true);

      // Attempting unauthorized switch to Tenant B is denied
      expect(isTenantAccessible(userAuthorizedTenants, TENANT_B_ID, false)).toBe(false);
    });

    it("allows Super Admin to supervise and switch across any tenant", () => {
      const superAdminTenants: string[] = []; // empty local affiliations
      expect(isTenantAccessible(superAdminTenants, TENANT_A_ID, true)).toBe(true);
      expect(isTenantAccessible(superAdminTenants, TENANT_B_ID, true)).toBe(true);

      // Assert boundary does not throw for Super Admin
      expect(() => {
        assertTenantBoundary(TENANT_A_ID, TENANT_B_ID, true);
      }).not.toThrow();
    });

    it("rejects unauthorized cross-tenant mutations for non-superadmin", () => {
      expect(() => {
        assertTenantBoundary(TENANT_A_ID, TENANT_B_ID, false);
      }).toThrowError(/Cross-tenant access violation/);
    });
  });

  describe("4. Tenant Settings & Status Constraints", () => {
    it("preserves independent tenant configurations per school", () => {
      expect(schoolA.settings.auto_assign).toBe(true);
      expect(schoolB.settings.auto_assign).toBe(false);

      expect(schoolA.settings.cancellation_notice_hours).toBe(48);
      expect(schoolB.settings.cancellation_notice_hours).toBe(24);

      expect(schoolA.brandColor).toBe("#dc2626");
      expect(schoolB.brandColor).toBe("#2563eb");
    });

    it("supports distinct subscription tiers across tenants", () => {
      expect(schoolA.subscriptionTier).toBe("pro");
      expect(schoolB.subscriptionTier).toBe("starter");
    });
  });
});
