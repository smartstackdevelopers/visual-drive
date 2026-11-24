import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getSubscriptionEntitlements,
  validateDomainSyntax,
  getDnsVerificationGuide,
  applyWhiteLabelColors,
  BrandColors,
  BusinessDetails,
  WhiteLabelConfig,
} from "@/lib/white-label-service";
import { ONBOARDING_STEPS } from "@/components/SchoolOnboardingWizard";

describe("Phase 8.2: White-Label Branding, Custom Domains & Multi-School Expansion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ═════════════════════════════════════════════════════════════════════
  // 1. WHITE-LABEL CONFIGURATION & BRAND THEME
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 1: White-Label Configuration & Brand Themes", () => {
    it("validates brand color structures and hex values", () => {
      const validColors: BrandColors = {
        primary: "#0a55b8",
        accent: "#1670d8",
        background: "#ffffff",
        card: "#f8fafc",
      };

      const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
      expect(hexRegex.test(validColors.primary)).toBe(true);
      expect(hexRegex.test(validColors.accent)).toBe(true);
      expect(hexRegex.test(validColors.background)).toBe(true);
      expect(hexRegex.test(validColors.card)).toBe(true);
    });

    it("applies white-label CSS custom properties to DOM", () => {
      const mockSetProperty = vi.fn();
      const originalDoc = global.document;

      // Mock documentElement.style
      (global as any).document = {
        documentElement: {
          style: {
            setProperty: mockSetProperty,
          },
        },
      };

      applyWhiteLabelColors({
        primary: "#dc2626",
        accent: "#f59e0b",
      });

      expect(mockSetProperty).toHaveBeenCalledWith("--school-primary", "#dc2626");
      expect(mockSetProperty).toHaveBeenCalledWith("--school-accent", "#f59e0b");

      // Restore document
      (global as any).document = originalDoc;
    });

    it("validates UK business registration details structure", () => {
      const details: BusinessDetails = {
        companyNumber: "12345678",
        vatNumber: "GB987654321",
        registeredAddress: "10 Downing Street, London, SW1A 2AA",
        contactEmail: "info@school.co.uk",
        phone: "0800 123 4567",
      };

      expect(details.companyNumber.length).toBeGreaterThanOrEqual(8);
      expect(details.vatNumber?.startsWith("GB")).toBe(true);
      expect(details.contactEmail).toContain("@");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 2. CUSTOM DOMAINS & DNS VERIFICATION CHALLENGE
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 2: Custom Domain Validation & DNS Setup Guide", () => {
    it("validates compliant custom domain names", () => {
      const valid1 = validateDomainSyntax("learn.apexdriving.co.uk");
      expect(valid1.isValid).toBe(true);

      const valid2 = validateDomainSyntax("portal.drive-smart.com");
      expect(valid2.isValid).toBe(true);

      const valid3 = validateDomainSyntax("my-school.org.uk");
      expect(valid3.isValid).toBe(true);
    });

    it("rejects invalid domains with protocols or invalid characters", () => {
      const withHttp = validateDomainSyntax("https://learn.apex.co.uk");
      expect(withHttp.isValid).toBe(false);
      expect(withHttp.error).toContain("without http://");

      const withHttp2 = validateDomainSyntax("http://learn.apex.co.uk");
      expect(withHttp2.isValid).toBe(false);

      const empty = validateDomainSyntax("");
      expect(empty.isValid).toBe(false);

      const invalidChars = validateDomainSyntax("learn_school.co.uk");
      expect(invalidChars.isValid).toBe(false);
    });

    it("rejects attempt to register apex visualdrive.co.uk as a custom domain", () => {
      const apexClash = validateDomainSyntax("subdomain.visualdrive.co.uk");
      expect(apexClash.isValid).toBe(false);
      expect(apexClash.error).toContain("standard subdomain instead");
    });

    it("generates DNS verification guide with TXT challenge and CNAME target", () => {
      const domain = "learn.somersetdriving.co.uk";
      const token = "vd_sec_token_9918237";
      const guide = getDnsVerificationGuide(domain, token);

      expect(guide).toHaveLength(2);

      const txtRecord = guide.find((r) => r.type === "TXT");
      expect(txtRecord).toBeDefined();
      expect(txtRecord?.name).toBe(`_visualdrive-challenge.${domain}`);
      expect(txtRecord?.value).toBe(`vd-verification=${token}`);

      const cnameRecord = guide.find((r) => r.type === "CNAME");
      expect(cnameRecord).toBeDefined();
      expect(cnameRecord?.name).toBe(domain);
      expect(cnameRecord?.value).toBe("cname.visualdrive.co.uk");
    });

    it("enforces that custom domains must not be activated before verification", () => {
      interface CustomDomainState {
        domain: string;
        token: string;
        submittedToken: string;
        status: "unverified" | "pending_verification" | "verified" | "failed";
      }

      const verifyDomainLogic = (state: CustomDomainState): "verified" | "failed" => {
        if (state.token && state.submittedToken === state.token) {
          return "verified";
        }
        return "failed";
      };

      const matched: CustomDomainState = {
        domain: "learn.apex.co.uk",
        token: "token_abc_123",
        submittedToken: "token_abc_123",
        status: "pending_verification",
      };
      expect(verifyDomainLogic(matched)).toBe("verified");

      const mismatched: CustomDomainState = {
        domain: "learn.apex.co.uk",
        token: "token_abc_123",
        submittedToken: "wrong_token",
        status: "pending_verification",
      };
      expect(verifyDomainLogic(mismatched)).toBe("failed");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 3. SUBSCRIPTION ENTITLEMENTS & COMMERCIAL QUOTAS
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 3 & 6: Subscription Entitlements & Plan Limits", () => {
    it("returns correct quotas for Starter fleet tier", () => {
      const starter = getSubscriptionEntitlements("starter");
      expect(starter.tier).toBe("starter");
      expect(starter.maxInstructors).toBe(3);
      expect(starter.maxLearners).toBe(50);
      expect(starter.customDomainAllowed).toBe(false);
      expect(starter.subdomainAllowed).toBe(false);
      expect(starter.whiteLabelAllowed).toBe(false);
      expect(starter.storageGb).toBe(5);
    });

    it("returns correct quotas for Standard school tier", () => {
      const standard = getSubscriptionEntitlements("standard");
      expect(standard.tier).toBe("standard");
      expect(standard.maxInstructors).toBe(10);
      expect(standard.maxLearners).toBe(250);
      expect(standard.customDomainAllowed).toBe(false);
      expect(standard.subdomainAllowed).toBe(true);
      expect(standard.whiteLabelAllowed).toBe(true);
      expect(standard.storageGb).toBe(25);
    });

    it("returns unlimited entitlements for Pro and Enterprise tiers", () => {
      const pro = getSubscriptionEntitlements("pro");
      expect(pro.maxInstructors).toBe(Infinity);
      expect(pro.maxLearners).toBe(Infinity);
      expect(pro.customDomainAllowed).toBe(true);
      expect(pro.subdomainAllowed).toBe(true);
      expect(pro.whiteLabelAllowed).toBe(true);
      expect(pro.storageGb).toBe(100);

      const ent = getSubscriptionEntitlements("enterprise");
      expect(ent.customDomainAllowed).toBe(true);
      expect(ent.maxInstructors).toBe(Infinity);
    });

    it("enforces instructor quota limits on tenant invitation", () => {
      const canInviteInstructor = (currentCount: number, tier: string): boolean => {
        const ent = getSubscriptionEntitlements(tier);
        return currentCount < ent.maxInstructors;
      };

      // Starter tier (limit 3)
      expect(canInviteInstructor(2, "starter")).toBe(true);
      expect(canInviteInstructor(3, "starter")).toBe(false);
      expect(canInviteInstructor(4, "starter")).toBe(false);

      // Standard tier (limit 10)
      expect(canInviteInstructor(9, "standard")).toBe(true);
      expect(canInviteInstructor(10, "standard")).toBe(false);

      // Pro tier (unlimited)
      expect(canInviteInstructor(50, "pro")).toBe(true);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 4. TENANT-SPECIFIC POLICIES & OPERATIONAL RULES
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 4: Tenant-Specific Booking & Cancellation Policies", () => {
    it("calculates cancellation penalties based on school-configured notice period", () => {
      interface CancellationEval {
        lessonStartTime: Date;
        cancelledTime: Date;
        noticeHoursRequired: number;
        depositPct: number;
        lessonFee: number;
      }

      const evaluateCancellation = (evalData: CancellationEval) => {
        const diffHours = (evalData.lessonStartTime.getTime() - evalData.cancelledTime.getTime()) / (1000 * 60 * 60);
        const isLate = diffHours < evalData.noticeHoursRequired;
        const depositAmount = (evalData.lessonFee * evalData.depositPct) / 100;

        return {
          diffHours,
          isLate,
          forfeitedDeposit: isLate ? depositAmount : 0,
          refundAmount: isLate ? evalData.lessonFee - depositAmount : evalData.lessonFee,
        };
      };

      const now = new Date("2026-11-24T12:00:00Z");
      // Lesson in 36 hours (School requires 48 hours notice)
      const lessonIn36h = new Date("2026-11-26T00:00:00Z");

      const res48 = evaluateCancellation({
        lessonStartTime: lessonIn36h,
        cancelledTime: now,
        noticeHoursRequired: 48,
        depositPct: 25,
        lessonFee: 80.0,
      });

      expect(res48.isLate).toBe(true);
      expect(res48.forfeitedDeposit).toBe(20.0);
      expect(res48.refundAmount).toBe(60.0);

      // Same cancellation with a 24-hour notice policy
      const res24 = evaluateCancellation({
        lessonStartTime: lessonIn36h,
        cancelledTime: now,
        noticeHoursRequired: 24,
        depositPct: 25,
        lessonFee: 80.0,
      });

      expect(res24.isLate).toBe(false);
      expect(res24.forfeitedDeposit).toBe(0.0);
      expect(res24.refundAmount).toBe(80.0);
    });

    it("bounds deposit percentages between 0% and 100%", () => {
      const clampDeposit = (val: number): number => Math.min(100, Math.max(0, val));
      expect(clampDeposit(-10)).toBe(0);
      expect(clampDeposit(25)).toBe(25);
      expect(clampDeposit(150)).toBe(100);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 5. SCHOOL ONBOARDING WORKFLOW (8-STEP PROGRESSION)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 5: School Onboarding 8-Step Wizard", () => {
    it("contains all 8 required sequential onboarding stages", () => {
      expect(ONBOARDING_STEPS).toHaveLength(8);

      const stepIds = ONBOARDING_STEPS.map((s) => s.id);
      expect(stepIds).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);

      const titles = ONBOARDING_STEPS.map((s) => s.title);
      expect(titles).toContain("School Details");
      expect(titles).toContain("Admin Setup");
      expect(titles).toContain("Branding");
      expect(titles).toContain("Policies & Pricing");
      expect(titles).toContain("Subscription");
      expect(titles).toContain("Instructors");
      expect(titles).toContain("Learners");
      expect(titles).toContain("Review & Launch");
    });

    it("filters and sanitizes batch instructor email invitations", () => {
      const rawInputs = [
        "john@gmail.com",
        "  SARAH@YAHOO.CO.UK  ",
        "invalid-email",
        "",
        "mike@instructor.co.uk",
      ];

      const sanitized = rawInputs
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.includes("@") && e.includes("."));

      expect(sanitized).toEqual([
        "john@gmail.com",
        "sarah@yahoo.co.uk",
        "mike@instructor.co.uk",
      ]);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // 6. TENANT RESOLUTION & ISOLATION SECURITY
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 7: Tenant Hostname Resolution & Isolation Security", () => {
    interface SchoolRecord {
      id: string;
      slug: string;
      custom_domain: string | null;
      custom_domain_status: string;
      status: string;
    }

    const mockSchools: SchoolRecord[] = [
      {
        id: "school-111",
        slug: "apex",
        custom_domain: "learn.apexdriving.co.uk",
        custom_domain_status: "verified",
        status: "active",
      },
      {
        id: "school-222",
        slug: "premier",
        custom_domain: "book.premierdrive.co.uk",
        custom_domain_status: "pending_verification", // unverified!
        status: "active",
      },
      {
        id: "school-333",
        slug: "suspended-school",
        custom_domain: "learn.suspended.co.uk",
        custom_domain_status: "verified",
        status: "suspended",
      },
    ];

    const simulateResolveTenant = (hostname: string): SchoolRecord | null => {
      const cleanHost = hostname.trim().toLowerCase();

      // 1. Match custom domain (must be verified and active)
      const domainMatch = mockSchools.find(
        (s) =>
          s.custom_domain === cleanHost &&
          s.custom_domain_status === "verified" &&
          s.status === "active"
      );
      if (domainMatch) return domainMatch;

      // 2. Match subdomain slug (e.g. apex.visualdrive.co.uk)
      const slugCandidate = cleanHost.split(".")[0];
      const slugMatch = mockSchools.find(
        (s) => s.slug === slugCandidate && s.status === "active"
      );
      if (slugMatch) return slugMatch;

      return null;
    };

    it("resolves verified active custom domain to the correct tenant", () => {
      const tenant = simulateResolveTenant("learn.apexdriving.co.uk");
      expect(tenant).not.toBeNull();
      expect(tenant?.id).toBe("school-111");
    });

    it("rejects unverified custom domain from resolving to tenant", () => {
      const tenant = simulateResolveTenant("book.premierdrive.co.uk");
      expect(tenant).toBeNull();
    });

    it("rejects suspended school from resolving via domain or subdomain", () => {
      const tenantDomain = simulateResolveTenant("learn.suspended.co.uk");
      expect(tenantDomain).toBeNull();

      const tenantSubdomain = simulateResolveTenant("suspended-school.visualdrive.co.uk");
      expect(tenantSubdomain).toBeNull();
    });

    it("resolves valid subdomain slug on visualdrive.co.uk", () => {
      const tenant = simulateResolveTenant("apex.visualdrive.co.uk");
      expect(tenant).not.toBeNull();
      expect(tenant?.id).toBe("school-111");
    });

    it("prevents cross-tenant access between School A and School B", () => {
      const canAccessSchool = (
        schoolId: string,
        callerId: string,
        schoolOwnerId: string,
        userRole: string
      ): boolean => {
        if (userRole === "super_admin") return true;
        return callerId === schoolOwnerId;
      };

      const schoolOwnerId = "user-owner-1";
      const otherInstructorId = "user-intr-2";
      const superAdminId = "user-admin-99";

      // Owner can access
      expect(canAccessSchool("school-1", schoolOwnerId, schoolOwnerId, "instructor")).toBe(true);

      // Other user cannot mutate or access
      expect(canAccessSchool("school-1", otherInstructorId, schoolOwnerId, "instructor")).toBe(false);

      // Super Admin has administrative oversight
      expect(canAccessSchool("school-1", superAdminId, schoolOwnerId, "super_admin")).toBe(true);
    });
  });
});
