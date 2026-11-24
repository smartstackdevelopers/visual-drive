import { useState, useEffect } from "react";
import { FileText, Plus, CheckCircle, Sparkles, Loader2, Edit3, MessageCircle, Target, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { aiApi, lessonApi, type LessonNote } from "@/lib/api-client";
import { UK_DRIVING_COMPETENCY_AREAS } from "@/data/uk-driving-competencies";

interface LessonNotesManagerProps {
  bookings: { id: string; student_id: string; student_name: string | null; status: string; booking_date: string }[];
}

const ALL_SKILL_CHOICES = UK_DRIVING_COMPETENCY_AREAS.flatMap((a) => a.subSkills);

const LessonNotesManager = ({ bookings }: LessonNotesManagerProps) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<LessonNote[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // Form Fields
  const [selectedBooking, setSelectedBooking] = useState("");
  const [objectives, setObjectives] = useState("");
  const [skillsPractised, setSkillsPractised] = useState<string[]>([]);
  const [skillsCompleted, setSkillsCompleted] = useState<string[]>([]);
  const [areasForImprovement, setAreasForImprovement] = useState("");
  const [instructorFeedback, setInstructorFeedback] = useState("");
  const [homeworkRecommendations, setHomeworkRecommendations] = useState("");
  const [nextLessonObjectives, setNextLessonObjectives] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [aiDrafting, setAiDrafting] = useState(false);

  const completedBookings = bookings.filter((b) => b.status === "completed");

  const fetchNotes = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("lesson_notes")
      .select("*")
      .eq("instructor_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      const studentIds = [...new Set(data.map((n: any) => n.student_id))];
      const { data: profiles } = await supabase
        .from("profiles_safe")
        .select("user_id, full_name")
        .in("user_id", studentIds);
      const nameMap = new Map(profiles?.map((p) => [p.user_id, p.full_name]) || []);

      setNotes(
        data.map((n: any) => ({
          ...n,
          student_name: nameMap.get(n.student_id) || "Student",
        }))
      );
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [user]);

  const notedBookings = new Set(notes.map((n) => n.booking_id));
  const unnoted = completedBookings.filter((b) => !notedBookings.has(b.id));

  const openNewNoteDialog = (bookingId?: string) => {
    setEditingNoteId(null);
    setSelectedBooking(bookingId || (unnoted[0]?.id || ""));
    setObjectives("");
    setSkillsPractised([]);
    setSkillsCompleted([]);
    setAreasForImprovement("");
    setInstructorFeedback("");
    setHomeworkRecommendations("");
    setNextLessonObjectives("");
    setDialogOpen(true);
  };

  const openEditNoteDialog = (note: LessonNote) => {
    setEditingNoteId(note.id);
    setSelectedBooking(note.booking_id);
    setObjectives(note.objectives || "");
    setSkillsPractised(note.skills_practised || note.skills_covered || []);
    setSkillsCompleted(note.skills_completed || []);
    setAreasForImprovement(note.areas_for_improvement || "");
    setInstructorFeedback(note.instructor_feedback || note.content || "");
    setHomeworkRecommendations(note.homework_recommendations || note.homework || "");
    setNextLessonObjectives(note.next_lesson_objectives || "");
    setDialogOpen(true);
  };

  const handleAiDraft = async () => {
    const booking = bookings.find((b) => b.id === selectedBooking);
    if (!booking) {
      toast({ title: "Select a lesson first", description: "Please choose a booking to draft feedback for." });
      return;
    }

    setAiDrafting(true);
    try {
      const res = await aiApi.draftLessonFeedback({
        studentId: booking.student_id,
        lessonNumber: notes.filter((n) => n.student_id === booking.student_id).length + 1,
        skillsCovered: skillsPractised,
        strengths: skillsCompleted.join(", "),
        areasForImprovement,
      });

      if (res.success && res.data) {
        if (!objectives) setObjectives(res.data.objectives || "");
        if (!instructorFeedback) setInstructorFeedback(res.data.feedback || "");
        if (!homeworkRecommendations) setHomeworkRecommendations(res.data.homework || "");
        if (!nextLessonObjectives) setNextLessonObjectives(res.data.nextLessonObjectives || "");
        toast({
          title: "AI Draft Generated ✨",
          description: "Review, edit, and approve before saving to pupil's permanent record.",
        });
      }
    } catch (err: any) {
      toast({ title: "AI Draft Failed", description: err.message, variant: "destructive" });
    } finally {
      setAiDrafting(false);
    }
  };

  const submitNote = async () => {
    if (!user || !selectedBooking || !instructorFeedback.trim()) return;
    setSubmitting(true);
    const booking = bookings.find((b) => b.id === selectedBooking);

    if (editingNoteId) {
      const res = await lessonApi.updateLessonNote(editingNoteId, {
        objectives: objectives.trim() || null,
        skills_covered: skillsPractised,
        skills_practised: skillsPractised,
        skills_completed: skillsCompleted,
        areas_for_improvement: areasForImprovement.trim() || null,
        content: instructorFeedback.trim(),
        instructor_feedback: instructorFeedback.trim(),
        homework: homeworkRecommendations.trim() || null,
        homework_recommendations: homeworkRecommendations.trim() || null,
        next_lesson_objectives: nextLessonObjectives.trim() || null,
      });

      if (res.success) {
        toast({ title: "Lesson note updated ✅" });
        setDialogOpen(false);
        fetchNotes();
      } else {
        toast({ title: "Error updating note", description: res.error, variant: "destructive" });
      }
    } else {
      const res = await lessonApi.createLessonNote({
        booking_id: selectedBooking,
        instructor_id: user.id,
        student_id: booking?.student_id || "",
        content: instructorFeedback.trim(),
        skills_covered: skillsPractised,
        homework: homeworkRecommendations.trim() || undefined,
        objectives: objectives.trim() || undefined,
        skills_practised: skillsPractised,
        skills_completed: skillsCompleted,
        areas_for_improvement: areasForImprovement.trim() || undefined,
        instructor_feedback: instructorFeedback.trim(),
        homework_recommendations: homeworkRecommendations.trim() || undefined,
        next_lesson_objectives: nextLessonObjectives.trim() || undefined,
      });

      if (res.success) {
        toast({ title: "Lesson note published ✅" });
        setDialogOpen(false);
        fetchNotes();
      } else {
        toast({ title: "Error saving note", description: res.error, variant: "destructive" });
      }
    }
    setSubmitting(false);
  };

  const togglePractised = (s: string) => {
    setSkillsPractised((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  const toggleCompleted = (s: string) => {
    setSkillsCompleted((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  return (
    <Card className="border-border/60 bg-card rounded-2xl shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/40">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" /> Digital Lesson Notes
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            Structured post-lesson summaries, competencies practiced, and homework for students.
          </p>
        </div>
        <Button size="sm" className="rounded-xl h-8 text-xs font-semibold" onClick={() => openNewNoteDialog()}>
          <Plus className="h-3.5 w-3.5 mr-1" /> Add Note
        </Button>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        {notes.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No lesson notes recorded yet. Select a completed lesson to create digital feedback.
          </div>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <div
                key={note.id}
                className="rounded-2xl border border-border/50 bg-secondary/20 p-4 space-y-3 transition-all hover:border-border"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border/30 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">{note.student_name}</span>
                    <Badge variant="outline" className="text-[10px] h-5 px-1.5 bg-background">
                      {new Date(note.created_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground"
                    onClick={() => openEditNoteDialog(note)}
                  >
                    <Edit3 className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                </div>

                {note.objectives && (
                  <div>
                    <span className="text-[11px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
                      <Target className="h-3 w-3" /> Objectives:
                    </span>
                    <p className="text-xs text-foreground mt-0.5">{note.objectives}</p>
                  </div>
                )}

                <div>
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    Feedback & Observations:
                  </span>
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
                  <div className="flex items-center gap-1.5 text-xs text-primary font-medium">
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    <span>Next Lesson: {note.next_lesson_objectives}</span>
                  </div>
                )}

                {note.homework_recommendations && (
                  <p className="text-xs text-muted-foreground">
                    📝 <strong className="text-foreground">Practice / Theory:</strong> {note.homework_recommendations}
                  </p>
                )}

                {/* Learner reflection / comment */}
                {note.learner_comments && (
                  <div className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 text-xs space-y-1">
                    <span className="font-bold text-primary flex items-center gap-1">
                      <MessageCircle className="h-3.5 w-3.5" /> Learner's Reflection:
                    </span>
                    <p className="text-foreground italic">"{note.learner_comments}"</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Note Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
            <DialogHeader className="flex flex-row items-center justify-between pb-2 border-b border-border/40">
              <DialogTitle className="font-bold text-base">
                {editingNoteId ? "Edit Digital Lesson Note" : "Create Digital Lesson Note"}
              </DialogTitle>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl h-8 text-xs border-primary/40 hover:bg-primary/10 text-primary"
                onClick={handleAiDraft}
                disabled={aiDrafting || !selectedBooking}
              >
                {aiDrafting ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Sparkles className="h-3 w-3 mr-1" />}
                AI Draft Feedback
              </Button>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div>
                <label className="text-xs font-semibold text-foreground">Select Completed Lesson</label>
                <select
                  className="w-full mt-1 rounded-xl border border-border/60 bg-secondary/40 p-2.5 text-xs text-foreground focus:outline-none"
                  value={selectedBooking}
                  onChange={(e) => setSelectedBooking(e.target.value)}
                  disabled={!!editingNoteId}
                >
                  <option value="">Select a lesson...</option>
                  {completedBookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.student_name || "Student"} — {new Date(b.booking_date).toLocaleDateString("en-GB")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">Lesson Objectives</label>
                <Input
                  placeholder="e.g. Spiral roundabouts and independent road positioning"
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                  className="mt-1 h-9 rounded-xl bg-secondary/40 border-border/60 text-xs"
                />
              </div>

              {/* Skills Selection */}
              <div>
                <label className="text-xs font-semibold text-foreground">Skills Practised in Lesson</label>
                <p className="text-[11px] text-muted-foreground mb-1.5">Click to toggle skills covered today:</p>
                <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto p-2 rounded-xl bg-secondary/20 border border-border/40">
                  {ALL_SKILL_CHOICES.map((skill) => {
                    const isSelected = skillsPractised.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => togglePractised(skill)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-medium transition-all border ${
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-secondary/40 border-border/30 text-muted-foreground hover:bg-secondary"
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-emerald-600">Skills Certified Competent</label>
                <p className="text-[11px] text-muted-foreground mb-1.5">Sign off skills mastered independently:</p>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-2 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                  {skillsPractised.map((skill) => {
                    const isSigned = skillsCompleted.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleCompleted(skill)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-medium transition-all border ${
                          isSigned
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-secondary/50 border-border/40 text-foreground hover:bg-emerald-500/10"
                        }`}
                      >
                        ✓ {skill}
                      </button>
                    );
                  })}
                  {skillsPractised.length === 0 && (
                    <span className="text-[10px] text-muted-foreground">Select skills practised above first.</span>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">Areas Requiring Improvement</label>
                <Input
                  placeholder="e.g. Early mirror check before deceleration; second gear selection"
                  value={areasForImprovement}
                  onChange={(e) => setAreasForImprovement(e.target.value)}
                  className="mt-1 h-9 rounded-xl bg-secondary/40 border-border/60 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">Instructor Feedback & Observations</label>
                <Textarea
                  placeholder="Detailed notes on driver performance, car control, and decisions..."
                  value={instructorFeedback}
                  onChange={(e) => setInstructorFeedback(e.target.value)}
                  className="mt-1 bg-secondary/40 border-border/60 rounded-xl text-xs"
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-foreground">Homework / Theory Practice</label>
                  <Input
                    placeholder="e.g. Highway Code Rule 185; hazard clips"
                    value={homeworkRecommendations}
                    onChange={(e) => setHomeworkRecommendations(e.target.value)}
                    className="mt-1 h-9 rounded-xl bg-secondary/40 border-border/60 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground">Next Lesson Objectives</label>
                  <Input
                    placeholder="e.g. Independent navigation and parallel park"
                    value={nextLessonObjectives}
                    onChange={(e) => setNextLessonObjectives(e.target.value)}
                    className="mt-1 h-9 rounded-xl bg-secondary/40 border-border/60 text-xs"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  className="w-full rounded-xl font-bold h-10 text-xs bg-primary text-primary-foreground shadow-sm"
                  onClick={submitNote}
                  disabled={submitting || !selectedBooking || !instructorFeedback.trim()}
                >
                  {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                  {editingNoteId ? "Update & Certify Note" : "Publish Official Lesson Note"}
                </Button>
                <p className="text-[10px] text-center text-muted-foreground mt-1.5">
                  Published notes are securely accessible by the student and authorized linked parents.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default LessonNotesManager;
