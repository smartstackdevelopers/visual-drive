import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { BookOpen, Star, Target, MessageSquare, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Reflection {
  id: string;
  booking_id: string;
  student_id: string;
  instructor_id: string;
  what_went_well: string | null;
  what_to_improve: string | null;
  goals_for_next: string | null;
  confidence_level: number;
  instructor_comment: string | null;
  created_at: string;
}

interface LearningReflectionsProps {
  role: "student" | "instructor";
  studentId?: string; // For instructor viewing a specific student
}

const CONFIDENCE_LABELS = ["Very Low", "Low", "Medium", "High", "Very High"];

const LearningReflections = ({ role, studentId }: LearningReflectionsProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [completedBookings, setCompletedBookings] = useState<any[]>([]);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [selectedReflection, setSelectedReflection] = useState<Reflection | null>(null);
  const [comment, setComment] = useState("");

  const [form, setForm] = useState({
    booking_id: "",
    what_went_well: "",
    what_to_improve: "",
    goals_for_next: "",
    confidence_level: 3,
  });

  useEffect(() => {
    if (user) fetchReflections();
  }, [user, studentId]);

  const fetchReflections = async () => {
    if (!user) return;
    setLoading(true);

    const targetId = role === "instructor" && studentId ? studentId : user.id;
    const col = role === "instructor" ? "instructor_id" : "student_id";
    
    let query = supabase
      .from("learning_reflections")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (role === "instructor" && studentId) {
      query = query.eq("instructor_id", user.id).eq("student_id", studentId);
    } else if (role === "instructor") {
      query = query.eq("instructor_id", user.id);
    } else {
      query = query.eq("student_id", user.id);
    }

    const { data } = await query;
    setReflections((data as Reflection[]) || []);

    // Fetch completed bookings without reflections (for students)
    if (role === "student") {
      const { data: bookings } = await supabase
        .from("bookings")
        .select("id, booking_date, booking_time, instructor_id")
        .eq("student_id", user.id)
        .eq("status", "completed")
        .order("booking_date", { ascending: false })
        .limit(20);

      const existingBookingIds = new Set((data || []).map((r: any) => r.booking_id));
      setCompletedBookings((bookings || []).filter(b => !existingBookingIds.has(b.id)));
    }

    setLoading(false);
  };

  const handleSaveReflection = async () => {
    if (!user || !form.booking_id) return;
    const booking = completedBookings.find(b => b.id === form.booking_id);
    if (!booking) return;

    const { error } = await supabase.from("learning_reflections").insert({
      booking_id: form.booking_id,
      student_id: user.id,
      instructor_id: booking.instructor_id,
      what_went_well: form.what_went_well || null,
      what_to_improve: form.what_to_improve || null,
      goals_for_next: form.goals_for_next || null,
      confidence_level: form.confidence_level,
    });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Reflection saved!" });
    setDialogOpen(false);
    setForm({ booking_id: "", what_went_well: "", what_to_improve: "", goals_for_next: "", confidence_level: 3 });
    fetchReflections();
  };

  const handleSaveComment = async () => {
    if (!selectedReflection || !comment) return;
    const { error } = await supabase
      .from("learning_reflections")
      .update({ instructor_comment: comment })
      .eq("id", selectedReflection.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Comment added!" });
    setCommentDialogOpen(false);
    setComment("");
    fetchReflections();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" /> Learning Reflections
        </h3>
        {role === "student" && completedBookings.length > 0 && (
          <Button size="sm" className="h-8 text-xs" onClick={() => setDialogOpen(true)}>
            Write Reflection
          </Button>
        )}
      </div>

      {reflections.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <BookOpen className="h-8 w-8 text-muted-foreground/25 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              {role === "student" ? "No reflections yet. Complete a lesson to start reflecting!" : "No reflections from this student yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reflections.map(r => (
            <Card key={r.id} className="border-border/50">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">{format(new Date(r.created_at), "dd MMM yyyy")}</span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3 w-3 ${i < r.confidence_level ? "text-amber-400 fill-amber-400" : "text-muted-foreground/20"}`} />
                    ))}
                    <span className="text-[9px] text-muted-foreground ml-1">{CONFIDENCE_LABELS[r.confidence_level - 1]}</span>
                  </div>
                </div>

                {r.what_went_well && (
                  <div>
                    <p className="text-[10px] font-semibold text-primary uppercase tracking-wider">What went well</p>
                    <p className="text-xs text-foreground mt-0.5">{r.what_went_well}</p>
                  </div>
                )}
                {r.what_to_improve && (
                  <div>
                    <p className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider">To improve</p>
                    <p className="text-xs text-foreground mt-0.5">{r.what_to_improve}</p>
                  </div>
                )}
                {r.goals_for_next && (
                  <div>
                    <p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
                      <Target className="h-3 w-3" /> Goals for next lesson
                    </p>
                    <p className="text-xs text-foreground mt-0.5">{r.goals_for_next}</p>
                  </div>
                )}

                {r.instructor_comment && (
                  <>
                    <Separator />
                    <div className="bg-secondary/50 rounded-lg p-2.5">
                      <p className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" /> Instructor feedback
                      </p>
                      <p className="text-xs mt-0.5">{r.instructor_comment}</p>
                    </div>
                  </>
                )}

                {role === "instructor" && !r.instructor_comment && (
                  <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => { setSelectedReflection(r); setComment(""); setCommentDialogOpen(true); }}>
                    <MessageSquare className="h-3 w-3 mr-1" /> Add Feedback
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Write Reflection Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" /> Lesson Reflection
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Which lesson?</label>
              <select
                value={form.booking_id}
                onChange={e => setForm(f => ({ ...f, booking_id: e.target.value }))}
                className="w-full mt-1 h-9 text-sm rounded-md border border-input bg-background px-3"
              >
                <option value="">Select a lesson...</option>
                {completedBookings.map(b => (
                  <option key={b.id} value={b.id}>
                    {format(new Date(b.booking_date), "dd MMM yyyy")} at {b.booking_time}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-primary">What went well? ✨</label>
              <Textarea
                placeholder="e.g. Roundabouts felt much smoother today..."
                value={form.what_went_well}
                onChange={e => setForm(f => ({ ...f, what_went_well: e.target.value }))}
                className="mt-1 text-sm"
                rows={2}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-amber-600">What could improve? 🎯</label>
              <Textarea
                placeholder="e.g. Need to check mirrors more before changing lanes..."
                value={form.what_to_improve}
                onChange={e => setForm(f => ({ ...f, what_to_improve: e.target.value }))}
                className="mt-1 text-sm"
                rows={2}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-emerald-600">Goals for next lesson 🏁</label>
              <Textarea
                placeholder="e.g. Practice parallel parking, work on hill starts..."
                value={form.goals_for_next}
                onChange={e => setForm(f => ({ ...f, goals_for_next: e.target.value }))}
                className="mt-1 text-sm"
                rows={2}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Confidence Level</label>
              <div className="flex gap-2 mt-1">
                {[1, 2, 3, 4, 5].map(level => (
                  <button
                    key={level}
                    onClick={() => setForm(f => ({ ...f, confidence_level: level }))}
                    className={`flex-1 py-2 text-xs rounded-lg border transition-all ${
                      form.confidence_level === level
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    {CONFIDENCE_LABELS[level - 1]}
                  </button>
                ))}
              </div>
            </div>

            <Button className="w-full h-9 text-sm" onClick={handleSaveReflection} disabled={!form.booking_id}>
              Save Reflection
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Instructor Comment Dialog */}
      <Dialog open={commentDialogOpen} onOpenChange={setCommentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Add Instructor Feedback</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Textarea
              placeholder="Great progress! Keep working on..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={4}
              className="text-sm"
            />
            <Button className="w-full h-9 text-sm" onClick={handleSaveComment} disabled={!comment}>
              Save Feedback
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LearningReflections;
