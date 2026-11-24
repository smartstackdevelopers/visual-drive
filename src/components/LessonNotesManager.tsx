import { useState, useEffect } from "react";
import { FileText, Plus, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

const SKILL_OPTIONS = [
  "Cockpit drill", "Moving off", "Stopping", "Steering", "Gear changing",
  "Junctions", "Roundabouts", "Dual carriageways", "Overtaking", "Bay parking",
  "Parallel parking", "Emergency stop", "Hill starts", "3-point turn", "Independent driving",
];

interface LessonNote {
  id: string;
  booking_id: string;
  student_id: string;
  content: string;
  skills_covered: string[];
  homework: string | null;
  created_at: string;
  student_name?: string;
}

interface LessonNotesManagerProps {
  bookings: { id: string; student_id: string; student_name: string | null; status: string; booking_date: string }[];
}

const LessonNotesManager = ({ bookings }: LessonNotesManagerProps) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<LessonNote[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState("");
  const [content, setContent] = useState("");
  const [homework, setHomework] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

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

      setNotes(data.map((n: any) => ({ ...n, student_name: nameMap.get(n.student_id) || "Student" })));
    }
  };

  useEffect(() => { fetchNotes(); }, [user]);

  const notedBookings = new Set(notes.map((n) => n.booking_id));
  const unnoted = completedBookings.filter((b) => !notedBookings.has(b.id));

  const submitNote = async () => {
    if (!user || !selectedBooking || !content.trim()) return;
    setSubmitting(true);
    const booking = bookings.find((b) => b.id === selectedBooking);
    const { error } = await supabase.from("lesson_notes").insert({
      booking_id: selectedBooking,
      instructor_id: user.id,
      student_id: booking?.student_id || "",
      content: content.trim(),
      skills_covered: skills,
      homework: homework.trim() || null,
    });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Lesson note saved!" });
      setDialogOpen(false);
      setContent("");
      setHomework("");
      setSkills([]);
      setSelectedBooking("");
      fetchNotes();
    }
    setSubmitting(false);
  };

  return (
    <Card className="border-border bg-card-gradient">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" /> Lesson Notes
        </CardTitle>
        {unnoted.length > 0 && (
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Note
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {notes.length === 0 && (
          <p className="text-sm text-muted-foreground">No lesson notes yet. Add notes after completing lessons.</p>
        )}
        {notes.slice(0, 10).map((note) => (
          <div key={note.id} className="rounded-lg border border-border p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{note.student_name}</span>
              <span className="text-[10px] text-muted-foreground">{new Date(note.created_at).toLocaleDateString()}</span>
            </div>
            <p className="text-sm text-muted-foreground">{note.content}</p>
            {note.skills_covered && note.skills_covered.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {note.skills_covered.map((s) => (
                  <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                ))}
              </div>
            )}
            {note.homework && (
              <p className="text-xs text-primary">📝 Homework: {note.homework}</p>
            )}
          </div>
        ))}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display">Add Lesson Note</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <select
                className="w-full rounded-md border border-border bg-secondary p-2 text-sm"
                value={selectedBooking}
                onChange={(e) => setSelectedBooking(e.target.value)}
              >
                <option value="">Select completed lesson...</option>
                {unnoted.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.student_name || "Student"} — {new Date(b.booking_date).toLocaleDateString()}
                  </option>
                ))}
              </select>
              <Textarea placeholder="Lesson summary and observations..." value={content} onChange={(e) => setContent(e.target.value)} className="bg-secondary border-border" rows={3} />
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Skills covered</p>
                <div className="flex flex-wrap gap-1.5">
                  {SKILL_OPTIONS.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => setSkills(skills.includes(skill) ? skills.filter((s) => s !== skill) : [...skills, skill])}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-medium transition-colors ${
                        skills.includes(skill) ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
              <Input placeholder="Homework for student (optional)" value={homework} onChange={(e) => setHomework(e.target.value)} className="bg-secondary border-border" />
              <Button className="w-full" onClick={submitNote} disabled={submitting || !selectedBooking || !content.trim()}>
                {submitting ? "Saving..." : "Save Note"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default LessonNotesManager;
