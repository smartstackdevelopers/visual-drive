import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Check, X, Users, BookOpen, Clock, CheckCircle, UserCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Invitation {
  id: string;
  school_id: string;
  status: string;
  message: string | null;
  created_at: string;
  school_name?: string;
}

interface Membership {
  id: string;
  school_id: string;
  status: string;
  joined_at: string;
  school_name?: string;
}

interface CourseBooking {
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
  course_title?: string;
  course_hours?: number;
  course_price?: number;
  school_name?: string;
}

const SchoolMembership = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [courseBookings, setCourseBookings] = useState<CourseBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  // Realtime for course bookings
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('instructor-course-bookings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'school_course_bookings', filter: `assigned_instructor_id=eq.${user.id}` }, () => {
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'school_invitations', filter: `instructor_id=eq.${user.id}` }, () => {
        fetchData();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);

    // Check current school membership
    const { data: memberships } = await supabase
      .from("school_instructors")
      .select("*")
      .eq("instructor_id", user.id)
      .eq("status", "active")
      .limit(1);

    if (memberships && memberships.length > 0) {
      const m = memberships[0];
      const { data: school } = await supabase
        .from("driving_schools")
        .select("name")
        .eq("id", m.school_id)
        .single();
      setMembership({ ...m, school_name: school?.name || "Unknown School" });
    } else {
      setMembership(null);
    }

    // Fetch pending invitations
    const { data: invites } = await supabase
      .from("school_invitations")
      .select("*")
      .eq("instructor_id", user.id)
      .eq("status", "pending");

    if (invites && invites.length > 0) {
      const schoolIds = [...new Set(invites.map(i => i.school_id))];
      const { data: schools } = await supabase
        .from("driving_schools")
        .select("id, name")
        .in("id", schoolIds);
      const schoolMap = new Map((schools || []).map(s => [s.id, s.name]));
      setInvitations(invites.map(i => ({ ...i, school_name: schoolMap.get(i.school_id) || "Unknown" })));
    } else {
      setInvitations([]);
    }

    // Fetch course bookings assigned to this instructor
    const { data: bookings } = await supabase
      .from("school_course_bookings")
      .select("*")
      .eq("assigned_instructor_id", user.id)
      .order("created_at", { ascending: false });

    if (bookings && bookings.length > 0) {
      // Get course & school info
      const courseIds = [...new Set(bookings.map(b => b.course_id))];
      const schoolIds = [...new Set(bookings.map(b => b.school_id))];
      
      const [{ data: courses }, { data: schools }] = await Promise.all([
        supabase.from("school_courses").select("id, title, hours, price").in("id", courseIds),
        supabase.from("driving_schools").select("id, name").in("id", schoolIds),
      ]);
      
      const courseMap = new Map((courses || []).map(c => [c.id, c]));
      const schoolMap = new Map((schools || []).map(s => [s.id, s.name]));
      
      setCourseBookings(bookings.map(b => {
        const course = courseMap.get(b.course_id);
        return {
          ...b,
          course_title: course?.title,
          course_hours: course?.hours,
          course_price: course?.price,
          school_name: schoolMap.get(b.school_id),
        };
      }));
    } else {
      setCourseBookings([]);
    }

    setLoading(false);
  };

  const handleRespond = async (invitationId: string, schoolId: string, accept: boolean) => {
    if (!user) return;

    if (accept) {
      // Update invitation status
      const { error: invError } = await supabase
        .from("school_invitations")
        .update({ status: "accepted" })
        .eq("id", invitationId);

      if (invError) {
        toast({ title: "Error", description: invError.message, variant: "destructive" });
        return;
      }

      // Add to school_instructors
      const { error: joinError } = await supabase.from("school_instructors").insert({
        school_id: schoolId,
        instructor_id: user.id,
        status: "active",
      });

      if (joinError) {
        toast({ title: "Error joining school", description: joinError.message, variant: "destructive" });
        return;
      }

      toast({ title: "You've joined the school! 🎉" });
    } else {
      await supabase
        .from("school_invitations")
        .update({ status: "declined" })
        .eq("id", invitationId);
      toast({ title: "Invitation declined" });
    }

    fetchData();
  };

  const handleLeaveSchool = async () => {
    if (!membership) return;
    await supabase.from("school_instructors").delete().eq("id", membership.id);
    setMembership(null);
    toast({ title: "You've left the school" });
    fetchData();
  };

  const handleConfirmBooking = async (bookingId: string) => {
    const { error } = await supabase
      .from("school_course_bookings")
      .update({ instructor_confirmed: true, status: "instructor_confirmed" })
      .eq("id", bookingId);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Course booking confirmed! ✅" });
    fetchData();
  };

  const handleDeclineBooking = async (bookingId: string) => {
    const { error } = await supabase
      .from("school_course_bookings")
      .update({ assigned_instructor_id: null, status: "confirmed" })
      .eq("id", bookingId);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Assignment declined" });
    fetchData();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
      </div>
    );
  }

  const pendingBookings = courseBookings.filter(b => b.status === "instructor_assigned" && !b.instructor_confirmed);
  const confirmedBookings = courseBookings.filter(b => b.instructor_confirmed || b.status === "instructor_confirmed");
  const allOtherBookings = courseBookings.filter(b => b.status !== "instructor_assigned" && !b.instructor_confirmed && b.status !== "instructor_confirmed");

  return (
    <div className="space-y-6">
      {/* School Membership */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" /> My School
        </h3>

        {membership ? (
          <Card className="border-border/50">
            <CardContent className="py-4 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{membership.school_name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      Member since {format(new Date(membership.joined_at), "dd MMM yyyy")}
                    </p>
                  </div>
                </div>
                <Badge variant="default" className="text-[9px]">Active</Badge>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="mt-3 h-8 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                onClick={handleLeaveSchool}
              >
                Leave School
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center">
              <Users className="h-8 w-8 text-muted-foreground/25 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">You're not part of a driving school yet.</p>
              <p className="text-xs text-muted-foreground mt-1">When a school owner invites you, you'll see it here.</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pending Invitations</h4>
          {invitations.map(inv => (
            <Card key={inv.id} className="border-primary/30 bg-primary/5">
              <CardContent className="py-3 px-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{inv.school_name}</p>
                    {inv.message && <p className="text-xs text-muted-foreground mt-0.5">"{inv.message}"</p>}
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Received {format(new Date(inv.created_at), "dd MMM yyyy")}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" className="h-8 text-xs" onClick={() => handleRespond(inv.id, inv.school_id, true)}>
                      <Check className="h-3 w-3 mr-1" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => handleRespond(inv.id, inv.school_id, false)}>
                      <X className="h-3 w-3 mr-1" /> Decline
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pending Course Assignments */}
      {pendingBookings.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-500" /> Pending Course Assignments
            <Badge variant="secondary" className="text-[9px]">{pendingBookings.length}</Badge>
          </h3>
          {pendingBookings.map(booking => (
            <Card key={booking.id} className="border-amber-500/30 bg-amber-500/5">
              <CardContent className="py-4 px-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{booking.course_title || "Course"}</p>
                      <Badge variant="secondary" className="text-[9px]">Awaiting Confirmation</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Student: <strong>{booking.student_name}</strong>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {booking.course_hours}h · £{booking.course_price} · {booking.school_name}
                    </p>
                    {booking.notes && <p className="text-xs text-muted-foreground mt-1 italic">"{booking.notes}"</p>}
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Booked {format(new Date(booking.created_at), "dd MMM yyyy")}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <Button size="sm" className="h-8 text-xs" onClick={() => handleConfirmBooking(booking.id)}>
                      <CheckCircle className="h-3 w-3 mr-1" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => handleDeclineBooking(booking.id)}>
                      <X className="h-3 w-3 mr-1" /> Decline
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Confirmed Course Bookings */}
      {confirmedBookings.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" /> My Course Bookings
            <Badge variant="default" className="text-[9px]">{confirmedBookings.length}</Badge>
          </h3>
          {confirmedBookings.map(booking => (
            <Card key={booking.id} className="border-border/50">
              <CardContent className="py-3 px-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{booking.course_title || "Course"}</p>
                      <Badge variant="default" className="text-[9px]">
                        <CheckCircle className="h-2.5 w-2.5 mr-0.5" /> Confirmed
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {booking.student_name} · {booking.course_hours}h · £{booking.course_price}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{booking.school_name}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SchoolMembership;
