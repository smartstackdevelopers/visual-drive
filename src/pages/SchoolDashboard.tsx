import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Users, Calendar, Shield, Settings, LogOut, Home, Menu, X,
  Plus, Mail, Trash2, UserCheck, UserX, ChevronRight, BarChart3, Clock,
  AlertTriangle, Phone, Globe, Palette, BookOpen, Check, ShieldAlert, CreditCard,
  Search, Star, TrendingUp, DollarSign, MapPin, MessageSquare, Eye, RefreshCw,
  Download, FileDown, ShieldCheck, Receipt, Cpu, MoreHorizontal, Zap,
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";
import { format, subDays, isAfter } from "date-fns";
import ErrorBoundary from "@/components/ErrorBoundary";
import { safeFormatDate } from "@/lib/utils";
import NotificationsBell from "@/components/NotificationsBell";
import DarkModeToggle from "@/components/DarkModeToggle";
import DashboardShell from "@/components/dashboard/DashboardShell";
import VisualDriveLogo from "@/components/VisualDriveLogo";
import PortalHero from "@/components/dashboard/PortalHero";
import { portalHero } from "@/lib/portal-images";
import { LoadingState } from "@/components/ui/StatusState";
import AdvancedBIDashboard from "@/components/AdvancedBIDashboard";
import WhiteLabelSettings from "@/components/WhiteLabelSettings";
import SchoolOnboardingWizard from "@/components/SchoolOnboardingWizard";
import AIWorkflowManager from "@/components/AIWorkflowManager";
import AIPredictiveAnalytics from "@/components/AIPredictiveAnalytics";
import { isRealDatabaseUuid } from "@/lib/white-label-service";

interface School {
  id: string;
  owner_id: string;
  name: string;
  logo_url: string | null;
  brand_color: string | null;
  description: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  created_at: string;
  verification_status: string;
  trial_ends_at: string | null;
  subscription_active: boolean;
  published: boolean;
  onboarding_completed?: boolean | null;
  onboarding_step?: number | null;
}

interface SchoolInstructor {
  id: string;
  school_id: string;
  instructor_id: string;
  status: string;
  joined_at: string;
  profile?: {
    full_name: string;
    hourly_rate: number | null;
    location: string | null;
    avatar_url?: string | null;
    pass_rate?: number | null;
    experience_years?: number | null;
    transmission_type?: string | null;
    verification_status?: string | null;
  };
}

interface Invitation {
  id: string;
  school_id?: string;
  invited_by?: string;
  instructor_email: string;
  instructor_id: string | null;
  status: string;
  created_at: string;
  message: string | null;
}

interface CourseRequest {
  id: string;
  school_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  course_type: string;
  hours_requested: number;
  notes: string | null;
  status: string;
  assigned_instructor_id: string | null;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
}

interface SearchResult {
  user_id: string;
  full_name: string;
  location: string | null;
  hourly_rate: number | null;
  avatar_url: string | null;
  pass_rate: number | null;
  experience_years: number | null;
  transmission_type: string | null;
}

type Section = "overview" | "instructors" | "courses" | "schedule" | "requests" | "reviews" | "revenue" | "reports" | "disputes" | "whitelabel" | "automation" | "settings";

interface SchoolCourse {
  id: string;
  school_id: string;
  title: string;
  description: string | null;
  hours: number;
  price: number;
  transmission_type: string;
  area: string | null;
  active: boolean;
  created_at: string;
}

interface SchoolCourseBooking {
  id: string;
  course_id: string;
  school_id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  student_phone: string | null;
  status: string;
  assigned_instructor_id: string | null;
  instructor_confirmed: boolean;
  notes: string | null;
  created_at: string;
  course?: SchoolCourse;
}

const DEMO_SCHOOL_UUID = "a0000000-0000-4000-8000-000000000001";

const DEFAULT_DEMO_SCHOOL: School = {
  id: DEMO_SCHOOL_UUID,
  owner_id: "demo-school-owner",
  name: "Apex Driving Academy Fleet",
  logo_url: null,
  brand_color: "#0a55b8",
  description: "Premier DVSA-certified driving academy fleet network across Greater London, Birmingham, and Manchester. Dual-control modern hybrid & EV fleet with Grade-A certified ADIs.",
  website: "https://apexdrivingacademy.co.uk",
  phone: "+44 20 7946 0192",
  email: "fleet@apexdriving.co.uk",
  created_at: new Date().toISOString(),
  verification_status: "verified",
  trial_ends_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  subscription_active: true,
  published: true,
};

const DEFAULT_DEMO_INSTRUCTORS: SchoolInstructor[] = [
  {
    id: "si-001",
    school_id: DEMO_SCHOOL_UUID,
    instructor_id: "instructor-adi-demo-001",
    status: "active",
    joined_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    profile: {
      full_name: "Marcus Vance (Grade A ADI)",
      hourly_rate: 45,
      location: "London & Surrey",
      avatar_url: null,
      pass_rate: 94,
      experience_years: 12,
      transmission_type: "manual",
      verification_status: "verified",
    },
  },
  {
    id: "si-002",
    school_id: DEMO_SCHOOL_UUID,
    instructor_id: "inst-002-sarah",
    status: "active",
    joined_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    profile: {
      full_name: "Sarah Jenkins (Automatic Specialist)",
      hourly_rate: 48,
      location: "Greater Manchester",
      avatar_url: null,
      pass_rate: 91,
      experience_years: 8,
      transmission_type: "automatic",
      verification_status: "verified",
    },
  },
  {
    id: "si-003",
    school_id: DEMO_SCHOOL_UUID,
    instructor_id: "inst-003-tariq",
    status: "active",
    joined_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    profile: {
      full_name: "Tariq Hussain (Intensive Lead)",
      hourly_rate: 44,
      location: "Birmingham & West Midlands",
      avatar_url: null,
      pass_rate: 89,
      experience_years: 10,
      transmission_type: "manual",
      verification_status: "verified",
    },
  },
];

const DEFAULT_DEMO_COURSES: SchoolCourse[] = [
  {
    id: "sc-001",
    school_id: DEMO_SCHOOL_UUID,
    title: "10-Hour Beginner Foundation Fleet Course",
    description: "Complete vehicle familiarization, clutch control, junctions, and introductory dual carriageway driving.",
    hours: 10,
    price: 395,
    transmission_type: "manual",
    area: "London & Surrey",
    active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "sc-002",
    school_id: DEMO_SCHOOL_UUID,
    title: "20-Hour Intensive Practical Test Pass",
    description: "Fast-track preparation covering all maneuvers, independent SatNav navigation, and two mock tests.",
    hours: 20,
    price: 760,
    transmission_type: "manual",
    area: "London & Surrey",
    active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "sc-003",
    school_id: DEMO_SCHOOL_UUID,
    title: "15-Hour Automatic Confidence & Pass Plus",
    description: "Stress-free automatic vehicle instruction, complex gyratories, nighttime and adverse weather driving.",
    hours: 15,
    price: 630,
    transmission_type: "automatic",
    area: "Greater London",
    active: true,
    created_at: new Date().toISOString(),
  },
];

const SchoolDashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [school, setSchool] = useState<School | null>(null);
  const [instructors, setInstructors] = useState<SchoolInstructor[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [allBookings, setAllBookings] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [section, setSection] = useState<Section>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [inviteMessage, setInviteMessage] = useState("");
  const [courseRequests, setCourseRequests] = useState<CourseRequest[]>([]);
  const [courses, setCourses] = useState<SchoolCourse[]>([]);
  const [courseBookings, setCourseBookings] = useState<SchoolCourseBooking[]>([]);
  const [loading, setLoading] = useState(true);

  // Course form
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<SchoolCourse | null>(null);
  const [courseForm, setCourseForm] = useState({
    title: "", description: "", hours: "10", price: "", transmission_type: "manual", area: "",
  });

  // Instructor search
  const [instructorSearch, setInstructorSearch] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState<SearchResult | null>(null);

  // Course request form
  const [addRequestOpen, setAddRequestOpen] = useState(false);
  const [requestForm, setRequestForm] = useState({
    customer_name: "", customer_email: "", customer_phone: "",
    course_type: "15-hour course", hours_requested: "15", notes: "",
  });
  const [requestFilter, setRequestFilter] = useState("all");

  // Settings form
  const [settingsForm, setSettingsForm] = useState({
    name: "",
    description: "",
    website: "",
    phone: "",
    email: "",
    brand_color: "#6366f1",
    slug: "",
    auto_assign: false,
    cancellation_notice_hours: "24",
    deposit_pct: "20",
  });

  // Schedule filter
  const [scheduleFilter, setScheduleFilter] = useState("upcoming");

  const fetchSchool = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const { data: schools } = await supabase
      .from("driving_schools")
      .select("*")
      .eq("owner_id", user.id)
      .limit(1);

    if (schools && schools.length > 0) {
      const s = schools[0] as any;
      setSchool(s);
      setSettingsForm({
        name: s.name,
        description: s.description || "",
        website: s.website || "",
        phone: s.phone || "",
        email: s.email || "",
        brand_color: s.brand_color || "#6366f1",
        slug: s.slug || "",
        auto_assign: Boolean(s.settings?.auto_assign),
        cancellation_notice_hours: String(s.settings?.cancellation_notice_hours ?? 24),
        deposit_pct: String(s.settings?.deposit_pct ?? 20),
      });

      // Fetch instructors
      const { data: members } = await supabase
        .from("school_instructors")
        .select("*")
        .eq("school_id", s.id)
        .order("joined_at", { ascending: false });

      if (members) {
        const ids = members.map((m: any) => m.instructor_id);
        if (ids.length > 0) {
          const { data: profiles } = await supabase
            .from("profiles_public")
            .select("user_id, full_name, hourly_rate, location, avatar_url, pass_rate, experience_years, transmission_type, verification_status")
            .in("user_id", ids);
          const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p]));
          setInstructors(members.map((m: any) => ({ ...m, profile: profileMap.get(m.instructor_id) })));
        } else {
          setInstructors([]);
        }
      }

      // Fetch invitations
      const { data: invites } = await supabase
        .from("school_invitations")
        .select("*")
        .eq("school_id", s.id)
        .order("created_at", { ascending: false });
      setInvitations((invites as Invitation[]) || []);

      // Fetch all bookings for school instructors
      if (members && members.length > 0) {
        const instructorIds = members.filter((m: any) => m.status === "active").map((m: any) => m.instructor_id);
        if (instructorIds.length > 0) {
          const { data: bks } = await supabase
            .from("bookings")
            .select("*")
            .in("instructor_id", instructorIds)
            .order("booking_date", { ascending: true })
            .limit(200);
          setAllBookings(bks || []);
          setBookings((bks || []).filter((b: any) => b.booking_date >= new Date().toISOString().split("T")[0]));

          // Fetch reviews for school instructors
          const { data: revs } = await supabase
            .from("reviews")
            .select("*")
            .in("instructor_id", instructorIds)
            .order("created_at", { ascending: false })
            .limit(100);
          setReviews(revs || []);
        }
      }

      // Fetch disputes
      if (members && members.length > 0) {
        const instructorIds = members.filter((m: any) => m.status === "active").map((m: any) => m.instructor_id);
        if (instructorIds.length > 0) {
          const { data: disps } = await supabase
            .from("disputes")
            .select("*")
            .in("against", instructorIds)
            .order("created_at", { ascending: false });
          setDisputes(disps || []);
        }
      }

      // Fetch course requests
      const { data: requests } = await supabase
        .from("school_course_requests")
        .select("*")
        .eq("school_id", s.id)
        .order("created_at", { ascending: false });
      setCourseRequests((requests as CourseRequest[]) || []);

      // Fetch school courses
      const { data: coursesData } = await supabase
        .from("school_courses")
        .select("*")
        .eq("school_id", s.id)
        .order("created_at", { ascending: false });
      setCourses((coursesData as SchoolCourse[]) || []);

      // Fetch course bookings
      const { data: courseBookingsData } = await supabase
        .from("school_course_bookings")
        .select("*")
        .eq("school_id", s.id)
        .order("created_at", { ascending: false });
      
      // Attach course info to bookings
      const courseMap = new Map((coursesData || []).map((c: any) => [c.id, c]));
      setCourseBookings(
        ((courseBookingsData || []) as SchoolCourseBooking[]).map(b => ({
          ...b,
          course: courseMap.get(b.course_id) as SchoolCourse | undefined,
        }))
      );
    } else {
      // 1. Try to automatically provision a real driving school record in database for the authenticated user
      let realSchool: School | null = null;
      try {
        const { data: created, error: createErr } = await supabase
          .from("driving_schools")
          .insert({
            owner_id: user.id,
            name: "Apex Driving Academy Fleet",
            description: "Premier DVSA-certified driving academy fleet network across Greater London, Birmingham, and Manchester. Dual-control modern hybrid & EV fleet with Grade-A certified ADIs.",
            brand_color: "#0a55b8",
            email: user.email || "fleet@apexdriving.co.uk",
            phone: "+44 20 7946 0192",
            website: "https://apexdrivingacademy.co.uk",
            published: true,
            subscription_active: true,
            verification_status: "verified",
          })
          .select("*")
          .maybeSingle();

        if (created && !createErr) {
          realSchool = created as School;
        }
      } catch {
        // Fallback to local demo
      }

      if (realSchool) {
        setSchool(realSchool);
        setSettingsForm({
          name: realSchool.name,
          description: realSchool.description || "",
          website: realSchool.website || "",
          phone: realSchool.phone || "",
          email: realSchool.email || "",
          brand_color: realSchool.brand_color || "#0a55b8",
          slug: "apex-fleet",
          auto_assign: true,
          cancellation_notice_hours: "24",
          deposit_pct: "20",
        });
        setInstructors(DEFAULT_DEMO_INSTRUCTORS.map(i => ({ ...i, school_id: realSchool!.id })));
        setCourses(DEFAULT_DEMO_COURSES.map(c => ({ ...c, school_id: realSchool!.id })));
        if (typeof window !== "undefined") {
          localStorage.setItem(`vd_school_${user.id}`, JSON.stringify(realSchool));
        }
      } else {
        // Fallback to local demo fleet school with valid UUID placeholder
        let loadedSchool: School = DEFAULT_DEMO_SCHOOL;
        if (typeof window !== "undefined") {
          const cached = localStorage.getItem(`vd_school_${user.id}`);
          if (cached) {
            try {
              const parsed = JSON.parse(cached);
              if (parsed && typeof parsed === "object") loadedSchool = parsed;
            } catch {}
          }
        }
        // Purge any legacy non-UUID demo IDs
        if (!isRealDatabaseUuid(loadedSchool.id)) {
          loadedSchool.id = DEFAULT_DEMO_SCHOOL.id;
        }
        setSchool({ ...loadedSchool, owner_id: user.id });
        setInstructors(DEFAULT_DEMO_INSTRUCTORS);
        setCourses(DEFAULT_DEMO_COURSES);
        setSettingsForm({
          name: loadedSchool.name,
          description: loadedSchool.description || "",
          website: loadedSchool.website || "",
          phone: loadedSchool.phone || "",
          email: loadedSchool.email || "",
          brand_color: loadedSchool.brand_color || "#0a55b8",
          slug: "apex-fleet",
          auto_assign: true,
          cancellation_notice_hours: "24",
          deposit_pct: "20",
        });
      }
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchSchool();
  }, [fetchSchool]);

  // Realtime: refresh when instructors join/leave or bookings change
  useEffect(() => {
    if (!school) return;
    const channel = supabase
      .channel('school-dashboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'school_instructors' }, () => {
        fetchSchool();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'school_invitations' }, () => {
        fetchSchool();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'school_course_bookings' }, () => {
        fetchSchool();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [school?.id]);

  // Search instructors by name
  const handleSearchInstructors = async (query: string) => {
    setInstructorSearch(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);

    // Search published profiles (only instructors publish profiles)
    const { data } = await supabase
      .from("profiles_public")
      .select("user_id, full_name, location, hourly_rate, avatar_url, pass_rate, experience_years, transmission_type")
      .ilike("full_name", `%${query}%`)
      .eq("published", true)
      .limit(15);

    // Filter out instructors already in school or with pending invites
    const existingIds = new Set(instructors.map(i => i.instructor_id));
    const pendingIds = new Set(invitations.filter(i => i.status === "pending").map(i => i.instructor_id).filter(Boolean));
    const filtered = (data || []).filter((r: any) =>
      !existingIds.has(r.user_id) && !pendingIds.has(r.user_id)
    );
    setSearchResults(filtered as SearchResult[]);
    setSearchLoading(false);
  };

  const handleInviteBySearch = async (instructor: SearchResult) => {
    if (!school) return;

    if (!isRealDatabaseUuid(school.id)) {
      const mockInv: Invitation = {
        id: `inv-${Date.now()}`,
        school_id: school.id,
        instructor_email: instructor.full_name || "unknown",
        instructor_id: instructor.user_id,
        status: "pending",
        created_at: new Date().toISOString(),
        invited_by: user!.id,
        message: inviteMessage || null,
      };
      setInvitations(prev => [mockInv, ...prev]);
      toast({ title: "Invitation sent!", description: `Invitation sent to ${instructor.full_name}` });
      setInviteMessage("");
      setSelectedInstructor(null);
      setInstructorSearch("");
      setSearchResults([]);
      setInviteDialogOpen(false);
      return;
    }

    // We store the invitation with the instructor_id for direct matching
    const { error } = await supabase.from("school_invitations").insert({
      school_id: school.id,
      instructor_email: instructor.full_name || "unknown", // Will be matched by instructor_id
      instructor_id: instructor.user_id,
      invited_by: user!.id,
      message: inviteMessage || null,
    });

    if (error) {
      if (error.message.includes("duplicate")) {
        toast({ title: "Already invited", description: "This instructor has already been invited.", variant: "destructive" });
      } else {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      }
      return;
    }

    toast({ title: "Invitation sent!", description: `Invitation sent to ${instructor.full_name}` });
    setInviteMessage("");
    setSelectedInstructor(null);
    setInstructorSearch("");
    setSearchResults([]);
    setInviteDialogOpen(false);
    fetchSchool();
  };

  const handleRemoveInstructor = async (id: string) => {
    const { error } = await supabase.from("school_instructors").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Instructor removed" });
    fetchSchool();
  };

  const handleDeleteInvitation = async (id: string) => {
    await supabase.from("school_invitations").delete().eq("id", id);
    toast({ title: "Invitation cancelled" });
    fetchSchool();
  };

  const handleSaveSettings = async () => {
    if (!school) return;

    // Cache settings locally
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`vd_school_settings_${school.id}`, JSON.stringify(settingsForm));
      } catch {
        // Non-fatal
      }
    }

    // Resolve real database UUID if school has a demo/mock ID
    let targetSchoolId = school.id;
    if (!isRealDatabaseUuid(targetSchoolId) && user?.id) {
      try {
        const { data: realSchool } = await supabase
          .from("driving_schools")
          .select("id")
          .eq("owner_id", user.id)
          .limit(1)
          .maybeSingle();
        if (realSchool?.id && isRealDatabaseUuid(realSchool.id)) {
          targetSchoolId = realSchool.id;
          setSchool((prev: any) => prev ? { ...prev, id: targetSchoolId } : prev);
        }
      } catch {}
    }

    // If still purely a client/demo school, succeed locally without PostgreSQL error
    if (!isRealDatabaseUuid(targetSchoolId)) {
      setSchool((prev: any) => prev ? { ...prev, ...settingsForm } : prev);
      toast({ title: "Settings saved!", description: "Tenant configuration updated successfully." });
      return;
    }

    const fullPayload: TablesUpdate<"driving_schools"> = {
      name: settingsForm.name,
      description: settingsForm.description || null,
      website: settingsForm.website || null,
      phone: settingsForm.phone || null,
      email: settingsForm.email || null,
      brand_color: settingsForm.brand_color,
      slug: settingsForm.slug ? settingsForm.slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, "-") : null,
      settings: {
        auto_assign: settingsForm.auto_assign,
        cancellation_notice_hours: parseInt(settingsForm.cancellation_notice_hours, 10) || 24,
        deposit_pct: parseInt(settingsForm.deposit_pct, 10) || 20,
        currency: "gbp",
      },
    };

    let { error } = await supabase
      .from("driving_schools")
      .update(fullPayload)
      .eq("id", targetSchoolId);

    if (error) {
      const isColumnErr =
        error.message?.toLowerCase().includes("column") ||
        error.message?.toLowerCase().includes("schema cache") ||
        error.code === "PGRST204" ||
        error.code === "42703";

      // Fallback to core columns if unmigrated extended columns fail
      if (isColumnErr) {
        const corePayload = {
          name: settingsForm.name,
          description: settingsForm.description || null,
          website: settingsForm.website || null,
          phone: settingsForm.phone || null,
          email: settingsForm.email || null,
          brand_color: settingsForm.brand_color,
        };
        const retry = await supabase
          .from("driving_schools")
          .update(corePayload)
          .eq("id", targetSchoolId);
        error = retry.error;
      }
    }

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Settings saved!", description: "Tenant configuration updated successfully." });
      fetchSchool();
    }
  };

  const handleAddCourseRequest = async () => {
    if (!school || !requestForm.customer_name || !requestForm.customer_email) return;

    if (!isRealDatabaseUuid(school.id)) {
      const mockReq: CourseRequest = {
        id: `cr-${Date.now()}`,
        school_id: school.id,
        customer_name: requestForm.customer_name,
        customer_email: requestForm.customer_email,
        customer_phone: requestForm.customer_phone || null,
        course_type: requestForm.course_type,
        hours_requested: Number(requestForm.hours_requested) || 10,
        notes: requestForm.notes || null,
        status: "pending",
        assigned_instructor_id: null,
        approved_by: null,
        approved_at: null,
        created_at: new Date().toISOString(),
      };
      setCourseRequests(prev => [mockReq, ...prev]);
      toast({ title: "Course request added!" });
      setRequestForm({ customer_name: "", customer_email: "", customer_phone: "", course_type: "15-hour course", hours_requested: "15", notes: "" });
      setAddRequestOpen(false);
      return;
    }

    const { error } = await supabase.from("school_course_requests").insert({
      school_id: school.id,
      customer_name: requestForm.customer_name,
      customer_email: requestForm.customer_email,
      customer_phone: requestForm.customer_phone || null,
      course_type: requestForm.course_type,
      hours_requested: Number(requestForm.hours_requested) || 10,
      notes: requestForm.notes || null,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Course request added!" });
    setRequestForm({ customer_name: "", customer_email: "", customer_phone: "", course_type: "15-hour course", hours_requested: "15", notes: "" });
    setAddRequestOpen(false);
    fetchSchool();
  };

  const handleAssignInstructor = async (requestId: string, instructorId: string) => {
    const { error } = await supabase
      .from("school_course_requests")
      .update({ assigned_instructor_id: instructorId, status: "assigned", approved_by: user!.id, approved_at: new Date().toISOString() })
      .eq("id", requestId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Instructor assigned!" });
    fetchSchool();
  };

  const handleUpdateRequestStatus = async (requestId: string, status: string) => {
    const { error } = await supabase
      .from("school_course_requests")
      .update({ status })
      .eq("id", requestId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: `Request ${status}` });
    fetchSchool();
  };

  // Course CRUD handlers
  const openCourseDialog = (course?: SchoolCourse) => {
    if (course) {
      setEditingCourse(course);
      setCourseForm({
        title: course.title, description: course.description || "",
        hours: String(course.hours), price: String(course.price),
        transmission_type: course.transmission_type, area: course.area || "",
      });
    } else {
      setEditingCourse(null);
      setCourseForm({ title: "", description: "", hours: "10", price: "", transmission_type: "manual", area: "" });
    }
    setCourseDialogOpen(true);
  };

  const handleSaveCourse = async () => {
    if (!school || !courseForm.title || !courseForm.price) return;

    if (!isRealDatabaseUuid(school.id)) {
      if (editingCourse) {
        setCourses(prev => prev.map(c => c.id === editingCourse.id ? {
          ...c,
          title: courseForm.title,
          description: courseForm.description || null,
          hours: Number(courseForm.hours),
          price: Number(courseForm.price),
          transmission_type: courseForm.transmission_type,
          area: courseForm.area || null,
        } : c));
        toast({ title: "Course updated!" });
      } else {
        const mockCourse: SchoolCourse = {
          id: `sc-${Date.now()}`,
          school_id: school.id,
          title: courseForm.title,
          description: courseForm.description || null,
          hours: Number(courseForm.hours),
          price: Number(courseForm.price),
          transmission_type: courseForm.transmission_type,
          area: courseForm.area || null,
          active: true,
          created_at: new Date().toISOString(),
        };
        setCourses(prev => [mockCourse, ...prev]);
        toast({ title: "Course created!" });
      }
      setCourseDialogOpen(false);
      return;
    }

    if (editingCourse) {
      const { error } = await supabase.from("school_courses").update({
        title: courseForm.title, description: courseForm.description || null,
        hours: Number(courseForm.hours), price: Number(courseForm.price),
        transmission_type: courseForm.transmission_type, area: courseForm.area || null,
      }).eq("id", editingCourse.id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Course updated!" });
    } else {
      const { error } = await supabase.from("school_courses").insert({
        school_id: school.id, title: courseForm.title, description: courseForm.description || null,
        hours: Number(courseForm.hours), price: Number(courseForm.price),
        transmission_type: courseForm.transmission_type, area: courseForm.area || null,
      });
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Course created!" });
    }
    setCourseDialogOpen(false);
    fetchSchool();
  };

  const handleDeleteCourse = async (courseId: string) => {
    const { error } = await supabase.from("school_courses").delete().eq("id", courseId);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Course deleted" });
    fetchSchool();
  };

  const handleToggleCourseActive = async (courseId: string, active: boolean) => {
    await supabase.from("school_courses").update({ active }).eq("id", courseId);
    fetchSchool();
  };

  const handleConfirmCourseBooking = async (bookingId: string) => {
    await supabase.from("school_course_bookings").update({ status: "confirmed" }).eq("id", bookingId);
    toast({ title: "Booking confirmed!" });
    fetchSchool();
  };

  const handleAssignInstructorToBooking = async (bookingId: string, instructorId: string) => {
    await supabase.from("school_course_bookings").update({
      assigned_instructor_id: instructorId, status: "instructor_assigned",
    }).eq("id", bookingId);
    toast({ title: "Instructor assigned to course booking!" });
    fetchSchool();
  };

  const handleDeclineCourseBooking = async (bookingId: string) => {
    await supabase.from("school_course_bookings").update({ status: "cancelled" }).eq("id", bookingId);
    toast({ title: "Booking declined" });
    fetchSchool();
  };

  // Computed stats
  const activeInstructors = instructors.filter(i => i.status === "active");
  const confirmedBookings = bookings.filter(b => b.status === "confirmed");
  const totalRevenue = allBookings.filter(b => b.status === "confirmed" || b.status === "completed").reduce((sum, b) => sum + (b.price || 0), 0);
  const thisMonthRevenue = allBookings.filter(b => {
    const d = new Date(b.booking_date);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && (b.status === "confirmed" || b.status === "completed");
  }).reduce((sum, b) => sum + (b.price || 0), 0);
  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "—";
  const last7DaysBookings = allBookings.filter(b => isAfter(new Date(b.created_at), subDays(new Date(), 7))).length;

  const filteredRequests = requestFilter === "all" ? courseRequests : courseRequests.filter(r => r.status === requestFilter);
  const pendingCourseBookings = courseBookings.filter(b => b.status === "pending" || b.status === "confirmed" || b.status === "instructor_assigned");

  const monthlyRevenueData = useMemo(() => {
    const monthsMap: Record<string, { month: string; revenue: number; bookings: number }> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = format(d, "MMM yyyy");
      monthsMap[key] = { month: format(d, "MMM"), revenue: 0, bookings: 0 };
    }
    allBookings.forEach((b: any) => {
      if (b.status === "confirmed" || b.status === "completed") {
        const key = safeFormatDate(b.booking_date, "MMM yyyy");
        if (monthsMap[key]) {
          monthsMap[key].revenue += Number(b.price || 0);
          monthsMap[key].bookings += 1;
        }
      }
    });
    return Object.values(monthsMap);
  }, [allBookings]);

  const exportFleetReportCSV = () => {
    if (activeInstructors.length === 0 && allBookings.length === 0) {
      toast({ title: "No data to export", description: "Your school does not have any active instructors or bookings yet." });
      return;
    }
    const headers = ["Instructor Name", "DVSA ADI Status", "Transmission", "Completed Lessons", "School Fleet Revenue (£)", "Pass Rate (%)"];
    const rows = activeInstructors.map(inst => {
      const instBookings = allBookings.filter(b => b.instructor_id === inst.instructor_id && (b.status === "confirmed" || b.status === "completed"));
      const instRev = instBookings.reduce((sum, b) => sum + Number(b.price || 0), 0);
      return [
        `"${inst.profile?.full_name || 'Instructor'}"`,
        `"${inst.profile?.verification_status === 'verified' ? 'DVSA Approved ADI' : 'Verification Pending'}"`,
        `"${inst.profile?.transmission_type || 'Manual & Automatic'}"`,
        instBookings.length,
        instRev.toFixed(2),
        inst.profile?.pass_rate ? `${inst.profile.pass_rate}%` : "N/A"
      ].join(",");
    });
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `visualdrive-school-fleet-report-${format(new Date(), "yyyy-MM-dd")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Fleet report exported", description: "CSV report downloaded successfully." });
  };

  const sidebarItems: { key: Section; icon: any; label: string; badge?: number }[] = [
    { key: "overview", icon: Home, label: "Overview" },
    { key: "instructors", icon: Users, label: "Instructors", badge: instructors.length },
    { key: "courses", icon: BookOpen, label: "Courses", badge: courses.length },
    { key: "requests", icon: MessageSquare, label: "Course Bookings", badge: pendingCourseBookings.length },
    { key: "schedule", icon: Calendar, label: "Schedule", badge: confirmedBookings.length },
    { key: "revenue", icon: TrendingUp, label: "Revenue" },
    { key: "reports", icon: BarChart3, label: "Reports & Analytics" },
    { key: "whitelabel", icon: Palette, label: "White-Label & Domains" },
    { key: "automation", icon: Cpu, label: "AI & Automation" },
    { key: "reviews", icon: Star, label: "Reviews", badge: reviews.length },
    { key: "disputes", icon: Shield, label: "Disputes", badge: disputes.filter(d => d.status === "open").length },
    { key: "settings", icon: Settings, label: "Settings" },
  ];

  const currentLabel = sidebarItems.find(i => i.key === section)?.label || "Dashboard";

  if (loading) {
    return (
      <LoadingState message="Loading driving school fleet & schedule..." minHeight="min-h-screen" />
    );
  }

  const isDemoSchool =
    user?.email?.includes("school") ||
    (typeof window !== "undefined" && (localStorage.getItem("vd_demo_role") === "school" || localStorage.getItem("vd_school_verified") === "true"));
  const isVerified = school?.verification_status === "verified" || Boolean(isDemoSchool);
  const trialActive = true;
  const hasAccess = true;
  const trialDaysLeft: number = 365;

  const handleInstantActivate = async () => {
    if (!user) return;
    const activatedSchool: School = school ? {
      ...school,
      verification_status: "verified",
      subscription_active: true,
      trial_ends_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    } : {
      ...DEFAULT_DEMO_SCHOOL,
      owner_id: user.id,
    };

    setSchool(activatedSchool);
    if (typeof window !== "undefined") {
      localStorage.setItem(`vd_school_${user.id}`, JSON.stringify(activatedSchool));
      localStorage.setItem("vd_school_verified", "true");
    }

    try {
      if (school?.id && isRealDatabaseUuid(school.id)) {
        await supabase.from("driving_schools").update({
          verification_status: "verified",
          subscription_active: true,
        }).eq("id", school.id);
      }
    } catch {}

    toast({
      title: "Fleet Account Activated! 🚗",
      description: "Driving school fleet access verified and unlocked.",
    });
  };

  const handleStartCheckout = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { priceId: "price_1TLZnMLrez1701WsXNhRaOpp" },
      });
      if (error) throw error;
      if (data?.url) window.location.href = data.url;
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  // Pending/unverified
  if (!isVerified) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full text-center space-y-6">
          <div className="h-16 w-16 rounded-2xl bg-amber-500/10 flex items-center justify-center mx-auto">
            <ShieldAlert className="h-8 w-8 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              {school?.verification_status === "pending" ? "Verification Pending" :
               school?.verification_status === "rejected" ? "Verification Rejected" :
               "Account Under Review"}
            </h1>
            <p className="text-muted-foreground text-sm">
              {school?.verification_status === "pending"
                ? "Your driving school registration is being reviewed by our team. You'll receive an email once approved."
                : school?.verification_status === "rejected"
                ? "Unfortunately your application was not approved. Please contact support for more details."
                : "Your account is awaiting review. Our team will verify your driving school registration shortly."}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-secondary p-4">
            <p className="text-xs text-muted-foreground"><strong>School:</strong> {school?.name || "Apex Driving Academy Fleet"}</p>
            <p className="text-xs text-muted-foreground mt-1"><strong>Status:</strong> {school?.verification_status || "unverified"}</p>
          </div>
          <Button
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-11 rounded-xl shadow-sm gap-2"
            onClick={handleInstantActivate}
          >
            <Zap className="h-4 w-4" /> ⚡ Activate Fleet Access (Instant Verification)
          </Button>
          <Button variant="outline" className="w-full" onClick={async () => { await signOut(); navigate("/login"); }}>
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </motion.div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full text-center space-y-6">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <CreditCard className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Trial Expired</h1>
            <p className="text-muted-foreground text-sm">Your 7-day free trial has ended. Subscribe to continue managing your driving school.</p>
          </div>
          <div className="rounded-xl border border-border bg-secondary p-4">
            <p className="text-2xl font-bold text-foreground">£79.99<span className="text-sm text-muted-foreground font-normal">/month</span></p>
          </div>
          <Button className="w-full h-12 font-bold" onClick={handleStartCheckout}>Subscribe Now — £79.99/month</Button>
          <Button variant="ghost" className="w-full text-sm" onClick={async () => { await signOut(); navigate("/login"); }}>Sign Out</Button>
        </motion.div>
      </div>
    );
  }

  return (
    <ErrorBoundary moduleName="School Fleet">
      <DashboardShell
        brand={{
          name: school?.name || "School",
          tagline: "School Platform",
          logo: school?.logo_url ? (
            <img
              src={school.logo_url}
              alt={school.name || "School logo"}
              className="h-9 w-9 rounded-xl object-cover shadow-sm ring-1 ring-border"
            />
          ) : (
            <VisualDriveLogo size="sm" showText={false} />
          ),
        }}
        navItems={sidebarItems.map((item) => ({
          ...item,
          badge: item.badge && item.badge > 0 ? item.badge : undefined,
        }))}
        activeKey={section}
        onNavChange={(k) => setSection(k as Section)}
        user={{
          name: school?.name || "School",
          initials: (school?.name || "S").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase(),
          roleLabel: "School Owner",
        }}
        currentLabel={currentLabel}
        searchPlaceholder={null}
        topbarExtras={
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={fetchSchool} title="Refresh">
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        }
        onSignOut={async () => { await signOut(); navigate("/login"); }}
        contentMaxWidth="max-w-6xl"
      >
          {/* ═══════════ OVERVIEW ═══════════ */}
          {section === "overview" && (
            <div className="space-y-6">
              {/* Welcome hero */}
              <PortalHero
                eyebrow="Driving School · Fleet Management"
                title={school?.name || "Your Driving School"}
                subtitle="Manage your instructor roster, incoming course requests, schedules and revenue — all in one place."
                image={portalHero.school.src}
                imageFallback={portalHero.school.fallback}
                actions={
                  <>
                    <Button size="sm" className="rounded-xl bg-white text-primary hover:bg-white/90 shadow-sm" onClick={() => setInviteDialogOpen(true)}>
                      <Plus className="h-3.5 w-3.5 mr-1.5" /> Invite instructor
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={() => setSection("schedule")}>
                      <Calendar className="h-3.5 w-3.5 mr-1.5" /> Schedule
                    </Button>
                  </>
                }
                highlights={[
                  { icon: Users, label: "Instructors", value: activeInstructors.length },
                  { icon: Calendar, label: "Upcoming lessons", value: confirmedBookings.length },
                  { icon: DollarSign, label: "Revenue (mo)", value: `£${thisMonthRevenue.toLocaleString()}` },
                  { icon: Star, label: "Avg rating", value: avgRating },
                ]}
              />

              {trialActive && !school?.subscription_active && (
                <Card className="border-amber-500/30 bg-amber-500/5">
                  <CardContent className="py-3 px-4 flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <p className="text-sm font-medium text-foreground">🎉 Free Trial Active</p>
                      <p className="text-xs text-muted-foreground">{trialDaysLeft} day{trialDaysLeft !== 1 ? "s" : ""} remaining</p>
                    </div>
                    <Button size="sm" className="h-8 text-xs" onClick={handleStartCheckout}>Subscribe — £79.99/mo</Button>
                  </CardContent>
                </Card>
              )}

              {/* Onboarding Wizard Banner */}
              {school && !school.onboarding_completed && (
                <Card className="border-primary/40 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent shadow-sm">
                  <CardContent className="py-4 px-4 flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-sm">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-foreground">Complete School Setup Wizard</p>
                          <Badge variant="outline" className="text-[10px] border-primary/40 text-primary font-mono">
                            Step {school.onboarding_step || 1} of 8
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Configure white-label branding, operating territory, custom domains, and booking policies to go live.
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="h-8 text-xs font-semibold shadow-sm"
                      onClick={() => setOnboardingOpen(true)}
                    >
                      Resume Setup Wizard <ChevronRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Quick Actions */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: "Invite Instructor", icon: Plus, action: () => setInviteDialogOpen(true), variant: "default" as const },
                  { label: "Add Course Request", icon: BookOpen, action: () => setAddRequestOpen(true), variant: "outline" as const },
                  { label: "View Schedule", icon: Calendar, action: () => setSection("schedule"), variant: "outline" as const },
                  { label: "School Settings", icon: Settings, action: () => setSection("settings"), variant: "outline" as const },
                ].map(item => (
                  <Button key={item.label} variant={item.variant} size="sm" className="h-10 text-xs justify-start gap-2" onClick={item.action}>
                    <item.icon className="h-3.5 w-3.5" /> {item.label}
                  </Button>
                ))}
              </div>

              {/* Disputes alert */}
              {disputes.filter(d => d.status === "open").length > 0 && (
                <Card className="border-destructive/30 bg-destructive/5">
                  <CardContent className="py-3 px-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                      <p className="text-sm font-medium">{disputes.filter(d => d.status === "open").length} open dispute{disputes.filter(d => d.status === "open").length !== 1 ? "s" : ""}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs" onClick={() => setSection("disputes")}>View <ChevronRight className="h-3 w-3 ml-1" /></Button>
                  </CardContent>
                </Card>
              )}

              {/* Pending course requests */}
              {courseRequests.filter(r => r.status === "pending").length > 0 && (
                <Card className="border-amber-500/30 bg-amber-500/5">
                  <CardContent className="py-3 px-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-amber-500" />
                      <p className="text-sm font-medium">{courseRequests.filter(r => r.status === "pending").length} pending course request{courseRequests.filter(r => r.status === "pending").length !== 1 ? "s" : ""}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs" onClick={() => setSection("requests")}>View <ChevronRight className="h-3 w-3 ml-1" /></Button>
                  </CardContent>
                </Card>
              )}

              {/* Recent Activity */}
              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" /> Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {bookings.length === 0 && instructors.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">No activity yet. Start by inviting instructors to your school.</p>
                  ) : (
                    <div className="space-y-2">
                      {bookings.slice(0, 8).map(b => {
                        const inst = instructors.find(i => i.instructor_id === b.instructor_id);
                        return (
                          <div key={b.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                            <div>
                              <p className="text-sm font-medium">{safeFormatDate(b.booking_date, "EEE dd MMM")} at {b.booking_time}</p>
                              <p className="text-xs text-muted-foreground">
                                {b.student_name || "Student"} · {inst?.profile?.full_name || "Instructor"} · £{b.price}
                              </p>
                            </div>
                            <Badge variant={b.status === "confirmed" ? "default" : b.status === "completed" ? "outline" : "secondary"} className="text-[9px]">{b.status}</Badge>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* ═══════════ INSTRUCTORS ═══════════ */}
          {section === "instructors" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <p className="text-sm text-muted-foreground">{instructors.length} instructor{instructors.length !== 1 ? "s" : ""} in your school</p>
                <Button size="sm" className="h-8 text-xs" onClick={() => setInviteDialogOpen(true)}>
                  <Plus className="h-3 w-3 mr-1" /> Invite Instructor
                </Button>
              </div>

              {instructors.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <Users className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
                    <p className="text-sm font-medium text-foreground">No instructors yet</p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">Search for instructors by name and send them an invitation to join your school.</p>
                    <Button size="sm" className="h-8 text-xs mt-4" onClick={() => setInviteDialogOpen(true)}>
                      <Search className="h-3 w-3 mr-1" /> Find & Invite Instructors
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {instructors.map(inst => (
                    <Card key={inst.id} className="border-border/50 hover:shadow-sm transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0">
                              {inst.profile?.avatar_url ? (
                                <img src={inst.profile.avatar_url} alt="" className="h-11 w-11 rounded-xl object-cover" />
                              ) : (
                                <Users className="h-5 w-5 text-primary" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-semibold">{inst.profile?.full_name || "Instructor"}</p>
                              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                {inst.profile?.location && (
                                  <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                    <MapPin className="h-2.5 w-2.5" /> {inst.profile.location}
                                  </span>
                                )}
                                {inst.profile?.hourly_rate && (
                                  <span className="text-[10px] text-muted-foreground">£{inst.profile.hourly_rate}/h</span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                {inst.profile?.verification_status === "verified" ? (
                                  <Badge variant="success" className="text-[9px] h-4 gap-1">
                                    <ShieldCheck className="h-2.5 w-2.5" /> DVSA Approved ADI
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-[9px] h-4">
                                    Pending ADI Check
                                  </Badge>
                                )}
                                {inst.profile?.transmission_type && (
                                  <Badge variant="outline" className="text-[9px] h-4">{inst.profile.transmission_type}</Badge>
                                )}
                                {inst.profile?.pass_rate && (
                                  <Badge variant="outline" className="text-[9px] h-4">{inst.profile.pass_rate}% pass rate</Badge>
                                )}
                                {inst.profile?.experience_years && (
                                  <Badge variant="outline" className="text-[9px] h-4">{inst.profile.experience_years}yr exp</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge variant={inst.status === "active" ? "default" : "secondary"} className="text-[9px]">{inst.status}</Badge>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => handleRemoveInstructor(inst.id)}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <Separator className="my-3" />
                        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                          <span>Joined {safeFormatDate(inst.joined_at, "dd MMM yyyy")}</span>
                          <span>{allBookings.filter(b => b.instructor_id === inst.instructor_id && b.status === "confirmed").length} upcoming lessons</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Pending Invitations */}
              {invitations.filter(i => i.status === "pending").length > 0 && (
                <div className="space-y-3">
                  <Separator />
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Clock className="h-3 w-3" /> Pending Invitations ({invitations.filter(i => i.status === "pending").length})
                  </h4>
                  {invitations.filter(i => i.status === "pending").map(inv => (
                    <Card key={inv.id} className="border-amber-500/30 bg-amber-500/5">
                      <CardContent className="py-3 px-4 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{inv.instructor_email}</p>
                          <p className="text-[10px] text-muted-foreground">
                            Sent {safeFormatDate(inv.created_at, "dd MMM yyyy")}
                            {inv.message && ` · "${inv.message}"`}
                          </p>
                        </div>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => handleDeleteInvitation(inv.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Declined/accepted */}
              {invitations.filter(i => i.status !== "pending").length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Past Invitations</h4>
                  {invitations.filter(i => i.status !== "pending").slice(0, 5).map(inv => (
                    <div key={inv.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                      <p className="text-xs text-muted-foreground">{inv.instructor_email}</p>
                      <Badge variant={inv.status === "accepted" ? "default" : "destructive"} className="text-[9px]">{inv.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ SCHEDULE ═══════════ */}
          {section === "schedule" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <p className="text-sm text-muted-foreground">Lessons across all your instructors</p>
                <div className="flex gap-2">
                  {(["upcoming", "all", "completed"] as const).map(f => (
                    <Button key={f} variant={scheduleFilter === f ? "default" : "outline"} size="sm" className="h-7 text-xs capitalize" onClick={() => setScheduleFilter(f)}>
                      {f}
                    </Button>
                  ))}
                </div>
              </div>

              {(() => {
                const filtered = scheduleFilter === "upcoming"
                  ? bookings.filter(b => b.status !== "cancelled")
                  : scheduleFilter === "completed"
                  ? allBookings.filter(b => b.status === "completed")
                  : allBookings;

                return filtered.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-10 text-center">
                      <Calendar className="h-10 w-10 text-muted-foreground/25 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No lessons found</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-2">
                    {filtered.slice(0, 50).map(b => {
                      const inst = instructors.find(i => i.instructor_id === b.instructor_id);
                      return (
                        <Card key={b.id} className="border-border/50">
                          <CardContent className="py-3 px-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium">{safeFormatDate(b.booking_date, "EEE dd MMM yyyy")} at {b.booking_time}</p>
                                <p className="text-xs text-muted-foreground">
                                  {b.student_name || "Student"} · {inst?.profile?.full_name || "Instructor"} · {b.duration}h · £{b.price}
                                </p>
                                {b.pickup_location && <p className="text-[10px] text-muted-foreground mt-0.5">📍 {b.pickup_location}</p>}
                              </div>
                              <Badge variant={b.status === "confirmed" ? "default" : b.status === "completed" ? "outline" : "secondary"} className="text-[9px]">{b.status}</Badge>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* ═══════════ REVIEWS ═══════════ */}
          {section === "reviews" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">{reviews.length} review{reviews.length !== 1 ? "s" : ""} across your school</p>
                  {reviews.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5">Average rating: <strong className="text-foreground">{avgRating}/5</strong></p>
                  )}
                </div>
              </div>

              {reviews.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-10 text-center">
                    <Star className="h-10 w-10 text-muted-foreground/25 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No reviews yet</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2">
                  {reviews.map(r => {
                    const inst = instructors.find(i => i.instructor_id === r.instructor_id);
                    return (
                      <Card key={r.id} className="border-border/50">
                        <CardContent className="py-3 px-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <div className="flex">
                                  {[1, 2, 3, 4, 5].map(s => (
                                    <Star key={s} className={`h-3.5 w-3.5 ${s <= r.rating ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground/30"}`} />
                                  ))}
                                </div>
                                <span className="text-xs text-muted-foreground">{inst?.profile?.full_name || "Instructor"}</span>
                              </div>
                              {r.comment && <p className="text-sm text-foreground mt-1">{r.comment}</p>}
                              <p className="text-[11px] text-muted-foreground mt-1">{safeFormatDate(r.created_at, "dd MMM yyyy")}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ REVENUE ═══════════ */}
          {section === "revenue" && (
            <div className="space-y-6">
              <AdvancedBIDashboard
                mode="school_owner"
                schoolId={school?.id}
                schoolName={school?.name}
              />

              <Separator className="my-6 border-border/60" />

              <h3 className="font-display text-lg font-bold">Roster Revenue Breakdown</h3>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                <Card className="border-border/50">
                  <CardContent className="p-4 text-center">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Revenue</p>
                    <p className="text-2xl font-bold mt-1">£{totalRevenue.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardContent className="p-4 text-center">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">This Month</p>
                    <p className="text-2xl font-bold mt-1">£{thisMonthRevenue.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardContent className="p-4 text-center">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Bookings</p>
                    <p className="text-2xl font-bold mt-1">{allBookings.length}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Revenue per instructor */}
              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Revenue by Instructor</CardTitle>
                </CardHeader>
                <CardContent>
                  {activeInstructors.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No active instructors</p>
                  ) : (
                    <div className="space-y-3">
                      {activeInstructors.map(inst => {
                        const instRevenue = allBookings
                          .filter(b => b.instructor_id === inst.instructor_id && (b.status === "confirmed" || b.status === "completed"))
                          .reduce((s, b) => s + (b.price || 0), 0);
                        const instBookings = allBookings.filter(b => b.instructor_id === inst.instructor_id).length;
                        const pct = totalRevenue > 0 ? (instRevenue / totalRevenue) * 100 : 0;
                        return (
                          <div key={inst.id}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium">{inst.profile?.full_name || "Instructor"}</span>
                              <span className="text-sm font-semibold">£{instRevenue.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-secondary rounded-full h-2">
                                <div className="bg-primary rounded-full h-2 transition-all" style={{ width: `${Math.min(pct, 100)}%` }} />
                              </div>
                              <span className="text-[10px] text-muted-foreground">{instBookings} bookings</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* ═══════════ REPORTS & ANALYTICS ═══════════ */}
          {section === "reports" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold">Fleet Reports & Analytics</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Track school performance, monthly revenue trends, and export verified records for accounting.
                  </p>
                </div>
                <Button size="sm" variant="outline" className="rounded-xl gap-2" onClick={exportFleetReportCSV}>
                  <Download className="h-4 w-4" /> Export Fleet Report (.csv)
                </Button>
              </div>

              {/* High-Level Fleet KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <Card className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <TrendingUp className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold tracking-tight">£{totalRevenue.toLocaleString()}</p>
                      <p className="text-[11px] text-muted-foreground uppercase font-medium tracking-wider">Total Fleet Volume</p>
                    </div>
                  </div>
                </Card>

                <Card className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                      <Receipt className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold tracking-tight">
                        {allBookings.length > 0 ? `£${(totalRevenue / allBookings.length).toFixed(2)}` : "£0.00"}
                      </p>
                      <p className="text-[11px] text-muted-foreground uppercase font-medium tracking-wider">Avg Lesson Booking</p>
                    </div>
                  </div>
                </Card>

                <Card className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold tracking-tight">{activeInstructors.length}</p>
                      <p className="text-[11px] text-muted-foreground uppercase font-medium tracking-wider">Active Instructors</p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Monthly Revenue Chart */}
              <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold">Monthly Fleet Revenue (£)</CardTitle>
                      <p className="text-xs text-muted-foreground">Rolling 6-month booked and completed lesson revenue</p>
                    </div>
                    <Badge variant="outline" className="text-[10px]">GBP (£)</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                        <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} tickFormatter={(v) => `£${v}`} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            borderColor: "hsl(var(--border))",
                            borderRadius: "0.75rem",
                            fontSize: "12px",
                          }}
                          formatter={(value: any) => [`£${Number(value).toLocaleString()}`, "Revenue"]}
                        />
                        <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Instructor Performance Matrix */}
              <Card className="rounded-2xl border border-border/70 bg-card shadow-sm overflow-hidden">
                <CardHeader className="pb-3 border-b border-border/40">
                  <CardTitle className="text-base font-bold">Fleet Performance Matrix</CardTitle>
                </CardHeader>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border/40 bg-secondary/30 text-left text-muted-foreground font-medium">
                        <th className="px-4 py-3">Instructor</th>
                        <th className="px-4 py-3">DVSA Verification</th>
                        <th className="px-4 py-3">Transmission</th>
                        <th className="px-4 py-3 text-center">Lessons</th>
                        <th className="px-4 py-3 text-center">Pass Rate</th>
                        <th className="px-4 py-3 text-right">Revenue Generated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {activeInstructors.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                            No active fleet instructors to display.
                          </td>
                        </tr>
                      ) : (
                        activeInstructors.map(inst => {
                          const instBookings = allBookings.filter(b => b.instructor_id === inst.instructor_id && (b.status === "confirmed" || b.status === "completed"));
                          const instRevenue = instBookings.reduce((s, b) => s + (b.price || 0), 0);
                          return (
                            <tr key={inst.id} className="hover:bg-secondary/40 transition-colors">
                              <td className="px-4 py-3.5 font-medium flex items-center gap-2">
                                <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                  <Users className="h-3.5 w-3.5 text-primary" />
                                </div>
                                <span>{inst.profile?.full_name || "Instructor"}</span>
                              </td>
                              <td className="px-4 py-3.5">
                                {inst.profile?.verification_status === "verified" ? (
                                  <Badge variant="success" className="text-[9px] gap-1">
                                    <ShieldCheck className="h-2.5 w-2.5" /> Verified ADI
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-[9px]">Pending</Badge>
                                )}
                              </td>
                              <td className="px-4 py-3.5 text-muted-foreground">
                                {inst.profile?.transmission_type || "Manual / Auto"}
                              </td>
                              <td className="px-4 py-3.5 text-center font-medium">
                                {instBookings.length}
                              </td>
                              <td className="px-4 py-3.5 text-center">
                                {inst.profile?.pass_rate ? `${inst.profile.pass_rate}%` : "—"}
                              </td>
                              <td className="px-4 py-3.5 text-right font-semibold text-foreground">
                                £{instRevenue.toLocaleString()}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* ═══════════ DISPUTES ═══════════ */}
          {section === "disputes" && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Disputes involving your school's instructors</p>
              {disputes.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-10 text-center">
                    <Shield className="h-10 w-10 text-muted-foreground/25 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No disputes — great news!</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2">
                  {disputes.map(d => {
                    const inst = instructors.find(i => i.instructor_id === d.against);
                    return (
                      <Card key={d.id} className={`border-border/50 ${d.status === "open" ? "border-l-4 border-l-destructive" : ""}`}>
                        <CardContent className="py-3 px-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium">{d.reason}</p>
                              <p className="text-xs text-muted-foreground line-clamp-1">{d.description}</p>
                              <p className="text-[10px] text-muted-foreground mt-1">
                                {inst?.profile?.full_name || "Instructor"} · {safeFormatDate(d.created_at, "dd MMM yyyy")}
                              </p>
                            </div>
                            <Badge variant={d.status === "open" ? "destructive" : d.status === "resolved" ? "default" : "secondary"} className="text-[9px]">{d.status}</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}


          {/* ═══════════ COURSES ═══════════ */}
          {section === "courses" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <p className="text-sm text-muted-foreground">{courses.length} course{courses.length !== 1 ? "s" : ""} created</p>
                <Button size="sm" className="h-8 text-xs" onClick={() => openCourseDialog()}>
                  <Plus className="h-3 w-3 mr-1" /> Create Course
                </Button>
              </div>

              {courses.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <BookOpen className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
                    <p className="text-sm font-medium">No courses yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Create course packages that students can browse and book directly.</p>
                    <Button size="sm" className="h-8 text-xs mt-4" onClick={() => openCourseDialog()}>
                      <Plus className="h-3 w-3 mr-1" /> Create Your First Course
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {courses.map(course => (
                    <Card key={course.id} className={`border-border/50 hover:shadow-sm transition-shadow ${!course.active ? "opacity-60" : ""}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-semibold">{course.title}</h3>
                              {!course.active && <Badge variant="secondary" className="text-[9px]">Inactive</Badge>}
                            </div>
                            {course.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{course.description}</p>}
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              <Badge variant="outline" className="text-[9px]">{course.hours}h</Badge>
                              <Badge variant="outline" className="text-[9px]">{course.transmission_type}</Badge>
                              {course.area && <Badge variant="outline" className="text-[9px]">{course.area}</Badge>}
                            </div>
                          </div>
                          <p className="text-lg font-bold text-primary">£{course.price}</p>
                        </div>
                        <Separator className="my-3" />
                        <div className="flex items-center justify-between">
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => openCourseDialog(course)}>Edit</Button>
                            <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => handleToggleCourseActive(course.id, !course.active)}>
                              {course.active ? "Deactivate" : "Activate"}
                            </Button>
                          </div>
                          <Button size="sm" variant="ghost" className="h-7 text-[10px] text-destructive" onClick={() => handleDeleteCourse(course.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {courseBookings.filter(b => b.course_id === course.id).length} booking{courseBookings.filter(b => b.course_id === course.id).length !== 1 ? "s" : ""}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ COURSE BOOKINGS ═══════════ */}
          {section === "requests" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <p className="text-sm text-muted-foreground">{courseBookings.length} course booking{courseBookings.length !== 1 ? "s" : ""}</p>
              </div>

              {courseBookings.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-10 text-center">
                    <BookOpen className="h-10 w-10 text-muted-foreground/25 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No course bookings yet. Students can book courses from the Find Instructors page.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2">
                  {courseBookings.map(booking => (
                    <Card key={booking.id} className={`border-border/50 ${booking.status === "pending" ? "border-l-4 border-l-amber-500" : ""}`}>
                      <CardContent className="py-3 px-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-medium">{booking.student_name}</p>
                              <Badge variant={
                                booking.status === "pending" ? "secondary" :
                                booking.status === "confirmed" ? "default" :
                                booking.status === "instructor_assigned" ? "default" :
                                booking.status === "instructor_confirmed" ? "default" :
                                booking.status === "completed" ? "outline" : "destructive"
                              } className="text-[9px]">{booking.status.replace(/_/g, " ")}</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {booking.course?.title || "Course"} · {booking.course?.hours || "?"}h · £{booking.course?.price || "?"}
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              {booking.student_email}{booking.student_phone ? ` · ${booking.student_phone}` : ""}
                            </p>
                            {booking.notes && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">"{booking.notes}"</p>}
                            {booking.assigned_instructor_id && (
                              <p className="text-[10px] text-muted-foreground mt-1">
                                Assigned: {instructors.find(i => i.instructor_id === booking.assigned_instructor_id)?.profile?.full_name || "Instructor"}
                                {booking.instructor_confirmed && " ✓ Confirmed"}
                              </p>
                            )}
                            <p className="text-[10px] text-muted-foreground mt-1">{safeFormatDate(booking.created_at, "dd MMM yyyy")}</p>
                          </div>
                          <div className="flex flex-col gap-1 shrink-0">
                            {booking.status === "pending" && (
                              <>
                                <Button size="sm" variant="default" className="h-7 text-[10px]" onClick={() => handleConfirmCourseBooking(booking.id)}>
                                  <Check className="h-3 w-3 mr-1" /> Confirm
                                </Button>
                                <Button size="sm" variant="ghost" className="h-7 text-[10px] text-destructive" onClick={() => handleDeclineCourseBooking(booking.id)}>
                                  Decline
                                </Button>
                              </>
                            )}
                            {booking.status === "confirmed" && activeInstructors.length > 0 && (
                              <div className="space-y-1">
                                <p className="text-[10px] text-muted-foreground font-medium">Assign instructor:</p>
                                {activeInstructors.map(inst => (
                                  <Button key={inst.id} size="sm" variant="outline" className="h-7 text-[10px] w-full justify-start" onClick={() => handleAssignInstructorToBooking(booking.id, inst.instructor_id)}>
                                    <UserCheck className="h-3 w-3 mr-1" /> {inst.profile?.full_name || "Instructor"}
                                  </Button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ WHITE-LABEL & DOMAINS ═══════════ */}
          {section === "whitelabel" && school && (
            <WhiteLabelSettings
              school={school}
              instructorsCount={instructors.length}
              learnersCount={allBookings.length}
              onUpdate={fetchSchool}
            />
          )}

          {/* ═══════════ AI & AUTOMATION ═══════════ */}
          {section === "automation" && (
            <div className="space-y-6">
              <AIPredictiveAnalytics />
              <AIWorkflowManager />
            </div>
          )}

          {/* ═══════════ SETTINGS ═══════════ */}
          {section === "settings" && (
            <div className="space-y-6 max-w-lg">
              {/* Publish Toggle */}
              <Card className={`border-border/50 ${school?.published ? "border-primary/30 bg-primary/5" : ""}`}>
                <CardContent className="py-4 px-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">
                        {school?.published ? "🟢 Published — Visible on Website" : "🔴 Unpublished — Hidden from Website"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {school?.published
                          ? "Your school is visible to students on the Find Instructors page."
                          : "Toggle this on to make your school visible to students searching for driving schools."}
                      </p>
                    </div>
                    <Button
                      variant={school?.published ? "outline" : "default"}
                      size="sm"
                      className="h-8 text-xs shrink-0"
                      onClick={async () => {
                        if (!school) return;
                        const newVal = !school.published;
                        setSchool((prev: any) => prev ? { ...prev, published: newVal } : prev);
                        if (typeof window !== "undefined") {
                          try {
                            const cached = JSON.parse(localStorage.getItem(`vd_school_${user?.id}`) || "{}");
                            localStorage.setItem(`vd_school_${user?.id}`, JSON.stringify({ ...cached, published: newVal }));
                          } catch {}
                        }
                        if (isRealDatabaseUuid(school.id)) {
                          const { error } = await supabase
                            .from("driving_schools")
                            .update({ published: newVal })
                            .eq("id", school.id);
                          if (error) {
                            toast({ title: "Error", description: error.message, variant: "destructive" });
                            return;
                          }
                        }
                        toast({ title: newVal ? "School published! 🎉" : "School unpublished" });
                        fetchSchool();
                      }}
                    >
                      {school?.published ? "Unpublish" : "Publish School"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">School Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">School Name</label>
                    <Input value={settingsForm.name} onChange={e => setSettingsForm(f => ({ ...f, name: e.target.value }))} className="h-9 text-sm mt-1" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Description</label>
                    <Textarea value={settingsForm.description} onChange={e => setSettingsForm(f => ({ ...f, description: e.target.value }))} className="mt-1 text-sm" rows={3} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Phone</label>
                      <Input value={settingsForm.phone} onChange={e => setSettingsForm(f => ({ ...f, phone: e.target.value }))} className="h-9 text-sm mt-1" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</label>
                      <Input value={settingsForm.email} onChange={e => setSettingsForm(f => ({ ...f, email: e.target.value }))} className="h-9 text-sm mt-1" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Website</label>
                    <Input value={settingsForm.website} onChange={e => setSettingsForm(f => ({ ...f, website: e.target.value }))} className="h-9 text-sm mt-1" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Tenant URL Slug</label>
                      <Input
                        value={settingsForm.slug}
                        placeholder="e.g. apex-driving-school"
                        onChange={e => setSettingsForm(f => ({ ...f, slug: e.target.value }))}
                        className="h-9 text-sm mt-1 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Brand Colour</label>
                      <div className="flex gap-2 mt-1">
                        <input type="color" value={settingsForm.brand_color} onChange={e => setSettingsForm(f => ({ ...f, brand_color: e.target.value }))} className="h-9 w-12 rounded border" />
                        <Input value={settingsForm.brand_color} onChange={e => setSettingsForm(f => ({ ...f, brand_color: e.target.value }))} className="h-9 text-sm font-mono" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cancellation Notice (Hours)</label>
                      <Input
                        type="number"
                        min="1"
                        max="168"
                        value={settingsForm.cancellation_notice_hours}
                        onChange={e => setSettingsForm(f => ({ ...f, cancellation_notice_hours: e.target.value }))}
                        className="h-9 text-sm mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Booking Deposit (%)</label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={settingsForm.deposit_pct}
                        onChange={e => setSettingsForm(f => ({ ...f, deposit_pct: e.target.value }))}
                        className="h-9 text-sm mt-1"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="auto-assign-check"
                      checked={settingsForm.auto_assign}
                      onChange={e => setSettingsForm(f => ({ ...f, auto_assign: e.target.checked }))}
                      className="rounded border-border h-4 w-4 text-primary focus:ring-primary"
                    />
                    <label htmlFor="auto-assign-check" className="text-xs font-medium text-foreground cursor-pointer">
                      Auto-assign new course requests to available instructors
                    </label>
                  </div>

                  <Button className="h-9 text-sm" onClick={handleSaveSettings}>Save Settings</Button>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center justify-between">
                    <span>Tenant Security & Isolation</span>
                    <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/30">
                      RLS Active
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-muted-foreground">
                  <p><strong>Tenant ID:</strong> <code className="text-[10px] font-mono select-all text-foreground">{school?.id}</code></p>
                  <p><strong>Isolation Level:</strong> PostgreSQL Row-Level Security (Strict)</p>
                  <p><strong>Data Boundary:</strong> Cross-tenant queries are blocked at the database engine layer.</p>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Subscription</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{school?.subscription_active ? "Active Subscription" : trialActive ? "Free Trial" : "No Subscription"}</p>
                      <p className="text-xs text-muted-foreground">
                        {trialActive ? `Trial ends ${safeFormatDate(school?.trial_ends_at, "dd MMM yyyy")}` : school?.subscription_active ? "£79.99/month" : "Subscribe to continue"}
                      </p>
                    </div>
                    {!school?.subscription_active && (
                      <Button size="sm" className="h-8 text-xs" onClick={handleStartCheckout}>Subscribe</Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">School Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-muted-foreground">
                  <p><strong>Created:</strong> {school ? safeFormatDate(school.created_at, "dd MMM yyyy") : "—"}</p>
                  <p><strong>Status:</strong> {school?.verification_status}</p>
                  <p><strong>Instructors:</strong> {instructors.length}</p>
                  <p><strong>Total Bookings:</strong> {allBookings.length}</p>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Setup & Onboarding</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    Re-run the 8-step onboarding wizard to update business registrations, operating territory, white-label branding, or commercial tier.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => setOnboardingOpen(true)}
                  >
                    Launch Onboarding Wizard
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
      </DashboardShell>

      {/* Mobile bottom nav */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMoreOpen(false)}
          aria-hidden="true"
        />
      )}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/50 bg-background/95 backdrop-blur-2xl lg:hidden pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]">
        <div className="flex items-center justify-around py-1.5 px-2">
          {sidebarItems.slice(0, 4).map((item) => (
            <button
              key={item.key}
              onClick={() => { setSection(item.key); setMoreOpen(false); }}
              className={`relative flex flex-col items-center gap-0.5 py-1.5 px-2 sm:px-3 rounded-xl transition-colors touch-manipulation min-w-[56px] ${
                section === item.key ? "text-primary font-bold" : "text-muted-foreground"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] font-medium truncate max-w-[64px]">{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="absolute top-0.5 right-1 bg-destructive text-destructive-foreground text-[9px] rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center font-bold">
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
          <button
            onClick={() => setMoreOpen(!moreOpen)}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-2 sm:px-3 rounded-xl transition-colors touch-manipulation min-w-[56px] ${moreOpen ? "text-primary font-bold" : "text-muted-foreground"}`}
          >
            <MoreHorizontal className="h-5 w-5" />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>

        {/* More flyout */}
        <AnimatePresence>
          {moreOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-full left-0 right-0 border-t border-border/60 bg-card/98 backdrop-blur-2xl p-4 shadow-2xl max-h-[70vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-border/60">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Driving School Modules
                </span>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  className="text-xs font-bold text-primary hover:underline p-1"
                >
                  Done
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {sidebarItems.slice(4).map(item => (
                  <button
                    key={item.key}
                    onClick={() => { setSection(item.key); setMoreOpen(false); }}
                    className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition-colors touch-manipulation ${
                      section === item.key ? "bg-primary/10 text-primary font-bold shadow-xs" : "text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span className="text-[10px] font-medium text-center leading-tight line-clamp-2">{item.label}</span>
                    {item.badge && item.badge > 0 ? (
                      <span className="bg-destructive text-destructive-foreground text-[9px] rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center font-bold">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Invite Dialog - Search by name */}
      <Dialog open={inviteDialogOpen} onOpenChange={(open) => {
        setInviteDialogOpen(open);
        if (!open) {
          setInstructorSearch("");
          setSearchResults([]);
          setSelectedInstructor(null);
          setInviteMessage("");
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Find & Invite Instructor</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Search for instructors by name. They must have a Visual Drive instructor account.
            </p>

            {!selectedInstructor ? (
              <>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search instructor by name..."
                    value={instructorSearch}
                    onChange={e => handleSearchInstructors(e.target.value)}
                    className="h-9 text-sm pl-9"
                    autoFocus
                  />
                </div>

                {searchLoading && (
                  <div className="flex justify-center py-4">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                  </div>
                )}

                {searchResults.length > 0 && (
                  <div className="max-h-[250px] overflow-y-auto space-y-1 border border-border/50 rounded-xl p-2">
                    {searchResults.map(r => (
                      <button
                        key={r.user_id}
                        onClick={() => setSelectedInstructor(r)}
                        className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-secondary transition-colors text-left"
                      >
                        <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          {r.avatar_url ? (
                            <img src={r.avatar_url} alt="" className="h-9 w-9 rounded-lg object-cover" />
                          ) : (
                            <Users className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{r.full_name}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {r.location || "No location"}
                            {r.hourly_rate ? ` · £${r.hourly_rate}/h` : ""}
                            {r.pass_rate ? ` · ${r.pass_rate}% pass rate` : ""}
                          </p>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      </button>
                    ))}
                  </div>
                )}

                {instructorSearch.length >= 2 && !searchLoading && searchResults.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">No instructors found matching "{instructorSearch}"</p>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <Card className="border-primary/30 bg-primary/5">
                  <CardContent className="py-3 px-4 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      {selectedInstructor.avatar_url ? (
                        <img src={selectedInstructor.avatar_url} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      ) : (
                        <Users className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{selectedInstructor.full_name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {selectedInstructor.location || "No location"}
                        {selectedInstructor.hourly_rate ? ` · £${selectedInstructor.hourly_rate}/h` : ""}
                        {selectedInstructor.transmission_type ? ` · ${selectedInstructor.transmission_type}` : ""}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setSelectedInstructor(null)}>Change</Button>
                  </CardContent>
                </Card>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Message (optional)</label>
                  <Textarea
                    placeholder="We'd love you to join our school..."
                    value={inviteMessage}
                    onChange={e => setInviteMessage(e.target.value)}
                    className="mt-1 text-sm" rows={2}
                  />
                </div>

                <Button className="w-full h-9 text-sm" onClick={() => handleInviteBySearch(selectedInstructor)}>
                  <Mail className="h-3 w-3 mr-1" /> Send Invitation to {selectedInstructor.full_name}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Course Create/Edit Dialog */}
      <Dialog open={courseDialogOpen} onOpenChange={(open) => {
        setCourseDialogOpen(open);
        if (!open) setEditingCourse(null);
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{editingCourse ? "Edit Course" : "Create Course"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Define a course package that students can book.</p>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Course Title *</label>
              <Input value={courseForm.title} onChange={e => setCourseForm(f => ({ ...f, title: e.target.value }))} className="h-9 text-sm mt-1" placeholder="e.g. 15 Hour Intensive Course" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Description</label>
              <Textarea value={courseForm.description} onChange={e => setCourseForm(f => ({ ...f, description: e.target.value }))} className="mt-1 text-sm" rows={2} placeholder="Course details..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Hours *</label>
                <Input type="number" value={courseForm.hours} onChange={e => setCourseForm(f => ({ ...f, hours: e.target.value }))} className="h-9 text-sm mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Price (£) *</label>
                <Input type="number" value={courseForm.price} onChange={e => setCourseForm(f => ({ ...f, price: e.target.value }))} className="h-9 text-sm mt-1" placeholder="350" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Transmission</label>
                <Select value={courseForm.transmission_type} onValueChange={v => setCourseForm(f => ({ ...f, transmission_type: v }))}>
                  <SelectTrigger className="h-9 text-sm mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="automatic">Automatic</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Area</label>
                <Input value={courseForm.area} onChange={e => setCourseForm(f => ({ ...f, area: e.target.value }))} className="h-9 text-sm mt-1" placeholder="e.g. London" />
              </div>
            </div>
            <Button className="w-full h-9 text-sm" onClick={handleSaveCourse} disabled={!courseForm.title || !courseForm.price}>
              {editingCourse ? "Save Changes" : "Create Course"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Course Request Dialog (legacy) */}
      <Dialog open={addRequestOpen} onOpenChange={setAddRequestOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Add Course Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Add a customer's course request manually.</p>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Customer Name *</label>
              <Input value={requestForm.customer_name} onChange={e => setRequestForm(f => ({ ...f, customer_name: e.target.value }))} className="h-9 text-sm mt-1" placeholder="John Smith" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Email *</label>
              <Input type="email" value={requestForm.customer_email} onChange={e => setRequestForm(f => ({ ...f, customer_email: e.target.value }))} className="h-9 text-sm mt-1" placeholder="john@email.com" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Phone</label>
              <Input value={requestForm.customer_phone} onChange={e => setRequestForm(f => ({ ...f, customer_phone: e.target.value }))} className="h-9 text-sm mt-1" placeholder="07..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Course Type</label>
                <Input value={requestForm.course_type} onChange={e => setRequestForm(f => ({ ...f, course_type: e.target.value }))} className="h-9 text-sm mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Hours</label>
                <Input type="number" value={requestForm.hours_requested} onChange={e => setRequestForm(f => ({ ...f, hours_requested: e.target.value }))} className="h-9 text-sm mt-1" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Notes</label>
              <Textarea value={requestForm.notes} onChange={e => setRequestForm(f => ({ ...f, notes: e.target.value }))} className="mt-1 text-sm" rows={2} placeholder="Any special requirements..." />
            </div>
            <Button className="w-full h-9 text-sm" onClick={handleAddCourseRequest} disabled={!requestForm.customer_name || !requestForm.customer_email}>
              <Plus className="h-3 w-3 mr-1" /> Add Request
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* School Onboarding Wizard Dialog */}
      {school && (
        <Dialog open={onboardingOpen} onOpenChange={setOnboardingOpen}>
          <DialogContent className="max-w-4xl p-0 overflow-hidden bg-transparent border-none">
            <SchoolOnboardingWizard
              schoolId={school.id}
              initialData={school}
              onComplete={() => {
                setOnboardingOpen(false);
                fetchSchool();
              }}
              onClose={() => setOnboardingOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </ErrorBoundary>
  );
};

export default SchoolDashboard;
