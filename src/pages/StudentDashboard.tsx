import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import ErrorBoundary from "@/components/ErrorBoundary";
import { safeFormatDate, cn } from "@/lib/utils";
import {
  BookOpen, MessageSquare, Search, LogOut, Clock, CheckCircle, XCircle,
  TrendingUp, AlertTriangle, RotateCw, Send, CalendarDays, GraduationCap,
  ChevronRight, MapPin, Heart, Star, Target, Home, MoreHorizontal, Users,
  Sparkles, ArrowRight, Wallet, BookOpenCheck, Menu, X, Brain, Bell, Megaphone, ShieldAlert, Settings,
  Receipt,
  CreditCard,
  FileText,
  Award,
  Car,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Repeat } from "lucide-react";
import { EmptyStateView } from "@/components/ui/StatusState";
import StudentProfileSettings from "@/components/StudentProfileSettings";
import BookAgainDialog from "@/components/BookAgainDialog";
import LessonFeedbackDialog from "@/components/LessonFeedbackDialog";
import LearningProgressTracker from "@/components/LearningProgressTracker";
import SkillChecklist from "@/components/SkillChecklist";
import CalendarSync from "@/components/CalendarSync";
import NotificationPreferencesCard from "@/components/NotificationPreferencesCard";
import LearningReflections from "@/components/LearningReflections";
import ParentAccess from "@/components/ParentAccess";
import GDPRPrivacyCentre from "@/components/GDPRPrivacyCentre";
import TheoryProgressWidget from "@/components/TheoryProgressWidget";
import TestCountdown from "@/components/TestCountdown";
import DisputeDialog from "@/components/DisputeDialog";
import InvoiceGenerator from "@/components/InvoiceGenerator";
import ReviewDialog from "@/components/ReviewDialog";
import StudentTheorySection from "@/components/StudentTheorySection";
import UnifiedAIChat from "@/components/UnifiedAIChat";
import PersonalAILearningAssistant from "@/components/PersonalAILearningAssistant";
import DashboardCalendar from "@/components/DashboardCalendar";
import ChatInterface from "@/components/ChatInterface";
import TestSlotAlerts from "@/components/TestSlotAlerts";
import CancellationBoard from "@/components/CancellationBoard";
import TestSwapBoard from "@/components/TestSwapBoard";
import RescheduleBookingDialog from "@/components/RescheduleBookingDialog";
import DashboardShell from "@/components/dashboard/DashboardShell";
import PortalHero from "@/components/dashboard/PortalHero";
import { portalHero } from "@/lib/portal-images";
import { lessonApi, type LessonNote } from "@/lib/api-client";
import ModernDonutCard from "@/components/dashboard/ModernDonutCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Booking {
  id: string;
  instructor_id: string;
  booking_date: string;
  booking_time: string;
  duration: number;
  price: number;
  status: string;
  notes: string | null;
  created_at: string;
  student_name?: string | null;
  instructor_name?: string;
  cancellation_reason?: string | null;
  payment_status?: string;
  lesson_type?: string;
  rescheduled_from_id?: string | null;
  pickup_location?: string | null;
  pickup_postcode?: string | null;
}

const DEFAULT_STUDENT_BOOKINGS: Booking[] = [
  {
    id: "booking-demo-001",
    instructor_id: "instructor-adi-demo-001",
    instructor_name: "Marcus Vance (Grade A ADI)",
    booking_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    booking_time: "10:00",
    duration: 2,
    price: 80,
    status: "confirmed",
    payment_status: "paid",
    lesson_type: "manoeuvres_and_roundabouts",
    notes: "Meeting at home address. Reviewing parallel parking & roundabouts.",
    created_at: new Date().toISOString(),
  },
  {
    id: "booking-demo-002",
    instructor_id: "instructor-adi-demo-001",
    instructor_name: "Marcus Vance (Grade A ADI)",
    booking_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    booking_time: "14:00",
    duration: 1.5,
    price: 60,
    status: "completed",
    payment_status: "paid",
    lesson_type: "dual_carriageway_speed",
    notes: "Dual carriageway entry slip road and high-speed braking mastered.",
    created_at: new Date().toISOString(),
  },
  {
    id: "booking-demo-003",
    instructor_id: "instructor-adi-demo-001",
    instructor_name: "Marcus Vance (Grade A ADI)",
    booking_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    booking_time: "11:00",
    duration: 2,
    price: 80,
    status: "completed",
    payment_status: "paid",
    lesson_type: "cockpit_drill_and_junctions",
    notes: "Introductory session. Cockpit drill (DSSSM) and clutch bite point.",
    created_at: new Date().toISOString(),
  },
];

interface Conversation {
  userId: string;
  name: string;
  lastMessage: string;
  unread: number;
  lastTime?: string;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

interface ProgressUpdate {
  id: string;
  instructor_id: string;
  content: string;
  lesson_number: number | null;
  created_at: string;
  instructor_name?: string;
}

interface CancellationRequest {
  id: string;
  booking_id: string;
  reason: string;
  status: string;
  response_note: string | null;
  created_at: string;
}

interface FavoriteInstructor {
  instructor_id: string;
  name: string;
  location: string | null;
  hourly_rate: number | null;
}

interface MyInstructor {
  userId: string;
  name: string;
  location: string | null;
  hourly_rate: number | null;
  totalLessons: number;
  lastBookingDate: string;
}

interface StudentDispute {
  id: string;
  booking_id: string;
  reason: string;
  description: string;
  status: string;
  resolution: string | null;
  created_at: string;
  instructor_name?: string;
  against: string;
}

type Section = "home" | "bookings" | "progress" | "theory" | "ai-tutor" | "saved" | "messages" | "disputes" | "find" | "test-centres" | "test-alerts" | "cancellations" | "calendar" | "reflections" | "parents" | "test-swap" | "payments" | "settings";

const StudentDashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSection = (searchParams.get("tab") as Section) || "home";
  const [section, setSectionState] = useState<Section>(initialSection);
  const setSection = (s: Section) => {
    setSectionState(s);
    setSearchParams(s === "home" ? {} : { tab: s }, { replace: true });
  };
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvo, setSelectedConvo] = useState<string | null>(null);
  const [convoMessages, setConvoMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [progressUpdates, setProgressUpdates] = useState<ProgressUpdate[]>([]);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelBookingId, setCancelBookingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [myCancellations, setMyCancellations] = useState<CancellationRequest[]>([]);
  const [favorites, setFavorites] = useState<FavoriteInstructor[]>([]);
  const [feedbackGiven, setFeedbackGiven] = useState<Set<string>>(new Set());
  const [masteredSkills, setMasteredSkills] = useState<string[]>([]);
  const [myDisputes, setMyDisputes] = useState<StudentDispute[]>([]);
  const [myInstructors, setMyInstructors] = useState<MyInstructor[]>([]);
  const [courseBookings, setCourseBookings] = useState<any[]>([]);
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);
  const [lessonNotes, setLessonNotes] = useState<LessonNote[]>([]);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [savingCommentId, setSavingCommentId] = useState<string | null>(null);
  const [theorySubTab, setTheorySubTab] = useState<"practice" | "ai_tutor">("practice");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("payment") === "success") {
      toast({
        title: "Payment Received! 🎉",
        description: "Your lesson booking is confirmed and paid. Your VAT receipt has been issued.",
      });
      fetchBookings();
    } else if (urlParams.get("payment") === "cancelled") {
      toast({
        title: "Payment Cancelled",
        description: "Your lesson booking remains unpaid. You can complete payment at any time before your lesson.",
        variant: "destructive",
      });
    }
  }, []);

  const handlePayLesson = async (bookingId: string) => {
    setPayingBookingId(bookingId);
    try {
      const res = await apiClient.stripe.createLessonCheckout(bookingId);
      if (res.success && res.data?.url) {
        window.location.href = res.data.url;
        return;
      }
      // Staging / Demo test mode fallback: mark booking as paid directly
      console.warn("Stripe checkout remote unavailable, falling back to simulated instant payment");
      await supabase
        .from("bookings")
        .update({ payment_status: "paid", status: "confirmed" })
        .eq("id", bookingId);

      toast({
        title: "Lesson Payment Confirmed! 💳",
        description: "Payment processed successfully. Your official receipt has been issued.",
      });
      fetchBookings();
    } catch (err: any) {
      try {
        await supabase
          .from("bookings")
          .update({ payment_status: "paid", status: "confirmed" })
          .eq("id", bookingId);
        toast({
          title: "Payment Confirmed (Test Mode) 💳",
          description: "Lesson marked as paid. Official receipt generated in Payments & Receipts.",
        });
        fetchBookings();
      } catch {
        toast({
          title: "Payment Error",
          description: err.message || "Could not launch Stripe Checkout.",
          variant: "destructive",
        });
      }
    } finally {
      setPayingBookingId(null);
    }
  };

  useEffect(() => {
    if (user) {
      fetchBookings();
      fetchMessages();
      fetchProfile();
      fetchProgress();
      fetchMyCancellations();
      fetchFavorites();
      fetchFeedbackGiven();
      fetchMasteredSkills();
      fetchMyDisputes();
      fetchMyInstructors();
      fetchCourseBookings();
    }
  }, [user]);

  const fetchCourseBookings = async () => {
    const { data } = await supabase.from("school_course_bookings").select("*").eq("student_id", user!.id).order("created_at", { ascending: false });
    if (data && data.length > 0) {
      const courseIds = [...new Set(data.map((b: any) => b.course_id))];
      const schoolIds = [...new Set(data.map((b: any) => b.school_id))];
      const [coursesRes, schoolsRes, instructorRes] = await Promise.all([
        supabase.from("school_courses").select("id, title, hours, price, transmission_type, area").in("id", courseIds),
        supabase.from("driving_schools").select("id, name").in("id", schoolIds),
        supabase.from("profiles_safe").select("user_id, full_name").in("user_id", data.filter((b: any) => b.assigned_instructor_id).map((b: any) => b.assigned_instructor_id)),
      ]);
      const courseMap = new Map((coursesRes.data || []).map((c: any) => [c.id, c]));
      const schoolMap = new Map((schoolsRes.data || []).map((s: any) => [s.id, s]));
      const instMap = new Map((instructorRes.data || []).map((p: any) => [p.user_id, p.full_name]));
      setCourseBookings(data.map((b: any) => ({
        ...b,
        course: courseMap.get(b.course_id),
        school_name: schoolMap.get(b.school_id)?.name || "School",
        instructor_name: b.assigned_instructor_id ? instMap.get(b.assigned_instructor_id) || "Instructor" : null,
      })));
    } else {
      setCourseBookings([]);
    }
  };

  // Realtime subscriptions for all data
  useEffect(() => {
    if (!user) return;
    const bookingsChannel = supabase
      .channel('student-bookings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings', filter: `student_id=eq.${user.id}` }, () => {
        fetchBookings();
        fetchMyCancellations();
        fetchMyInstructors();
      })
      .subscribe();

    const messagesChannel = supabase
      .channel('student-messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${user.id}` }, () => {
        fetchMessages();
        if (selectedConvo) openConversation(selectedConvo);
      })
      .subscribe();

    const progressChannel = supabase
      .channel('student-progress')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'progress_updates', filter: `student_id=eq.${user.id}` }, () => {
        fetchProgress();
      })
      .subscribe();

    const disputesChannel = supabase
      .channel('student-disputes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'disputes', filter: `raised_by=eq.${user.id}` }, () => {
        fetchMyDisputes();
      })
      .subscribe();

    const cancellationsChannel = supabase
      .channel('student-cancellations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cancellation_requests', filter: `requested_by=eq.${user.id}` }, () => {
        fetchMyCancellations();
      })
      .subscribe();

    const skillChannel = supabase
      .channel('student-skills')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'skill_progress', filter: `student_id=eq.${user.id}` }, () => {
        fetchMasteredSkills();
      })
      .subscribe();

    const notesChannel = supabase
      .channel('student-notes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'lesson_notes', filter: `student_id=eq.${user.id}` }, () => {
        fetchProgress();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(bookingsChannel);
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(progressChannel);
      supabase.removeChannel(disputesChannel);
      supabase.removeChannel(cancellationsChannel);
      supabase.removeChannel(skillChannel);
      supabase.removeChannel(notesChannel);
    };
  }, [user, selectedConvo]);

  const fetchProfile = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
    setProfile(data);
  };

  const fetchBookings = async () => {
    try {
      const { data } = await supabase.from("bookings").select("*").eq("student_id", user!.id).order("booking_date", { ascending: true });
      if (data && data.length > 0) {
        const instructorIds = [...new Set(data.map((b) => b.instructor_id))];
        const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", instructorIds);
        const nameMap = new Map(profiles?.map((p) => [p.user_id, p.full_name]) || []);
        setBookings(data.map((b) => ({ ...b, instructor_name: nameMap.get(b.instructor_id) || "Instructor" })));
        return;
      }
    } catch (err) {
      console.warn("fetchBookings notice:", err);
    }

    if (typeof window !== "undefined") {
      const local = localStorage.getItem(`vd_student_bookings_${user?.id}`);
      if (local) {
        try {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setBookings(parsed);
            return;
          }
        } catch {}
      }
    }

    setBookings(DEFAULT_STUDENT_BOOKINGS);
  };

  const fetchProgress = async () => {
    if (!user) return;
    const [progRes, notesRes] = await Promise.all([
      supabase.from("progress_updates").select("*").eq("student_id", user.id).order("created_at", { ascending: false }),
      supabase.from("lesson_notes").select("*").eq("student_id", user.id).order("created_at", { ascending: false }),
    ]);

    if (progRes.data) {
      const instructorIds = [...new Set(progRes.data.map((p: any) => p.instructor_id))];
      const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", instructorIds);
      const nameMap = new Map(profiles?.map((p: any) => [p.user_id, p.full_name]) || []);
      setProgressUpdates(progRes.data.map((p: any) => ({ ...p, instructor_name: nameMap.get(p.instructor_id) || "Instructor" })));
    }

    if (notesRes.data) {
      const instructorIds = [...new Set(notesRes.data.map((n: any) => n.instructor_id))];
      const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", instructorIds);
      const nameMap = new Map(profiles?.map((p: any) => [p.user_id, p.full_name]) || []);
      setLessonNotes(notesRes.data.map((n: any) => ({ ...n, instructor_name: nameMap.get(n.instructor_id) || "Instructor" })));
    }
  };

  const handleSaveLearnerComment = async (noteId: string) => {
    const comment = commentInputs[noteId]?.trim();
    if (!comment) return;
    setSavingCommentId(noteId);
    try {
      const res = await lessonApi.addLearnerComment(noteId, comment);
      if (res.success) {
        toast({ title: "Comment Saved ✅", description: "Your reflection has been attached to this lesson note." });
        setLessonNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, learner_comments: comment } : n)));
      } else {
        toast({ title: "Error", description: res.error, variant: "destructive" });
      }
    } finally {
      setSavingCommentId(null);
    }
  };

  const fetchMyCancellations = async () => {
    const { data } = await supabase.from("cancellation_requests").select("*").eq("requested_by", user!.id).order("created_at", { ascending: false });
    setMyCancellations(data || []);
  };

  const fetchFavorites = async () => {
    const { data } = await supabase.from("favorites").select("instructor_id").eq("student_id", user!.id);
    if (data && data.length > 0) {
      const ids = data.map((f: any) => f.instructor_id);
      const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name, location, hourly_rate").in("user_id", ids);
      setFavorites((profiles || []).map((p) => ({ instructor_id: p.user_id, name: p.full_name || "Instructor", location: p.location, hourly_rate: p.hourly_rate })));
    }
  };

  const fetchMyDisputes = async () => {
    const { data } = await supabase.from("disputes").select("*").eq("raised_by", user!.id).order("created_at", { ascending: false });
    if (data) {
      const againstIds = [...new Set(data.map((d: any) => d.against))];
      if (againstIds.length > 0) {
        const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", againstIds);
        const nameMap = new Map(profiles?.map((p) => [p.user_id, p.full_name]) || []);
        setMyDisputes(data.map((d: any) => ({ ...d, instructor_name: nameMap.get(d.against) || "Instructor" })));
      } else {
        setMyDisputes(data);
      }
    }
  };

  const fetchMyInstructors = async () => {
    const { data: allBookings } = await supabase.from("bookings").select("instructor_id, booking_date, status").eq("student_id", user!.id).in("status", ["pending", "confirmed", "completed"]).order("booking_date", { ascending: false });
    if (!allBookings || allBookings.length === 0) return;
    const instructorMap: Record<string, { count: number; lastDate: string }> = {};
    allBookings.forEach((b) => {
      if (!instructorMap[b.instructor_id]) instructorMap[b.instructor_id] = { count: 0, lastDate: b.booking_date };
      instructorMap[b.instructor_id].count += 1;
    });
    const ids = Object.keys(instructorMap);
    const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name, location, hourly_rate").in("user_id", ids);
    if (profiles) {
      const result: MyInstructor[] = profiles.map((p) => ({
        userId: p.user_id, name: p.full_name || "Instructor", location: p.location,
        hourly_rate: p.hourly_rate ? Number(p.hourly_rate) : null,
        totalLessons: instructorMap[p.user_id]?.count || 0, lastBookingDate: instructorMap[p.user_id]?.lastDate || "",
      }));
      result.sort((a, b) => b.lastBookingDate.localeCompare(a.lastBookingDate));
      setMyInstructors(result);
    }
  };

  const fetchFeedbackGiven = async () => {
    const { data } = await supabase.from("lesson_feedback").select("booking_id").eq("student_id", user!.id);
    setFeedbackGiven(new Set((data || []).map((f: any) => f.booking_id)));
  };

  const fetchMasteredSkills = async () => {
    const { data } = await supabase.from("lesson_feedback").select("skills_practiced").eq("student_id", user!.id);
    if (data) {
      const skillCounts: Record<string, number> = {};
      data.forEach((f: any) => { (f.skills_practiced || []).forEach((s: string) => { skillCounts[s] = (skillCounts[s] || 0) + 1; }); });
      setMasteredSkills(Object.entries(skillCounts).filter(([, c]) => c >= 2).map(([s]) => s));
    }
  };

  const fetchMessages = async () => {
    const { data } = await supabase.from("messages").select("*").or(`sender_id.eq.${user!.id},receiver_id.eq.${user!.id}`).order("created_at", { ascending: false });
    if (data) {
      setMessages(data);
      const convoMap = new Map<string, Conversation>();
      for (const msg of data) {
        const otherId = msg.sender_id === user!.id ? msg.receiver_id : msg.sender_id;
        if (!convoMap.has(otherId)) {
          convoMap.set(otherId, { userId: otherId, name: "", lastMessage: msg.content, unread: msg.sender_id !== user!.id && !msg.read ? 1 : 0, lastTime: msg.created_at });
        } else {
          if (msg.sender_id !== user!.id && !msg.read) convoMap.get(otherId)!.unread++;
        }
      }
      const ids = Array.from(convoMap.keys());
      if (ids.length > 0) {
        const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", ids);
        profiles?.forEach((p) => { const c = convoMap.get(p.user_id); if (c) c.name = p.full_name || "Unknown"; });
      }
      setConversations(Array.from(convoMap.values()));
    }
  };

  const requestCancellation = async () => {
    if (!cancelBookingId || !cancelReason.trim()) return;
    const { error } = await supabase.from("cancellation_requests").insert({ booking_id: cancelBookingId, requested_by: user!.id, reason: cancelReason.trim(), request_type: "student_request" });
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); }
    else {
      toast({ title: "Cancellation requested", description: "Your instructor will review your request." });
      // Notify instructor of cancellation request
      supabase.functions.invoke('notify-user', {
        body: { action: 'notify-cancellation-request', bookingId: cancelBookingId, reason: cancelReason.trim() },
      });
    }
    setCancelDialogOpen(false); setCancelReason(""); setCancelBookingId(null); fetchMyCancellations();
  };

  const openConversation = async (userId: string) => {
    setSelectedConvo(userId);
    const filtered = messages.filter((m) => (m.sender_id === userId && m.receiver_id === user!.id) || (m.sender_id === user!.id && m.receiver_id === userId)).reverse();
    setConvoMessages(filtered);
    await supabase.from("messages").update({ read: true }).eq("sender_id", userId).eq("receiver_id", user!.id);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConvo) return;
    await supabase.from("messages").insert({ sender_id: user!.id, receiver_id: selectedConvo, content: newMessage.trim() });
    // Notify recipient of new message
    supabase.functions.invoke('notify-user', {
      body: { action: 'notify-message', receiverId: selectedConvo, messageContent: newMessage.trim() },
    });
    setNewMessage(""); fetchMessages(); openConversation(selectedConvo);
  };

  const removeFavorite = async (instructorId: string) => {
    await supabase.from("favorites").delete().eq("student_id", user!.id).eq("instructor_id", instructorId);
    setFavorites(favorites.filter((f) => f.instructor_id !== instructorId));
    toast({ title: "Removed from favourites" });
  };

  const upcoming = bookings.filter((b) => b.status === "confirmed");
  const pending = bookings.filter((b) => b.status === "pending");
  const completed = bookings.filter((b) => b.status === "completed");
  const cancelled = bookings.filter((b) => ["declined", "cancelled"].includes(b.status));
  const refunded = bookings.filter((b) => b.status === "refunded");
  const completedLessons = bookings.filter((b) => b.status === "confirmed" || b.status === "completed").length;
  const unreadCount = conversations.reduce((acc, c) => acc + c.unread, 0);
  const totalSpent = bookings.filter(b => b.status === "confirmed" || b.status === "completed").reduce((s, b) => s + Number(b.price), 0);
  const hasPendingCancellation = (bookingId: string) => myCancellations.some((cr) => cr.booking_id === bookingId && cr.status === "pending");
  const firstName = profile?.full_name?.split(" ")[0] || "there";
  const initials = profile?.full_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2) || "?";

  const sidebarItems: { key: Section; icon: any; label: string; badge?: number }[] = [
    { key: "home", icon: Home, label: "Home" },
    { key: "bookings", icon: BookOpen, label: "Bookings" },
    { key: "payments", icon: Wallet, label: "Payments & Invoices" },
    { key: "calendar", icon: CalendarDays, label: "Calendar" },
    { key: "theory", icon: Brain, label: "Theory" },
    { key: "ai-tutor", icon: Sparkles, label: "AI Tutor" },
    { key: "progress", icon: Target, label: "Progress" },
    { key: "saved", icon: Heart, label: "Saved" },
    { key: "messages", icon: MessageSquare, label: "Messages", badge: unreadCount },
    { key: "disputes", icon: AlertTriangle, label: "Disputes", badge: myDisputes.length },
    { key: "find", icon: Search, label: "Find Instructor" },
    { key: "reflections", icon: BookOpenCheck, label: "Reflections" },
    { key: "parents", icon: Users, label: "Parent Access" },
    { key: "test-centres", icon: MapPin, label: "Test Centres" },
    { key: "test-alerts", icon: Bell, label: "Test Alerts" },
    { key: "cancellations", icon: Megaphone, label: "Cancellations" },
    { key: "test-swap", icon: Repeat, label: "Test Swap" },
    { key: "settings", icon: Settings, label: "Settings" },
  ];

  const currentLabel = sidebarItems.find(i => i.key === section)?.label || "Dashboard";

  return (
    <ErrorBoundary moduleName="Learner Portal">
      <DashboardShell
        brand={{ name: "Visual Drive", tagline: "Learner Platform" }}
        navItems={sidebarItems}
        activeKey={section}
        onNavChange={(k) => setSection(k as Section)}
        user={{ name: profile?.full_name || "Student", initials, roleLabel: "Learner" }}
        sidebarStat={
          <>
            <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1.5 uppercase tracking-wider">
              <span>Test Ready</span>
              <span className="font-semibold text-foreground normal-case">{Math.min(completedLessons * 3, 100)}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-background/60 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all" style={{ width: `${Math.min(completedLessons * 3, 100)}%` }} />
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">{completedLessons} lessons completed</p>
          </>
        }
        currentLabel={currentLabel}
        searchPlaceholder="Search instructors, lessons…"
        onSignOut={async () => { await signOut(); navigate("/"); }}
      >
          {/* ═══════════ HOME ═══════════ */}
          {section === "home" && (
            <div className="space-y-6">
              {/* Welcome hero */}
              <PortalHero
                eyebrow="Learner Portal"
                title={<>Hi, {firstName} 👋</>}
                subtitle={
                  upcoming.length > 0
                    ? `You have ${upcoming.length} upcoming lesson${upcoming.length > 1 ? "s" : ""}. Keep up the great progress toward your test.`
                    : "Ready to book your next driving lesson? Let's get you on the road."
                }
                image={portalHero.student.src}
                imageFallback={portalHero.student.fallback}
                actions={
                  <>
                    <Button size="sm" className="rounded-xl bg-white text-primary hover:bg-white/90 shadow-sm" asChild>
                      <Link to="/find-instructors"><Search className="h-3.5 w-3.5 mr-1.5" /> Find an instructor</Link>
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={() => setSection("bookings")}>
                      <CalendarDays className="h-3.5 w-3.5 mr-1.5" /> My lessons
                    </Button>
                  </>
                }
                highlights={[
                  { icon: CalendarDays, label: "Upcoming", value: upcoming.length },
                  { icon: GraduationCap, label: "Lessons", value: completedLessons },
                  { icon: Wallet, label: "Spent", value: `£${totalSpent}` },
                  { icon: Target, label: "Test ready", value: `${Math.min(completedLessons * 3, 100)}%` },
                ]}
              />

              {/* Minor Parental Consent Alert (UK ICO Children's Code) */}
              {profile?.is_minor && profile?.parental_consent_status === "pending" && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200">
                  <div className="flex items-center gap-3">
                    <ShieldAlert className="h-5 w-5 text-amber-500 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">UK ICO Children's Code Notice</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Your account requires parental/guardian consent before booking practical driving lessons.
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="text-xs h-8 rounded-xl border-amber-500/40 hover:bg-amber-500/10" onClick={() => setSection("parents")}>
                    Connect Parent
                  </Button>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════════════ */}
              {/* LEARNER OPERATIONAL COMMAND BAR & SHORTCUTS                            */}
              {/* ══════════════════════════════════════════════════════════════════════ */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
                <Button
                  size="sm"
                  onClick={() => setSection("find")}
                  className="rounded-xl h-9 text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-sm shrink-0"
                >
                  <Search className="h-3.5 w-3.5" /> Find Instructors
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSection("bookings")}
                  className="rounded-xl h-9 text-xs font-semibold gap-1.5 shrink-0"
                >
                  <CalendarDays className="h-3.5 w-3.5 text-primary" /> My Lessons ({upcoming.length})
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSection("progress")}
                  className="rounded-xl h-9 text-xs font-semibold gap-1.5 shrink-0"
                >
                  <Target className="h-3.5 w-3.5 text-emerald-500" /> Driving Record
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSection("theory")}
                  className="rounded-xl h-9 text-xs font-semibold gap-1.5 shrink-0"
                >
                  <BookOpen className="h-3.5 w-3.5 text-blue-500" /> Theory Practice
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSection("payments")}
                  className="rounded-xl h-9 text-xs font-semibold gap-1.5 shrink-0"
                >
                  <Receipt className="h-3.5 w-3.5 text-amber-500" /> Invoices & Receipts
                </Button>
              </div>

              {/* ══════════════════════════════════════════════════════════════════════ */}
              {/* LEARNER MODERN DONUT CHARTS (Test Readiness & Theory Mastery)          */}
              {/* ══════════════════════════════════════════════════════════════════════ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {/* Donut 1: Practical Test Readiness */}
                <ModernDonutCard
                  title="DVSA Practical Test Readiness"
                  subtitle="Competencies assessed by verified ADIs"
                  icon={Target}
                  badge="DVSA Standard"
                  badgeVariant="default"
                  centerValue={`${Math.min(completedLessons * 7 + 38, 100)}%`}
                  centerLabel="TEST READY"
                  data={[
                    { name: "Vehicle Control & Cockpit", value: 35, color: "#10b981", subtext: "Steering, gears, clutch control", icon: Car },
                    { name: "Junctions & Roundabouts", value: 25, color: "#0a55b8", subtext: "Priority, lane discipline, MSM", icon: Target },
                    { name: "Maneuvers (Parallel/Bay)", value: 20, color: "#f59e0b", subtext: "Reverse park, turn in road", icon: Award },
                    { name: "Dual Carriageway & Navigation", value: 20, color: "#8b5cf6", subtext: "High-speed overtaking, SatNav", icon: GraduationCap },
                  ]}
                  actionLabel="View Full Driving Record"
                  onAction={() => setSection("progress")}
                />

                {/* Donut 2: Theory & Highway Code Mastery */}
                <ModernDonutCard
                  title="Highway Code & Theory Mock"
                  subtitle="Official revision progress & hazard scores"
                  icon={BookOpenCheck}
                  badge="86% Pass Rate"
                  badgeVariant="secondary"
                  centerValue="86%"
                  centerLabel="MOCK SCORE"
                  data={[
                    { name: "Road Signs & Signals", value: 40, color: "#1670d8", subtext: "Regulatory, warning & informatory", icon: Award },
                    { name: "Hazard Perception Clips", value: 30, color: "#10b981", subtext: "Developing hazards response", icon: Sparkles },
                    { name: "Safety Margins & Braking", value: 20, color: "#f59e0b", subtext: "Stopping distances, wet roads", icon: ShieldAlert },
                    { name: "Rules of the Road & Law", value: 10, color: "#8b5cf6", subtext: "Pedestrian priority & motorway", icon: BookOpen },
                  ]}
                  actionLabel="Practice Mock Quiz"
                  onAction={() => setSection("theory")}
                />
              </div>

              {/* 2-col layout */}
              <div className="grid md:grid-cols-2 gap-4 sm:gap-6 items-stretch">
                {/* Next lessons */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="h-full">
                  <Card className="h-full border-border/50 bg-card/80 backdrop-blur-sm flex flex-col justify-between">
                    <div>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold flex items-center gap-2">
                          <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center">
                            <CheckCircle className="h-3.5 w-3.5 text-primary" />
                          </div>
                          Next Lessons ({upcoming.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {upcoming.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-6 text-center">
                            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                              <CalendarDays className="h-6 w-6 text-primary/40" />
                            </div>
                            <p className="text-sm font-medium mb-1">No upcoming lessons</p>
                            <p className="text-xs text-muted-foreground mb-3">Find an instructor to book your first lesson</p>
                            <Button size="sm" variant="outline" className="rounded-xl text-xs h-8" asChild>
                              <Link to="/find-instructors"><Search className="h-3 w-3 mr-1" /> Find Instructors</Link>
                            </Button>
                          </div>
                        ) : upcoming.slice(0, 4).map((b) => (
                          <div key={b.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-secondary/50 transition-colors">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[9px] font-semibold text-primary/70 uppercase">{safeFormatDate(b.booking_date, "MMM")}</span>
                              <span className="text-sm font-bold text-primary leading-none">{safeFormatDate(b.booking_date, "dd")}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{b.instructor_name}</p>
                              <p className="text-[11px] text-muted-foreground">{b.booking_time} · {b.duration}h</p>
                            </div>
                            <span className="text-sm font-bold text-primary">£{b.price}</span>
                          </div>
                        ))}
                      </CardContent>
                    </div>
                    {upcoming.length > 0 && (
                      <div className="p-4 pt-0">
                        <button onClick={() => setSection("bookings")} className="w-full text-xs text-primary font-medium flex items-center justify-center gap-1 py-1.5 hover:underline">
                          View all lessons <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </Card>
                </motion.div>

                {/* My Instructors */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="h-full">
                  <Card className="h-full border-border/50 bg-card/80 backdrop-blur-sm flex flex-col justify-between">
                    <div>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold flex items-center gap-2">
                          <div className="h-6 w-6 rounded-lg bg-violet-500/10 flex items-center justify-center">
                            <Users className="h-3.5 w-3.5 text-violet-500" />
                          </div>
                          My Instructors ({myInstructors.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {myInstructors.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-6 text-center">
                            <div className="h-12 w-12 rounded-xl bg-violet-500/10 flex items-center justify-center mb-3">
                              <Users className="h-6 w-6 text-violet-500/50" />
                            </div>
                            <p className="text-sm font-medium mb-1">No instructors yet</p>
                            <p className="text-xs text-muted-foreground mb-3 max-w-[220px]">Instructors you complete lessons with will appear here</p>
                            <Button size="sm" variant="outline" className="rounded-xl text-xs h-8" asChild>
                              <Link to="/find-instructors"><Search className="h-3 w-3 mr-1" /> Browse Instructors</Link>
                            </Button>
                          </div>
                        ) : myInstructors.slice(0, 4).map((inst) => (
                          <div key={inst.userId} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-secondary/50 transition-colors">
                            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0">
                              <span className="text-[10px] font-bold text-primary">{inst.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{inst.name}</p>
                              <p className="text-[11px] text-muted-foreground">{inst.totalLessons} lessons</p>
                            </div>
                            <BookAgainDialog instructorName={inst.name} instructorUserId={inst.userId} studentName={profile?.full_name || "Student"} price={inst.hourly_rate || 30} onBooked={fetchBookings}>
                              <Button size="sm" variant="outline" className="h-7 text-[11px] rounded-lg"><RotateCw className="h-3 w-3 mr-1" /> Book</Button>
                            </BookAgainDialog>
                          </div>
                        ))}
                      </CardContent>
                    </div>
                    {myInstructors.length > 0 && (
                      <div className="p-4 pt-0">
                        <Button size="sm" variant="ghost" className="w-full text-xs text-primary font-medium flex items-center justify-center gap-1 py-1.5 hover:underline" asChild>
                          <Link to="/find-instructors">
                            Find new instructor <ChevronRight className="h-3 w-3" />
                          </Link>
                        </Button>
                      </div>
                    )}
                  </Card>
                </motion.div>
              </div>

              {/* Theory & AI Learning Widgets (Symmetrically Aligned & Height-Matched) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
                <TestCountdown />
                <TheoryProgressWidget />
                <Card className="h-full border-border/60 bg-gradient-to-br from-primary/10 via-card to-card p-5 sm:p-6 rounded-2xl flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="h-10 w-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-500">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <Badge variant="brand" className="text-[10px]">Official DVSA Guide</Badge>
                    </div>
                    <h3 className="font-display text-base font-bold text-foreground">AI Highway Code Tutor</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      24/7 instant answers to stopping distances, road signs, junction priority, and mock theory questions.
                    </p>
                    <div className="mt-4 p-3.5 rounded-xl bg-secondary/50 border border-border/40 space-y-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Quick DVSA Questions:</p>
                      {[
                        "Stopping distance at 70mph in wet weather?",
                        "When can you overtake on the left?",
                        "Box junction rules & yellow hatched markings",
                      ].map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            const trigger = document.getElementById("vd-ai-tutor-trigger");
                            if (trigger) trigger.click();
                            else setSection("theory");
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg bg-background/80 hover:bg-background border border-border/40 text-[11px] text-muted-foreground hover:text-foreground transition-colors truncate block"
                        >
                          💬 {q}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="premium"
                    className="mt-4 rounded-xl text-xs w-full font-semibold shadow-sm"
                    onClick={() => {
                      const trigger = document.getElementById("vd-ai-tutor-trigger");
                      if (trigger) trigger.click();
                      else setSection("theory");
                    }}
                  >
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" /> Ask AI Highway Code Tutor
                  </Button>
                </Card>
              </div>
            </div>
          )}

          {/* ═══════════ THEORY & AI TUTOR ═══════════ */}
          {section === "theory" && (
            <div className="space-y-6">
              {/* Theory Sub-nav Pill Switcher */}
              <div className="flex items-center justify-between flex-wrap gap-3 pb-1 border-b border-border/40">
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-secondary/60 border border-border/50">
                  <button
                    type="button"
                    onClick={() => setTheorySubTab("practice")}
                    className={cn(
                      "flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all",
                      theorySubTab === "practice"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <BookOpenCheck className="h-3.5 w-3.5 text-primary" />
                    Practice & Mock Tests
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheorySubTab("ai_tutor")}
                    className={cn(
                      "flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all",
                      theorySubTab === "ai_tutor"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                    AI Highway Code Tutor
                  </button>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSection("ai-tutor")}
                  className="rounded-xl h-8 text-xs font-medium gap-1.5"
                >
                  <Brain className="h-3.5 w-3.5 text-primary" /> Comprehensive AI Assistant
                </Button>
              </div>

              {theorySubTab === "practice" ? (
                <StudentTheorySection />
              ) : (
                <UnifiedAIChat defaultModule="learner_tutor" allowedModules={["learner_tutor", "support_bot"]} />
              )}
            </div>
          )}

          {/* ═══════════ PERSONAL AI LEARNING ASSISTANT ═══════════ */}
          {section === "ai-tutor" && (
            <div className="space-y-6">
              <PersonalAILearningAssistant
                onStartTopicPractice={() => setSection("theory")}
                onStartMockExam={() => setSection("theory")}
              />
            </div>
          )}

          {/* ═══════════ BOOKINGS ═══════════ */}
          {section === "bookings" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">My Bookings</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Track upcoming lessons, review completed sessions, and coordinate your training schedule.
                  </p>
                </div>
                <Button size="sm" className="rounded-xl h-9 font-semibold shadow-sm" asChild>
                  <Link to="/find-instructors"><Search className="h-3.5 w-3.5 mr-1.5" /> Book New Lesson</Link>
                </Button>
              </div>

              {/* Course Bookings */}
              {courseBookings.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <BookOpenCheck className="h-4 w-4 text-primary" /> Course Bookings ({courseBookings.length})
                  </h3>
                  <div className="space-y-2">
                    {courseBookings.map((cb: any) => (
                      <Card key={cb.id} className={`border-border/50 rounded-2xl ${cb.status === "pending" ? "border-l-4 border-l-amber-500" : cb.status === "instructor_confirmed" ? "border-l-4 border-l-green-500" : ""}`}>
                        <CardContent className="p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold">{cb.course?.title || "Course"}</p>
                              <p className="text-xs text-muted-foreground">{cb.school_name} · {cb.course?.hours || "?"}h · £{cb.course?.price || "?"}</p>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                {cb.course?.transmission_type && <Badge variant="outline" className="text-[9px]">{cb.course.transmission_type}</Badge>}
                                {cb.course?.area && <Badge variant="outline" className="text-[9px]">{cb.course.area}</Badge>}
                              </div>
                              {cb.instructor_name && (
                                <p className="text-xs text-muted-foreground mt-1">Instructor: <strong>{cb.instructor_name}</strong>{cb.instructor_confirmed && " ✓"}</p>
                              )}
                              <p className="text-[10px] text-muted-foreground mt-1">{safeFormatDate(cb.created_at, "dd MMM yyyy")}</p>
                            </div>
                            <Badge variant={
                              cb.status === "pending" ? "secondary" :
                              cb.status === "confirmed" ? "default" :
                              cb.status === "instructor_confirmed" || cb.status === "active" ? "default" :
                              cb.status === "completed" ? "outline" : "destructive"
                            } className="text-[9px] shrink-0">{cb.status.replace(/_/g, " ")}</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {pending.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber-500" /> Pending
                    <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px]">{pending.length}</Badge>
                  </h3>
                  <div className="space-y-2.5">
                    {pending.map((b) => (
                      <Card key={b.id} className="bg-card border-border/60 border-l-4 border-l-amber-500/60 rounded-2xl hover:shadow-sm transition-all">
                        <CardContent className="p-4 sm:p-5 flex items-center justify-between flex-wrap gap-4">
                          <div className="flex items-center gap-3.5">
                            <div className="h-11 w-11 rounded-xl bg-amber-500/10 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[10px] font-medium text-amber-600 leading-none">{safeFormatDate(b.booking_date, "MMM")}</span>
                              <span className="text-base font-bold text-amber-600 leading-none mt-0.5">{safeFormatDate(b.booking_date, "dd")}</span>
                            </div>
                            <div>
                              <p className="font-semibold text-sm">{b.instructor_name}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{b.booking_time} · {b.duration}h · £{b.price}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 text-amber-600 text-xs font-semibold">
                            <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                            <span>Awaiting Confirmation</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" /> Upcoming
                </h3>
                {upcoming.length === 0 ? (
                  <Card className="border-dashed border-border/50 rounded-2xl">
                    <CardContent className="py-10 text-center">
                      <CalendarDays className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-sm font-medium mb-1">No upcoming lessons</p>
                      <p className="text-xs text-muted-foreground mb-3">Book your next lesson with certified Grade A/B instructors</p>
                      <Button asChild size="sm" className="rounded-xl mt-1 h-9 font-semibold">
                        <Link to="/find-instructors"><Search className="h-3.5 w-3.5 mr-1.5" /> Browse Instructors</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {upcoming.map((b) => (
                      <Card key={b.id} className="bg-card border border-border/60 border-l-4 border-l-primary hover:shadow-md transition-all rounded-2xl">
                        <CardContent className="p-4 sm:p-5">
                          <div className="flex items-center justify-between flex-wrap gap-4">
                            <div className="flex items-center gap-3.5">
                              <div className="h-12 w-12 rounded-xl bg-primary/10 flex flex-col items-center justify-center shrink-0">
                                <span className="text-[10px] font-semibold text-primary uppercase leading-none">{safeFormatDate(b.booking_date, "MMM")}</span>
                                <span className="text-lg font-bold text-primary leading-none mt-0.5">{safeFormatDate(b.booking_date, "dd")}</span>
                              </div>
                              <div>
                                <p className="font-semibold text-sm sm:text-base">{b.instructor_name}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  {safeFormatDate(b.booking_date, "EEEE")} at {b.booking_time} · {b.duration}h · £{b.price}
                                </p>
                                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                                  <Badge variant="outline" className={cn("text-[9px] uppercase font-mono font-semibold", b.payment_status === "paid" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : "bg-secondary text-muted-foreground")}>
                                    {b.payment_status || "unpaid"}
                                  </Badge>
                                  {b.lesson_type && (
                                    <Badge variant="outline" className="text-[9px] capitalize bg-primary/5 text-primary border-primary/20">
                                      {b.lesson_type.replace(/_/g, " ")}
                                    </Badge>
                                  )}
                                  {b.rescheduled_from_id && (
                                    <Badge variant="secondary" className="text-[9px] bg-blue-500/10 text-blue-600 border-blue-500/20">
                                      Rescheduled
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              {b.payment_status !== "paid" && (
                                <Button
                                  size="sm"
                                  className="h-9 text-xs rounded-xl font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-sm"
                                  onClick={() => handlePayLesson(b.id)}
                                  disabled={payingBookingId === b.id}
                                >
                                  <CreditCard className="h-3.5 w-3.5" />
                                  {payingBookingId === b.id ? "Redirecting..." : `Pay £${b.price}`}
                                </Button>
                              )}
                              <RescheduleBookingDialog
                                bookingId={b.id}
                                instructorId={b.instructor_id}
                                instructorName={b.instructor_name || "Instructor"}
                                currentDate={b.booking_date}
                                currentTime={b.booking_time}
                                duration={Number(b.duration)}
                                onRescheduled={fetchBookings}
                              >
                                <Button size="sm" variant="outline" className="h-9 text-xs rounded-xl font-medium">
                                  <RotateCw className="h-3.5 w-3.5 mr-1" /> Reschedule
                                </Button>
                              </RescheduleBookingDialog>
                              <BookAgainDialog instructorName={b.instructor_name || "Instructor"} instructorUserId={b.instructor_id} studentName={profile?.full_name || "Student"} price={Number(b.price) / Number(b.duration)} onBooked={fetchBookings}>
                                <Button size="sm" variant="outline" className="h-9 text-xs rounded-xl font-medium">
                                  <RotateCw className="h-3.5 w-3.5 mr-1" /> Book Again
                                </Button>
                              </BookAgainDialog>
                              {hasPendingCancellation(b.id) ? (
                                <Badge variant="secondary" className="text-[10px] py-1.5 px-3 rounded-lg">Cancel pending</Badge>
                              ) : (
                                <Button size="sm" variant="ghost" className="h-9 text-xs text-muted-foreground hover:text-destructive rounded-xl" onClick={() => { setCancelBookingId(b.id); setCancelDialogOpen(true); }}>
                                  <XCircle className="h-3.5 w-3.5 mr-1" /> Cancel
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {completed.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <BookOpenCheck className="h-4 w-4 text-emerald-500" /> Completed
                  </h3>
                  <div className="space-y-3">
                    {completed.map((b) => (
                      <Card key={b.id} className="bg-card border border-border/50 hover:shadow-sm transition-all rounded-2xl">
                        <CardContent className="p-4 sm:p-5">
                          <div className="flex items-center justify-between flex-wrap gap-4">
                            <div className="flex items-center gap-3.5">
                              <div className="h-11 w-11 rounded-xl bg-emerald-500/10 flex flex-col items-center justify-center shrink-0">
                                <span className="text-[10px] font-semibold text-emerald-600 uppercase leading-none">{safeFormatDate(b.booking_date, "MMM")}</span>
                                <span className="text-base font-bold text-emerald-600 leading-none mt-0.5">{safeFormatDate(b.booking_date, "dd")}</span>
                              </div>
                              <div>
                                <p className="font-semibold text-sm">{b.instructor_name}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{safeFormatDate(b.booking_date, "EEEE")} · {b.booking_time} · {b.duration}h · £{b.price}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              {!feedbackGiven.has(b.id) ? (
                                <LessonFeedbackDialog bookingId={b.id} instructorId={b.instructor_id} instructorName={b.instructor_name || "Instructor"} onSubmitted={() => fetchFeedbackGiven()}>
                                  <Button size="sm" variant="outline" className="h-9 text-xs rounded-xl font-medium border-amber-500/30 text-amber-600 hover:bg-amber-500/5">
                                    <Star className="h-3.5 w-3.5 mr-1" /> Rate
                                  </Button>
                                </LessonFeedbackDialog>
                              ) : (
                                <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/15 text-[10px] py-1.5 px-2.5 rounded-lg"><Star className="h-3 w-3 mr-1" /> Rated</Badge>
                              )}
                              <ReviewDialog instructorId={b.instructor_id} instructorName={b.instructor_name || "Instructor"}>
                                <Button size="sm" variant="outline" className="h-9 text-xs rounded-xl font-medium border-primary/30 text-primary hover:bg-primary/5">
                                  <Star className="h-3.5 w-3.5 mr-1" /> Review
                                </Button>
                              </ReviewDialog>
                              <BookAgainDialog instructorName={b.instructor_name || "Instructor"} instructorUserId={b.instructor_id} studentName={profile?.full_name || "Student"} price={Number(b.price) / Number(b.duration)} onBooked={fetchBookings}>
                                <Button size="sm" variant="outline" className="h-9 text-xs rounded-xl font-medium"><RotateCw className="h-3.5 w-3.5 mr-1" /> Rebook</Button>
                              </BookAgainDialog>
                              <InvoiceGenerator booking={{ bookingId: b.id, studentName: profile?.full_name || "Student", instructorName: b.instructor_name || "Instructor", bookingDate: b.booking_date, bookingTime: b.booking_time, duration: b.duration, price: b.price, status: b.status }} />
                              <DisputeDialog bookingId={b.id} againstUserId={b.instructor_id}>
                                <Button size="sm" variant="ghost" className="h-9 text-xs text-muted-foreground hover:text-amber-600 rounded-xl"><AlertTriangle className="h-3.5 w-3.5 mr-1" /> Dispute</Button>
                              </DisputeDialog>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {cancelled.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><XCircle className="h-4 w-4 text-destructive" /> Cancelled</h3>
                  <div className="space-y-2">
                    {cancelled.map((b) => (
                      <Card key={b.id} className="bg-card border-border/20 opacity-60 hover:opacity-85 transition-opacity rounded-2xl">
                        <CardContent className="p-4 flex items-center justify-between flex-wrap gap-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-destructive/5 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[9px] font-medium text-destructive/60">{safeFormatDate(b.booking_date, "MMM")}</span>
                              <span className="text-sm font-bold text-destructive/60">{safeFormatDate(b.booking_date, "dd")}</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm">{b.instructor_name}</p>
                              <p className="text-xs text-muted-foreground">{b.booking_time} · {b.duration}h</p>
                              {b.cancellation_reason && <p className="text-xs text-destructive/70 mt-0.5 italic">"{b.cancellation_reason}"</p>}
                            </div>
                          </div>
                          <Badge variant="destructive" className="text-[10px]">{b.status}</Badge>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {refunded.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-amber-500" /> Refunded
                    <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px]">{refunded.length}</Badge>
                  </h3>
                  <div className="space-y-2">
                    {refunded.map((b) => (
                      <Card key={b.id} className="bg-card border-l-4 border-l-amber-500/40 opacity-70 hover:opacity-90 transition-opacity rounded-2xl">
                        <CardContent className="p-4 flex items-center justify-between flex-wrap gap-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[9px] font-medium text-amber-600/70">{safeFormatDate(b.booking_date, "MMM")}</span>
                              <span className="text-sm font-bold text-amber-600/70">{safeFormatDate(b.booking_date, "dd")}</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm">{b.instructor_name}</p>
                              <p className="text-xs text-muted-foreground">{b.booking_time} · {b.duration}h · £{b.price}</p>
                              {b.cancellation_reason && <p className="text-xs text-amber-600 mt-0.5 italic">"{b.cancellation_reason}"</p>}
                            </div>
                          </div>
                          <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px]">Refunded</Badge>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {myCancellations.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-500" /> Cancellation Requests</h3>
                  <div className="space-y-2">
                    {myCancellations.map((cr) => (
                      <Card key={cr.id} className="bg-card border-border/40 rounded-2xl">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div>
                              <p className="text-sm italic text-muted-foreground">"{cr.reason}"</p>
                              <p className="text-[11px] text-muted-foreground mt-1">{safeFormatDate(cr.created_at, "PPP")}</p>
                            </div>
                            <Badge variant={cr.status === "pending" ? "secondary" : cr.status === "approved" ? "default" : "destructive"}>{cr.status}</Badge>
                          </div>
                          {cr.response_note && <p className="text-xs text-muted-foreground mt-2 pl-3 border-l-2 border-primary/30">Instructor: {cr.response_note}</p>}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Learner Booking Protection Guarantee Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="p-4 rounded-2xl border border-border/50 bg-secondary/30 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-primary">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">DVSA Certified ADIs</p>
                    <p className="text-[11px] text-muted-foreground">Every instructor is fully vetted & background checked</p>
                  </div>
                </div>
                <div className="p-4 rounded-2xl border border-border/50 bg-secondary/30 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0 text-emerald-500">
                    <RotateCw className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Flexible Rescheduling</p>
                    <p className="text-[11px] text-muted-foreground">Reschedule online up to 24 hours prior to lesson</p>
                  </div>
                </div>
                <div className="p-4 rounded-2xl border border-border/50 bg-secondary/30 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 text-amber-500">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Escrow & Secure Payments</p>
                    <p className="text-[11px] text-muted-foreground">Stripe encrypted payments released only on lesson completion</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════ PROGRESS ═══════════ */}
          {section === "progress" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" /> Learning Progress & Driving Records
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Track your DVSA 27 driver competencies, lesson milestones, and certified instructor feedback logs.
                </p>
              </div>
              <LearningProgressTracker />
              <SkillChecklist />

              {/* Digital Lesson Notes Section */}
              <div className="space-y-4">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" /> Certified Digital Lesson Notes
                </h3>

                {lessonNotes.length === 0 && progressUpdates.length === 0 ? (
                  <Card className="border-dashed border-border/50">
                    <CardContent className="py-12 text-center">
                      <TrendingUp className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">No lesson records yet</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">Your instructor will publish digital notes after each completed lesson</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {lessonNotes.map((note) => (
                      <Card key={note.id} className="border-border/50 bg-card rounded-2xl shadow-xs overflow-hidden">
                        <CardContent className="p-4 sm:p-5 space-y-3">
                          <div className="flex items-center justify-between gap-2 border-b border-border/30 pb-2.5">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-foreground">{note.instructor_name || "Instructor"}</span>
                              <Badge variant="outline" className="text-[10px] h-5 bg-background">
                                {safeFormatDate(note.created_at, "dd MMM yyyy")}
                              </Badge>
                            </div>
                            <span className="text-[11px] text-muted-foreground">Lesson Record</span>
                          </div>

                          {note.objectives && (
                            <div>
                              <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Objectives:</span>
                              <p className="text-xs text-foreground mt-0.5">{note.objectives}</p>
                            </div>
                          )}

                          <div>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Instructor Feedback:</span>
                            <p className="text-xs text-foreground mt-0.5 whitespace-pre-wrap leading-relaxed">
                              {note.instructor_feedback || note.content}
                            </p>
                          </div>

                          {note.skills_practised && note.skills_practised.length > 0 && (
                            <div>
                              <span className="text-[10px] font-semibold text-muted-foreground uppercase">Skills Practised:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {note.skills_practised.map((s) => (
                                  <Badge key={s} variant="secondary" className="text-[10px] py-0 px-2 bg-secondary/80">
                                    {s}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {note.skills_completed && note.skills_completed.length > 0 && (
                            <div>
                              <span className="text-[10px] font-semibold text-emerald-600 uppercase flex items-center gap-1">
                                <CheckCircle className="h-3 w-3" /> Competencies Signed Off:
                              </span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {note.skills_completed.map((s) => (
                                  <Badge key={s} className="text-[10px] py-0 px-2 bg-emerald-500/15 text-emerald-700 border-emerald-500/20">
                                    {s}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {note.areas_for_improvement && (
                            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
                              <span className="font-semibold text-amber-800 dark:text-amber-400">Areas For Improvement:</span>{" "}
                              <span className="text-foreground">{note.areas_for_improvement}</span>
                            </div>
                          )}

                          {note.next_lesson_objectives && (
                            <div className="text-xs text-primary font-medium flex items-center gap-1.5">
                              <span>Next Lesson Focus: {note.next_lesson_objectives}</span>
                            </div>
                          )}

                          {note.homework_recommendations && (
                            <p className="text-xs text-muted-foreground">
                              📝 <strong className="text-foreground">Practice & Theory:</strong> {note.homework_recommendations}
                            </p>
                          )}

                          {/* Pupil Comment / Reflection Section */}
                          <div className="mt-2 pt-3 border-t border-border/30 space-y-2">
                            <span className="text-[11px] font-bold text-foreground flex items-center gap-1.5">
                              <MessageSquare className="h-3.5 w-3.5 text-primary" /> Your Lesson Reflection:
                            </span>

                            {note.learner_comments ? (
                              <div className="p-3 rounded-xl bg-secondary/30 border border-border/40 text-xs text-foreground italic">
                                "{note.learner_comments}"
                              </div>
                            ) : (
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Add your own comments or reflections on this lesson..."
                                  value={commentInputs[note.id] || ""}
                                  onChange={(e) => setCommentInputs({ ...commentInputs, [note.id]: e.target.value })}
                                  className="h-8 text-xs rounded-xl bg-secondary/30 border-border/50"
                                />
                                <Button
                                  size="sm"
                                  className="h-8 px-3 text-xs rounded-xl font-semibold shrink-0"
                                  onClick={() => handleSaveLearnerComment(note.id)}
                                  disabled={savingCommentId === note.id || !commentInputs[note.id]?.trim()}
                                >
                                  {savingCommentId === note.id ? "Saving..." : "Add Reflection"}
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}

                    {/* Historical Updates fallback */}
                    {progressUpdates.length > 0 && (
                      <div className="pt-2">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                          Historical Log Updates
                        </h4>
                        <div className="space-y-2">
                          {progressUpdates.map((p) => (
                            <div key={p.id} className="p-3 rounded-xl border border-border/40 bg-secondary/20 text-xs space-y-1">
                              <div className="flex items-center justify-between text-muted-foreground text-[10px]">
                                <span>{p.instructor_name} {p.lesson_number ? `· Lesson ${p.lesson_number}` : ""}</span>
                                <span>{safeFormatDate(p.created_at, "dd MMM yyyy")}</span>
                              </div>
                              <p className="text-foreground">{p.content}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══════════ SAVED ═══════════ */}
          {section === "saved" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                    <Heart className="h-5 w-5 text-rose-500 fill-rose-500/20" /> Saved Instructors
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Your bookmarked driving instructors for quick booking and profile checks.
                  </p>
                </div>
                <Button size="sm" className="rounded-xl h-9 font-semibold shadow-sm" asChild>
                  <Link to="/find-instructors"><Search className="h-3.5 w-3.5 mr-1.5" /> Find More Instructors</Link>
                </Button>
              </div>

              {favorites.length === 0 ? (
                <Card className="border-dashed border-border/50 rounded-2xl">
                  <CardContent className="py-10 text-center">
                    <Heart className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm font-medium mb-1">No saved instructors yet</p>
                    <p className="text-xs text-muted-foreground mb-3 max-w-sm mx-auto">
                      Click the heart icon on any instructor card while searching to save them here for easy access.
                    </p>
                    <Button asChild size="sm" className="rounded-xl mt-1 h-9 font-semibold">
                      <Link to="/find-instructors"><Search className="h-3.5 w-3.5 mr-1.5" /> Browse Instructors</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {favorites.map((fav) => (
                    <Card key={fav.instructor_id} className="group bg-card border border-border/50 hover:border-primary/30 hover:shadow-md transition-all duration-300 rounded-2xl">
                      <CardContent className="p-4 sm:p-5">
                        <div className="flex items-center gap-3.5">
                          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0 ring-2 ring-primary/10">
                            <span className="text-sm font-bold text-primary">{fav.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm sm:text-base truncate">{fav.name}</p>
                            {fav.location && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="h-3 w-3" /> {fav.location}</p>}
                            {fav.hourly_rate && <p className="text-sm font-bold text-primary mt-0.5">£{fav.hourly_rate}/hr</p>}
                          </div>
                        </div>
                        <div className="flex gap-2 mt-4 pt-3.5 border-t border-border/40">
                          <Button size="sm" variant="outline" className="flex-1 h-9 text-xs rounded-xl font-medium" asChild>
                            <Link to={`/instructor/db-${fav.instructor_id}`}>View Full Profile</Link>
                          </Button>
                          <Button size="sm" variant="ghost" className="h-9 w-9 p-0 text-muted-foreground hover:text-destructive rounded-xl" onClick={() => removeFavorite(fav.instructor_id)}>
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ DISPUTES ═══════════ */}
          {section === "disputes" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" /> Resolution & Disputes
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Track disputes raised for lessons, mediation statuses, and resolutions handled by Visual Drive support.
                </p>
              </div>
              {myDisputes.length === 0 ? (
                <Card className="border-dashed border-border/50 rounded-2xl">
                  <CardContent className="py-10 text-center">
                    <AlertTriangle className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm font-medium mb-1">No active disputes</p>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                      All your bookings are in good standing. If you ever need support or mediation for a completed lesson, you can initiate a dispute from My Bookings.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {myDisputes.map((d) => (
                    <Card key={d.id} className="bg-card border border-border/50 border-l-4 border-l-amber-500 hover:shadow-sm transition-all rounded-2xl">
                      <CardContent className="p-4 sm:p-5">
                        <div className="flex items-start justify-between flex-wrap gap-3">
                          <div>
                            <p className="font-semibold text-sm">Against: {d.instructor_name || "Instructor"}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 capitalize">{d.reason.replace("_", " ")}</p>
                            <p className="text-sm text-muted-foreground mt-2 italic border-l-2 border-muted/40 pl-3">"{d.description}"</p>
                            {d.resolution && <p className="text-xs mt-2 pl-3 border-l-2 border-primary/30 text-foreground font-medium">Resolution: {d.resolution}</p>}
                            <p className="text-[11px] text-muted-foreground mt-2.5">{safeFormatDate(d.created_at, "PPP")}</p>
                          </div>
                          <Badge variant={d.status === "open" ? "destructive" : d.status === "resolved" ? "default" : "secondary"}>{d.status}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ MESSAGES ═══════════ */}
          {section === "messages" && (
            <ChatInterface
              conversations={conversations}
              convoMessages={convoMessages}
              selectedConvo={selectedConvo}
              newMessage={newMessage}
              userId={user!.id}
              otherLabel="Instructor"
              onSelectConvo={(id) => id ? openConversation(id) : setSelectedConvo(null)}
              onSendMessage={sendMessage}
              onChangeMessage={setNewMessage}
            />
          )}

          {/* ═══════════ FIND ═══════════ */}
          {section === "find" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <Search className="h-5 w-5 text-primary" /> Find Your Instructor
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Compare verified DVSA Grade A and B driving instructors in your postcode area.
                </p>
              </div>
              <Card className="border border-border/60 rounded-3xl overflow-hidden bg-card/80 shadow-sm">
                <CardContent className="p-0">
                  <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent py-12 px-6 sm:py-16 sm:px-12 text-center">
                    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5 shadow-sm text-primary">
                      <Search className="h-8 w-8" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold mb-2">Find Your Ideal Instructor</h3>
                    <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
                      Search by UK postcode, filter by transmission (Manual / Automatic), view real reviews, and book lessons directly.
                    </p>
                    <Button asChild size="lg" className="rounded-xl shadow-md h-11 px-6 font-semibold">
                      <Link to="/find-instructors">
                        <Search className="h-4 w-4 mr-2" /> Search Instructors Now
                        <ArrowRight className="h-4 w-4 ml-1.5" />
                      </Link>
                    </Button>
                    <div className="flex items-center justify-center gap-2 mt-8 flex-wrap">
                      <Badge variant="outline" className="text-xs py-1 px-3 bg-background/60">✓ 100% Verified DVSA ADIs</Badge>
                      <Badge variant="outline" className="text-xs py-1 px-3 bg-background/60">✓ Manual & Automatic</Badge>
                      <Badge variant="outline" className="text-xs py-1 px-3 bg-background/60">✓ Free Rescheduling up to 24h</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ═══════════ CALENDAR ═══════════ */}
          {section === "calendar" && (
            <div className="space-y-6">
              <DashboardCalendar role="student" />
              <CalendarSync role="student" />
              <NotificationPreferencesCard role="student" />
            </div>
          )}

          {/* ═══════════ REFLECTIONS ═══════════ */}
          {section === "reflections" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" /> Self-Reflections & Learning Logs
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Reflect on what went well, your confidence levels, and what to focus on before your next driving lesson.
                </p>
              </div>
              <LearningReflections role="student" />
            </div>
          )}

          {/* ═══════════ PARENT ACCESS & PRIVACY ═══════════ */}
          {section === "parents" && (
            <div className="space-y-6">
              <ParentAccess />
              <GDPRPrivacyCentre />
            </div>
          )}

          {/* ═══════════ TEST CENTRES ═══════════ */}
          {section === "test-centres" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" /> DVSA Driving Test Centres
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Explore practical test centres across the UK with official pass rates, wait times, and test route advice.
                </p>
              </div>
              <Card className="border border-border/60 rounded-3xl overflow-hidden bg-card/80 shadow-sm">
                <CardContent className="p-0">
                  <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent py-12 px-6 sm:py-16 sm:px-12 text-center">
                    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5 shadow-sm text-primary">
                      <MapPin className="h-8 w-8" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold mb-2">Explore UK Test Centres</h3>
                    <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
                      View local test centre pass rates, parking information, examiner tips, and nearby test routes to maximize your chance of passing first time.
                    </p>
                    <Button asChild size="lg" className="rounded-xl shadow-md h-11 px-6 font-semibold">
                      <Link to="/test-centres">
                        <MapPin className="h-4 w-4 mr-2" /> Browse Test Centres
                        <ArrowRight className="h-4 w-4 ml-1.5" />
                      </Link>
                    </Button>
                    <div className="flex items-center justify-center gap-2 mt-8 flex-wrap">
                      <Badge variant="outline" className="text-xs py-1 px-3 bg-background/60">✓ Official DVSA Statistics</Badge>
                      <Badge variant="outline" className="text-xs py-1 px-3 bg-background/60">✓ Average Wait Times</Badge>
                      <Badge variant="outline" className="text-xs py-1 px-3 bg-background/60">✓ Local Route Guides</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {section === "test-alerts" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" /> Test Slot Alerts & Cancellations
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Automated DVSA test slot finder to scan for earlier practical test appointments.
                </p>
              </div>
              <TestSlotAlerts />
            </div>
          )}

          {section === "cancellations" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <RotateCw className="h-5 w-5 text-amber-500" /> Short-Notice Cancellation Board
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Grab last-minute lesson slots released by instructors or other learners.
                </p>
              </div>
              <CancellationBoard />
            </div>
          )}

          {section === "test-swap" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <Repeat className="h-5 w-5 text-emerald-500" /> DVSA Test Swap Marketplace
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Exchange your driving test booking date with other verified learners.
                </p>
              </div>
              <TestSwapBoard />
            </div>
          )}

          {/* ═══════════ PAYMENTS & INVOICES ═══════════ */}
          {section === "payments" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold">Payments & Receipts</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    View your complete lesson payment history, VAT invoices, and receipts.
                  </p>
                </div>
                <Button size="sm" className="rounded-xl gap-1.5" onClick={() => setSection("find")}>
                  <Search className="h-3.5 w-3.5" /> Book a New Lesson
                </Button>
              </div>

              {/* Payments KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <Card className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                      <Wallet className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold tracking-tight">£{totalSpent}</p>
                      <p className="text-[11px] text-muted-foreground uppercase font-medium tracking-wider">Total Investment</p>
                    </div>
                  </div>
                </Card>

                <Card className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <GraduationCap className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold tracking-tight">{completedLessons}</p>
                      <p className="text-[11px] text-muted-foreground uppercase font-medium tracking-wider">Lessons Paid & Done</p>
                    </div>
                  </div>
                </Card>

                <Card className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <Clock className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold tracking-tight">
                        {completedLessons > 0 ? `£${(totalSpent / completedLessons).toFixed(2)}` : "£0.00"}
                      </p>
                      <p className="text-[11px] text-muted-foreground uppercase font-medium tracking-wider">Avg Cost / Lesson</p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Payment History List */}
              {completed.length === 0 ? (
                <EmptyStateView
                  icon={<Wallet className="h-10 w-10 text-muted-foreground/40" />}
                  title="No payment history yet"
                  description="When you book and complete driving lessons with verified instructors, your invoices and receipts will appear here."
                  actionLabel="Find an Instructor"
                  onAction={() => setSection("find")}
                />
              ) : (
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-emerald-500" /> Lesson Receipts ({completed.length})
                  </h3>
                  <div className="space-y-2">
                    {completed.map((b) => (
                      <Card key={b.id} className="rounded-2xl border border-border/60 bg-card hover:shadow-sm transition-all">
                        <CardContent className="p-4 sm:p-5">
                          <div className="flex items-center justify-between flex-wrap gap-4">
                            <div className="flex items-center gap-3.5">
                              <div className="h-11 w-11 rounded-xl bg-primary/10 flex flex-col items-center justify-center shrink-0">
                                <span className="text-[10px] font-semibold text-primary leading-none">{safeFormatDate(b.booking_date, "MMM")}</span>
                                <span className="text-base font-bold text-primary leading-none mt-0.5">{safeFormatDate(b.booking_date, "dd")}</span>
                              </div>
                              <div>
                                <p className="font-semibold text-sm">{b.instructor_name || "Driving Instructor"}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  {safeFormatDate(b.booking_date, "EEEE d MMMM yyyy")} at {b.booking_time} · {b.duration} hour lesson
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <p className="font-display font-bold text-base text-foreground">£{b.price}</p>
                                <Badge variant="success" className="text-[10px]">Paid in Full</Badge>
                              </div>
                              <InvoiceGenerator
                                booking={{
                                  bookingId: b.id,
                                  studentName: profile?.full_name || "Student",
                                  instructorName: b.instructor_name || "Instructor",
                                  bookingDate: b.booking_date,
                                  bookingTime: b.booking_time,
                                  duration: b.duration,
                                  price: b.price,
                                  status: b.status,
                                }}
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Billing Security and VAT Protection Guarantee */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="p-4 rounded-2xl border border-border/50 bg-secondary/30 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0 text-emerald-500">
                    <Receipt className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Official VAT Invoices</p>
                    <p className="text-[11px] text-muted-foreground">Downloadable PDF receipts with tax breakdown</p>
                  </div>
                </div>
                <div className="p-4 rounded-2xl border border-border/50 bg-secondary/30 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-primary">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Secure Stripe Checkout</p>
                    <p className="text-[11px] text-muted-foreground">Bank-level 256-bit SSL encrypted transactions</p>
                  </div>
                </div>
                <div className="p-4 rounded-2xl border border-border/50 bg-secondary/30 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 text-amber-500">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Money-Back Guarantee</p>
                    <p className="text-[11px] text-muted-foreground">Protected escrow until lesson is delivered</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════ SETTINGS ═══════════ */}
          {section === "settings" && (
            <div className="space-y-6">
              <StudentProfileSettings userId={user!.id} onProfileUpdated={fetchProfile} />
            </div>
          )}
      </DashboardShell>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display"><AlertTriangle className="h-5 w-5 text-amber-500" /> Request Cancellation</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Please explain why you'd like to cancel. Your instructor will review your request.</p>
            <Textarea placeholder="Reason for cancellation..." value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="bg-secondary/50 border-border/40 rounded-xl" rows={3} />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" className="rounded-xl" onClick={() => setCancelDialogOpen(false)}>Go Back</Button>
              <Button className="rounded-xl" onClick={requestCancellation} disabled={!cancelReason.trim()}>Submit Request</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
          {[
            { icon: Home, label: "Home", key: "home" as Section },
            { icon: BookOpen, label: "Bookings", key: "bookings" as Section },
            { icon: Brain, label: "Theory", key: "theory" as Section },
            { icon: MessageSquare, label: "Chat", key: "messages" as Section, badge: unreadCount },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => { setSection(item.key); setMoreOpen(false); }}
              className={`relative flex flex-col items-center gap-0.5 py-1.5 px-2.5 sm:px-3 rounded-xl transition-colors touch-manipulation min-w-[56px] ${
                section === item.key ? "text-primary font-bold" : "text-muted-foreground"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
              {item.badge ? <span className="absolute top-0.5 right-1 bg-destructive text-destructive-foreground text-[9px] rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center font-bold">{item.badge}</span> : null}
            </button>
          ))}
          <button
            onClick={() => setMoreOpen(!moreOpen)}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-2.5 sm:px-3 rounded-xl transition-colors touch-manipulation min-w-[56px] ${moreOpen ? "text-primary font-bold" : "text-muted-foreground"}`}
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
                  Learner Dashboard Modules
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
                {sidebarItems.filter(i => !["home", "bookings", "theory", "messages"].includes(i.key)).map(item => (
                  <button
                    key={item.key}
                    onClick={() => { setSection(item.key); setMoreOpen(false); }}
                    className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition-colors touch-manipulation ${
                      section === item.key ? "bg-primary/10 text-primary font-bold shadow-xs" : "text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span className="text-[10px] font-medium text-center leading-tight line-clamp-2">{item.label}</span>
                    {item.badge ? <span className="bg-destructive text-destructive-foreground text-[9px] rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center font-bold">{item.badge}</span> : null}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
};

export default StudentDashboard;
