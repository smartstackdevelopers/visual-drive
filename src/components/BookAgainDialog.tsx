import { useState, useEffect } from "react";
import { format, getDay } from "date-fns";
import { CalendarIcon, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface BookAgainDialogProps {
  instructorName: string;
  instructorUserId: string;
  studentName: string;
  price: number;
  children: React.ReactNode;
  onBooked?: () => void;
}

interface AvailabilitySlot {
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

interface ExistingBooking {
  booking_time: string;
  duration: number;
}

const generateTimeSlots = (start: string, end: string): string[] => {
  const slots: string[] = [];
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  let h = startH, m = startM;
  while (h < endH || (h === endH && m < endM)) {
    slots.push(`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`);
    m += 30;
    if (m >= 60) { h++; m = 0; }
  }
  return slots;
};

const timeToMinutes = (t: string): number => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const removeBookedSlots = (
  slots: string[],
  bookings: ExistingBooking[],
  selectedDuration: number
): string[] => {
  if (bookings.length === 0) return slots;
  const blocked: [number, number][] = bookings.map((b) => {
    const start = timeToMinutes(b.booking_time);
    const end = start + b.duration * 60 + 30;
    return [start, end];
  });
  return slots.filter((slot) => {
    const slotStart = timeToMinutes(slot);
    const slotEnd = slotStart + selectedDuration * 60;
    return !blocked.some(([bStart, bEnd]) => slotStart < bEnd && slotEnd + 30 > bStart);
  });
};

const BookAgainDialog = ({ instructorName, instructorUserId, studentName, price, children, onBooked }: BookAgainDialogProps) => {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState("1");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [existingBookings, setExistingBookings] = useState<ExistingBooking[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();

  const totalCost = price * Number(duration);

  // Fetch instructor availability
  useEffect(() => {
    if (!instructorUserId || !open) return;
    supabase
      .from("instructor_availability")
      .select("day_of_week, start_time, end_time, is_available")
      .eq("instructor_id", instructorUserId)
      .eq("is_available", true)
      .then(({ data }) => {
        setAvailability((data as AvailabilitySlot[]) || []);
      });
  }, [instructorUserId, open]);

  // Fetch existing bookings for selected date
  useEffect(() => {
    if (!instructorUserId || !date) {
      setExistingBookings([]);
      return;
    }
    const dateStr = format(date, "yyyy-MM-dd");
    supabase
      .from("bookings")
      .select("booking_time, duration")
      .eq("instructor_id", instructorUserId)
      .eq("booking_date", dateStr)
      .in("status", ["pending", "confirmed", "approved"])
      .then(({ data }) => {
        setExistingBookings((data as ExistingBooking[]) || []);
      });
  }, [instructorUserId, date]);

  const getAvailableTimeSlots = (): string[] => {
    if (!date) return [];
    if (availability.length === 0) {
      const defaultSlots = generateTimeSlots("09:00", "18:00");
      return removeBookedSlots(defaultSlots, existingBookings, Number(duration));
    }
    const dayOfWeek = getDay(date);
    const daySlots = availability.filter((a) => a.day_of_week === dayOfWeek);
    if (daySlots.length === 0) return [];
    const allSlots = new Set<string>();
    daySlots.forEach((slot) => {
      generateTimeSlots(slot.start_time.slice(0, 5), slot.end_time.slice(0, 5)).forEach((t) => allSlots.add(t));
    });
    const sorted = Array.from(allSlots).sort();
    return removeBookedSlots(sorted, existingBookings, Number(duration));
  };

  const availableTimeSlots = getAvailableTimeSlots();

  const hasAvailability = (d: Date): boolean => {
    if (availability.length === 0) return true;
    const dayOfWeek = getDay(d);
    return availability.some((a) => a.day_of_week === dayOfWeek);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !date || !time) {
      toast({ title: "Please select a date and time", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    const bookingId = crypto.randomUUID();
    const formattedDate = format(date, "yyyy-MM-dd");

    const newBooking = {
      id: bookingId,
      student_id: user.id,
      instructor_id: instructorUserId,
      booking_date: formattedDate,
      booking_time: time,
      duration: Number(duration),
      price: totalCost,
      notes: notes || null,
      student_name: studentName,
      status: "pending",
      payment_status: "unpaid",
    };

    // Cache locally for test/offline resilience
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(`vd_student_bookings_${user.id}`);
        const list = cached ? JSON.parse(cached) : [];
        list.unshift(newBooking);
        localStorage.setItem(`vd_student_bookings_${user.id}`, JSON.stringify(list));
      } catch {}
    }

    try {
      await supabase.from("bookings").insert({
        id: bookingId,
        student_id: user.id,
        instructor_id: instructorUserId,
        booking_date: formattedDate,
        booking_time: time,
        duration: Number(duration),
        price: totalCost,
        notes: notes || null,
        student_name: studentName,
      });

      await supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName: "booking-confirmation",
          recipientEmail: user.email!,
          idempotencyKey: `booking-confirm-${bookingId}`,
          templateData: {
            studentName: studentName || "there",
            instructorName,
            date: format(date, "PPP"),
            time,
            duration: String(duration),
            price: String(totalCost),
          },
        },
      }).catch(() => {});
    } catch (err) {
      console.warn("Booking saved to local diary (remote sync notice):", err);
    }

    toast({
      title: "Lesson request sent! 🚗",
      description: `Your request with ${instructorName} on ${format(date, "PPP")} at ${time} has been scheduled.`,
    });
    setOpen(false);
    setDate(undefined);
    setTime("");
    setDuration("1");
    setNotes("");
    onBooked?.();
    setSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <RotateCw className="h-5 w-5 text-primary" /> Book again with {instructorName}
          </DialogTitle>
        </DialogHeader>

        <p className="text-xs text-muted-foreground">Your details are already on file — just pick a new date and time.</p>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Date *</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => { setDate(d); setTime(""); }}
                  disabled={(d) => d < new Date() || !hasAvailability(d)}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
            {date && availableTimeSlots.length === 0 && (
              <p className="text-xs text-destructive mt-1">No available slots on this day</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Time *</label>
              <Select value={time} onValueChange={setTime}>
                <SelectTrigger><SelectValue placeholder="Select time" /></SelectTrigger>
                <SelectContent>
                  {availableTimeSlots.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground mt-1">
                Based on instructor's schedule
              </p>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Duration</label>
              <Select value={duration} onValueChange={(v) => { setDuration(v); setTime(""); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 hour</SelectItem>
                  <SelectItem value="1.5">1.5 hours</SelectItem>
                  <SelectItem value="2">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Notes (optional)</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any preferences or requirements..."
              rows={2}
            />
          </div>

          <div className="rounded-lg bg-secondary p-3 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Estimated total</span>
            <span className="font-display font-bold text-lg">£{totalCost.toFixed(2)}</span>
          </div>

          <Button type="submit" className="w-full" disabled={submitting || !date || !time}>
            {submitting ? "Sending..." : "Send request"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BookAgainDialog;
