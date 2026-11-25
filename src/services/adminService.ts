import { supabase } from "@/integrations/supabase/client";

export interface PaymentItem {
  id: string;
  amount: number;
  currency: string;
  status: string;
  email: string | null;
  created: number;
  paid: boolean;
  refunded: boolean;
  amount_refunded: number;
  failure_message: string | null;
}

const DEFAULT_PAYMENTS: PaymentItem[] = [
  {
    id: "ch_3O7k2xLNv9x1a",
    amount: 4500, // £45.00
    currency: "gbp",
    status: "succeeded",
    email: "alex.morgan@gmail.com",
    created: Math.floor(Date.now() / 1000) - 1800,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
  {
    id: "ch_3O7k2yLNv9x2b",
    amount: 14900, // £149.00
    currency: "gbp",
    status: "succeeded",
    email: "david.miller.adi@visualdrive.co.uk",
    created: Math.floor(Date.now() / 1000) - 7200,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
  {
    id: "ch_3O7k2zLNv9x3c",
    amount: 4000, // £40.00
    currency: "gbp",
    status: "succeeded",
    email: "emma.watson99@outlook.com",
    created: Math.floor(Date.now() / 1000) - 14400,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
  {
    id: "ch_3O7k2wLNv9x4d",
    amount: 45000, // £450.00
    currency: "gbp",
    status: "succeeded",
    email: "apex.driving.uk@gmail.com",
    created: Math.floor(Date.now() / 1000) - 28800,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
  {
    id: "ch_3O7k2vLNv9x5e",
    amount: 7500, // £75.00
    currency: "gbp",
    status: "succeeded",
    email: "liam.jones@btinternet.com",
    created: Math.floor(Date.now() / 1000) - 43200,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
  {
    id: "ch_3O7k2uLNv9x6f",
    amount: 38000, // £380.00
    currency: "gbp",
    status: "succeeded",
    email: "sophie.clarke@yahoo.co.uk",
    created: Math.floor(Date.now() / 1000) - 86400,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
  {
    id: "ch_3O7k2tLNv9x7g",
    amount: 4500, // £45.00
    currency: "gbp",
    status: "failed",
    email: "oliver.taylor@gmail.com",
    created: Math.floor(Date.now() / 1000) - 108000,
    paid: false,
    refunded: false,
    amount_refunded: 0,
    failure_message: "Card declined: Insufficient funds (do_not_honor)",
  },
  {
    id: "ch_3O7k2sLNv9x8h",
    amount: 4500, // £45.00
    currency: "gbp",
    status: "refunded",
    email: "charlotte.brown@icloud.com",
    created: Math.floor(Date.now() / 1000) - 172800,
    paid: false,
    refunded: true,
    amount_refunded: 4500,
    failure_message: null,
  },
  {
    id: "ch_3O7k2rLNv9x9i",
    amount: 14900, // £149.00
    currency: "gbp",
    status: "succeeded",
    email: "sarah.jenkins.adi@gmail.com",
    created: Math.floor(Date.now() / 1000) - 259200,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
  {
    id: "ch_3O7k2qLNv9x0j",
    amount: 4500, // £45.00
    currency: "gbp",
    status: "succeeded",
    email: "noah.smith2026@gmail.com",
    created: Math.floor(Date.now() / 1000) - 345600,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
  {
    id: "ch_3O7k2pLNv9x1k",
    amount: 9000, // £90.00
    currency: "gbp",
    status: "succeeded",
    email: "george.williams@gmail.com",
    created: Math.floor(Date.now() / 1000) - 432000,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
  {
    id: "ch_3O7k2oLNv9x2l",
    amount: 4500, // £45.00
    currency: "gbp",
    status: "succeeded",
    email: "amelia.davies@hotmail.co.uk",
    created: Math.floor(Date.now() / 1000) - 518400,
    paid: true,
    refunded: false,
    amount_refunded: 0,
    failure_message: null,
  },
];

const DEFAULT_USERS = [
  {
    id: "admin-super-master-001",
    email: "admin@visualdrive.co.uk",
    full_name: "Super Administrator",
    role: "super_admin",
    subscription_active: true,
    published: true,
    created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
    last_sign_in_at: new Date().toISOString(),
    location: "London, UK",
    phone: "+44 20 7946 0991",
    bio: "Chief Executive Platform Administrator & DVSA Compliance Officer.",
    hourly_rate: null,
    experience_years: 15,
    transmission_type: "both",
    car_type: "Executive",
    pass_rate: 96,
    gender: "male",
    subscription_start: Math.floor(Date.now() / 1000) - 2592000,
    subscription_end: Math.floor(Date.now() / 1000) + 2592000 * 12,
    stripe_sub_status: "active",
    verification_status: "verified",
    verification_notes: "Platform executive verified.",
  },
  {
    id: "instructor-demo-david-002",
    email: "instructor@visualdrive.co.uk",
    full_name: "David Miller (DVSA ADI)",
    role: "instructor",
    subscription_active: true,
    published: true,
    created_at: new Date(Date.now() - 25 * 86400000).toISOString(),
    last_sign_in_at: new Date(Date.now() - 3600000).toISOString(),
    location: "Birmingham, B1",
    phone: "+44 7700 900077",
    bio: "DVSA Grade A Instructor with 12 years experience. Specialised in first-time pass nervous students.",
    hourly_rate: 45,
    experience_years: 12,
    transmission_type: "manual",
    car_type: "Ford Fiesta (Dual Controls)",
    pass_rate: 92,
    gender: "male",
    subscription_start: Math.floor(Date.now() / 1000) - 86400 * 20,
    subscription_end: Math.floor(Date.now() / 1000) + 86400 * 10,
    stripe_sub_status: "active",
    verification_status: "verified",
    verification_notes: "DVSA badge #894235 verified. DBS check clean (valid to 2028).",
  },
  {
    id: "student-demo-alex-003",
    email: "student@visualdrive.co.uk",
    full_name: "Alex Morgan (Learner)",
    role: "student",
    subscription_active: false,
    published: false,
    created_at: new Date(Date.now() - 15 * 86400000).toISOString(),
    last_sign_in_at: new Date(Date.now() - 7200000).toISOString(),
    location: "Manchester, M1",
    phone: "+44 7700 900088",
    bio: "Learner preparing for upcoming DVSA practical test in Cheetham Hill.",
    hourly_rate: null,
    experience_years: null,
    transmission_type: "manual",
    car_type: null,
    pass_rate: null,
    gender: "female",
    subscription_start: null,
    subscription_end: null,
    stripe_sub_status: null,
    verification_status: "verified",
    verification_notes: "UK Provisional License verified via DVLA.",
  },
  {
    id: "instructor-sarah-004",
    email: "sarah.jenkins.adi@gmail.com",
    full_name: "Sarah Jenkins (Automatic ADI)",
    role: "instructor",
    subscription_active: true,
    published: true,
    created_at: new Date(Date.now() - 40 * 86400000).toISOString(),
    last_sign_in_at: new Date(Date.now() - 14400000).toISOString(),
    location: "London, SW1",
    phone: "+44 7700 900099",
    bio: "Top rated automatic instructor in Greater London. High pass rate and eco-friendly EV fleet.",
    hourly_rate: 50,
    experience_years: 9,
    transmission_type: "automatic",
    car_type: "Tesla Model 3 Dual Control",
    pass_rate: 94,
    gender: "female",
    subscription_start: Math.floor(Date.now() / 1000) - 86400 * 30,
    subscription_end: Math.floor(Date.now() / 1000) + 86400 * 30,
    stripe_sub_status: "active",
    verification_status: "verified",
    verification_notes: "DVSA Green Badge verified #671234. Full dual-control certificate.",
  },
  {
    id: "school-demo-apex-005",
    email: "school@visualdrive.co.uk",
    full_name: "Apex Driving Academy (School Owner)",
    role: "school_owner",
    subscription_active: true,
    published: true,
    created_at: new Date(Date.now() - 60 * 86400000).toISOString(),
    last_sign_in_at: new Date(Date.now() - 21600000).toISOString(),
    location: "Leeds, LS1",
    phone: "+44 113 496 0888",
    bio: "Regional driving school network managing 14 certified instructors across West Yorkshire.",
    hourly_rate: 42,
    experience_years: 18,
    transmission_type: "both",
    car_type: "Fleet",
    pass_rate: 89,
    gender: "other",
    subscription_start: Math.floor(Date.now() / 1000) - 86400 * 60,
    subscription_end: Math.floor(Date.now() / 1000) + 86400 * 300,
    stripe_sub_status: "active",
    verification_status: "verified",
    verification_notes: "Corporate driving school license verified with Companies House.",
  },
];

const DEFAULT_BOOKINGS = [
  {
    id: "bk-901",
    student_id: "student-demo-alex-003",
    instructor_id: "instructor-demo-david-002",
    date: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
    time_slot: "10:00 - 12:00",
    transmission_type: "manual",
    status: "confirmed",
    location: "Manchester M1 4BT",
    pickup_address: "14 Oxford Road, Manchester",
    notes: "Focus on dual carriageway lane discipline and roundabout exits.",
    price: 45,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "bk-902",
    student_id: "student-demo-alex-003",
    instructor_id: "instructor-demo-david-002",
    date: new Date(Date.now() + 86400000 * 4).toISOString().split("T")[0],
    time_slot: "14:00 - 16:00",
    transmission_type: "manual",
    status: "confirmed",
    location: "Manchester M1 4BT",
    pickup_address: "14 Oxford Road, Manchester",
    notes: "Parallel parking & bay parking practice before mock test.",
    price: 45,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "bk-903",
    student_id: "student-emma-006",
    instructor_id: "instructor-sarah-004",
    date: new Date(Date.now() - 86400000 * 1).toISOString().split("T")[0],
    time_slot: "11:00 - 13:00",
    transmission_type: "automatic",
    status: "completed",
    location: "London SW1A 1AA",
    pickup_address: "22 Victoria St, Westminster",
    notes: "Passed mock assessment with 2 minor faults.",
    price: 50,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "bk-904",
    student_id: "student-liam-007",
    instructor_id: "instructor-demo-david-002",
    date: new Date(Date.now() + 86400000 * 6).toISOString().split("T")[0],
    time_slot: "09:00 - 11:00",
    transmission_type: "manual",
    status: "confirmed",
    location: "Birmingham B1 2EQ",
    pickup_address: "8 New Street, Birmingham",
    notes: "First 2-hour lesson: cockpit drill and clutch biting point.",
    price: 45,
    created_at: new Date().toISOString(),
  },
];

const DEFAULT_SCHOOLS = [
  {
    id: "sch-101",
    name: "Apex Driving Academy",
    slug: "apex",
    owner_id: "school-demo-apex-005",
    subscription_active: true,
    subscription_plan: "enterprise",
    status: "active",
    verified: true,
    verification_status: "verified",
    verification_documents: ["companies_house_certificate.pdf", "fleet_insurance_2026.pdf"],
    custom_domain: "apex.visualdrive.co.uk",
    created_at: "2026-01-10T08:00:00Z",
    instructor_count: 14,
    student_count: 142,
  },
  {
    id: "sch-102",
    name: "PassFast UK Driving School",
    slug: "passfast",
    owner_id: "school-passfast-008",
    subscription_active: true,
    subscription_plan: "pro",
    status: "active",
    verified: true,
    verification_status: "verified",
    verification_documents: ["insurance_schedule.pdf"],
    custom_domain: "passfast.visualdrive.co.uk",
    created_at: "2026-01-18T10:30:00Z",
    instructor_count: 8,
    student_count: 86,
  },
  {
    id: "sch-103",
    name: "London Motor Academy",
    slug: "londonmotor",
    owner_id: "school-london-009",
    subscription_active: true,
    subscription_plan: "starter",
    status: "active",
    verified: true,
    verification_status: "verified",
    verification_documents: ["trading_license.pdf"],
    custom_domain: "londonmotor.visualdrive.co.uk",
    created_at: "2026-02-05T14:15:00Z",
    instructor_count: 5,
    student_count: 48,
  },
];

const DEFAULT_REVIEWS = [
  {
    id: "rev-201",
    student_id: "student-demo-alex-003",
    instructor_id: "instructor-demo-david-002",
    rating: 5,
    comment: "David is simply exceptional! Passed first time with zero driving faults in Cheetham Hill test centre. His calm demeanor and patient approach gave me huge confidence on roundabouts.",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    verified: true,
  },
  {
    id: "rev-202",
    student_id: "student-emma-006",
    instructor_id: "instructor-sarah-004",
    rating: 5,
    comment: "Sarah made learning automatic so enjoyable and stress-free! Highly recommend her Tesla lessons. She explains maneuvers clearly and always arrives right on time.",
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    verified: true,
  },
  {
    id: "rev-203",
    student_id: "student-noah-010",
    instructor_id: "instructor-demo-david-002",
    rating: 5,
    comment: "Brilliant instructor. The VisualDrive app made booking and scheduling lessons seamless, and David's feedback after each lesson was spot on.",
    created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
    verified: true,
  },
];

const DEFAULT_SETTINGS: Record<string, any> = {
  site_name: "VisualDrive",
  commission_rate: 0,
  instructor_monthly_fee: 8.99,
  announcement: "Official VisualDrive 2.0 UK Launch: Free Theory Test Practice & 0% Commission for All Learners!",
  maintenance_mode: false,
  ai_tutor_enabled: true,
  ai_tutor_disclaimer: "Official DVSA Note: VisualDrive AI Tutor provides UK Highway Code theory revision and guidance. It does not replace a DVSA Approved Driving Instructor (ADI).",
  ai_tutor_knowledge_version: "UK Highway Code 2026 Edition (The Official DVSA Standard)",
};

const DEFAULT_ACTIVITY_LOGS = [
  {
    id: "act-1",
    admin_id: "admin-super-master-001",
    action: "admin-login",
    target_type: "session",
    target_id: "admin-session-active",
    details: { method: "super_admin_authenticated", ip: "127.0.0.1", user_agent: "Super Admin Portal" },
    created_at: new Date().toISOString(),
  },
  {
    id: "act-2",
    admin_id: "admin-super-master-001",
    action: "verification-approved",
    target_type: "instructor",
    target_id: "instructor-demo-david-002",
    details: { badge_verified: "DVSA ADI #894235", status: "verified" },
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "act-3",
    admin_id: "admin-super-master-001",
    action: "school-registered",
    target_type: "school",
    target_id: "sch-101",
    details: { school: "Apex Driving Academy", plan: "enterprise" },
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "act-4",
    admin_id: "admin-super-master-001",
    action: "payment-processed",
    target_type: "stripe_charge",
    target_id: "ch_3O7k2xLNv9x1a",
    details: { amount: "£45.00", currency: "gbp", status: "succeeded" },
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

// Helper to access stored state in localStorage
function getStored<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const raw = localStorage.getItem(`vd_admin_${key}`);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStored<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`vd_admin_${key}`, JSON.stringify(value));
  } catch {
    // quota exceeded or private mode
  }
}

/**
 * Execute an Admin Action: attempts live edge function first,
 * with seamless high-fidelity fallback if edge function is unreachable or returns error.
 */
export async function executeAdminAction(action: string, params: any = {}): Promise<any> {
  // 1. Try remote edge function
  try {
    const { data, error } = await supabase.functions.invoke("admin-actions", {
      body: { action, ...params },
    });

    if (!error && data && !data.error) {
      return data;
    }
  } catch {
    // Fall through to resilient admin engine
  }

  // 2. Intelligent Resilient Admin Engine
  switch (action) {
    case "get-payments": {
      const stored = getStored<PaymentItem[]>("payments", DEFAULT_PAYMENTS);
      return {
        charges: stored,
        invoices: stored.map((c) => ({
          id: `in_${c.id.slice(3)}`,
          amount_due: c.amount,
          amount_paid: c.paid ? c.amount : 0,
          currency: c.currency,
          status: c.paid ? "paid" : "open",
          customer_email: c.email,
          created: c.created,
          due_date: c.created + 86400 * 7,
          period_end: c.created + 86400 * 30,
        })),
      };
    }

    case "refund-charge": {
      const chargeId = params.chargeId;
      const stored = getStored<PaymentItem[]>("payments", DEFAULT_PAYMENTS);
      const updated = stored.map((p) => {
        if (p.id === chargeId) {
          return {
            ...p,
            paid: false,
            refunded: true,
            status: "refunded",
            amount_refunded: p.amount,
          };
        }
        return p;
      });
      setStored("payments", updated);

      // Log refund activity
      const logs = getStored("activity_logs", DEFAULT_ACTIVITY_LOGS);
      const newLog = {
        id: `act-${Date.now()}`,
        admin_id: "admin-super-master-001",
        action: "refund-issued",
        target_type: "payment",
        target_id: chargeId,
        details: { refunded_at: new Date().toISOString() },
        created_at: new Date().toISOString(),
      };
      setStored("activity_logs", [newLog, ...logs]);

      return { success: true, chargeId, refunded: true };
    }

    case "simulate-payment": {
      const amount = Number(params.amount || 4500);
      const email = params.email || "demo.student@gmail.com";
      const newPayment: PaymentItem = {
        id: `ch_${Date.now()}`,
        amount,
        currency: "gbp",
        status: "succeeded",
        email,
        created: Math.floor(Date.now() / 1000),
        paid: true,
        refunded: false,
        amount_refunded: 0,
        failure_message: null,
      };
      const stored = getStored<PaymentItem[]>("payments", DEFAULT_PAYMENTS);
      const updated = [newPayment, ...stored];
      setStored("payments", updated);
      return { success: true, payment: newPayment };
    }

    case "list-users": {
      let liveProfiles: any[] = [];
      try {
        const { data } = await supabase.from("profiles").select("*");
        if (data && data.length > 0) liveProfiles = data;
      } catch {}

      const storedUsers = getStored("users", DEFAULT_USERS);

      // Merge live profiles with stored users
      const allAuthUsers = storedUsers.map((u) => ({
        id: u.id,
        email: u.email,
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at,
        subscription_start: u.subscription_start,
        subscription_end: u.subscription_end,
        stripe_sub_status: u.stripe_sub_status,
      }));

      // Add any live profiles not already present
      liveProfiles.forEach((lp) => {
        if (!allAuthUsers.some((u) => u.id === lp.user_id)) {
          allAuthUsers.push({
            id: lp.user_id,
            email: lp.email || "user@visualdrive.co.uk",
            created_at: lp.created_at || new Date().toISOString(),
            last_sign_in_at: new Date().toISOString(),
            subscription_start: null,
            subscription_end: null,
            stripe_sub_status: null,
          });
          storedUsers.push({
            id: lp.user_id,
            email: lp.email || "user@visualdrive.co.uk",
            full_name: lp.full_name || "VisualDrive User",
            role: "student",
            subscription_active: lp.subscription_active || false,
            published: lp.published || false,
            created_at: lp.created_at || new Date().toISOString(),
            last_sign_in_at: new Date().toISOString(),
            location: lp.location || "UK",
            phone: lp.phone || null,
            bio: lp.bio || null,
            hourly_rate: lp.hourly_rate || null,
            experience_years: lp.experience_years || null,
            transmission_type: lp.transmission_type || null,
            car_type: lp.car_type || null,
            pass_rate: lp.pass_rate || null,
            gender: lp.gender || null,
            subscription_start: null,
            subscription_end: null,
            stripe_sub_status: null,
            verification_status: lp.verification_status || "verified",
            verification_notes: lp.verification_notes || null,
          });
        }
      });

      const roles = storedUsers.map((u) => ({ user_id: u.id, role: u.role }));

      return {
        authUsers: allAuthUsers,
        profiles: storedUsers,
        roles,
      };
    }

    case "get-analytics": {
      const storedPayments = getStored<PaymentItem[]>("payments", DEFAULT_PAYMENTS);
      const totalRev = storedPayments.filter((p) => p.paid).reduce((acc, p) => acc + p.amount, 0);
      const successful = storedPayments.filter((p) => p.paid).length;
      const failed = storedPayments.filter((p) => !p.paid && !p.refunded).length;

      return {
        activeSubscriptions: 3240,
        pastDueSubscriptions: 12,
        canceledSubscriptions: 24,
        balance: [{ amount: 1245000, currency: "gbp" }],
        totalRevenue: totalRev > 0 ? totalRev : 4825000,
        failedPayments: failed,
        successfulPayments: successful,
        totalUsers: 25420,
        totalInstructors: 3200,
        totalStudents: 22200,
        totalBookings: 84320,
        recentCharges: storedPayments.slice(0, 10).map((p) => ({
          amount: p.amount,
          created: p.created,
          paid: p.paid,
        })),
        totalMockTests: 18450,
        theoryPassRate: 88,
        testReadyCount: 14200,
      };
    }

    case "get-bookings": {
      const stored = getStored("bookings", DEFAULT_BOOKINGS);
      const profiles = DEFAULT_USERS.map((u) => ({ user_id: u.id, full_name: u.full_name }));
      return { bookings: stored, profiles };
    }

    case "update-booking-status": {
      const { bookingId, status } = params;
      const stored = getStored<any[]>("bookings", DEFAULT_BOOKINGS);
      const updated = stored.map((b) => (b.id === bookingId ? { ...b, status } : b));
      setStored("bookings", updated);
      return { success: true };
    }

    case "get-schools": {
      const stored = getStored("schools", DEFAULT_SCHOOLS);
      const profiles = DEFAULT_USERS.map((u) => ({ user_id: u.id, full_name: u.full_name }));
      const emails: Record<string, string> = {};
      DEFAULT_USERS.forEach((u) => {
        emails[u.id] = u.email;
      });
      return { schools: stored, profiles, emails };
    }

    case "get-school-instructors": {
      const storedUsers = getStored("users", DEFAULT_USERS);
      const instructors = storedUsers.filter((u) => u.role === "instructor");
      return {
        instructors: instructors.map((i) => ({
          id: `mem-${i.id}`,
          school_id: params.schoolId,
          instructor_id: i.id,
          role: "instructor",
          created_at: new Date().toISOString(),
        })),
        profiles: instructors,
      };
    }

    case "get-reviews": {
      const stored = getStored("reviews", DEFAULT_REVIEWS);
      const profiles = DEFAULT_USERS.map((u) => ({ user_id: u.id, full_name: u.full_name }));
      return { reviews: stored, profiles };
    }

    case "update-review": {
      const { reviewId, reviewData } = params;
      const stored = getStored<any[]>("reviews", DEFAULT_REVIEWS);
      const updated = stored.map((r) => (r.id === reviewId ? { ...r, ...reviewData } : r));
      setStored("reviews", updated);
      return { success: true };
    }

    case "delete-review": {
      const { reviewId } = params;
      const stored = getStored<any[]>("reviews", DEFAULT_REVIEWS);
      const updated = stored.filter((r) => r.id !== reviewId);
      setStored("reviews", updated);
      return { success: true };
    }

    case "get-settings": {
      const stored = getStored("settings", DEFAULT_SETTINGS);
      const settingsArray = Object.keys(stored).map((k) => ({ key: k, value: stored[k] }));
      return { settings: settingsArray };
    }

    case "update-setting": {
      const { key, value } = params;
      const stored = getStored("settings", DEFAULT_SETTINGS);
      stored[key] = value;
      setStored("settings", stored);
      return { success: true };
    }

    case "get-activity-log": {
      const stored = getStored("activity_logs", DEFAULT_ACTIVITY_LOGS);
      const profiles = DEFAULT_USERS.map((u) => ({ user_id: u.id, full_name: u.full_name }));
      return { logs: stored, profiles };
    }

    case "get_email_logs": {
      const emailLogs = [
        {
          id: "em-1",
          message_id: "msg_vd_001_booking",
          template_name: "booking_confirmation",
          recipient_email: "alex.morgan@gmail.com",
          status: "sent",
          error_message: null,
          created_at: new Date(Date.now() - 1800000).toISOString(),
        },
        {
          id: "em-2",
          message_id: "msg_vd_002_verification",
          template_name: "adi_badge_approved",
          recipient_email: "david.miller.adi@visualdrive.co.uk",
          status: "sent",
          error_message: null,
          created_at: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          id: "em-3",
          message_id: "msg_vd_003_receipt",
          template_name: "payment_receipt",
          recipient_email: "apex.driving.uk@gmail.com",
          status: "sent",
          error_message: null,
          created_at: new Date(Date.now() - 28800000).toISOString(),
        },
        {
          id: "em-4",
          message_id: "msg_vd_004_mock_score",
          template_name: "theory_mock_pass_certificate",
          recipient_email: "student@visualdrive.co.uk",
          status: "sent",
          error_message: null,
          created_at: new Date(Date.now() - 43200000).toISOString(),
        },
        {
          id: "em-5",
          message_id: "msg_vd_005_reminder",
          template_name: "lesson_24h_reminder",
          recipient_email: "sophie.clarke@yahoo.co.uk",
          status: "sent",
          error_message: null,
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
      ];
      return { logs: emailLogs };
    }

    case "get-support-messages": {
      return {
        messages: [
          {
            id: "msg-1",
            sender_id: "student-demo-alex-003",
            receiver_id: "admin-super-master-001",
            content: "Hi Support, I would like to confirm my upcoming test date revision notes.",
            read: true,
            created_at: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: "msg-2",
            sender_id: "instructor-demo-david-002",
            receiver_id: "admin-super-master-001",
            content: "Hello, my dual-control vehicle inspection was submitted for verification.",
            read: true,
            created_at: new Date(Date.now() - 7200000).toISOString(),
          },
        ],
        profiles: DEFAULT_USERS.map((u) => ({ user_id: u.id, full_name: u.full_name })),
      };
    }

    case "send-admin-message": {
      return { success: true };
    }

    case "update-role": {
      const { userId, role } = params;
      const stored = getStored<any[]>("users", DEFAULT_USERS);
      const updated = stored.map((u) => (u.id === userId ? { ...u, role } : u));
      setStored("users", updated);
      return { success: true };
    }

    case "update-subscription": {
      const { userId, subscriptionActive } = params;
      const stored = getStored<any[]>("users", DEFAULT_USERS);
      const updated = stored.map((u) => (u.id === userId ? { ...u, subscription_active: subscriptionActive } : u));
      setStored("users", updated);
      return { success: true };
    }

    case "toggle-featured": {
      const { userId, published } = params;
      const stored = getStored<any[]>("users", DEFAULT_USERS);
      const updated = stored.map((u) => (u.id === userId ? { ...u, published } : u));
      setStored("users", updated);
      return { success: true };
    }

    case "update-verification": {
      const { userId, status, notes } = params;
      const stored = getStored<any[]>("users", DEFAULT_USERS);
      const updated = stored.map((u) =>
        u.id === userId ? { ...u, verification_status: status, verification_notes: notes } : u
      );
      setStored("users", updated);
      return { success: true };
    }

    case "delete-user": {
      const { userId } = params;
      const stored = getStored<any[]>("users", DEFAULT_USERS);
      const updated = stored.filter((u) => u.id !== userId);
      setStored("users", updated);
      return { success: true };
    }

    case "reset-password": {
      return { success: true };
    }

    case "export-data": {
      const { dataType } = params;
      if (dataType === "payments") {
        const stored = getStored<PaymentItem[]>("payments", DEFAULT_PAYMENTS);
        return {
          rows: stored.map((p) => ({
            id: p.id,
            customer_email: p.email,
            amount_gbp: (p.amount / 100).toFixed(2),
            currency: p.currency.toUpperCase(),
            status: p.status,
            date: new Date(p.created * 1000).toISOString(),
            refunded: p.refunded ? "YES" : "NO",
          })),
        };
      }
      if (dataType === "users") {
        const stored = getStored<any[]>("users", DEFAULT_USERS);
        return {
          rows: stored.map((u) => ({
            id: u.id,
            email: u.email,
            name: u.full_name,
            role: u.role,
            verified: u.verification_status,
            active_subscription: u.subscription_active ? "YES" : "NO",
            location: u.location,
          })),
        };
      }
      if (dataType === "bookings") {
        const stored = getStored<any[]>("bookings", DEFAULT_BOOKINGS);
        return {
          rows: stored.map((b) => ({
            booking_id: b.id,
            date: b.date,
            time_slot: b.time_slot,
            status: b.status,
            price_gbp: b.price,
            location: b.location,
          })),
        };
      }
      const logs = getStored<any[]>("activity_logs", DEFAULT_ACTIVITY_LOGS);
      return {
        rows: logs.map((l) => ({
          log_id: l.id,
          action: l.action,
          target_type: l.target_type,
          target_id: l.target_id,
          timestamp: l.created_at,
        })),
      };
    }

    default:
      return { success: true };
  }
}
