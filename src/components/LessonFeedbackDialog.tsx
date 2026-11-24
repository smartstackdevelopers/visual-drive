import { useState } from "react";
import { Star, CheckSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const DRIVING_SKILLS = [
  "Moving off & stopping",
  "Mirror checks",
  "Roundabouts",
  "Junctions & T-junctions",
  "Parallel parking",
  "Bay parking",
  "Reverse around a corner",
  "Emergency stop",
  "Dual carriageway",
  "Independent driving",
  "Hill starts",
  "Clutch control",
  "Lane discipline",
  "Pedestrian crossings",
  "Overtaking",
];

interface LessonFeedbackDialogProps {
  bookingId: string;
  instructorId: string;
  instructorName: string;
  children: React.ReactNode;
  onSubmitted?: () => void;
}

const LessonFeedbackDialog = ({
  bookingId,
  instructorId,
  instructorName,
  children,
  onSubmitted,
}: LessonFeedbackDialogProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [skills, setSkills] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleSubmit = async () => {
    if (!user) return;
    setSubmitting(true);

    const { error } = await supabase.from("lesson_feedback").insert({
      booking_id: bookingId,
      student_id: user.id,
      instructor_id: instructorId,
      rating,
      skills_practiced: skills,
      notes: notes.trim() || null,
    });

    if (error) {
      if (error.code === "23505") {
        toast({ title: "Already submitted", description: "You've already given feedback for this lesson.", variant: "destructive" });
      } else {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      }
    } else {
      toast({ title: "Feedback submitted! ✅", description: "Thanks for rating your lesson." });
      // Notify instructor about feedback via email
      supabase.functions.invoke('notify-user', {
        body: {
          action: 'notify-lesson-feedback',
          instructorId: instructorId,
          studentId: user.id,
          bookingId,
          rating,
          notes: notes.trim() || null,
          skillsPracticed: skills,
        },
      });
      onSubmitted?.();
    }

    setOpen(false);
    setRating(5);
    setSkills([]);
    setNotes("");
    setSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-primary" /> Rate your lesson with {instructorName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Star rating */}
          <div>
            <label className="text-sm font-medium mb-2 block">How was the lesson?</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setRating(star)} className="focus:outline-none">
                  <Star
                    className={`h-7 w-7 transition-colors ${
                      star <= rating ? "fill-primary text-primary" : "text-muted-foreground/30"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Skill checkboxes */}
          <div>
            <label className="text-sm font-medium mb-2 block">Skills practised</label>
            <div className="grid grid-cols-2 gap-2">
              {DRIVING_SKILLS.map((skill) => (
                <label
                  key={skill}
                  className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors text-xs ${
                    skills.includes(skill)
                      ? "border-primary/40 bg-primary/5"
                      : "border-border/50 hover:border-border"
                  }`}
                >
                  <Checkbox
                    checked={skills.includes(skill)}
                    onCheckedChange={() => toggleSkill(skill)}
                  />
                  {skill}
                </label>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">Notes (optional)</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything you'd like to remember about this lesson..."
              rows={2}
            />
          </div>

          <Button onClick={handleSubmit} disabled={submitting} className="w-full">
            {submitting ? "Submitting..." : "Submit Feedback"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LessonFeedbackDialog;
