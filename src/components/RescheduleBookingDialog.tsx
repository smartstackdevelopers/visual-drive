import { useState, useEffect, useMemo } from "react";
import { format, getDay, isBefore, startOfDay, addDays } from "date-fns";
import { CalendarIcon, Clock, AlertCircle, CalendarDays, RefreshCw } from "lucide-react";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { bookingApi } from "@/lib/api-client";

interface RescheduleBookingDialogProps {
  bookingId: string;
  instructorId: string;
  instructorName?: string;
  currentDate: string;
  currentTime: string;
  duration?: number;
  onRescheduled: () => void;
  children: React.ReactNode;
}

interface AvailabilitySlot {
  day_of_week: number;
  start_time: string;
  end_time: string;
  break_start?: string | null;
  break_end?: string | null;
  buffer_minutes?: number;
  is_available: boolean;
}

const timeStringToMinutes = (t: string): number => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

const minutesToTimeString = (mins: number): string => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
};

export const RescheduleBookingDialog = ({
  bookingId,
  instructorId,
  instructorName,
  currentDate,
  currentTime,
  duration = 1,
  onRescheduled,
  children,
}: RescheduleBookingDialogProps) => {
  const [open, setOpen] = useState(false);
  const [newDate, setNewDate] = useState<Date>();
  const [newTime, setNewTime] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [blockedDates, setBlockedDates] = useState<{ start_date: string; end_date: string }[]>([]);
  const [existingBookings, setExistingBookings] = useState<{ id: string; booking_time: string; duration: number }[]>([]);
  const [holidayMode, setHolidayMode] = useState(false);
  const [minNoticeHours, setMinNoticeHours] = useState(24);

  const { toast } = useToast();
  const { user } = useAuth();

  // Load instructor data on dialog open
  useEffect(() => {
    if (!open || !instructorId) return;

    // 1. Fetch profile settings
    supabase
      .from("profiles")
      .select("holiday_mode, min_booking_notice_hours")
      .eq("user_id", instructorId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setHolidayMode(Boolean(data.holiday_mode));
          setMinNoticeHours(data.min_booking_notice_hours ?? 24);
        }
      });

    // 2. Fetch availability
    supabase
      .from("instructor_availability")
      .select("day_of_week, start_time, end_time, break_start, break_end, buffer_minutes, is_available")
      .eq("instructor_id", instructorId)
      .eq("is_available", true)
      .then(({ data }) => {
        setAvailability((data as AvailabilitySlot[]) || []);
      });

    // 3. Fetch blocked dates
    supabase
      .from("instructor_blocked_dates")
      .select("start_date, end_date")
      .eq("instructor_id", instructorId)
      .then(({ data }) => {
        setBlockedDates(data || []);
      });
  }, [open, instructorId]);

  // Fetch existing bookings for new date
  useEffect(() => {
    if (!newDate || !instructorId) {
      setExistingBookings([]);
      return;
    }
    const dateStr = format(newDate, "yyyy-MM-dd");
    supabase
      .from("bookings")
      .select("id, booking_time, duration")
      .eq("instructor_id", instructorId)
      .eq("booking_date", dateStr)
      .not("status", "in", '("cancelled","declined")')
      .neq("id", bookingId)
      .then(({ data }) => {
        setExistingBookings(data || []);
      });
  }, [newDate, instructorId, bookingId]);

  // Calculate available slots
  const availableSlots = useMemo(() => {
    if (!newDate || holidayMode) return [];
    const dateStr = format(newDate, "yyyy-MM-dd");

    // Check blocked date
    const isBlocked = blockedDates.some((b) => dateStr >= b.start_date && dateStr <= b.end_date);
    if (isBlocked) return [];

    const dayOfWeek = getDay(newDate);
    const shifts = availability.filter((a) => a.day_of_week === dayOfWeek);
    if (shifts.length === 0) return [];

    const durationMins = Math.round(duration * 60);
    const minNoticeTime = Date.now() + minNoticeHours * 60 * 60 * 1000;
    const slots = new Set<string>();

    for (const shift of shifts) {
      const shiftStart = timeStringToMinutes(shift.start_time.slice(0, 5));
      const shiftEnd = timeStringToMinutes(shift.end_time.slice(0, 5));
      const breakStart = shift.break_start ? timeStringToMinutes(shift.break_start.slice(0, 5)) : null;
      const breakEnd = shift.break_end ? timeStringToMinutes(shift.break_end.slice(0, 5)) : null;
      const buffer = shift.buffer_minutes ?? 15;

      for (let t = shiftStart; t + durationMins <= shiftEnd; t += 30) {
        const slotEnd = t + durationMins;

        // Break check
        if (breakStart !== null && breakEnd !== null) {
          if (t < breakEnd && slotEnd > breakStart) continue;
        }

        // Notice check
        const slotDateObj = new Date(`${dateStr}T${minutesToTimeString(t)}:00`);
        if (slotDateObj.getTime() < minNoticeTime) continue;

        // Existing booking check
        const conflicts = existingBookings.some((b) => {
          const bStart = timeStringToMinutes(b.booking_time);
          const bEnd = bStart + Math.round(b.duration * 60);
          return (bStart - buffer) < slotEnd && (bEnd + buffer) > t;
        });

        if (!conflicts) {
          slots.add(minutesToTimeString(t));
        }
      }
    }

    return Array.from(slots).sort();
  }, [newDate, holidayMode, blockedDates, availability, duration, minNoticeHours, existingBookings]);

  const isDateDisabled = (targetDate: Date): boolean => {
    const today = startOfDay(new Date());
    if (isBefore(targetDate, today)) return true;
    if (holidayMode) return true;

    const dateStr = format(targetDate, "yyyy-MM-dd");
    const isBlocked = blockedDates.some((b) => dateStr >= b.start_date && dateStr <= b.end_date);
    if (isBlocked) return true;

    const dayOfWeek = getDay(targetDate);
    return !availability.some((a) => a.day_of_week === dayOfWeek);
  };

  const handleReschedule = async () => {
    if (!newDate || !newTime || !user) {
      toast({ title: "Please pick a new date and time", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const res = await bookingApi.rescheduleBooking({
        bookingId,
        newDate: format(newDate, "yyyy-MM-dd"),
        newTime,
        reason: reason.trim() || "Rescheduled by user",
        rescheduledBy: user.id,
      });

      if (!res.success) {
        throw new Error(res.error || "Failed to reschedule booking");
      }

      toast({
        title: "Lesson Rescheduled!",
        description: `Your lesson has been moved to ${format(newDate, "PPP")} at ${newTime}.`,
      });

      setOpen(false);
      onRescheduled();
    } catch (err: any) {
      toast({
        title: "Reschedule Failed",
        description: err.message || "Could not move lesson to requested time.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-card border-border/60">
        <DialogHeader>
          <DialogTitle className="text-base font-bold flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-primary" />
            Reschedule Lesson
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Current Booking Summary */}
          <div className="rounded-xl bg-secondary/40 p-3 border border-border/40 text-xs space-y-1">
            <div className="flex justify-between text-muted-foreground">
              <span>Current Slot:</span>
              <span className="font-semibold text-foreground">
                {currentDate} at {currentTime} ({duration}h)
              </span>
            </div>
            {instructorName && (
              <div className="flex justify-between text-muted-foreground">
                <span>Instructor:</span>
                <span className="font-medium text-foreground">{instructorName}</span>
              </div>
            )}
          </div>

          {/* New Date Picker */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
              Select New Date
            </label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full h-10 justify-start text-left font-normal rounded-xl bg-secondary/30 text-xs",
                    !newDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                  {newDate ? format(newDate, "EEEE, dd MMMM yyyy") : "Choose new date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 rounded-2xl shadow-xl" align="start">
                <Calendar
                  mode="single"
                  selected={newDate}
                  onSelect={(d) => {
                    setNewDate(d);
                    setNewTime("");
                  }}
                  disabled={isDateDisabled}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Available Slots */}
          {newDate && (
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Available Slots on {format(newDate, "dd MMM")} ({availableSlots.length})
              </label>
              {availableSlots.length === 0 ? (
                <p className="text-xs text-destructive flex items-center gap-1.5 bg-destructive/10 p-2.5 rounded-xl">
                  <AlertCircle className="h-4 w-4" />
                  No slots available on this day. Please pick another date.
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-2 max-h-36 overflow-y-auto pr-1">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setNewTime(slot)}
                      className={cn(
                        "py-1.5 px-2 rounded-lg text-xs font-mono font-medium border text-center transition-all",
                        newTime === slot
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border/60 hover:bg-secondary/40 text-foreground"
                      )}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Reschedule Reason */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
              Reason for Reschedule
            </label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Schedule clash with work or illness..."
              rows={2}
              className="text-xs rounded-xl bg-secondary/30"
            />
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 rounded-xl text-xs h-10"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="flex-1 rounded-xl text-xs h-10 font-bold bg-primary"
              disabled={!newDate || !newTime || loading}
              onClick={handleReschedule}
            >
              {loading ? "Moving Lesson..." : "Confirm Reschedule"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RescheduleBookingDialog;
