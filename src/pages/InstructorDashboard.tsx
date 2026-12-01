import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar, Clock, Users, DollarSign, MessageSquare, CheckCircle, XCircle,
  BarChart3, LogOut, User, BookOpen, Globe, TrendingUp, AlertTriangle, Send,
  CalendarDays, GraduationCap, ChevronRight, CreditCard, ExternalLink, Shield,
  FileText, MapPin, MoreHorizontal, Home, Sparkles, ArrowRight, Menu, X, Award,
  Receipt, Mail, Building2, Lock, Upload, Brain, CheckCircle2, Timer,
} from "lucide-react";
import { apiClient, progressApi, aiApi } from "@/lib/api-client";
import { OFFICIAL_MILESTONES } from "@/data/uk-driving-competencies";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import ErrorBoundary from "@/components/ErrorBoundary";
import { safeFormatDate } from "@/lib/utils";
import RescheduleBookingDialog from "@/components/RescheduleBookingDialog";
import InstructorAvailability from "@/components/InstructorAvailability";
import DashboardShell from "@/components/dashboard/DashboardShell";
import PortalHero from "@/components/dashboard/PortalHero";
import { portalHero } from "@/lib/portal-images";
import EarningsDashboard from "@/components/EarningsDashboard";
import LessonPlanManager from "@/components/LessonPlanManager";
import LessonNotesManager from "@/components/LessonNotesManager";
import HolidayModeToggle from "@/components/HolidayModeToggle";
import DocumentUpload from "@/components/DocumentUpload";
import ShareProfileLink from "@/components/ShareProfileLink";
import InstructorSkillUpdate from "@/components/InstructorSkillUpdate";
import ChatInterface from "@/components/ChatInterface";
import EarningsReports from "@/components/EarningsReports";
import EmailDashboard from "@/components/EmailDashboard";
import DashboardCalendar from "@/components/DashboardCalendar";
import ReferralWidget from "@/components/ReferralWidget";
import OnboardingChecklist from "@/components/OnboardingChecklist";
import FinancialTracker from "@/components/FinancialTracker";
import CalendarSync from "@/components/CalendarSync";
import NotificationPreferencesCard from "@/components/NotificationPreferencesCard";
import LearningReflections from "@/components/LearningReflections";
import SchoolMembership from "@/components/SchoolMembership";
import StripeConnectPayoutsCard from "@/components/StripeConnectPayoutsCard";
import InstructorVoiceToNotes from "@/components/InstructorVoiceToNotes";
import UnifiedAIChat from "@/components/UnifiedAIChat";
import AdvancedInstructorAI from "@/components/AdvancedInstructorAI";
import GDPRPrivacyCentre from "@/components/GDPRPrivacyCentre";

interface Booking {
  id: string;
  student_id: string;
  booking_date: string;
  booking_time: string;
  duration: number;
  price: number;
  status: string;
  notes: string | null;
  student_name: string | null;
  created_at: string;
  cancellation_reason?: string | null;
  pickup_location?: string | null;
  pickup_postcode?: string | null;
  payment_status?: string;
  lesson_type?: string;
  rescheduled_from_id?: string | null;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

interface Conversation {
  userId: string;
  name: string;
  lastMessage: string;
  unread: number;
  lastAt: string;
}

interface ProgressUpdate {
  id: string;
  student_id: string;
  content: string;
  lesson_number: number | null;
  created_at: string;
}

interface StudentInfo {
  userId: string;
  name: string;
  lessonCount: number;
  progress: ProgressUpdate[];
}

interface CancellationRequest {
  id: string;
  booking_id: string;
  requested_by: string;
  reason: string;
  request_type: string;
  status: string;
  response_note: string | null;
  created_at: string;
  booking?: Booking;
  requester_name?: string;
}

interface Dispute {
  id: string;
  booking_id: string;
  raised_by: string;
  reason: string;
  description: string;
  status: string;
  created_at: string;
  raiser_name?: string;
}

type Section = "home" | "bookings" | "students" | "messages" | "earnings" | "reports" | "availability" | "plans" | "notes" | "profile" | "subscription" | "cancellations" | "disputes" | "emails" | "calendar" | "finances" | "reflections" | "school" | "ai-copilot";

const InstructorDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSection = (searchParams.get("tab") as Section) || "home";
  const [section, setSectionState] = useState<Section>(initialSection);
  const setSection = (s: Section) => {
    setSectionState(s);
    setSearchParams(s === "home" ? {} : { tab: s }, { replace: true });
  };
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { user, signOut, subscription, checkSubscription } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvo, setSelectedConvo] = useState<string | null>(null);
  const [convoMessages, setConvoMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [progressText, setProgressText] = useState("");
  const [progressLesson, setProgressLesson] = useState("");
  const [cancelBookingId, setCancelBookingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [cancellationRequests, setCancellationRequests] = useState<CancellationRequest[]>([]);
  const [denyNote, setDenyNote] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [hasAvailability, setHasAvailability] = useState(false);
  const [certifyingMilestone, setCertifyingMilestone] = useState(false);
  const [selectedMilestoneKey, setSelectedMilestoneKey] = useState("");
  const [aiStudentAdvice, setAiStudentAdvice] = useState<any | null>(null);
  const [loadingAiAdvice, setLoadingAiAdvice] = useState(false);
  const [studentTheoryAttempts, setStudentTheoryAttempts] = useState<any[]>([]);
  const [studentReadinessScore, setStudentReadinessScore] = useState<any | null>(null);
  const [studentTheoryLoading, setStudentTheoryLoading] = useState(false);
  const [verifyingReadiness, setVerifyingReadiness] = useState(false);
  const [readinessNotes, setReadinessNotes] = useState("");

  useEffect(() => {
    if (!selectedStudent) {
      setStudentTheoryAttempts([]);
      setStudentReadinessScore(null);
      return;
    }
    let isSubscribed = true;
    setStudentTheoryLoading(true);
    Promise.all([
      apiClient.theory.getMockAttempts(selectedStudent),
      apiClient.theory.getReadinessScore(selectedStudent),
    ])
      .then(([attemptsRes, readinessRes]) => {
        if (isSubscribed) {
          const attemptsList = (attemptsRes as any)?.data || attemptsRes || [];
          const readinessObj = (readinessRes as any)?.data || readinessRes || null;
          setStudentTheoryAttempts(attemptsList);
          setStudentReadinessScore(readinessObj);
          setStudentTheoryLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error fetching student theory analytics:", err);
        if (isSubscribed) setStudentTheoryLoading(false);
      });
    return () => {
      isSubscribed = false;
    };
  }, [selectedStudent]);

  const handleVerifyStudentReadiness = async () => {
    if (!selectedStudent || !studentReadinessScore?.id) return;
    setVerifyingReadiness(true);
    try {
      const res = await apiClient.theory.verifyReadinessScore({
        student_id: selectedStudent,
        verified: true,
        notes: readinessNotes,
        verified_by: user?.id,
      });
      if (!res.success) throw new Error(res.error || "Failed to verify readiness");
      setStudentReadinessScore({
        ...studentReadinessScore,
        instructor_verified: true,
        verification_notes: readinessNotes,
      });
      toast({
        title: "Test Readiness Verified",
        description: "Student's driving test readiness verified successfully.",
      });
    } catch (err: any) {
      toast({
        title: "Verification Failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setVerifyingReadiness(false);
    }
  };

  // Feature gating: instructors need an active subscription or trial to access premium features
  const hasAccess = subscription.subscribed || subscription.onTrial;
  const freeSections: Section[] = ["home", "profile", "subscription"];
  const isGated = !hasAccess && !freeSections.includes(section);

  useEffect(() => {
    if (user) {
      fetchBookings();
      fetchMessages();
      fetchProfile();
      fetchStudentsAndProgress();
      fetchCancellationRequests();
      fetchDisputes();
      supabase.from("instructor_availability").select("id").eq("instructor_id", user.id).limit(1).then(({ data }) => {
        setHasAvailability(!!(data && data.length > 0));
      });
    }
  }, [user]);

  // Realtime subscriptions for all data
  useEffect(() => {
    if (!user) return;
    const bookingsChannel = supabase
      .channel('instructor-bookings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings', filter: `instructor_id=eq.${user.id}` }, () => {
        fetchBookings();
        fetchStudentsAndProgress();
        fetchCancellationRequests();
      })
      .subscribe();

    const messagesChannel = supabase
      .channel('instructor-messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${user.id}` }, () => {
        fetchMessages();
        if (selectedConvo) openConversation(selectedConvo);
      })
      .subscribe();

    const cancellationsChannel = supabase
      .channel('instructor-cancellations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cancellation_requests' }, () => {
        fetchCancellationRequests();
      })
      .subscribe();

    const disputesChannel = supabase
      .channel('instructor-disputes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'disputes', filter: `against=eq.${user.id}` }, () => {
        fetchDisputes();
      })
      .subscribe();

    const reviewsChannel = supabase
      .channel('instructor-reviews')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews', filter: `instructor_id=eq.${user.id}` }, () => {
        fetchBookings();
      })
      .subscribe();

    const feedbackChannel = supabase
      .channel('instructor-feedback')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'lesson_feedback', filter: `instructor_id=eq.${user.id}` }, () => {
        fetchStudentsAndProgress();
      })
      .subscribe();

    const skillChannel = supabase
      .channel('instructor-skills')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'skill_progress', filter: `instructor_id=eq.${user.id}` }, () => {
        fetchStudentsAndProgress();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(bookingsChannel);
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(cancellationsChannel);
      supabase.removeChannel(disputesChannel);
      supabase.removeChannel(reviewsChannel);
      supabase.removeChannel(feedbackChannel);
      supabase.removeChannel(skillChannel);
    };
  }, [user, selectedConvo]);

  useEffect(() => {
    const checkoutStatus = searchParams.get("checkout");
    if (checkoutStatus === "success") {
      checkSubscription();
      toast({ title: "Payment approved! ✅", description: "Your subscription is now active and your profile is visible to learners." });
      setSearchParams({}, { replace: true });
    } else if (checkoutStatus === "cancelled") {
      toast({ title: "Payment declined ❌", description: "Your payment was not completed. Please try again or use a different payment method.", variant: "destructive" });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const fetchProfile = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
    setProfile(data);
  };

  const fetchBookings = async () => {
    const { data } = await supabase.from("bookings").select("*").eq("instructor_id", user!.id).order("booking_date", { ascending: true });
    setBookings(data || []);
  };

  const fetchStudentsAndProgress = async () => {
    const { data: bkgs } = await supabase.from("bookings").select("student_id, student_name, status").eq("instructor_id", user!.id);
    if (!bkgs) return;
    const studentMap = new Map<string, { name: string; lessonCount: number }>();
    bkgs.forEach((b) => {
      if (!studentMap.has(b.student_id)) studentMap.set(b.student_id, { name: b.student_name || "Student", lessonCount: 0 });
      if (["confirmed", "completed"].includes(b.status)) studentMap.get(b.student_id)!.lessonCount++;
    });
    const { data: progressData } = await supabase.from("progress_updates").select("*").eq("instructor_id", user!.id).order("created_at", { ascending: false });
    const progressMap = new Map<string, ProgressUpdate[]>();
    progressData?.forEach((p: any) => {
      if (!progressMap.has(p.student_id)) progressMap.set(p.student_id, []);
      progressMap.get(p.student_id)!.push(p);
    });
    setStudents(Array.from(studentMap.entries()).map(([userId, info]) => ({
      userId, name: info.name, lessonCount: info.lessonCount, progress: progressMap.get(userId) || [],
    })));
  };

  const fetchCancellationRequests = async () => {
    const { data } = await supabase.from("cancellation_requests").select("*").eq("status", "pending").order("created_at", { ascending: false });
    if (data) {
      const bookingIds = data.map((cr: any) => cr.booking_id);
      const { data: relatedBookings } = await supabase.from("bookings").select("*").in("id", bookingIds).eq("instructor_id", user!.id);
      const validBookingIds = new Set(relatedBookings?.map((b) => b.id) || []);
      const bookingMap = new Map(relatedBookings?.map((b) => [b.id, b]) || []);
      const requesterIds = [...new Set(data.map((cr: any) => cr.requested_by))];
      const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", requesterIds);
      const nameMap = new Map(profiles?.map((p) => [p.user_id, p.full_name]) || []);
      setCancellationRequests(data.filter((cr: any) => validBookingIds.has(cr.booking_id)).map((cr: any) => ({
        ...cr, booking: bookingMap.get(cr.booking_id), requester_name: nameMap.get(cr.requested_by) || "Student",
      })));
    }
  };

  const fetchDisputes = async () => {
    const { data } = await supabase.from("disputes").select("*").eq("against", user!.id).order("created_at", { ascending: false });
    if (data) {
      const raiserIds = [...new Set(data.map((d: any) => d.raised_by))];
      if (raiserIds.length > 0) {
        const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", raiserIds);
        const nameMap = new Map(profiles?.map((p) => [p.user_id, p.full_name]) || []);
        setDisputes(data.map((d: any) => ({ ...d, raiser_name: nameMap.get(d.raised_by) || "Student" })));
      } else setDisputes(data);
    }
  };

  const fetchMessages = async () => {
    const { data } = await supabase.from("messages").select("*").or(`sender_id.eq.${user!.id},receiver_id.eq.${user!.id}`).order("created_at", { ascending: false });
    if (data) {
      setMessages(data);
      const convoMap = new Map<string, Conversation>();
      for (const msg of data) {
        const otherId = msg.sender_id === user!.id ? msg.receiver_id : msg.sender_id;
        if (!convoMap.has(otherId)) convoMap.set(otherId, { userId: otherId, name: "", lastMessage: msg.content, unread: msg.sender_id !== user!.id && !msg.read ? 1 : 0, lastAt: msg.created_at });
        else if (msg.sender_id !== user!.id && !msg.read) convoMap.get(otherId)!.unread++;
      }
      const ids = Array.from(convoMap.keys());
      if (ids.length > 0) {
        const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", ids);
        profiles?.forEach((p) => { const c = convoMap.get(p.user_id); if (c) c.name = p.full_name || "Unknown"; });
      }
      setConversations(Array.from(convoMap.values()));
    }
  };

  const handleBookingAction = async (bookingId: string, status: string) => {
    await supabase.from("bookings").update({ status }).eq("id", bookingId);
    // Send booking status change email to student
    if (status === "confirmed" || status === "declined") {
      supabase.functions.invoke('notify-user', {
        body: { action: 'notify-booking-status', bookingId, status },
      });
    }
    toast({ title: `Booking ${status}` }); fetchBookings(); fetchStudentsAndProgress();
  };

  const handleEmergencyCancel = async () => {
    if (!cancelBookingId || !cancelReason.trim()) return;
    await supabase.from("cancellation_requests").insert({ booking_id: cancelBookingId, requested_by: user!.id, reason: cancelReason.trim(), request_type: "instructor_cancel", status: "approved" });
    await supabase.from("bookings").update({ status: "cancelled", cancellation_reason: cancelReason.trim() }).eq("id", cancelBookingId);
    // Send cancellation notification emails to both parties
    supabase.functions.invoke('notify-cancellation', {
      body: { bookingId: cancelBookingId, reason: cancelReason.trim(), cancelledBy: 'Instructor' },
    });
    toast({ title: "Booking cancelled", description: "The student has been notified." });
    setCancelDialogOpen(false); setCancelReason(""); setCancelBookingId(null); fetchBookings();
  };

  const handleCancellationResponse = async (requestId: string, approved: boolean) => {
    const request = cancellationRequests.find((cr) => cr.id === requestId);
    if (!request) return;
    await supabase.from("cancellation_requests").update({ status: approved ? "approved" : "denied", response_note: approved ? null : denyNote.trim() || null, resolved_at: new Date().toISOString() }).eq("id", requestId);
    if (approved) {
      await supabase.from("bookings").update({ status: "cancelled", cancellation_reason: request.reason }).eq("id", request.booking_id);
      // Send cancellation notification emails
      supabase.functions.invoke('notify-cancellation', {
        body: { bookingId: request.booking_id, reason: request.reason, cancelledBy: 'Student (approved by instructor)' },
      });
    }
    toast({ title: approved ? "Cancellation approved" : "Cancellation denied" }); setDenyNote(""); fetchCancellationRequests(); fetchBookings();
  };

  const addProgressUpdate = async () => {
    if (!selectedStudent || !progressText.trim()) return;
    await supabase.from("progress_updates").insert({ instructor_id: user!.id, student_id: selectedStudent, content: progressText.trim(), lesson_number: progressLesson ? Number(progressLesson) : null });
    // Send progress update email to student
    supabase.functions.invoke('notify-user', {
      body: { action: 'notify-progress-update', studentId: selectedStudent, content: progressText.trim(), lessonNumber: progressLesson || undefined },
    });
    toast({ title: "Progress update added!" }); setProgressText(""); setProgressLesson(""); fetchStudentsAndProgress();
  };

  const handleCertifyMilestone = async () => {
    if (!selectedStudent || !selectedMilestoneKey) return;
    const def = OFFICIAL_MILESTONES.find((m) => m.key === selectedMilestoneKey);
    if (!def) return;
    setCertifyingMilestone(true);
    try {
      const res = await progressApi.recordMilestone({
        student_id: selectedStudent,
        milestone_key: def.key,
        title: def.title,
        description: def.description,
        certified_by: user!.id,
      });
      if (res.success) {
        toast({
          title: "Milestone Certified 🏆",
          description: `"${def.title}" officially awarded to ${selectedStudentInfo?.name}.`,
        });
        setSelectedMilestoneKey("");
      } else {
        toast({ title: "Failed to record milestone", description: res.error, variant: "destructive" });
      }
    } finally {
      setCertifyingMilestone(false);
    }
  };

  const handleFetchAiStudentAdvice = async () => {
    if (!selectedStudent) return;
    setLoadingAiAdvice(true);
    try {
      const res = await aiApi.summarizeLearnerProgress(selectedStudent);
      if (res.success) {
        setAiStudentAdvice(res.data);
        toast({ title: "AI Analysis Ready ✨", description: "Review suggested revision topics and drills." });
      }
    } finally {
      setLoadingAiAdvice(false);
    }
  };

  const openConversation = async (userId: string) => {
    setSelectedConvo(userId);
    setConvoMessages(messages.filter((m) => (m.sender_id === userId && m.receiver_id === user!.id) || (m.sender_id === user!.id && m.receiver_id === userId)).reverse());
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

  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const confirmedBookings = bookings.filter((b) => b.status === "confirmed");
  const completedBookings = bookings.filter((b) => b.status === "completed");
  const cancelledBookings = bookings.filter((b) => ["cancelled", "declined"].includes(b.status));
  const refundedBookings = bookings.filter((b) => b.status === "refunded");
  const totalEarnings = [...confirmedBookings, ...completedBookings].reduce((acc, b) => acc + Number(b.price), 0);
  const unreadCount = conversations.reduce((acc, c) => acc + c.unread, 0);
  const selectedStudentInfo = students.find((s) => s.userId === selectedStudent);
  const firstName = profile?.full_name?.split(" ")[0] || "there";
  const initials = profile?.full_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2) || "?";

  const verificationStatus = profile?.verification_status || "unverified";
  if (profile && verificationStatus !== "verified") {
    return (
      <div className="min-h-screen bg-background">
        <div className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
          <div className="container flex h-14 items-center justify-between px-4 sm:px-6">
            <Link to="/" className="font-display text-lg font-bold text-primary tracking-tight">Visual Drive</Link>
            <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={async () => { await signOut(); navigate("/"); }}>
              <LogOut className="h-4 w-4" /><span className="hidden sm:inline ml-1.5">Sign out</span>
            </Button>
          </div>
        </div>
        <main className="container px-4 sm:px-6 pt-24 pb-16 max-w-xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center space-y-6">
            <div className="mx-auto h-20 w-20 rounded-2xl bg-amber-500/10 flex items-center justify-center">
              <Shield className="h-10 w-10 text-amber-500" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">
                {verificationStatus === "pending" ? "Verification In Progress" : verificationStatus === "rejected" ? "Verification Rejected" : "Verification Required"}
              </h1>
              <p className="text-muted-foreground mt-2 text-sm max-w-md mx-auto">
                {verificationStatus === "pending" ? "Your documents are currently being reviewed. This usually takes 1–2 business days."
                  : verificationStatus === "rejected" ? "Your verification was not approved. Please review the notes below and resubmit."
                  : "Before you can access your dashboard, you need to verify your identity."}
              </p>
            </div>
            {profile?.verification_notes && (
              <div className="rounded-lg border border-border bg-muted/50 p-4 text-left">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Admin Notes</p>
                <p className="text-sm text-foreground">{profile.verification_notes}</p>
              </div>
            )}
            <Card className="text-left">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Required Documents</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { title: "Driving Instructor Licence (ADI Badge)", desc: "A clear photo of your approved driving instructor badge" },
                  { title: "Proof of Identity", desc: "Government-issued photo ID" },
                  { title: "Proof of Insurance", desc: "Valid instructor car insurance certificate" },
                  { title: "DBS Check Certificate", desc: "Enhanced DBS check dated within the last 3 years" },
                ].map((doc, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-lg border border-border/60 p-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">{i + 1}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{doc.title}</p>
                      <p className="text-xs text-muted-foreground">{doc.desc}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="text-left">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileText className="h-4 w-4 text-primary" /> Upload Your Documents</CardTitle></CardHeader>
              <CardContent><DocumentUpload /></CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    );
  }

  const sidebarItems: { key: Section; icon: any; label: string; badge?: number; dot?: boolean }[] = [
    { key: "home", icon: Home, label: "Home" },
    { key: "bookings", icon: BookOpen, label: "Bookings" },
    { key: "calendar", icon: Calendar, label: "Calendar" },
    { key: "students", icon: Users, label: "Students" },
    { key: "messages", icon: MessageSquare, label: "Messages", badge: unreadCount },
    { key: "earnings", icon: DollarSign, label: "Earnings" },
    { key: "reports", icon: Receipt, label: "Reports" },
    { key: "finances", icon: TrendingUp, label: "Finances" },
    { key: "availability", icon: CalendarDays, label: "Availability" },
    { key: "plans", icon: GraduationCap, label: "Lesson Plans" },
    { key: "notes", icon: FileText, label: "Lesson Notes" },
    { key: "ai-copilot", icon: Sparkles, label: "AI Copilot" },
    { key: "profile", icon: User, label: "Profile" },
    { key: "subscription", icon: CreditCard, label: "Billing", dot: !subscription.subscribed },
    { key: "cancellations", icon: AlertTriangle, label: "Cancellations", badge: cancellationRequests.length },
    { key: "disputes", icon: Shield, label: "Disputes", badge: disputes.length },
    { key: "emails", icon: Mail, label: "Emails" },
    { key: "reflections", icon: BookOpen, label: "Reflections" },
    { key: "school", icon: Building2, label: "My School" },
  ];

  const currentLabel = sidebarItems.find(i => i.key === section)?.label || "Dashboard";

  // Waitlist gate: instructors who registered before public launch are held here
  // until admin presses "Launch & grant trials" in the admin panel.
  if (profile?.waitlisted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md text-center rounded-3xl border border-border bg-card p-10 shadow-card"
        >
          <div className="mx-auto h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
            <Sparkles className="h-7 w-7 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-extrabold mb-2">You're on the waiting list</h1>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">
            Visual Drive is launching soon. As a thank you for joining early, you'll get a
            <span className="font-semibold text-foreground"> free 7-day trial</span> the moment we go live —
            we'll email you when your dashboard unlocks.
          </p>
          <div className="rounded-xl bg-secondary/60 px-4 py-3 text-xs text-muted-foreground mb-6">
            No payment required yet. Sit tight!
          </div>
          <Button onClick={signOut} variant="outline" className="w-full h-11 rounded-full">
            <LogOut className="h-4 w-4 mr-2" /> Sign out
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <ErrorBoundary moduleName="Instructor Diary">
      {/* Checkout loading overlay */}
      {checkoutLoading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
            <p className="text-lg font-semibold text-foreground">Redirecting to Stripe…</p>
            <p className="text-sm text-muted-foreground">You'll be taken to the secure checkout page</p>
          </div>
        </motion.div>
      )}
      <DashboardShell
        brand={{ name: "Visual Drive", tagline: "Instructor Platform" }}
        navItems={sidebarItems.map((item) => ({
          ...item,
          locked: !hasAccess && !freeSections.includes(item.key),
          badge: !hasAccess && !freeSections.includes(item.key) ? undefined : item.badge,
        }))}
        activeKey={section}
        onNavChange={(k) => setSection(k as Section)}
        user={{ name: profile?.full_name || "Instructor", initials, roleLabel: "Driving Instructor" }}
        sidebarStat={
          <>
            <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1.5 uppercase tracking-wider">
              <span>Earnings</span>
              <span className="font-semibold text-foreground normal-case">£{totalEarnings.toFixed(0)}</span>
            </div>
            <div className="h-1.5 rounded-full bg-background/60 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all" style={{ width: `${Math.min((totalEarnings / 5000) * 100, 100)}%` }} />
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">{students.length} student{students.length !== 1 ? "s" : ""}</p>
          </>
        }
        currentLabel={currentLabel}
        searchPlaceholder="Search students, bookings…"
        onSignOut={async () => { await signOut(); navigate("/"); }}
      >
          {/* Subscription banner */}
          {!subscription.subscribed && !subscription.onTrial && section === "home" && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6 rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground">Your profile is hidden from learners</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Subscribe to make your profile visible.</p>
                </div>
              </div>
              <Button size="sm" className="shrink-0" disabled={checkoutLoading} onClick={async () => {
                setCheckoutLoading(true);
                try {
                  const { data, error } = await supabase.functions.invoke("create-checkout");
                  if (error) throw error; if (data?.error) throw new Error(data.error);
                  if (data?.url) window.location.href = data.url;
                } catch (err: any) { toast({ title: "Checkout failed", description: err.message, variant: "destructive" }); setCheckoutLoading(false); }
              }}>
                <CreditCard className="h-4 w-4 mr-1.5" /> Subscribe — £8.99/mo
              </Button>
            </motion.div>
          )}

          {/* Trial banner */}
          {subscription.onTrial && subscription.trialEndsAt && section === "home" && (() => {
            const trialEnd = new Date(subscription.trialEndsAt!).getTime();
            const daysLeft = Math.max(0, Math.ceil((trialEnd - Date.now()) / 86400000));
            const daysElapsed = 7 - daysLeft;
            const progress = Math.min(100, Math.round((daysElapsed / 7) * 100));
            return (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="h-11 w-11 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground">
                        🎉 Free Trial — <span className="text-primary">{daysLeft} day{daysLeft !== 1 ? "s" : ""} remaining</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Your profile is visible to learners. Subscribe before your trial ends to keep it live.
                      </p>
                    </div>
                  </div>
                  <Button size="sm" className="shrink-0" disabled={checkoutLoading} onClick={async () => {
                    setCheckoutLoading(true);
                    try {
                      const { data, error } = await supabase.functions.invoke("create-checkout");
                      if (error) throw error; if (data?.error) throw new Error(data.error);
                      if (data?.url) window.location.href = data.url;
                    } catch (err: any) { toast({ title: "Checkout failed", description: err.message, variant: "destructive" }); setCheckoutLoading(false); }
                  }}>
                    <CreditCard className="h-4 w-4 mr-1.5" /> Subscribe — £8.99/mo
                  </Button>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1.5 font-medium">
                    <span>Day {daysElapsed} of 7</span>
                    <span>{daysLeft} day{daysLeft !== 1 ? "s" : ""} left</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className={`h-full rounded-full ${progress >= 80 ? "bg-destructive" : progress >= 50 ? "bg-amber-500" : "bg-primary"}`}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })()}

          {/* Feature paywall overlay for gated sections */}
          {isGated && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-16 sm:py-24 text-center">
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
                <CreditCard className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-display text-xl font-bold mb-2">Subscription Required</h3>
              <p className="text-sm text-muted-foreground max-w-md mb-6">
                Your free trial has ended. Subscribe to access {currentLabel}, manage your bookings, message students, and keep your profile visible.
              </p>
              <Button size="lg" className="rounded-full px-8" disabled={checkoutLoading} onClick={async () => {
                setCheckoutLoading(true);
                try {
                  const { data, error } = await supabase.functions.invoke("create-checkout");
                  if (error) throw error; if (data?.error) throw new Error(data.error);
                  if (data?.url) window.location.href = data.url;
                } catch (err: any) { toast({ title: "Checkout failed", description: err.message, variant: "destructive" }); setCheckoutLoading(false); }
              }}>
                <CreditCard className="h-4 w-4 mr-2" /> Subscribe — £8.99/mo
              </Button>
              <button onClick={() => setSection("home")} className="mt-4 text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2">
                Back to Home
              </button>
            </motion.div>
          )}

          {/* ═══════════ HOME ═══════════ */}
          {section === "home" && (
            <div className="space-y-6">
              {/* Greeting hero */}
              <PortalHero
                eyebrow="Instructor Hub"
                title={
                  <>
                    {(() => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; })()}, {firstName} <span className="inline-block">👋</span>
                  </>
                }
                subtitle="Here's what's happening with your driving business today."
                image={portalHero.instructor.src}
                imageFallback={portalHero.instructor.fallback}
                actions={
                  <>
                    <Button size="sm" className="rounded-xl bg-white text-primary hover:bg-white/90 shadow-sm" onClick={() => setSection("calendar")}>
                      <CalendarDays className="h-3.5 w-3.5 mr-1.5" /> My diary
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={() => setSection("bookings")}>
                      <BookOpen className="h-3.5 w-3.5 mr-1.5" /> Bookings
                    </Button>
                  </>
                }
                highlights={[
                  { icon: CalendarDays, label: "Total lessons", value: bookings.length },
                  { icon: DollarSign, label: "Lifetime earnings", value: `£${totalEarnings.toFixed(0)}` },
                  { icon: Users, label: "Students", value: students.length },
                  { icon: BarChart3, label: "Rating", value: profile?.average_rating ? Number(profile.average_rating).toFixed(1) : "—" },
                ]}
              />

              {/* Onboarding Checklist */}
              <OnboardingChecklist
                profile={profile}
                hasAvailability={hasAvailability}
                hasBookings={bookings.length > 0}
                isSubscribed={subscription.subscribed}
                onNavigate={(s) => setSection(s as Section)}
              />

              {/* Stat cards (mockup style) */}
              {(() => {
                const now = new Date();
                const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - now.getDay()); startOfWeek.setHours(0,0,0,0);
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const lessonsThisWeek = bookings.filter(b => {
                  const d = new Date(b.booking_date);
                  return d >= startOfWeek && ["confirmed","completed"].includes(b.status);
                }).length;
                const earningsThisMonth = bookings.filter(b => {
                  const d = new Date(b.booking_date);
                  return d >= startOfMonth && ["confirmed","completed"].includes(b.status);
                }).reduce((a,b) => a + Number(b.price), 0);
                const newStudentsThisMonth = new Set(
                  bookings.filter(b => new Date(b.created_at) >= startOfMonth).map(b => b.student_id)
                ).size;
                const rating = profile?.average_rating ? Number(profile.average_rating).toFixed(1) : "—";
                const ratingCount = profile?.review_count ?? 0;

                const stats = [
                  { icon: CalendarDays, label: "Lessons this week", value: String(lessonsThisWeek), delta: lessonsThisWeek > 0 ? `${lessonsThisWeek} scheduled` : "No lessons yet", tone: "blue" },
                  { icon: DollarSign, label: "Earnings this month", value: `£${earningsThisMonth.toLocaleString()}`, delta: earningsThisMonth > 0 ? "Lifetime £" + totalEarnings.toFixed(0) : "Start earning", tone: "emerald" },
                  { icon: Users, label: "New students", value: String(newStudentsThisMonth), delta: `${students.length} total`, tone: "violet" },
                  { icon: BarChart3, label: "Your rating", value: rating === "—" ? "—" : `${rating}`, delta: ratingCount > 0 ? `★★★★★ (${ratingCount})` : "No reviews yet", tone: "amber" },
                ] as const;

                const tones: Record<string, { bg: string; fg: string }> = {
                  blue: { bg: "bg-blue-50", fg: "text-blue-600" },
                  emerald: { bg: "bg-emerald-50", fg: "text-emerald-600" },
                  violet: { bg: "bg-violet-50", fg: "text-violet-600" },
                  amber: { bg: "bg-amber-50", fg: "text-amber-600" },
                };

                return (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {stats.map((s, i) => {
                      const t = tones[s.tone];
                      return (
                        <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.4 }}>
                          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm hover:shadow-md transition-shadow h-full">
                            <div className="flex items-start gap-4">
                              <div className={`h-12 w-12 rounded-full ${t.bg} flex items-center justify-center shrink-0`}>
                                <s.icon className={`h-5 w-5 ${t.fg}`} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">{s.label}</p>
                                <p className="font-display text-2xl sm:text-[28px] font-bold tracking-tight mt-0.5 leading-none">{s.value}</p>
                                <p className="text-[11px] text-muted-foreground mt-2 truncate">{s.delta}</p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Weekly calendar */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <DashboardCalendar role="instructor" />
              </motion.div>

              {/* Earnings + Upcoming lessons */}
              <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
                  <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-sm h-full">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Earnings overview</p>
                        <h3 className="font-display text-lg font-bold mt-0.5">This month</h3>
                      </div>
                      <Button size="sm" variant="outline" className="h-8 rounded-lg text-xs" onClick={() => setSection("earnings")}>
                        View details <ChevronRight className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                    <EarningsDashboard />
                  </div>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                  <div className="rounded-2xl border border-border/70 bg-card shadow-sm h-full flex flex-col">
                    <div className="px-5 sm:px-6 pt-5 pb-3 flex items-center justify-between border-b border-border/40">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Up next</p>
                        <h3 className="font-display text-lg font-bold mt-0.5">Upcoming lessons</h3>
                      </div>
                      {confirmedBookings.length > 0 && (
                        <button onClick={() => setSection("bookings")} className="text-xs text-primary font-semibold hover:underline">View all</button>
                      )}
                    </div>
                    <div className="flex-1 px-3 sm:px-4 py-3 space-y-1">
                      {confirmedBookings.length === 0 ? (
                        <div className="text-center py-10">
                          <CalendarDays className="h-10 w-10 text-muted-foreground/25 mx-auto mb-2" />
                          <p className="text-xs text-muted-foreground">No upcoming lessons</p>
                        </div>
                      ) : confirmedBookings.slice(0, 5).map((b) => {
                        const date = new Date(b.booking_date);
                        const today = new Date(); today.setHours(0,0,0,0);
                        const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
                        const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
                        const dayLabel = isSameDay(date, today) ? "Today" : isSameDay(date, tomorrow) ? "Tomorrow" : format(date, "EEE d MMM");
                        const studentInitials = (b.student_name || "S").split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase();
                        return (
                          <div key={b.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-secondary/60 transition-colors">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shrink-0">
                              <span className="text-[11px] font-bold text-primary-foreground">{studentInitials}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">{b.student_name || "Student"}</p>
                              <p className="text-[11px] text-muted-foreground truncate">{b.duration}h lesson</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-[11px] font-medium text-foreground/80">{dayLabel}</p>
                              <p className="text-[10px] text-muted-foreground">{b.booking_time}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <button onClick={() => setSection("calendar")} className="text-xs text-primary font-semibold py-3 px-5 border-t border-border/40 text-left hover:bg-secondary/40 rounded-b-2xl transition-colors flex items-center gap-1">
                      View full schedule <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              </div>

              {/* Pending requests (only when present) */}
              {pendingBookings.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-50/40 p-5 sm:p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg bg-amber-500/15 flex items-center justify-center"><Clock className="h-3.5 w-3.5 text-amber-600" /></div>
                        <h3 className="font-display text-base font-bold">Pending requests ({pendingBookings.length})</h3>
                      </div>
                      <button onClick={() => setSection("bookings")} className="text-xs text-primary font-semibold hover:underline">Review all</button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {pendingBookings.slice(0, 4).map((b) => (
                        <div key={b.id} className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border/50">
                          <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex flex-col items-center justify-center shrink-0">
                            <span className="text-[9px] font-semibold text-amber-600 uppercase">{format(new Date(b.booking_date), "MMM")}</span>
                            <span className="text-sm font-bold text-amber-600 leading-none">{format(new Date(b.booking_date), "dd")}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{b.student_name || "Student"}</p>
                            <p className="text-[11px] text-muted-foreground">{b.booking_time} · {b.duration}h · £{b.price}</p>
                          </div>
                          <div className="flex gap-1">
                            <Button size="sm" className="h-8 text-[11px] rounded-lg px-2.5" onClick={() => handleBookingAction(b.id, "confirmed")}>Accept</Button>
                            <Button size="sm" variant="ghost" className="h-8 text-[11px] text-destructive px-2" onClick={() => handleBookingAction(b.id, "declined")}>Decline</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* AI Voice-to-Notes Assistant Tile */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-bold text-foreground">AI Voice-to-Notes Assistant</h3>
                        <Badge variant="success" className="text-[10px]">Speech-to-Summary</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 max-w-xl leading-relaxed">
                        Dictate your post-lesson debrief. Our UK AI engine automatically extracts driving strengths, faults to correct, Highway Code homework, and a parent update SMS.
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="premium" className="rounded-xl shrink-0 text-xs" onClick={() => setSection("notes")}>
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" /> Record Voice Debrief
                  </Button>
                </div>
              </motion.div>

              {/* Referral Widget */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <ReferralWidget />
              </motion.div>
            </div>
          )}

          {/* ═══════════ BOOKINGS ═══════════ */}
          {!isGated && section === "bookings" && (
            <div className="space-y-6">
              {pendingBookings.length > 0 && (
                <div>
                  <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2"><Clock className="h-4 w-4 text-amber-500" /> Pending Requests ({pendingBookings.length})</h3>
                  <div className="space-y-2">
                    {pendingBookings.map((b) => (
                      <Card key={b.id} className="bg-card border-l-4 border-l-amber-500/60 hover:shadow-sm transition-shadow">
                        <CardContent className="py-4 px-4 sm:px-5">
                          <div className="flex items-start justify-between flex-wrap gap-3">
                            <div className="flex items-center gap-3">
                              <div className="h-11 w-11 rounded-xl bg-amber-500/10 flex flex-col items-center justify-center shrink-0">
                                <span className="text-[10px] font-medium text-amber-600 leading-none">{format(new Date(b.booking_date), "MMM")}</span>
                                <span className="text-base font-bold text-amber-600 leading-none">{format(new Date(b.booking_date), "dd")}</span>
                              </div>
                              <div>
                                <p className="font-medium text-sm">{b.student_name || "Student"}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(b.booking_date), "EEEE")} at {b.booking_time} · {b.duration}h · £{b.price}</p>
                                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                  <Badge variant="outline" className="text-[9px] uppercase font-mono bg-secondary">
                                    {b.payment_status || "unpaid"}
                                  </Badge>
                                  {b.lesson_type && (
                                    <Badge variant="outline" className="text-[9px] capitalize">
                                      {b.lesson_type.replace(/_/g, " ")}
                                    </Badge>
                                  )}
                                  {b.rescheduled_from_id && (
                                    <Badge variant="secondary" className="text-[9px] bg-blue-500/10 text-blue-600 border-blue-500/20">
                                      Rescheduled
                                    </Badge>
                                  )}
                                </div>
                                {b.notes && <p className="text-xs text-muted-foreground mt-1 italic">"{b.notes}"</p>}
                                {b.pickup_location && <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1"><MapPin className="h-3 w-3" /> {b.pickup_location}</p>}
                              </div>
                            </div>
                            <div className="flex gap-2 items-center flex-wrap">
                              <Button size="sm" className="h-8 text-xs rounded-lg" onClick={() => handleBookingAction(b.id, "confirmed")}><CheckCircle className="h-3 w-3 mr-1" /> Confirm</Button>
                              <RescheduleBookingDialog
                                bookingId={b.id}
                                instructorId={user!.id}
                                currentDate={b.booking_date}
                                currentTime={b.booking_time}
                                duration={Number(b.duration)}
                                onRescheduled={fetchBookings}
                              >
                                <Button size="sm" variant="outline" className="h-8 text-xs rounded-lg">Reschedule</Button>
                              </RescheduleBookingDialog>
                              <Button size="sm" variant="outline" className="h-8 text-xs rounded-lg text-destructive hover:text-destructive" onClick={() => handleBookingAction(b.id, "declined")}><XCircle className="h-3 w-3 mr-1" /> Decline</Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Confirmed Lessons</h3>
                {confirmedBookings.length === 0 ? (
                  <Card className="border-dashed border-border/50"><CardContent className="py-10 text-center"><CalendarDays className="h-10 w-10 text-muted-foreground/25 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No confirmed lessons</p></CardContent></Card>
                ) : (
                  <div className="space-y-2">
                    {confirmedBookings.map((b) => (
                      <Card key={b.id} className="bg-card border-l-4 border-l-primary/60 hover:shadow-sm transition-shadow">
                        <CardContent className="py-4 px-4 sm:px-5">
                          <div className="flex items-start justify-between flex-wrap gap-3">
                            <div className="flex items-center gap-3">
                              <div className="h-11 w-11 rounded-xl bg-primary/10 flex flex-col items-center justify-center shrink-0">
                                <span className="text-[10px] font-medium text-primary leading-none">{format(new Date(b.booking_date), "MMM")}</span>
                                <span className="text-base font-bold text-primary leading-none">{format(new Date(b.booking_date), "dd")}</span>
                              </div>
                              <div>
                                <p className="font-medium text-sm">{b.student_name || "Student"}</p>
                                <p className="text-xs text-muted-foreground">{format(new Date(b.booking_date), "EEEE")} at {b.booking_time} · {b.duration}h · £{b.price}</p>
                                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                  <Badge variant="outline" className="text-[9px] uppercase font-mono bg-secondary">
                                    {b.payment_status || "unpaid"}
                                  </Badge>
                                  {b.lesson_type && (
                                    <Badge variant="outline" className="text-[9px] capitalize">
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
                            <div className="flex gap-2 items-center flex-wrap">
                              <Button size="sm" variant="outline" className="h-8 text-xs rounded-lg" onClick={() => handleBookingAction(b.id, "completed")}><CheckCircle className="h-3 w-3 mr-1" /> Complete</Button>
                              <RescheduleBookingDialog
                                bookingId={b.id}
                                instructorId={user!.id}
                                currentDate={b.booking_date}
                                currentTime={b.booking_time}
                                duration={Number(b.duration)}
                                onRescheduled={fetchBookings}
                              >
                                <Button size="sm" variant="outline" className="h-8 text-xs rounded-lg">Reschedule</Button>
                              </RescheduleBookingDialog>
                              <Button size="sm" variant="ghost" className="h-8 text-xs text-destructive" onClick={() => { setCancelBookingId(b.id); setCancelDialogOpen(true); }}><XCircle className="h-3 w-3 mr-1" /> Cancel</Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {completedBookings.length > 0 && (
                <div>
                  <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" /> Completed ({completedBookings.length})</h3>
                  <div className="space-y-2">
                    {completedBookings.map((b) => (
                      <Card key={b.id} className="bg-card border-border/40 opacity-70 hover:opacity-90 transition-opacity">
                        <CardContent className="py-3 px-4 flex items-center justify-between flex-wrap gap-3">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-11 rounded-xl bg-primary/5 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[10px] font-medium text-primary/60 leading-none">{format(new Date(b.booking_date), "MMM")}</span>
                              <span className="text-base font-bold text-primary/60 leading-none">{format(new Date(b.booking_date), "dd")}</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm">{b.student_name || "Student"}</p>
                              <p className="text-xs text-muted-foreground">{b.booking_time} · {b.duration}h · £{b.price}</p>
                            </div>
                          </div>
                          <Badge variant="secondary" className="bg-primary/10 text-primary/70 border-primary/15"><CheckCircle className="h-3 w-3 mr-1" /> Completed</Badge>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {cancelledBookings.length > 0 && (
                <div>
                  <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2"><XCircle className="h-4 w-4 text-destructive" /> Cancelled</h3>
                  <div className="space-y-2">
                    {cancelledBookings.map((b) => (
                      <Card key={b.id} className="bg-card border-border/40 opacity-60 hover:opacity-80 transition-opacity">
                        <CardContent className="py-3 px-4 flex items-center justify-between flex-wrap gap-3">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-11 rounded-xl bg-destructive/5 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[10px] font-medium text-destructive/60 leading-none">{format(new Date(b.booking_date), "MMM")}</span>
                              <span className="text-base font-bold text-destructive/60 leading-none">{format(new Date(b.booking_date), "dd")}</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm">{b.student_name || "Student"}</p>
                              <p className="text-xs text-muted-foreground">{b.booking_time} · {b.duration}h</p>
                              {b.cancellation_reason && <p className="text-xs text-destructive mt-0.5">"{b.cancellation_reason}"</p>}
                            </div>
                          </div>
                          <Badge variant="destructive" className="text-[10px]">{b.status}</Badge>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {refundedBookings.length > 0 && (
                <div>
                  <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-amber-500" /> Refunded
                    <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px]">{refundedBookings.length}</Badge>
                  </h3>
                  <div className="space-y-2">
                    {refundedBookings.map((b) => (
                      <Card key={b.id} className="bg-card border-l-4 border-l-amber-500/40 opacity-70 hover:opacity-90 transition-opacity">
                        <CardContent className="py-3 px-4 flex items-center justify-between flex-wrap gap-3">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-11 rounded-xl bg-amber-500/10 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[10px] font-medium text-amber-600/70 leading-none">{format(new Date(b.booking_date), "MMM")}</span>
                              <span className="text-base font-bold text-amber-600/70 leading-none">{format(new Date(b.booking_date), "dd")}</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm">{b.student_name || "Student"}</p>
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
            </div>
          )}

          {/* ═══════════ DISPUTES ═══════════ */}
          {!isGated && section === "disputes" && (
            <div className="space-y-6">
              {disputes.length === 0 ? (
                <Card className="border-dashed border-border/50"><CardContent className="py-10 text-center"><AlertTriangle className="h-10 w-10 text-muted-foreground/25 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No disputes raised against you.</p></CardContent></Card>
              ) : (
                <div className="space-y-2">
                  {disputes.map((d) => (
                    <Card key={d.id} className="bg-card border-l-4 border-l-amber-500/60">
                      <CardContent className="py-4 px-4 sm:px-5">
                        <div className="flex items-start justify-between flex-wrap gap-3">
                          <div>
                            <p className="font-medium text-sm">{d.raiser_name || "Student"}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 capitalize">{d.reason.replace("_", " ")}</p>
                            <p className="text-sm text-muted-foreground mt-1.5 italic">"{d.description}"</p>
                            <p className="text-[11px] text-muted-foreground mt-1">{format(new Date(d.created_at), "PPP")}</p>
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

          {/* ═══════════ STUDENTS ═══════════ */}
          {!isGated && section === "students" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="bg-card border-border/60 lg:col-span-1 flex flex-col overflow-hidden">
                <CardHeader className="pb-2 border-b border-border/40 shrink-0 px-4 py-3">
                  <CardTitle className="text-sm font-display flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> Your Students</CardTitle>
                </CardHeader>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {students.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 text-center px-4"><Users className="h-8 w-8 text-muted-foreground/20 mb-2" /><p className="text-xs text-muted-foreground">No students yet</p></div>
                  ) : students.map((s) => (
                    <button key={s.userId} onClick={() => setSelectedStudent(s.userId)}
                      className={`w-full text-left p-3 rounded-xl transition-all ${selectedStudent === s.userId ? "bg-primary/10 border border-primary/20 shadow-sm" : "hover:bg-secondary/80 border border-transparent"}`}>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-primary">{s.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{s.name}</span>
                            <Badge variant="secondary" className="text-[10px] h-5">{s.lessonCount} lesson{s.lessonCount !== 1 ? "s" : ""}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{s.progress.length} update{s.progress.length !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </Card>

              <Card className="bg-card border-border/60 lg:col-span-2 flex flex-col overflow-hidden">
                {selectedStudentInfo ? (
                  <>
                    <div className="px-4 py-3 border-b border-border/40 bg-secondary/20 shrink-0 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/15 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">{conversations.find(c => c.userId === selectedConvo)?.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}</span>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{selectedStudentInfo.name}</p>
                        <p className="text-[10px] text-muted-foreground">{selectedStudentInfo.lessonCount} lessons</p>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {/* AI Learning & Next Lesson Objectives Advisor */}
                      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                            <Sparkles className="h-4 w-4" /> AI Next Lesson Advisor
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs rounded-xl border-primary/40 text-primary"
                            onClick={handleFetchAiStudentAdvice}
                            disabled={loadingAiAdvice}
                          >
                            {loadingAiAdvice ? "Analyzing..." : "Analyze Progress"}
                          </Button>
                        </div>
                        {aiStudentAdvice && (
                          <div className="space-y-2 text-xs">
                            <p className="text-foreground leading-relaxed">{aiStudentAdvice.aiSummary}</p>
                            {aiStudentAdvice.recommendedPractice?.length > 0 && (
                              <div className="text-[11px] text-muted-foreground">
                                <strong>Suggested Focus:</strong> {aiStudentAdvice.recommendedPractice.join("; ")}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Official Driving Milestone Certification */}
                      <div className="rounded-2xl border border-border/50 bg-secondary/30 p-4 space-y-3">
                        <h4 className="text-xs font-bold flex items-center gap-2">
                          <Award className="h-4 w-4 text-primary" /> Certify Learning Milestone
                        </h4>
                        <div className="flex gap-2">
                          <select
                            value={selectedMilestoneKey}
                            onChange={(e) => setSelectedMilestoneKey(e.target.value)}
                            className="flex-1 h-9 rounded-xl border border-border/60 bg-background text-xs px-2.5 text-foreground focus:outline-none"
                          >
                            <option value="">Select milestone to award...</option>
                            {OFFICIAL_MILESTONES.map((m) => (
                              <option key={m.key} value={m.key}>
                                {m.icon} {m.title}
                              </option>
                            ))}
                          </select>
                          <Button
                            size="sm"
                            className="rounded-xl h-9 text-xs px-3 font-semibold"
                            onClick={handleCertifyMilestone}
                            disabled={certifyingMilestone || !selectedMilestoneKey}
                          >
                            {certifyingMilestone ? "Certifying..." : "Award Milestone"}
                          </Button>
                        </div>
                      </div>

                      {/* Pupil Theory & Test-Ready Score Card */}
                      <div className="rounded-2xl border border-border/50 bg-secondary/30 p-4 space-y-3.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold flex items-center gap-2">
                            <Brain className="h-4 w-4 text-primary" /> Theory & Test-Readiness Analytics
                          </h4>
                          {studentReadinessScore && (
                            <Badge variant="outline" className="text-[10px] font-semibold border-primary/30 text-primary">
                              Score: {studentReadinessScore.overall_score}%
                            </Badge>
                          )}
                        </div>

                        {studentTheoryLoading ? (
                          <div className="py-4 text-center text-xs text-muted-foreground animate-pulse">
                            Loading theory analytics...
                          </div>
                        ) : studentReadinessScore || studentTheoryAttempts.length > 0 ? (
                          <div className="space-y-3">
                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="p-2.5 rounded-xl bg-background border border-border/40">
                                <p className="text-base font-bold font-display">
                                  {studentReadinessScore ? `${studentReadinessScore.overall_score}%` : "—"}
                                </p>
                                <p className="text-[10px] text-muted-foreground capitalize">
                                  {studentReadinessScore?.readiness_category?.replace(/_/g, " ") || "Status"}
                                </p>
                              </div>
                              <div className="p-2.5 rounded-xl bg-background border border-border/40">
                                <p className="text-base font-bold font-display">{studentTheoryAttempts.length}</p>
                                <p className="text-[10px] text-muted-foreground">Mocks Completed</p>
                              </div>
                              <div className="p-2.5 rounded-xl bg-background border border-border/40">
                                <p className="text-base font-bold font-display text-primary">
                                  {studentTheoryAttempts.length > 0
                                    ? `${Math.round((studentTheoryAttempts.filter(a => a.passed).length / studentTheoryAttempts.length) * 100)}%`
                                    : "—"}
                                </p>
                                <p className="text-[10px] text-muted-foreground">Mock Pass Rate</p>
                              </div>
                            </div>

                            {studentReadinessScore?.weak_topics?.length > 0 && (
                              <div className="text-xs space-y-1">
                                <span className="text-[11px] font-semibold text-muted-foreground">Identified Focus Topics:</span>
                                <div className="flex flex-wrap gap-1">
                                  {studentReadinessScore.weak_topics.map((wt: string) => (
                                    <Badge key={wt} variant="secondary" className="text-[9px]">
                                      {wt}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Instructor Verification Status & Control */}
                            <div className="p-3 rounded-xl bg-background border border-border/50 space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold flex items-center gap-1.5">
                                  <Shield className="h-3.5 w-3.5 text-primary" /> ADI Readiness Sign-Off:
                                </span>
                                {studentReadinessScore?.instructor_verified ? (
                                  <Badge className="bg-emerald-500/20 text-emerald-600 border-0 text-[10px]">
                                    ✓ Verified by Instructor
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-[10px] text-muted-foreground">
                                    Pending Instructor Sign-off
                                  </Badge>
                                )}
                              </div>
                              {studentReadinessScore?.verification_notes && (
                                <p className="text-[11px] text-muted-foreground italic">
                                  "{studentReadinessScore.verification_notes}"
                                </p>
                              )}
                              {!studentReadinessScore?.instructor_verified && studentReadinessScore?.id && (
                                <div className="flex gap-2 pt-1">
                                  <Input
                                    placeholder="Add verification notes (e.g. In-car observation approved)..."
                                    value={readinessNotes}
                                    onChange={(e) => setReadinessNotes(e.target.value)}
                                    className="h-8 text-xs rounded-xl"
                                  />
                                  <Button
                                    size="sm"
                                    onClick={handleVerifyStudentReadiness}
                                    disabled={verifyingReadiness}
                                    className="h-8 text-xs rounded-xl shrink-0"
                                  >
                                    {verifyingReadiness ? "Saving..." : "Verify Readiness"}
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground py-2 text-center">
                            No theory mock exams completed by this student yet.
                          </p>
                        )}
                      </div>

                      <InstructorSkillUpdate studentId={selectedStudent!} instructorId={user!.id} />
                      <div className="rounded-xl border border-border/50 bg-secondary/30 p-4 space-y-3">
                        <h4 className="text-sm font-semibold flex items-center gap-2"><TrendingUp className="h-3.5 w-3.5 text-primary" /> Add Progress Note</h4>
                        <Input placeholder="Lesson # (optional)" value={progressLesson} onChange={(e) => setProgressLesson(e.target.value)} className="w-28 bg-background border-border/50 rounded-lg h-9 text-sm" type="number" />
                        <Textarea placeholder="Describe what was covered..." value={progressText} onChange={(e) => setProgressText(e.target.value)} className="bg-background border-border/50 rounded-xl" rows={3} />
                        <Button size="sm" className="rounded-lg" onClick={addProgressUpdate} disabled={!progressText.trim()}>Add Update</Button>
                      </div>
                      {selectedStudentInfo.progress.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">No progress notes yet.</p>
                      ) : (
                        <div className="relative">
                          <div className="absolute left-5 top-0 bottom-0 w-px bg-border" />
                          <div className="space-y-3">
                            {selectedStudentInfo.progress.map((p) => (
                              <div key={p.id} className="relative pl-12">
                                <div className="absolute left-3 top-4 h-4 w-4 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center"><div className="h-1.5 w-1.5 rounded-full bg-primary" /></div>
                                <div className="rounded-xl border border-border/50 p-4">
                                  <div className="flex items-center gap-2 mb-2">
                                    {p.lesson_number && <Badge variant="outline" className="text-[10px] h-5">Lesson {p.lesson_number}</Badge>}
                                    <span className="text-[11px] text-muted-foreground ml-auto">{format(new Date(p.created_at), "MMM d, yyyy")}</span>
                                  </div>
                                  <p className="text-sm text-muted-foreground leading-relaxed">{p.content}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                    <Users className="h-10 w-10 text-muted-foreground/20 mb-3" />
                    <h3 className="font-display font-semibold text-sm mb-1">Student Progress</h3>
                    <p className="text-xs text-muted-foreground max-w-[240px]">Select a student to view and add progress updates.</p>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* ═══════════ CANCELLATIONS ═══════════ */}
          {!isGated && section === "cancellations" && (
            <div>
              {cancellationRequests.length === 0 ? (
                <Card className="border-dashed border-border/50"><CardContent className="py-10 text-center"><CheckCircle className="h-10 w-10 text-muted-foreground/25 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No pending cancellation requests</p></CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {cancellationRequests.map((cr) => (
                    <Card key={cr.id} className="bg-card border-l-4 border-l-amber-500/60">
                      <CardContent className="p-4 sm:p-5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium text-sm">{cr.requester_name} requests cancellation</p>
                            {cr.booking && <p className="text-xs text-muted-foreground">{format(new Date(cr.booking.booking_date), "PPP")} at {cr.booking.booking_time}</p>}
                            <p className="text-[11px] text-muted-foreground mt-1">Requested {format(new Date(cr.created_at), "PPP")}</p>
                          </div>
                          <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 border-amber-500/20">Pending</Badge>
                        </div>
                        <div className="rounded-lg bg-secondary/50 p-3 border border-border/40"><p className="text-sm italic text-muted-foreground">"{cr.reason}"</p></div>
                        <div className="flex gap-2 items-end flex-wrap">
                          <Button size="sm" className="h-8 text-xs rounded-lg" onClick={() => handleCancellationResponse(cr.id, true)}><CheckCircle className="h-3 w-3 mr-1" /> Approve</Button>
                          <div className="flex-1 flex gap-2 min-w-[200px]">
                            <Input placeholder="Reason for denial (optional)" value={denyNote} onChange={(e) => setDenyNote(e.target.value)} className="bg-background border-border/50 text-sm rounded-lg h-8" />
                            <Button size="sm" variant="outline" className="h-8 text-xs rounded-lg text-destructive hover:text-destructive" onClick={() => handleCancellationResponse(cr.id, false)}><XCircle className="h-3 w-3 mr-1" /> Deny</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ MESSAGES ═══════════ */}
          {!isGated && section === "messages" && (
            <ChatInterface
              conversations={conversations}
              convoMessages={convoMessages}
              selectedConvo={selectedConvo}
              newMessage={newMessage}
              userId={user!.id}
              otherLabel="Student"
              onSelectConvo={(id) => id ? openConversation(id) : setSelectedConvo(null)}
              onSendMessage={sendMessage}
              onChangeMessage={setNewMessage}
            />
          )}

          {/* ═══════════ REPORTS ═══════════ */}
          {!isGated && section === "reports" && <EarningsReports />}

          {/* ═══════════ PROFILE & PRIVACY ═══════════ */}
          {section === "profile" && (
            <div className="space-y-6">
              <InstructorProfileEditor profile={profile} userId={user!.id} onSave={fetchProfile} />
              <GDPRPrivacyCentre />
            </div>
          )}

          {/* ═══════════ SUBSCRIPTION ═══════════ */}
          {section === "subscription" && (
            <div className="max-w-2xl space-y-6">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`rounded-2xl p-6 border ${subscription.subscribed ? "bg-primary/5 border-primary/20" : "bg-secondary/60 border-border/60"}`}>
                <div className="flex items-start gap-4">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${subscription.subscribed ? "bg-primary/15" : "bg-muted"}`}>
                    <Shield className={`h-6 w-6 ${subscription.subscribed ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                    <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-display font-semibold text-lg">
                        {subscription.onTrial ? "Free Trial Active" : subscription.subscribed ? "Subscription Active" : "No Active Subscription"}
                      </h3>
                      <Badge className={subscription.subscribed ? "bg-primary/15 text-primary border-primary/20 hover:bg-primary/15" : "bg-muted text-muted-foreground border-border hover:bg-muted"}>
                        {subscription.onTrial ? "Trial" : subscription.subscribed ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {subscription.onTrial
                        ? "You're on a free 7-day trial. Your profile is visible to learners."
                        : subscription.subscribed
                        ? "Your profile is visible to learners."
                        : "Subscribe to list your profile."}
                    </p>
                    {subscription.onTrial && subscription.trialEndsAt && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1.5"><Calendar className="h-3 w-3" /> Trial ends: {safeFormatDate(subscription.trialEndsAt, "dd MMMM yyyy")}</p>
                    )}
                    {!subscription.onTrial && subscription.subscribed && subscription.subscriptionEnd && (
                      <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1.5"><Calendar className="h-3 w-3" /> Next billing: {safeFormatDate(subscription.subscriptionEnd, "dd MMMM yyyy")}</p>
                    )}
                  </div>
                </div>
              </motion.div>

              <Card className={`overflow-hidden ${subscription.subscribed ? "border-primary/30 shadow-glow" : "border-border/60"}`}>
                {subscription.subscribed && <div className="bg-primary px-4 py-1.5 text-center"><span className="text-xs font-semibold text-primary-foreground uppercase tracking-wider">Your Current Plan</span></div>}
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div><h4 className="font-display text-xl font-bold">Instructor Listing</h4><p className="text-sm text-muted-foreground mt-0.5">Everything you need to grow</p></div>
                    <div className="text-right"><p className="font-display text-3xl font-bold">£8.99</p><p className="text-xs text-muted-foreground">/month</p></div>
                  </div>
                  <Separator className="mb-6" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                    {[
                      { icon: Globe, text: "Verified profile listing" },
                      { icon: BookOpen, text: "Receive bookings online" },
                      { icon: MessageSquare, text: "Message learners directly" },
                      { icon: BarChart3, text: "Review & analytics dashboard" },
                      { icon: Users, text: "Student progress tracking" },
                      { icon: Shield, text: "Priority support" },
                    ].map((f) => (
                      <div key={f.text} className="flex items-center gap-2.5 text-sm">
                        <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><f.icon className="h-3.5 w-3.5 text-primary" /></div>
                        <span className="text-muted-foreground">{f.text}</span>
                      </div>
                    ))}
                  </div>
                  {subscription.onTrial && !subscription.subscriptionEnd ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                        <div>
                          <p className="text-sm font-medium">Free Trial</p>
                          {subscription.trialEndsAt && (
                            <p className="text-xs text-muted-foreground">Expires {safeFormatDate(subscription.trialEndsAt, "dd MMM yyyy")} — subscribe to keep your listing</p>
                          )}
                        </div>
                      </div>
                      <Button className="w-full rounded-xl h-11 text-base font-semibold" disabled={checkoutLoading} onClick={async () => {
                        setCheckoutLoading(true);
                        try {
                          const { data, error } = await supabase.functions.invoke("create-checkout");
                          if (error) throw error; if (data?.error) throw new Error(data.error);
                          if (data?.url) window.location.href = data.url; else throw new Error("No checkout URL");
                        } catch (err: any) { toast({ title: "Error", description: err?.message, variant: "destructive" }); setCheckoutLoading(false); }
                      }}>
                        <CreditCard className="h-4 w-4 mr-2" /> {checkoutLoading ? "Redirecting…" : "Subscribe Now — £8.99/month"}
                      </Button>
                    </div>
                  ) : subscription.subscribed ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
                        <CheckCircle className="h-5 w-5 text-primary shrink-0" />
                        <div>
                          <p className="text-sm font-medium">Subscription Active</p>
                          {subscription.subscriptionEnd && (
                            <p className="text-xs text-muted-foreground">Renews {safeFormatDate(subscription.subscriptionEnd, "dd MMM yyyy")}</p>
                          )}
                        </div>
                      </div>
                      <Button variant="outline" className="w-full rounded-xl h-11" disabled={portalLoading} onClick={async () => {
                        setPortalLoading(true);
                        try {
                          const { data, error } = await supabase.functions.invoke("customer-portal");
                          if (error) throw error; if (data?.error) throw new Error(data.error);
                          if (data?.url) window.location.href = data.url;
                        } catch (err: any) { toast({ title: "Error", description: err?.message || "Could not open billing portal.", variant: "destructive" }); } finally { setPortalLoading(false); }
                      }}>
                        <ExternalLink className="h-4 w-4 mr-1.5" /> {portalLoading ? "Opening…" : "Manage Billing & Payment"}
                      </Button>
                      <Button variant="destructive" className="w-full rounded-xl h-11" disabled={portalLoading} onClick={async () => {
                        setPortalLoading(true);
                        try {
                          const { data, error } = await supabase.functions.invoke("customer-portal");
                          if (error) throw error; if (data?.error) throw new Error(data.error);
                          if (data?.url) window.location.href = data.url;
                        } catch (err: any) { toast({ title: "Error", description: err?.message || "Could not open billing portal.", variant: "destructive" }); } finally { setPortalLoading(false); }
                      }}>
                        <XCircle className="h-4 w-4 mr-1.5" /> {portalLoading ? "Opening…" : "Cancel Subscription"}
                      </Button>
                    </div>
                  ) : (
                    <Button className="w-full rounded-xl h-11 text-base font-semibold" disabled={checkoutLoading} onClick={async () => {
                      setCheckoutLoading(true);
                      try {
                        const { data, error } = await supabase.functions.invoke("create-checkout");
                        if (error) throw error; if (data?.error) throw new Error(data.error);
                        if (data?.url) window.location.href = data.url; else throw new Error("No checkout URL");
                      } catch (err: any) { toast({ title: "Error", description: err?.message, variant: "destructive" }); setCheckoutLoading(false); }
                    }}>
                      <CreditCard className="h-4 w-4 mr-2" /> {checkoutLoading ? "Redirecting…" : "Subscribe Now — £8.99/month"}
                    </Button>
                  )}
                </CardContent>
              </Card>

              <div className="rounded-xl border border-border/40 bg-card p-5 space-y-3">
                <h4 className="font-display font-semibold text-sm">Subscription Info</h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {["Cancel anytime — no contracts.", "Secure payments via Stripe.", "Profile visible immediately."].map(t => (
                    <p key={t} className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" /> {t}</p>
                  ))}
                </div>
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground px-0 h-auto hover:bg-transparent hover:text-foreground" onClick={checkSubscription}>↻ Refresh status</Button>
              </div>
            </div>
          )}

          {/* ═══════════ AVAILABILITY ═══════════ */}
          {!isGated && section === "availability" && <InstructorAvailability instructorId={user!.id} />}

          {/* ═══════════ EARNINGS ═══════════ */}
          {!isGated && section === "earnings" && (
            <div className="space-y-6">
              <StripeConnectPayoutsCard />
              <EarningsDashboard />
            </div>
          )}

          {/* ═══════════ LESSON PLANS ═══════════ */}
          {!isGated && section === "plans" && <LessonPlanManager />}

          {/* ═══════════ LESSON NOTES & AI ASSISTANT ═══════════ */}
          {!isGated && section === "notes" && (
            <div className="space-y-6">
              <UnifiedAIChat defaultModule="instructor_assistant" allowedModules={["instructor_assistant", "support_bot", "learner_tutor"]} />
              <InstructorVoiceToNotes students={students.map((s) => ({ user_id: s.userId, full_name: s.name }))} />
              <LessonNotesManager bookings={bookings} />
            </div>
          )}

          {/* ═══════════ ADVANCED INSTRUCTOR AI COPILOT ═══════════ */}
          {!isGated && section === "ai-copilot" && (
            <div className="space-y-6">
              <AdvancedInstructorAI />
            </div>
          )}

          {/* ═══════════ EMAILS ═══════════ */}
          {!isGated && section === "emails" && <EmailDashboard />}

          {/* ═══════════ CALENDAR ═══════════ */}
          {!isGated && section === "calendar" && (
            <div className="space-y-6">
              <DashboardCalendar role="instructor" />
              <CalendarSync role="instructor" />
              <NotificationPreferencesCard role="instructor" />
            </div>
          )}
          {/* ═══════════ FINANCES ═══════════ */}
          {!isGated && section === "finances" && <FinancialTracker />}
          {/* ═══════════ REFLECTIONS ═══════════ */}
          {!isGated && section === "reflections" && <LearningReflections role="instructor" />}
          {/* ═══════════ SCHOOL MEMBERSHIP ═══════════ */}
          {!isGated && section === "school" && <SchoolMembership />}
      </DashboardShell>

      {/* Emergency Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2 font-display"><AlertTriangle className="h-5 w-5 text-destructive" /> Emergency Cancellation</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Please provide a reason. The student will be notified.</p>
            <Textarea placeholder="Reason for cancellation..." value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="bg-secondary border-border/50 rounded-xl" rows={3} />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" className="rounded-lg" onClick={() => setCancelDialogOpen(false)}>Go Back</Button>
              <Button variant="destructive" className="rounded-lg" onClick={handleEmergencyCancel} disabled={!cancelReason.trim()}>Confirm Cancellation</Button>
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
            { icon: MessageSquare, label: "Messages", key: "messages" as Section, badge: unreadCount },
            { icon: DollarSign, label: "Earnings", key: "earnings" as Section },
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
                  Instructor Diary Modules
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
                {sidebarItems.filter(i => !["home", "bookings", "messages", "earnings"].includes(i.key)).map(item => (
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

// Inline profile editor component
function InstructorProfileEditor({ profile, userId, onSave }: { profile: any; userId: string; onSave: () => void }) {
  const { toast } = useToast();
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [form, setForm] = useState({
    full_name: "", bio: "", phone: "", location: "", hourly_rate: "", experience_years: "", transmission_type: "", car_type: "", pass_rate: "", gender: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || "", bio: profile.bio || "", phone: profile.phone || "", location: profile.location || "",
        hourly_rate: profile.hourly_rate?.toString() || "", experience_years: profile.experience_years?.toString() || "",
        transmission_type: profile.transmission_type || "", car_type: profile.car_type || "", pass_rate: profile.pass_rate?.toString() || "",
        gender: profile.gender || "",
      });
    }
  }, [profile]);

  const handleSave = async () => {
    await supabase.from("profiles").update({
      full_name: form.full_name, bio: form.bio, phone: form.phone, location: form.location,
      hourly_rate: form.hourly_rate ? Number(form.hourly_rate) : null, experience_years: form.experience_years ? Number(form.experience_years) : null,
      transmission_type: form.transmission_type, car_type: form.car_type, pass_rate: form.pass_rate ? Number(form.pass_rate) : null,
      gender: form.gender || null,
    }).eq("user_id", userId);
    toast({ title: "Profile updated!" }); onSave();
  };

  const fields = [
    { key: "full_name", label: "Full Name", type: "text" }, { key: "bio", label: "Bio", type: "textarea" },
    { key: "phone", label: "Phone", type: "text" }, { key: "location", label: "Location", type: "text" },
    { key: "hourly_rate", label: "Hourly Rate (£)", type: "number" }, { key: "experience_years", label: "Years of Experience", type: "number" },
    { key: "transmission_type", label: "Transmission Type", type: "text" }, { key: "car_type", label: "Car Type", type: "text" },
    { key: "pass_rate", label: "Pass Rate (%)", type: "number" },
    { key: "gender", label: "Gender", type: "select", options: [{ value: "", label: "Prefer not to say" }, { value: "male", label: "Male" }, { value: "female", label: "Female" }, { value: "other", label: "Other" }] },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Avatar / Profile Photo Upload */}
      <Card className="bg-card border-border/60">
        <CardContent className="py-5 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 overflow-hidden flex items-center justify-center shrink-0 border border-border/60">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <User className="h-7 w-7 text-primary" />
              )}
            </div>
            <div>
              <p className="font-semibold text-sm">Profile Headshot</p>
              <p className="text-xs text-muted-foreground">High-resolution photo visible to students</p>
            </div>
          </div>
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={avatarUploading}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setAvatarUploading(true);
                const res = await apiClient.profile.uploadAvatar(userId, file);
                setAvatarUploading(false);
                if (res.success) {
                  toast({ title: "Photo updated!", description: "Your profile headshot has been saved." });
                  onSave();
                } else {
                  toast({ title: "Upload failed", description: res.error || "Please try again.", variant: "destructive" });
                }
              }}
            />
            <Button size="sm" variant="outline" className="rounded-xl pointer-events-none" disabled={avatarUploading}>
              <Upload className="h-3.5 w-3.5 mr-1.5" /> {avatarUploading ? "Uploading..." : "Upload Photo"}
            </Button>
          </label>
        </CardContent>
      </Card>

      <HolidayModeToggle initialValue={profile?.holiday_mode || false} />
      <ShareProfileLink currentSlug={profile?.custom_slug} userId={userId} />
      <DocumentUpload />
      <Card className="bg-card border-border/60">
        <CardContent className="py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><Globe className="h-5 w-5 text-primary" /></div>
            <div><p className="font-medium text-sm">Publish Profile</p><p className="text-xs text-muted-foreground">Make visible to students</p></div>
          </div>
          <Switch checked={profile?.published || false} onCheckedChange={async (checked) => {
            await supabase.from("profiles").update({ published: checked }).eq("user_id", userId);
            toast({ title: checked ? "Profile published!" : "Profile unpublished" }); onSave();
          }} />
        </CardContent>
      </Card>
      <Card className="bg-card border-border/60">
        <CardHeader><CardTitle className="text-lg font-display">Edit Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {fields.map((f) => (
            <div key={f.key}>
              <label className="text-sm font-medium mb-1.5 block">{f.label}</label>
              {f.type === "textarea" ? (
                <Textarea value={(form as any)[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className="bg-secondary border-border/50 rounded-xl" rows={3} />
              ) : f.type === "select" ? (
                <select value={(form as any)[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className="flex h-10 w-full rounded-lg border border-border/50 bg-secondary px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {(f as any).options?.map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input type={f.type} value={(form as any)[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className="flex h-10 w-full rounded-lg border border-border/50 bg-secondary px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              )}
            </div>
          ))}

          <Button onClick={handleSave} className="w-full rounded-lg">Save Profile</Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default InstructorDashboard;
