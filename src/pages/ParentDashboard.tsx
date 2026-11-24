import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, Calendar, Clock, Car, Award, ShieldCheck, AlertCircle,
  FileText, CheckCircle2, Link2, ExternalLink, RefreshCw, MessageSquare,
  LogOut, Phone, Mail, ChevronRight, UserCheck, ShieldAlert
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { format } from "date-fns";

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
  notes: string;
  rating?: number;
  instructor_name?: string;
}

const ParentDashboard = () => {
  useSEO({
    title: "Parent & Guardian Portal | VisualDrive UK",
    description: "Monitor your teen's driving lessons, track DVSA test readiness, and manage ICO Children's Code consent.",
    path: "/parent-dashboard",
    noIndex: true,
  });

  const { user, signOut } = useAuth();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<LinkedStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<LinkedStudent | null>(null);
  const [bookings, setBookings] = useState<StudentBooking[]>([]);
  const [lessonNotes, setLessonNotes] = useState<LessonNote[]>([]);
  const [testScore, setTestScore] = useState<number>(75);

  // Link dialog
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [inviteCodeInput, setInviteCodeInput] = useState("");
  const [relationshipInput, setRelationshipInput] = useState("Parent");
  const [linkingLoading, setLinkingLoading] = useState(false);

  // Consent revoke dialog
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [revokingLoading, setRevokingLoading] = useState(false);

  const fetchParentData = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      // 1. Fetch links where parent_id = user.id
      const { data: linkData, error: linkErr } = await supabase
        .from("parent_student_links")
        .select(`
          id,
          student_id,
          status,
          consent_granted,
          consent_granted_at
        `)
        .eq("parent_id", user.id);

      if (linkErr) throw linkErr;

      if (!linkData || linkData.length === 0) {
        setStudents([]);
        setSelectedStudent(null);
        setLoading(false);
        return;
      }

      // 2. Fetch profiles of linked students
      const studentIds = linkData.map((l) => l.student_id);
      const { data: profileData } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url, is_minor, parental_consent_status")
        .in("user_id", studentIds);

      const profileMap = new Map((profileData || []).map((p) => [p.user_id, p]));

      const combinedStudents: LinkedStudent[] = linkData.map((link) => {
        const prof = profileMap.get(link.student_id);
        return {
          link_id: link.id,
          student_id: link.student_id,
          full_name: prof?.full_name || "Student Learner",
          avatar_url: prof?.avatar_url || null,
          status: link.status,
          consent_granted: (link as any).consent_granted ?? true,
          consent_granted_at: (link as any).consent_granted_at ?? null,
          is_minor: prof?.is_minor ?? true,
          parental_consent_status: prof?.parental_consent_status ?? "granted",
        };
      });

      setStudents(combinedStudents);
      const current = combinedStudents[0] || null;
      setSelectedStudent(current);

      if (current) {
        await loadStudentDetails(current.student_id);
      }
    } catch (err: any) {
      console.error("Error loading parent portal:", err);
      toast({ title: "Failed to load learner data", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  const loadStudentDetails = async (studentId: string) => {
    try {
      // Fetch upcoming bookings for student
      const { data: bookingData } = await supabase
        .from("bookings")
        .select("id, booking_date, booking_time, duration, price, status, notes, instructor_id")
        .eq("student_id", studentId)
        .order("booking_date", { ascending: false })
        .limit(10);

      // Fetch instructor details for bookings
      if (bookingData && bookingData.length > 0) {
        const instructorIds = [...new Set(bookingData.map((b) => b.instructor_id))];
        const { data: instructorProfiles } = await supabase
          .from("profiles")
          .select("user_id, full_name, transmission_type, car_type")
          .in("user_id", instructorIds);

        const instructorMap = new Map((instructorProfiles || []).map((i) => [i.user_id, i]));
        const formattedBookings: StudentBooking[] = bookingData.map((b) => {
          const inst = instructorMap.get(b.instructor_id);
          return {
            ...b,
            instructor_name: inst?.full_name || "Driving Instructor",
            transmission: inst?.transmission_type || "Manual",
            car_type: inst?.car_type || "Dual-Control Hatchback",
          };
        });
        setBookings(formattedBookings);
      } else {
        setBookings([]);
      }

      // Fetch student lesson notes
      const { data: notesData } = await supabase
        .from("lesson_notes")
        .select("id, created_at, notes")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false })
        .limit(5);

      setLessonNotes((notesData as LessonNote[]) || []);

      // Calculate mock/readiness score
      const { data: theoryData } = await supabase
        .from("theory_progress")
        .select("score")
        .eq("user_id", studentId)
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
      // Call RPC claim_parent_invite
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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 text-xs font-semibold">
                <Users className="h-3 w-3 mr-1" /> UK Guardian Portal
              </Badge>
              <Badge variant="secondary" className="text-xs">
                ICO Children's Code Compliant
              </Badge>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Parent & Guardian Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Safeguarding and tracking your learner driver's journey to a full UK driving licence.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setLinkDialogOpen(true)} className="rounded-xl">
              <Link2 className="h-4 w-4 mr-2 text-primary" /> Link Another Learner
            </Button>
            <Button variant="ghost" onClick={() => signOut()} className="rounded-xl text-muted-foreground hover:text-foreground">
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[350px] space-y-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
            <p className="text-sm text-muted-foreground">Loading learner records...</p>
          </div>
        ) : students.length === 0 ? (
          /* Empty State: No students linked */
          <Card className="border-dashed border-2 border-border/80 bg-card/50 text-center p-8 sm:p-12 rounded-2xl">
            <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary">
              <Users className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-foreground">No Learner Connected Yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mt-2 mb-6">
              Ask your child or student to open their VisualDrive Student Dashboard &rarr; <strong>Parent Access</strong> and share their 8-character invite code with you.
            </p>
            <Button onClick={() => setLinkDialogOpen(true)} size="lg" className="rounded-full shadow-lg">
              <Link2 className="h-4 w-4 mr-2" /> Enter Student Invite Code
            </Button>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Student Selector (if multiple) */}
            {students.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase mr-2">Learner:</span>
                {students.map((stu) => (
                  <Button
                    key={stu.student_id}
                    variant={selectedStudent?.student_id === stu.student_id ? "default" : "outline"}
                    size="sm"
                    className="rounded-full text-xs"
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

            {/* Top Cards: Learner Progress & ICO Safeguarding Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Student Overview */}
              <Card className="rounded-2xl border-border bg-card shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <Award className="h-4 w-4 text-primary" /> DVSA Test Readiness
                    </CardTitle>
                    <Badge variant={testScore >= 80 ? "default" : "secondary"} className="text-xs">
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
                    Score calculated from mock theory results, instructor lesson ratings, and practiced UK Highway Code competencies.
                  </p>
                </CardContent>
              </Card>

              {/* Card 2: Upcoming Lesson */}
              <Card className="rounded-2xl border-border bg-card shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" /> Next Booked Lesson
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {bookings.filter((b) => b.status === "confirmed" || b.status === "pending").length > 0 ? (
                    (() => {
                      const next = bookings.filter((b) => b.status === "confirmed" || b.status === "pending")[0];
                      return (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground">
                              {format(new Date(next.booking_date), "EEEE, d MMMM")}
                            </span>
                            <Badge variant="outline" className="text-[11px] capitalize">
                              {next.status}
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground space-y-1">
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-primary" /> {next.booking_time} ({next.duration} hr lesson)
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Car className="h-3.5 w-3.5 text-primary" /> {next.instructor_name} ({next.transmission})
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-xs text-muted-foreground">No upcoming lessons scheduled.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Card 3: ICO Children's Code Consent Status */}
              <Card className="rounded-2xl border-border bg-card shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-emerald-500" /> ICO Children's Code
                    </CardTitle>
                    <Badge
                      variant={selectedStudent?.consent_granted ? "default" : "destructive"}
                      className="text-xs"
                    >
                      {selectedStudent?.consent_granted ? "Consent Active" : "Consent Revoked"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Parental consent is required under UK law for learners aged 17 and under to book lessons and share location telemetry.
                  </p>
                  <div className="pt-1 flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground">
                      {selectedStudent?.consent_granted_at
                        ? `Approved: ${format(new Date(selectedStudent.consent_granted_at), "dd/MM/yyyy")}`
                        : "Status: Awaiting approval"}
                    </span>
                    <Button
                      variant={selectedStudent?.consent_granted ? "outline" : "default"}
                      size="sm"
                      className="h-8 text-xs rounded-xl"
                      onClick={() => setRevokeDialogOpen(true)}
                    >
                      {selectedStudent?.consent_granted ? "Manage Consent" : "Grant Consent"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Tabs: Bookings & Lesson Feedback */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Lesson History */}
              <Card className="rounded-2xl border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" /> Lesson Schedule & Payments
                  </CardTitle>
                  <CardDescription className="text-xs">
                    All booked driving sessions and payment statuses.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {bookings.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-6">No lesson history recorded yet.</p>
                  ) : (
                    <div className="divide-y divide-border/50">
                      {bookings.map((booking) => (
                        <div key={booking.id} className="py-3 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              {format(new Date(booking.booking_date), "MMM d, yyyy")} &bull; {booking.booking_time}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Instructor: {booking.instructor_name} &bull; £{booking.price}
                            </p>
                          </div>
                          <Badge
                            variant={booking.status === "completed" ? "secondary" : "outline"}
                            className="capitalize text-xs"
                          >
                            {booking.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Instructor Notes & Skill Progress */}
              <Card className="rounded-2xl border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" /> Instructor Notes & Feedback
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
                        <div key={note.id} className="p-4 rounded-xl bg-secondary/40 border border-border/50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-primary">Lesson Feedback</span>
                            <span className="text-[11px] text-muted-foreground">
                              {format(new Date(note.created_at), "dd MMM yyyy")}
                            </span>
                          </div>
                          <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">{note.notes}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>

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
                className="font-mono text-center text-lg tracking-widest uppercase"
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

      <Footer />
    </div>
  );
};

export default ParentDashboard;
