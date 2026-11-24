import { useState, useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TIMES = Array.from({ length: 20 }, (_, i) => {
  const h = Math.floor(i / 2) + 8;
  const m = i % 2 === 0 ? "00" : "30";
  return `${h.toString().padStart(2, "0")}:${m}`;
});

interface RecurringBookingDialogProps {
  instructorName: string;
  instructorUserId: string;
  price: number;
  children: React.ReactNode;
}

const RecurringBookingDialog = ({ instructorName, instructorUserId, price, children }: RecurringBookingDialogProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState("1");
  const [time, setTime] = useState("09:00");
  const [submitting, setSubmitting] = useState(false);
  const [availability, setAvailability] = useState<{ day_of_week: number; start_time: string; end_time: string }[]>([]);

  useEffect(() => {
    if (!open) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("instructor_availability")
        .select("day_of_week, start_time, end_time")
        .eq("instructor_id", instructorUserId)
        .eq("is_available", true);
      setAvailability(data || []);
    };
    fetch();
  }, [open, instructorUserId]);

  const availableDays = [...new Set(availability.map((a) => a.day_of_week))];

  const submit = async () => {
    if (!user) return;
    setSubmitting(true);
    const { error } = await supabase.from("recurring_bookings").insert({
      student_id: user.id,
      instructor_id: instructorUserId,
      day_of_week: Number(day),
      time_slot: time,
      price,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Recurring lesson set! 🔄", description: `Weekly ${DAYS[Number(day)]} at ${time} with ${instructorName}.` });
      // Send recurring booking confirmation email
      supabase.functions.invoke('notify-user', {
        body: {
          action: 'notify-recurring-booking',
          studentId: user.id,
          instructorId: instructorUserId,
          dayOfWeek: Number(day),
          timeSlot: time,
          duration: 1,
          price,
        },
      });
      setOpen(false);
    }
    setSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <RotateCw className="h-5 w-5 text-primary" /> Recurring Lesson
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground mb-4">
          Set up a weekly recurring lesson with {instructorName} at £{price}/hr.
        </p>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">Day of the week</label>
            <Select value={day} onValueChange={setDay}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
              <SelectContent>
                {DAYS.map((d, i) => (
                  <SelectItem key={i} value={String(i)} disabled={availability.length > 0 && !availableDays.includes(i)}>
                    {d} {availability.length > 0 && !availableDays.includes(i) ? "(unavailable)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">Time</label>
            <Select value={time} onValueChange={setTime}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
              <SelectContent>
                {TIMES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button className="w-full" onClick={submit} disabled={submitting}>
            {submitting ? "Setting up..." : "Set Up Weekly Lesson"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RecurringBookingDialog;
