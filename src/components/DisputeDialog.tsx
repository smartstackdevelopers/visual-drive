import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

const REASONS = [
  { value: "payment", label: "Payment dispute" },
  { value: "no_show", label: "Instructor/student no-show" },
  { value: "quality", label: "Lesson quality concern" },
  { value: "behaviour", label: "Unprofessional behaviour" },
  { value: "other", label: "Other" },
];

interface DisputeDialogProps {
  bookingId: string;
  againstUserId: string;
  children: React.ReactNode;
}

const DisputeDialog = ({ bookingId, againstUserId, children }: DisputeDialogProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("payment");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!user || !description.trim()) return;
    setSubmitting(true);
    const { error } = await supabase.from("disputes").insert({
      booking_id: bookingId,
      raised_by: user.id,
      against: againstUserId,
      reason,
      description: description.trim(),
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Dispute submitted", description: "Our team will review and respond within 48 hours." });
      // Notify admin about new dispute
      const { data: profile } = await supabase.from("profiles_safe").select("full_name").eq("user_id", user.id).maybeSingle();
      const { data: againstProfile } = await supabase.from("profiles_safe").select("full_name").eq("user_id", againstUserId).maybeSingle();
      supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'new-dispute-admin',
          recipientEmail: 'admin@visualdrive.co.uk',
          idempotencyKey: `dispute-${bookingId}-${user.id}`,
          templateData: { raisedByName: profile?.full_name || 'User', againstName: againstProfile?.full_name || 'User', reason: REASONS.find(r => r.value === reason)?.label || reason, description: description.trim() },
        },
      });
      setOpen(false);
      setDescription("");
    }
    setSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" /> Raise a Dispute
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground mb-4">
          If you have a concern about a booking or payment, submit details below and our team will investigate.
        </p>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">Reason</label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
              <SelectContent>
                {REASONS.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Textarea
            placeholder="Describe the issue in detail..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-secondary border-border"
            rows={4}
          />
          <Button className="w-full" onClick={submit} disabled={submitting || !description.trim()}>
            {submitting ? "Submitting..." : "Submit Dispute"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DisputeDialog;
