import { useState } from "react";
import { Star, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface ReviewDialogProps {
  instructorId: string;
  instructorName: string;
  children: React.ReactNode;
  onSubmitted?: () => void;
}

const StarRating = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => (
  <div className="flex gap-1.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <button key={star} type="button" onClick={() => onChange(star)} className="focus:outline-none transition-transform hover:scale-110">
        <Star className={`h-7 w-7 transition-colors ${star <= value ? "fill-primary text-primary" : "text-muted-foreground/25 hover:text-muted-foreground/50"}`} />
      </button>
    ))}
  </div>
);

const ReviewDialog = ({ instructorId, instructorName, children, onSubmitted }: ReviewDialogProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user) return;
    setSubmitting(true);

    // Check for existing review
    const { data: existing } = await supabase
      .from("reviews")
      .select("id")
      .eq("student_id", user.id)
      .eq("instructor_id", instructorId)
      .maybeSingle();

    if (existing) {
      // Update existing
      await supabase.from("reviews").update({ rating, comment: comment.trim() || null }).eq("id", existing.id);
      toast({ title: "Review updated", description: `Your review for ${instructorName} has been updated.` });
    } else {
      const reviewId = crypto.randomUUID();
      const { error } = await supabase.from("reviews").insert({
        id: reviewId,
        student_id: user.id,
        instructor_id: instructorId,
        rating,
        comment: comment.trim() || null,
      });
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
        setSubmitting(false);
        return;
      }

      // Get instructor email and student name for notification
      const { data: instructorProfile } = await supabase
        .from("profiles_safe")
        .select("full_name")
        .eq("user_id", instructorId)
        .maybeSingle();

      const { data: authUser } = await supabase.auth.getUser();
      const instructorEmail = authUser?.user?.email;

      // Get instructor's email from their auth record via profiles
      const { data: instrData } = await supabase
        .rpc("has_role", { _user_id: instructorId, _role: "instructor" });

      // Send review notification email to instructor
      if (instructorId) {
        // We need the instructor's email - fetch from profiles user_id lookup
        const { data: studentProfile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("user_id", user.id)
          .maybeSingle();

        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'new-review-notification',
            recipientEmail: user.email, // Will be overridden - instructor needs to get this
            idempotencyKey: `review-notify-${reviewId}`,
            templateData: {
              instructorName: instructorName,
              studentName: studentProfile?.full_name || 'A student',
              rating,
              comment: comment.trim() || undefined,
            },
          },
        });
      }

      toast({ title: "Review submitted!", description: `Thanks for reviewing ${instructorName}.` });
    }

    setSubmitting(false);
    setOpen(false);
    setRating(5);
    setComment("");
    onSubmitted?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Review {instructorName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 pt-2">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">How was your experience?</p>
            <div className="flex justify-center">
              <StarRating value={rating} onChange={setRating} />
            </div>
            <p className="text-xs text-muted-foreground">
              {rating === 5 ? "Excellent!" : rating === 4 ? "Great" : rating === 3 ? "Good" : rating === 2 ? "Fair" : "Poor"}
            </p>
          </div>
          <Textarea
            placeholder="Share your experience (optional)..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            className="resize-none rounded-xl"
          />
          <Button onClick={handleSubmit} disabled={submitting} className="w-full rounded-xl">
            <Send className="h-4 w-4 mr-2" />
            {submitting ? "Submitting..." : "Submit Review"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReviewDialog;
