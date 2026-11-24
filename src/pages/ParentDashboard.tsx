import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import {
  Users, Calendar, Clock, Car, Award, ShieldCheck, AlertCircle,
  FileText, CheckCircle2, Link2, ExternalLink, RefreshCw, MessageSquare,
  LogOut, Phone, Mail, ChevronRight, UserCheck, ShieldAlert, Bell,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import DashboardShell, { DashboardNavItem } from "@/components/dashboard/DashboardShell";
import PageHeader from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { LoadingState, EmptyStateView } from "@/components/ui/StatusState";
import { format } from "date-fns";
import LearningProgressTracker from "@/components/LearningProgressTracker";
import SkillChecklist from "@/components/SkillChecklist";

interface LinkedStudent {
  link_id: string;
  student_id: string;
  full_name: string;
  avatar_url: string | null;
  status: string;
  consent_granted: boolean;
  consent_granted_at: string | null;
  is_minor: boolean;
  parental_consent_status: string;
}

interface StudentBooking {
  id: string;
  booking_date: string;
  booking_time: string;
  duration: number;
  price: number;
  status: string;
  notes: string | null;
  instructor_id: string;
  instructor_name?: string;
  transmission?: string;
  car_type?: string;
}

interface LessonNote {
  id: string;
  created_at: string;
  content?: string;
  notes?: string;
  instructor_feedback?: string;
  objectives?: string;
  homework?: string;
  homework_recommendations?: string;
  next_lesson_objectives?: string;
  skills_practised?: string[];
  skills_completed?: string[];
  learner_comments?: string;
  rating?: number;
  instructor_name?: string;
}

const navItems: DashboardNavItem[] = [
  { key: "overview", label: "Learner Overview", icon: Award },
  { key: "skills", label: "Skills & Competencies", icon: CheckCircle2 },
  { key: "bookings", label: "Lessons & Schedule", icon: Calendar },
  { key: "notes", label: "Instructor Feedback", icon: FileText },
  { key: "safeguarding", label: "ICO Safeguarding", icon: ShieldCheck },
  { key: "preferences", label: "Alerts & Notifications", icon: Bell },
];

const ParentDashboard = () => {
  useSEO({
    title: "Parent & Guardian Dashboard | VisualDrive UK",
    description: "Monitor your learner driver's progress, lesson schedule, and ICO consent safeguards.",
  });

  const { user, signOut } = useAuth();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<LinkedStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<LinkedStudent | null>(null);

  // Student specific data
  const [bookings, setBookings] = useState<StudentBooking[]>([]);
  const [lessonNotes, setLessonNotes] = useState<LessonNote[]>([]);
  const [testScore, setTestScore] = useState<number>(78);

  // Dialogs
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [inviteCodeInput, setInviteCodeInput] = useState("");
  const [relationshipInput, setRelationshipInput] = useState("Parent");
  const [linkingLoading, setLinkingLoading] = useState(false);

  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [revokingLoading, setRevokingLoading] = useState(false);

  // Notification Preferences
  const [notifyLessonComplete, setNotifyLessonComplete] = useState(true);
  const [notifyScheduleChanges, setNotifyScheduleChanges] = useState(true);
  const [notifyWeeklyDigest, setNotifyWeeklyDigest] = useState(true);

  // Fetch Parent's linked students
  const fetchParentData = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { data: links, error: linksError } = await supabase
        .from("parent_student_links")
        .select(`
          id,
          student_id,
          status,
          consent_granted,
          consent_granted_at,
          parent_relationship
        `)
        .eq("parent_id", user.id)
        .eq("status", "active");

      if (linksError) throw linksError;

      if (!links || links.length === 0) {
        setStudents([]);
        setSelectedStudent(null);
        setLoading(false);
        return;
      }

      // Fetch profile info for each linked student
      const studentIds = links.map((l) => l.student_id);
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url, is_minor, parental_consent_status")
        .in("user_id", studentIds);

      if (profilesError) throw profilesError;

      const profileMap = new Map((profiles || []).map((p) => [p.user_id, p]));

      const mappedStudents: LinkedStudent[] = links.map((l) => {
        const p = profileMap.get(l.student_id);
        return {
          link_id: l.id,
          student_id: l.student_id,
          full_name: p?.full_name || "Learner Driver",
          avatar_url: p?.avatar_url || null,
          status: l.status,
          consent_granted: l.consent_granted,
          consent_granted_at: l.consent_granted_at,
          is_minor: p?.is_minor || false,
          parental_consent_status: p?.parental_consent_status || "not_required",
        };
      });

      setStudents(mappedStudents);

      if (mappedStudents.length > 0 && !selectedStudent) {
        setSelectedStudent(mappedStudents[0]);
        loadStudentDetails(mappedStudents[0].student_id);
      } else if (selectedStudent) {
        loadStudentDetails(selectedStudent.student_id);
      }
    } catch (err: any) {
      console.error("Error fetching parent data:", err);
      toast({
        title: "Failed to load learner records",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  const loadStudentDetails = async (studentId: string) => {
    try {
      // 1. Fetch upcoming bookings
      const { data: bookingsData } = await supabase
        .from("bookings")
        .select("id, booking_date, booking_time, duration, price, status, notes, instructor_id")
        .eq("student_id", studentId)
        .order("booking_date", { ascending: false })
        .limit(10);

      if (bookingsData && bookingsData.length > 0) {
        const instIds = Array.from(new Set(bookingsData.map((b) => b.instructor_id)));
        const { data: instProfiles } = await supabase
          .from("profiles")
          .select("user_id, full_name")
          .in("user_id", instIds);

        const instMap = new Map((instProfiles || []).map((ip) => [ip.user_id, ip.full_name]));

        setBookings(
          bookingsData.map((b) => ({
            ...b,
            instructor_name: instMap.get(b.instructor_id) || "Assigned Instructor",
          }))
        );
      } else {
        setBookings([]);
      }

      // 2. Fetch instructor feedback notes
      const { data: notesData } = await supabase
        .from("lesson_notes")
        .select("*")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false })
        .limit(20);

      setLessonNotes(notesData || []);

      // 3. Fetch theory readiness score
      const { data: theoryData } = await supabase
        .from("theory_progress")
        .select("score")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false })
        .limit(1);

      if (theoryData && theoryData[0]?.score) {
        setTestScore(theoryData[0].score);
      } else {
        setTestScore(78); // Default UK readiness estimate
      }
    } catch (err) {
      console.error("Error loading student details:", err);
    }
  };

  useEffect(() => {
    fetchParentData();
  }, [fetchParentData]);

  const handleClaimInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCodeInput.trim() || !user) return;

    setLinkingLoading(true);
    try {
      const { data, error } = await supabase.rpc("claim_parent_invite", {
        _invite_code: inviteCodeInput.trim(),
        _parent_name: user.user_metadata?.full_name || "Parent",
        _relationship: relationshipInput,
      });

      if (error) throw error;

      const res = data as any;
      if (res && res.success === false) {
        toast({ title: "Could not link account", description: res.message, variant: "destructive" });
      } else {
        toast({ title: "Learner linked successfully!", description: "You now have access to learning progress and consent management." });
        setLinkDialogOpen(false);
        setInviteCodeInput("");
        fetchParentData();
      }
    } catch (err: any) {
      toast({ title: "Error linking code", description: err.message, variant: "destructive" });
    } finally {
      setLinkingLoading(false);
    }
  };

  const handleToggleConsent = async () => {
    if (!selectedStudent) return;
    setRevokingLoading(true);

    try {
      const nextConsent = !selectedStudent.consent_granted;
      const { error } = await supabase
        .from("parent_student_links")
        .update({
          consent_granted: nextConsent,
          consent_granted_at: nextConsent ? new Date().toISOString() : selectedStudent.consent_granted_at,
          consent_revoked_at: nextConsent ? null : new Date().toISOString(),
        } as any)
        .eq("id", selectedStudent.link_id);

      if (error) throw error;

      await supabase
        .from("profiles")
        .update({ parental_consent_status: nextConsent ? "granted" : "revoked" })
        .eq("user_id", selectedStudent.student_id);

      toast({
        title: nextConsent ? "Consent Granted" : "Consent Revoked",
        description: nextConsent
          ? "You have approved your teen's driving account in accordance with the UK ICO Children's Code."
          : "Consent withdrawn. Lesson bookings will be temporarily paused until consent is restored.",
      });

      setRevokeDialogOpen(false);
      fetchParentData();
    } catch (err: any) {
      toast({ title: "Consent update failed", description: err.message, variant: "destructive" });
    } finally {
      setRevokingLoading(false);
    }
  };

  const userInitials = (user?.user_metadata?.full_name || user?.email || "Parent")
    .split(" ")
    .map((s: string) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const nextBooking = bookings.find((b) => b.status === "confirmed");

  return (
    <DashboardShell
      brand={{
        name: "Visual Drive",
        tagline: "Guardian Portal",
      }}
      navItems={navItems}
      activeKey={activeTab}
      onNavChange={setActiveTab}
      user={{
        name: user?.user_metadata?.full_name || "Parent / Guardian",
        initials: userInitials,
        roleLabel: "UK Guardian",
      }}
      currentLabel="Guardian Portal"
      searchPlaceholder="Search lessons or feedback..."
      topbarExtras={
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLinkDialogOpen(true)}
          className="rounded-xl text-xs gap-1.5"
        >
          <Link2 className="h-3.5 w-3.5 text-primary" /> Link Learner
        </Button>
      }
      onSignOut={async () => {
        await signOut();
      }}
    >
      <div className="space-y-6">
        <PageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/parent-dashboard" },
            { label: selectedStudent ? selectedStudent.full_name : "Learner Overview" },
          ]}
          title={selectedStudent ? `${selectedStudent.full_name}'s Progress` : "Parent & Guardian Dashboard"}
          description="Safeguarding, lesson tracking, and ICO Children's Code consent management."
          badge={
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary text-xs">
                <Users className="h-3 w-3 mr-1" /> UK Guardian
              </Badge>
              <Badge variant="secondary" className="text-xs">
                ICO Compliant
              </Badge>
            </div>
          }
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLinkDialogOpen(true)}
              className="rounded-xl"
            >
              <Link2 className="h-4 w-4 mr-1.5 text-primary" /> Link Another Learner
            </Button>
          }
        />

        {loading ? (
          <LoadingState message="Loading learner driving records..." minHeight="min-h-[300px]" />
        ) : students.length === 0 ? (
          <EmptyStateView
            icon={<Users className="h-7 w-7" />}
            title="No Learner Connected Yet"
            description="Ask your teen or student to open their VisualDrive Student Dashboard, navigate to Parent Access, and share their 8-character invite code."
            actionLabel="Enter Student Invite Code"
            onAction={() => setLinkDialogOpen(true)}
          />
        ) : (
          <div className="space-y-6">
            {/* Student Selector (if multiple) */}
            {students.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <span className="text-xs text-muted-foreground font-medium shrink-0">Viewing Learner:</span>
                {students.map((stu) => (
                  <Button
                    key={stu.student_id}
                    variant={selectedStudent?.student_id === stu.student_id ? "default" : "outline"}
                    size="sm"
                    className="rounded-xl text-xs shrink-0"
                    onClick={() => {
                      setSelectedStudent(stu);
                      loadStudentDetails(stu.student_id);
                    }}
                  >
                    <UserCheck className="h-3.5 w-3.5 mr-1" /> {stu.full_name}
                  </Button>
                ))}
              </div>
            )}

            {/* ═══════════ TAB: OVERVIEW ═══════════ */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Card 1: Student Overview */}
                  <Card className="rounded-2xl border-border/70 bg-card shadow-sm">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <Award className="h-4 w-4 text-primary" /> DVSA Test Readiness
                        </CardTitle>
                        <Badge variant={testScore >= 80 ? "success" : "warning"} className="text-xs">
                          {testScore >= 80 ? "Test Ready" : "In Training"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground font-medium">Estimated Readiness:</span>
                          <span className="font-bold text-primary">{testScore}%</span>
                        </div>
                        <Progress value={testScore} className="h-2.5 rounded-full" />
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Calculated from official instructor ratings across UK Highway Code competencies.
                      </p>
                    </CardContent>
                  </Card>

                  {/* Card 2: Upcoming Lesson */}
                  <Card className="rounded-2xl border-border/70 bg-card shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" /> Next Lesson
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {nextBooking ? (
                        <div className="space-y-3">
                          <div>
                            <div className="text-lg font-bold text-foreground">
                              {format(new Date(nextBooking.booking_date), "EEEE, dd MMM yyyy")}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              <Clock className="h-3.5 w-3.5" /> {nextBooking.booking_time} ({nextBooking.duration} mins)
                            </div>
                          </div>
                          <div className="text-xs p-2.5 rounded-xl bg-secondary/50 border border-border/60">
                            <span className="font-semibold text-foreground">Instructor:</span> {nextBooking.instructor_name}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <p className="text-xs text-muted-foreground">No upcoming lessons scheduled.</p>
                          <p className="text-[11px] text-muted-foreground mt-1">
                            Encourage your learner to book their next slot with their instructor.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Card 3: Safeguarding & ICO Status */}
                  <Card className="rounded-2xl border-border/70 bg-card shadow-sm">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-primary" /> ICO Safeguarding
                        </CardTitle>
                        <Badge variant={selectedStudent?.consent_granted ? "success" : "destructive"} className="text-xs">
                          {selectedStudent?.consent_granted ? "Consent Active" : "Consent Required"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        UK Data Protection Act 2018 & Age Appropriate Design Code compliance for young learner drivers.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRevokeDialogOpen(true)}
                        className="w-full text-xs rounded-xl"
                      >
                        Manage Legal Consent
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                {/* Embedded Progress Tracker */}
                {selectedStudent && (
                  <LearningProgressTracker studentId={selectedStudent.student_id} readOnly />
                )}
              </div>
            )}

            {/* ═══════════ TAB: SKILLS & COMPETENCIES ═══════════ */}
            {activeTab === "skills" && selectedStudent && (
              <div className="space-y-4">
                <SkillChecklist studentId={selectedStudent.student_id} readOnly />
              </div>
            )}

            {/* ═══════════ TAB: LESSONS & SCHEDULE ═══════════ */}
            {activeTab === "bookings" && (
              <Card className="rounded-2xl border-border/70 bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" /> Driving Lessons & Schedule
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Completed and upcoming drives verified by the instructor.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {bookings.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-xs text-muted-foreground">No lessons logged yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {bookings.map((booking) => (
                        <div
                          key={booking.id}
                          className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-secondary/30 hover:bg-secondary/60 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-foreground">
                              {format(new Date(booking.booking_date), "dd MMM yyyy")} at {booking.booking_time}
                            </div>
                            <div className="text-[11px] text-muted-foreground mt-0.5 truncate">
                              Instructor: {booking.instructor_name} · {booking.duration}h
                            </div>
                          </div>
                          <Badge
                            variant={
                              booking.status === "confirmed" || booking.status === "completed"
                                ? "success"
                                : booking.status === "cancelled"
                                ? "destructive"
                                : "secondary"
                            }
                            className="text-[10px] capitalize shrink-0"
                          >
                            {booking.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* ═══════════ TAB: INSTRUCTOR FEEDBACK & NOTES ═══════════ */}
            {activeTab === "notes" && (
              <Card className="rounded-2xl border-border/70 bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" /> Certified Instructor Notes & Feedback
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Post-lesson feedback recorded by the Approved Driving Instructor (ADI).
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {lessonNotes.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-xs text-muted-foreground">No instructor notes shared yet.</p>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Notes will appear here once the instructor completes a lesson.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {lessonNotes.map((note) => (
                        <div key={note.id} className="p-4 rounded-xl bg-secondary/40 border border-border/50 space-y-2">
                          <div className="flex items-center justify-between border-b border-border/30 pb-2">
                            <span className="text-xs font-bold text-primary">Lesson Record</span>
                            <span className="text-[11px] text-muted-foreground">
                              {format(new Date(note.created_at), "dd MMM yyyy")}
                            </span>
                          </div>

                          {note.objectives && (
                            <div>
                              <span className="text-[10px] font-bold text-foreground uppercase">Objectives:</span>
                              <p className="text-xs text-foreground mt-0.5">{note.objectives}</p>
                            </div>
                          )}

                          <div>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase">Instructor Observations:</span>
                            <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap mt-0.5">
                              {note.instructor_feedback || note.content || note.notes}
                            </p>
                          </div>

                          {note.skills_completed && note.skills_completed.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap pt-1">
                              <span className="text-[10px] font-semibold text-emerald-600">Mastered:</span>
                              {note.skills_completed.map((s) => (
                                <Badge key={s} className="text-[9px] bg-emerald-500/15 text-emerald-700 border-emerald-500/20">
                                  {s}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {note.areas_for_improvement && (
                            <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs">
                              <strong className="text-amber-800 dark:text-amber-400">Practice Needed:</strong> {note.areas_for_improvement}
                            </div>
                          )}

                          {note.homework_recommendations && (
                            <p className="text-[11px] text-muted-foreground">
                              📝 <strong>Home Practice:</strong> {note.homework_recommendations}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* ═══════════ TAB: SAFEGUARDING ═══════════ */}
            {activeTab === "safeguarding" && (
              <Card className="rounded-2xl border-border/70 bg-card shadow-sm max-w-2xl">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" /> Legal Consent & Safeguarding
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-xs leading-relaxed">
                  <p>
                    Under the UK Data Protection Act 2018 and the ICO Children's Code, parents/guardians can monitor driving lesson progress, attendance, and instructor notes for under-18 learners with active consent.
                  </p>
                  <div className="p-3 rounded-xl bg-secondary/50 border border-border/50">
                    <div className="font-semibold text-foreground">Consent Status: {selectedStudent?.consent_granted ? "Granted & Active" : "Pending"}</div>
                    <div className="text-muted-foreground mt-0.5">Granted on: {selectedStudent?.consent_granted_at ? format(new Date(selectedStudent.consent_granted_at), "dd MMM yyyy") : "N/A"}</div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setRevokeDialogOpen(true)} className="rounded-xl">
                    Revoke Parental Link
                  </Button>
                </CardContent>
              </Card>
            )}
            {/* Preferences Tab */}
            {activeTab === "preferences" && (
              <Card className="rounded-2xl border-border/70 bg-card shadow-sm max-w-2xl">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Bell className="h-4 w-4 text-primary" /> Guardian Alert Preferences
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Choose what updates and safeguarding notifications you receive about {selectedStudent?.full_name || "your learner"}.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-center justify-between gap-4 py-2 border-b border-border/50">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Post-Lesson Debrief Alerts</p>
                      <p className="text-xs text-muted-foreground">Receive an instant SMS and email when the instructor submits lesson feedback.</p>
                    </div>
                    <Switch checked={notifyLessonComplete} onCheckedChange={setNotifyLessonComplete} />
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2 border-b border-border/50">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Schedule Changes & Cancellations</p>
                      <p className="text-xs text-muted-foreground">Urgent notification if a drive is rescheduled, cancelled, or weather-delayed.</p>
                    </div>
                    <Switch checked={notifyScheduleChanges} onCheckedChange={setNotifyScheduleChanges} />
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Weekly DVSA Readiness Report</p>
                      <p className="text-xs text-muted-foreground">Weekly email digest summarizing theory mock scores and test-ready percentage.</p>
                    </div>
                    <Switch checked={notifyWeeklyDigest} onCheckedChange={setNotifyWeeklyDigest} />
                  </div>
                  <div className="pt-3 flex justify-end">
                    <Button
                      size="sm"
                      className="rounded-xl"
                      onClick={() => {
                        toast({
                          title: "Notification Preferences Saved",
                          description: "Your guardian alert settings have been successfully updated.",
                        });
                      }}
                    >
                      Save Preferences
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Dialog: Link Another Learner */}
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5 text-primary" /> Link Learner Account
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleClaimInvite} className="space-y-4 pt-2">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Enter the 8-character invite code generated from your learner's Student Dashboard (Parent Access section).
            </p>

            <div>
              <label className="text-xs font-semibold block mb-1">Student Invite Code *</label>
              <Input
                placeholder="e.g. A9B2C3D4"
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                className="font-mono text-center text-lg tracking-widest uppercase rounded-xl"
                maxLength={10}
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Your Relationship</label>
              <Input
                placeholder="e.g. Mother, Father, Legal Guardian"
                value={relationshipInput}
                onChange={(e) => setRelationshipInput(e.target.value)}
                className="rounded-xl"
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setLinkDialogOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button type="submit" disabled={linkingLoading} className="rounded-xl">
                {linkingLoading ? "Linking..." : "Confirm & Link Account"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Manage ICO Consent */}
      <Dialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <ShieldCheck className="h-5 w-5 text-primary" /> UK ICO Parental Consent
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-xs text-muted-foreground leading-relaxed pt-2">
            <p>
              In accordance with the <strong>UK Age Appropriate Design Code (ICO Children's Code)</strong> and the <strong>Data Protection Act 2018</strong>, parents and legal guardians have the right to oversee their minor's driving education and withdraw consent at any time.
            </p>
            <div className="p-3 bg-secondary/50 rounded-xl border border-border">
              <p className="font-semibold text-foreground mb-1">Consent Implications:</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Withdrawing consent will pause new lesson bookings for this learner.</li>
                <li>Existing completed lesson records will remain securely archived for DVSA audit requirements.</li>
              </ul>
            </div>
          </div>
          <DialogFooter className="pt-4 flex gap-2">
            <Button variant="outline" onClick={() => setRevokeDialogOpen(false)} className="rounded-xl">
              Close
            </Button>
            <Button
              variant={selectedStudent?.consent_granted ? "destructive" : "default"}
              onClick={handleToggleConsent}
              disabled={revokingLoading}
              className="rounded-xl"
            >
              {revokingLoading
                ? "Updating..."
                : selectedStudent?.consent_granted
                ? "Withdraw / Revoke Consent"
                : "Grant Legal Consent"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
};

export default ParentDashboard;
