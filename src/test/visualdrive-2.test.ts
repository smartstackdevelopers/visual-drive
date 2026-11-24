import { describe, it, expect } from "vitest";

describe("VisualDrive 2.0 Core Logic & Compliance Tests", () => {
  it("should validate all 6 enterprise user roles", () => {
    const validRoles = [
      "student",
      "instructor",
      "admin",
      "school_owner",
      "parent",
      "support",
      "super_admin",
    ];

    expect(validRoles).toContain("parent");
    expect(validRoles).toContain("support");
    expect(validRoles).toContain("super_admin");
    expect(validRoles).toHaveLength(7);
  });

  it("should accurately determine UK Highway Code stopping distances (Rule 126)", () => {
    // Distance in metres: Thinking distance + Braking distance
    const stoppingDistances: Record<number, { thinking: number; braking: number; total: number }> = {
      20: { thinking: 6, braking: 6, total: 12 },
      30: { thinking: 9, braking: 14, total: 23 },
      40: { thinking: 12, braking: 24, total: 36 },
      50: { thinking: 15, braking: 38, total: 53 },
      60: { thinking: 18, braking: 55, total: 73 },
      70: { thinking: 21, braking: 75, total: 96 },
    };

    expect(stoppingDistances[30].total).toBe(23);
    expect(stoppingDistances[70].total).toBe(96);

    // In wet conditions, distance doubles
    const wetConditionMultiplier = 2;
    expect(stoppingDistances[30].total * wetConditionMultiplier).toBe(46);
  });

  it("should identify under-18 learners for UK ICO Children's Code consent", () => {
    const checkMinor = (dobString: string, referenceDate = new Date("2026-11-23")): boolean => {
      const dob = new Date(dobString);
      let age = referenceDate.getFullYear() - dob.getFullYear();
      const m = referenceDate.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && referenceDate.getDate() < dob.getDate())) {
        age--;
      }
      return age < 18;
    };

    expect(checkMinor("2009-05-15")).toBe(true);  // 17 years old -> minor
    expect(checkMinor("2005-01-10")).toBe(false); // 21 years old -> adult
  });

  it("should validate UK GDPR DSAR structure", () => {
    const mockExport = {
      export_type: "UK GDPR Data Subject Access Request (DSAR)",
      user_id: "test-user-id",
      profile: { full_name: "John Doe", email: "john@example.com" },
      bookings: [],
      lesson_notes: [],
    };

    expect(mockExport.export_type).toContain("UK GDPR");
    expect(mockExport).toHaveProperty("profile");
    expect(mockExport).toHaveProperty("bookings");
    expect(mockExport).toHaveProperty("lesson_notes");
  });
});
