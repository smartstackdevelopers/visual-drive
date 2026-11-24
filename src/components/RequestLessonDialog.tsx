import { useState, useEffect } from "react";
import { format, getDay } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/conversion-tracker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import { useNavigate } from "react-router-dom";

interface RequestLessonDialogProps {
  instructorName: string;
  instructorUserId?: string;
  price: number;
  children: React.ReactNode;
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

  // Build blocked ranges: [start, end) in minutes, with 30-min gap
  const blocked: [number, number][] = bookings.map((b) => {
    const start = timeToMinutes(b.booking_time);
    const end = start + b.duration * 60 + 30; // 30 min gap after
    return [start, end];
  });

  return slots.filter((slot) => {
    const slotStart = timeToMinutes(slot);
    const slotEnd = slotStart + selectedDuration * 60;

    // Check the slot doesn't overlap any blocked range
    // Also ensure no booked lesson would start within 30 min after this slot ends
    return !blocked.some(([bStart, bEnd]) => {
      // Overlap: slotStart < bEnd AND slotEnd + 30min gap > bStart
      return slotStart < bEnd && slotEnd + 30 > bStart;
    });
  });
};

const RequestLessonDialog = ({ instructorName, instructorUserId, price, children }: RequestLessonDialogProps) => {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState("1");
  const [notes, setNotes] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [existingBookings, setExistingBookings] = useState<ExistingBooking[]>([]);
  const [profileData, setProfileData] = useState<{ full_name: string; phone: string | null } | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fetch user profile data
  useEffect(() => {
    if (!user || !open) return;
    supabase
      .from("profiles")
      .select("full_name, phone")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        if (data) setProfileData(data);
      });
  }, [user, open]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen && !user) {
      toast({ title: "Sign in required", description: "Please sign in or create an account to book a lesson." });
      navigate("/login");
      return;
    }
    setOpen(nextOpen);
  };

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

  // Fetch existing confirmed/pending bookings for the selected date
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

  // Get available time slots for selected date
  const getAvailableTimeSlots = (): string[] => {
    if (!date) return [];
    if (availability.length === 0) return []; // No schedule set = no slots available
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

  // Check if a date has availability
  const hasAvailability = (d: Date): boolean => {
    if (availability.length === 0) return false; // No schedule = no days available
    const dayOfWeek = getDay(d);
    return availability.some((a) => a.day_of_week === dayOfWeek);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({ title: "Please sign in to book a lesson", variant: "destructive" });
      navigate("/login");
      return;
    }

    // Rate limiting: max 5 bookings per 10 minutes
    const RATE_LIMIT_KEY = "vd-booking-timestamps";
    const now = Date.now();
    const timestamps: number[] = JSON.parse(localStorage.getItem(RATE_LIMIT_KEY) || "[]");
    const recent = timestamps.filter((t) => now - t < 600000); // last 10 min
    if (recent.length >= 5) {
      toast({ title: "Too many requests", description: "Please wait a few minutes before booking again.", variant: "destructive" });
      return;
    }
    recent.push(now);
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));

    if (!date || !time) {
      toast({ title: "Please select a date and time", variant: "destructive" });
      return;
    }

    if (instructorUserId) {
      const bookingId = crypto.randomUUID();
      const { error } = await supabase.from("bookings").insert({
        id: bookingId,
        student_id: user.id,
        instructor_id: instructorUserId,
        booking_date: format(date, "yyyy-MM-dd"),
        booking_time: time,
        duration: Number(duration),
        price: totalCost,
        notes: notes || null,
        student_name: profileData?.full_name || "Student",
        pickup_location: pickupLocation || null,
      } as any);

      if (error) {
        toast({ title: "Error creating booking", description: error.message, variant: "destructive" });
        return;
      }

      // Send booking confirmation to student
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'booking-confirmation',
          recipientEmail: user.email!,
          idempotencyKey: `booking-confirm-${bookingId}`,
          templateData: {
            studentName: profileData?.full_name || 'there',
            instructorName,
            date: format(date, "PPP"),
            time,
            duration: String(duration),
            price: String(totalCost),
            pickupLocation: pickupLocation || undefined,
          },
        },
      });

      // Send booking notification to instructor
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'booking-notification-instructor',
          recipientEmail: '',
          idempotencyKey: `booking-instructor-${bookingId}`,
          templateData: {
            studentName: profileData?.full_name || 'A learner',
            date: format(date, "PPP"),
            time,
            duration: String(duration),
            price: String(totalCost),
            pickupLocation: pickupLocation || undefined,
          },
        },
      });
    }

    trackEvent("first_booking", { instructor_id: instructorUserId });

    toast({
      title: "Lesson request sent!",
      description: `Your request with ${instructorName} on ${format(date, "PPP")} at ${time} has been submitted.`,
    });
    setOpen(false);
    setDate(undefined);
    setTime("");
    setDuration("1");
    setNotes("");
    setPickupLocation("");
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">Request a lesson with {instructorName}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Preferred date *</label>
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

          {/* Show user info from profile (read-only) */}
          <div className="rounded-lg bg-secondary/50 p-3 space-y-1">
            <p className="text-sm font-medium">{profileData?.full_name || user?.email || "Student"}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
            {profileData?.phone && (
              <p className="text-xs text-muted-foreground">{profileData.phone}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Pickup location (optional)</label>
            <Input
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="e.g. 45 High Street, London SW1 1AA"
            />
            <p className="text-[10px] text-muted-foreground mt-1">Where should the instructor pick you up?</p>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Notes (optional)</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any preferences or requirements..."
              rows={3}
            />
          </div>

          <div className="rounded-lg bg-secondary p-3 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Estimated total</span>
            <span className="font-display font-bold text-lg">£{totalCost.toFixed(2)}</span>
          </div>

          <Button type="submit" className="w-full" disabled={!date || !time}>Send request</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RequestLessonDialog;
