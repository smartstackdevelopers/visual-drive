import { useState, useMemo } from "react";
import { format, startOfMonth, endOfMonth, isToday, isBefore, startOfDay, startOfWeek, addDays, isSameDay } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, MapPin } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  duration: number;
  price: number;
  status: string;
  notes: string | null;
  student_name: string | null;
  pickup_location: string | null;
  instructor_id: string;
  student_id: string;
}

const statusColors: Record<string, string> = {
  confirmed: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  completed: "bg-primary/10 text-primary border-primary/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  declined: "bg-destructive/10 text-destructive border-destructive/20",
};

interface DashboardCalendarProps {
  role: "student" | "instructor";
}

// Pastel color palette per day-of-week column
const dayPalette: { bg: string; bar: string; text: string }[] = [
  { bg: "bg-sky-50",     bar: "bg-sky-500",     text: "text-sky-900" },     // Mon
  { bg: "bg-rose-50",    bar: "bg-rose-400",    text: "text-rose-900" },    // Tue
  { bg: "bg-blue-50",    bar: "bg-blue-500",    text: "text-blue-900" },    // Wed
  { bg: "bg-amber-50",   bar: "bg-amber-400",   text: "text-amber-900" },   // Thu
  { bg: "bg-yellow-50",  bar: "bg-yellow-400",  text: "text-yellow-900" },  // Fri
  { bg: "bg-emerald-50", bar: "bg-emerald-400", text: "text-emerald-900" }, // Sat
  { bg: "bg-violet-50",  bar: "bg-violet-400",  text: "text-violet-900" },  // Sun
];

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16];

const DashboardCalendar = ({ role }: DashboardCalendarProps) => {
  const { user } = useAuth();
  const [month, setMonth] = useState<Date>(new Date());
  const [view, setView] = useState<"week" | "month">("week");
  const [weekAnchor, setWeekAnchor] = useState<Date>(new Date());
  const weekStart = useMemo(() => startOfWeek(weekAnchor, { weekStartsOn: 1 }), [weekAnchor]);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);
  const weekEnd = addDays(weekStart, 6);

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ["dashboard-calendar", user?.id, role, month.toISOString()],
    queryFn: async () => {
      if (!user) return [];
      const start = format(startOfMonth(month), "yyyy-MM-dd");
      const end = format(endOfMonth(month), "yyyy-MM-dd");
      const col = role === "instructor" ? "instructor_id" : "student_id";
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq(col, user.id)
        .gte("booking_date", start)
        .lte("booking_date", end)
        .order("booking_date", { ascending: true })
        .order("booking_time", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Booking[];
    },
    enabled: !!user,
  });

  const { data: profiles } = useQuery({
    queryKey: ["calendar-profiles", role, bookings.map((b) => b.id).join()],
    queryFn: async () => {
      const ids = Array.from(
        new Set(bookings.map((b) => (role === "instructor" ? b.student_id : b.instructor_id)))
      );
      if (ids.length === 0) return {};
      const { data } = await supabase
        .from("profiles_public")
        .select("user_id, full_name")
        .in("user_id", ids);
      const map: Record<string, string> = {};
      data?.forEach((p) => {
        if (p.user_id && p.full_name) map[p.user_id] = p.full_name;
      });
      return map;
    },
    enabled: bookings.length > 0,
  });

  const bookedDates = useMemo(() => {
    const set = new Set<string>();
    bookings.forEach((b) => set.add(b.booking_date));
    return set;
  }, [bookings]);

  // Group bookings by date
  const groupedBookings = useMemo(() => {
    const groups: Record<string, Booking[]> = {};
    bookings.forEach((b) => {
      if (!groups[b.booking_date]) groups[b.booking_date] = [];
      groups[b.booking_date].push(b);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [bookings]);

  const otherName = (b: Booking) => {
    const id = role === "instructor" ? b.student_id : b.instructor_id;
    return profiles?.[id] ?? b.student_name ?? "Unknown";
  };

  const isDatePast = (dateStr: string) => isBefore(new Date(dateStr), startOfDay(new Date()));
  const isDateToday = (dateStr: string) => isToday(new Date(dateStr));

  // Bookings for the visible week
  const { data: weekBookings = [] } = useQuery({
    queryKey: ["dashboard-calendar-week", user?.id, role, weekStart.toISOString()],
    queryFn: async () => {
      if (!user) return [];
      const start = format(weekStart, "yyyy-MM-dd");
      const end = format(weekEnd, "yyyy-MM-dd");
      const col = role === "instructor" ? "instructor_id" : "student_id";
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq(col, user.id)
        .gte("booking_date", start)
        .lte("booking_date", end)
        .in("status", ["confirmed", "completed", "pending"]);
      if (error) throw error;
      return (data ?? []) as Booking[];
    },
    enabled: !!user,
  });

  if (view === "week") {
    return (
      <div className="rounded-2xl border border-border/70 bg-card shadow-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <button onClick={() => setWeekAnchor(addDays(weekStart, -7))} className="h-8 w-8 rounded-full border border-border/70 flex items-center justify-center hover:bg-muted transition-colors">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => setWeekAnchor(new Date())} className="h-8 px-3 rounded-full border border-border/70 text-xs font-semibold hover:bg-muted transition-colors">Today</button>
            <button onClick={() => setWeekAnchor(addDays(weekStart, 7))} className="h-8 w-8 rounded-full border border-border/70 flex items-center justify-center hover:bg-muted transition-colors">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="font-display text-sm sm:text-base font-bold text-foreground">
            {format(weekStart, "d")} – {format(weekEnd, "d MMM yyyy")}
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex h-8 rounded-full bg-muted p-0.5 text-xs font-semibold">
              <button onClick={() => setView("week")} className={cn("px-3 rounded-full transition-colors", view === "week" ? "bg-card shadow-sm text-blue-700" : "text-muted-foreground")}>Week</button>
              <button onClick={() => setView("month")} className={cn("px-3 rounded-full transition-colors", (view as string) === "month" ? "bg-card shadow-sm text-blue-700" : "text-muted-foreground")}>Month</button>
            </div>
            <button className="h-8 w-8 rounded-full border border-border/70 flex items-center justify-center hover:bg-muted transition-colors">
              <CalendarIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[820px]">
            {/* Day header row */}
            <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-border/60">
              <div />
              {weekDays.map((d, i) => {
                const today = isToday(d);
                const isWeekend = i >= 5;
                return (
                  <div key={i} className="px-2 py-3 text-center">
                    <div className={cn("text-[12px] font-semibold inline-flex items-center gap-2", isWeekend ? "text-rose-500" : "text-foreground")}>
                      {format(d, "EEE d")}
                      {today && <span className="h-5 w-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">{format(d, "d")}</span>}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Time rows */}
            {HOURS.map((h) => (
              <div key={h} className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-border/40 last:border-b-0 min-h-[72px]">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold pt-2 pl-3">
                  {h < 12 ? `${h} am` : h === 12 ? "12 pm" : `${h - 12} pm`}
                </div>
                {weekDays.map((d, dayIdx) => {
                  const dateStr = format(d, "yyyy-MM-dd");
                  const cellBookings = weekBookings.filter((b) => {
                    if (b.booking_date !== dateStr) return false;
                    const startHour = parseInt(b.booking_time.split(":")[0], 10);
                    return startHour === h;
                  });
                  const palette = dayPalette[dayIdx];
                  return (
                    <div key={dayIdx} className="border-l border-border/40 p-1.5 space-y-1">
                      {cellBookings.map((b) => {
                        const startH = parseInt(b.booking_time.split(":")[0], 10);
                        const startM = parseInt(b.booking_time.split(":")[1] ?? "0", 10);
                        const endTotal = startH * 60 + startM + b.duration * 60;
                        const endH = Math.floor(endTotal / 60);
                        const endM = endTotal % 60;
                        const fmt = (hh: number, mm: number) => `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
                        return (
                          <div key={b.id} className={cn("relative rounded-lg pl-2.5 pr-2 py-1.5 overflow-hidden", palette.bg)}>
                            <span className={cn("absolute left-0 top-1 bottom-1 w-1 rounded-full", palette.bar)} />
                            <p className={cn("text-[10px] font-semibold", palette.text)}>{fmt(startH, startM)} – {fmt(endH, endM)}</p>
                            <p className={cn("text-[11px] font-bold truncate", palette.text)}>{otherName(b)}</p>
                            {b.pickup_location && <p className={cn("text-[10px] truncate opacity-80", palette.text)}>{b.pickup_location}</p>}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <div className="flex h-8 rounded-full bg-muted p-0.5 text-xs font-semibold">
          <button onClick={() => setView("week")} className="px-3 rounded-full text-muted-foreground">Week</button>
          <button onClick={() => setView("month")} className="px-3 rounded-full bg-card shadow-sm text-blue-700">Month</button>
        </div>
      </div>
      <div className="grid lg:grid-cols-[auto_1fr] gap-6">
        {/* Calendar */}
        <Card className="h-fit">
          <CardContent className="p-4">
            <Calendar
              mode="single"
              month={month}
              onMonthChange={setMonth}
              className="pointer-events-auto"
              modifiers={{ booked: (date) => bookedDates.has(format(date, "yyyy-MM-dd")) }}
              modifiersClassNames={{ booked: "bg-primary/20 font-semibold text-primary" }}
            />
            <div className="flex items-center gap-4 mt-3 px-2 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary/30" /> Has lessons
              </span>
              <span>{bookings.length} lesson{bookings.length !== 1 ? "s" : ""} this month</span>
            </div>
          </CardContent>
        </Card>

        {/* All bookings list */}
        <div className="space-y-5">
          {isLoading && <p className="text-muted-foreground text-sm">Loading…</p>}

          {!isLoading && groupedBookings.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground text-sm">No lessons this month.</p>
              </CardContent>
            </Card>
          )}

          {groupedBookings.map(([date, dayBookings]) => (
            <div key={date}>
              {/* Date header */}
              <div className="flex items-center gap-2 mb-2">
                <span className={cn(
                  "text-xs font-bold uppercase tracking-wider",
                  isDateToday(date) ? "text-primary" : isDatePast(date) ? "text-muted-foreground/60" : "text-foreground"
                )}>
                  {isDateToday(date) ? "Today" : format(new Date(date), "EEE d MMM")}
                </span>
                {isDateToday(date) && (
                  <Badge className="text-[9px] bg-primary/10 text-primary border-primary/20 border" variant="outline">
                    Today
                  </Badge>
                )}
                <span className="text-[10px] text-muted-foreground">
                  {dayBookings.length} lesson{dayBookings.length !== 1 ? "s" : ""}
                </span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Booking cards */}
              <div className="space-y-2">
                {dayBookings.map((b) => (
                  <Card key={b.id} className={cn(
                    "border-l-4 transition-all",
                    isDatePast(b.booking_date) ? "border-l-muted-foreground/30 opacity-60" : "border-l-primary"
                  )}>
                    <CardContent className="py-3 px-4 flex items-center gap-4">
                      {/* Time block */}
                      <div className="text-center shrink-0 w-14">
                        <p className="text-sm font-bold text-foreground">{b.booking_time}</p>
                        <p className="text-[10px] text-muted-foreground">{b.duration}h</p>
                      </div>

                      <div className="h-8 w-px bg-border shrink-0" />

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-foreground truncate">{otherName(b)}</p>
                          <Badge variant="outline" className={cn("text-[9px] border shrink-0", statusColors[b.status] ?? "")}>
                            {b.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 text-[11px] text-muted-foreground">
                          <span>£{b.price}</span>
                          {b.pickup_location && (
                            <span className="flex items-center gap-0.5 truncate">
                              <MapPin className="h-2.5 w-2.5" /> {b.pickup_location}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardCalendar;
