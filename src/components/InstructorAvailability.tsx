import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Trash2,
  Clock,
  Calendar,
  DollarSign,
  MapPin,
  ShieldCheck,
  Zap,
  Car,
  Package,
  CalendarDays,
  Coffee,
} from "lucide-react";
import {
  apiClient,
  AvailabilitySlot,
  BlockedDate,
  LessonPackage,
  PricingAndCoverageSettings,
} from "@/lib/api-client";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const TIME_SLOTS = Array.from({ length: 28 }, (_, i) => {
  const hour = Math.floor(i / 2) + 7; // 07:00 to 20:30
  const min = i % 2 === 0 ? "00" : "30";
  return `${hour.toString().padStart(2, "0")}:${min}`;
});

interface InstructorAvailabilityProps {
  instructorId: string;
}

const InstructorAvailability = ({ instructorId }: InstructorAvailabilityProps) => {
  const { toast } = useToast();

  // 1. Weekly Schedule State
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [addingDay, setAddingDay] = useState<number | null>(null);
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd] = useState("17:00");
  const [breakStart, setBreakStart] = useState<string>("none");
  const [breakEnd, setBreakEnd] = useState<string>("none");
  const [bufferMins, setBufferMins] = useState<number>(15);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  // 2. Blocked Dates State
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [newBlockStart, setNewBlockStart] = useState("");
  const [newBlockEnd, setNewBlockEnd] = useState("");
  const [blockReason, setBlockReason] = useState("");
  const [addingBlock, setAddingBlock] = useState(false);

  // 3. Pricing State (stored in GBP £)
  const [pricing, setPricing] = useState({
    hourly_rate: 40,
    rate_90min: 58,
    rate_120min: 76,
    test_day_fee: 120,
    refresher_rate: 42,
    motorway_rate: 45,
  });
  const [savingPricing, setSavingPricing] = useState(false);

  // 4. Lesson Packages State
  const [packages, setPackages] = useState<LessonPackage[]>([]);
  const [newPkgTitle, setNewPkgTitle] = useState("");
  const [newPkgHours, setNewPkgHours] = useState("10");
  const [newPkgPrice, setNewPkgPrice] = useState("380");
  const [newPkgType, setNewPkgType] = useState<LessonPackage["lesson_type"]>("beginner");
  const [newPkgDesc, setNewPkgDesc] = useState("");
  const [showAddPackage, setShowAddPackage] = useState(false);

  // 5. Teaching Areas & Policies State
  const [postcodeList, setPostcodeList] = useState<string[]>([]);
  const [postcodeInput, setPostcodeInput] = useState("");
  const [coverageRadius, setCoverageRadius] = useState(10);
  const [evAvailable, setEvAvailable] = useState(false);
  const [minNoticeHours, setMinNoticeHours] = useState(24);
  const [maxAdvanceDays, setMaxAdvanceDays] = useState(60);
  const [savingAreas, setSavingAreas] = useState(false);

  // Load all data
  const loadData = async () => {
    // 1. Availability
    const availRes = await apiClient.instructor.getAvailability(instructorId);
    if (availRes.success && availRes.data) {
      setSlots(availRes.data);
    }

    // 2. Blocked Dates
    const blockRes = await apiClient.instructor.getBlockedDates(instructorId);
    if (blockRes.success && blockRes.data) {
      setBlockedDates(blockRes.data);
    }

    // 3. Lesson Packages
    const pkgRes = await apiClient.instructor.getPackages(instructorId);
    if (pkgRes.success && pkgRes.data) {
      setPackages(pkgRes.data);
    }

    // 4. Profile Pricing & Coverage
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", instructorId)
      .single();

    if (profile) {
      const p = profile as any;
      setPricing({
        hourly_rate: p.hourly_rate ?? 40,
        rate_90min: p.rate_90min ?? 58,
        rate_120min: p.rate_120min ?? 76,
        test_day_fee: p.test_day_fee ?? 120,
        refresher_rate: p.refresher_rate ?? 42,
        motorway_rate: p.motorway_rate ?? 45,
      });

      setPostcodeList(Array.isArray(p.postcodes) ? p.postcodes : []);
      setCoverageRadius(p.coverage_radius_miles ?? 10);
      setEvAvailable(Boolean(p.ev_available));
      setMinNoticeHours(p.min_booking_notice_hours ?? 24);
      setMaxAdvanceDays(p.max_advance_booking_days ?? 60);
    }
  };

  useEffect(() => {
    if (instructorId) {
      void loadData();
    }
  }, [instructorId]);

  // --- 1. SCHEDULE ACTIONS ---
  const handleAddSlot = async () => {
    if (addingDay === null) return;
    if (newStart >= newEnd) {
      toast({ title: "Invalid Times", description: "End time must be after start time.", variant: "destructive" });
      return;
    }

    const hasBreak = breakStart !== "none" && breakEnd !== "none";
    if (hasBreak && breakStart >= breakEnd) {
      toast({ title: "Invalid Break Times", description: "Break end time must be after break start time.", variant: "destructive" });
      return;
    }

    setLoadingSchedule(true);

    const updatedSlots = [
      ...slots,
      {
        day_of_week: addingDay,
        start_time: newStart,
        end_time: newEnd,
        break_start: hasBreak ? breakStart : null,
        break_end: hasBreak ? breakEnd : null,
        buffer_minutes: bufferMins,
        is_available: true,
      },
    ];

    const res = await apiClient.instructor.saveAvailability(instructorId, updatedSlots);
    if (res.success) {
      toast({ title: "Slot Added", description: "Weekly working hours updated successfully." });
      setAddingDay(null);
      await loadData();
    } else {
      toast({ title: "Failed to Add Slot", description: res.error, variant: "destructive" });
    }
    setLoadingSchedule(false);
  };

  const handleDeleteSlot = async (slotId?: string) => {
    if (!slotId) return;
    const remaining = slots.filter((s) => s.id !== slotId);
    const res = await apiClient.instructor.saveAvailability(instructorId, remaining);
    if (res.success) {
      toast({ title: "Slot Removed" });
      await loadData();
    }
  };

  const handleToggleSlot = async (slot: AvailabilitySlot) => {
    const updated = slots.map((s) =>
      s.id === slot.id ? { ...s, is_available: !s.is_available } : s
    );
    await apiClient.instructor.saveAvailability(instructorId, updated);
    await loadData();
  };

  // --- 2. BLOCKED DATES ACTIONS ---
  const handleAddBlockedDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockStart || !newBlockEnd) {
      toast({ title: "Dates Required", description: "Please specify start and end dates.", variant: "destructive" });
      return;
    }

    if (newBlockStart > newBlockEnd) {
      toast({ title: "Invalid Range", description: "End date must be on or after start date.", variant: "destructive" });
      return;
    }

    const res = await apiClient.instructor.addBlockedDate(
      instructorId,
      newBlockStart,
      newBlockEnd,
      blockReason
    );

    if (res.success) {
      toast({ title: "Time Off Blocked", description: "Calendar updated. Students cannot book on blocked dates." });
      setNewBlockStart("");
      setNewBlockEnd("");
      setBlockReason("");
      setAddingBlock(false);
      await loadData();
    } else {
      toast({ title: "Failed to Block Date", description: res.error, variant: "destructive" });
    }
  };

  const handleDeleteBlockedDate = async (id: string) => {
    const res = await apiClient.instructor.deleteBlockedDate(id);
    if (res.success) {
      toast({ title: "Time Off Removed", description: "Dates are now open for bookings." });
      await loadData();
    }
  };

  // --- 3. PRICING ACTIONS ---
  const handleSavePricing = async () => {
    setSavingPricing(true);
    const res = await apiClient.instructor.updatePricingAndCoverage(instructorId, {
      hourly_rate: Number(pricing.hourly_rate),
      rate_90min: Number(pricing.rate_90min),
      rate_120min: Number(pricing.rate_120min),
      test_day_fee: Number(pricing.test_day_fee),
      refresher_rate: Number(pricing.refresher_rate),
      motorway_rate: Number(pricing.motorway_rate),
    });

    if (res.success) {
      toast({ title: "Pricing Updated", description: "New lesson rates are active across your profile and bookings." });
    } else {
      toast({ title: "Failed to Update Pricing", description: res.error, variant: "destructive" });
    }
    setSavingPricing(false);
  };

  // --- 4. PACKAGE ACTIONS ---
  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkgTitle.trim()) return;

    const res = await apiClient.instructor.createPackage({
      instructor_id: instructorId,
      title: newPkgTitle,
      hours: Number(newPkgHours),
      price: Number(newPkgPrice),
      lesson_type: newPkgType,
      description: newPkgDesc,
    });

    if (res.success) {
      toast({ title: "Package Created", description: `${newPkgTitle} is now available for learners.` });
      setNewPkgTitle("");
      setNewPkgDesc("");
      setShowAddPackage(false);
      await loadData();
    } else {
      toast({ title: "Failed to Create Package", description: res.error, variant: "destructive" });
    }
  };

  const handleDeletePackage = async (id: string) => {
    const res = await apiClient.instructor.deletePackage(id);
    if (res.success) {
      toast({ title: "Package Deleted" });
      await loadData();
    }
  };

  // --- 5. TEACHING AREAS ACTIONS ---
  const handleAddPostcode = () => {
    const code = postcodeInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!code) return;
    if (postcodeList.includes(code)) {
      toast({ title: "Postcode already added" });
      return;
    }
    setPostcodeList([...postcodeList, code]);
    setPostcodeInput("");
  };

  const handleRemovePostcode = (code: string) => {
    setPostcodeList(postcodeList.filter((p) => p !== code));
  };

  const handleSaveCoverage = async () => {
    setSavingAreas(true);
    const res = await apiClient.instructor.updatePricingAndCoverage(instructorId, {
      postcodes: postcodeList,
      coverage_radius_miles: Number(coverageRadius),
      ev_available: evAvailable,
      min_booking_notice_hours: Number(minNoticeHours),
      max_advance_booking_days: Number(maxAdvanceDays),
    });

    if (res.success) {
      toast({ title: "Teaching Areas Saved", description: "Coverage postcodes and policies updated." });
    } else {
      toast({ title: "Failed to Save Areas", description: res.error, variant: "destructive" });
    }
    setSavingAreas(false);
  };

  const slotsByDay = DAYS.map((day, index) => ({
    day,
    dayIndex: index,
    slots: slots.filter((s) => s.day_of_week === index),
  }));

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              Availability, Pricing & Service Areas
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Configure working hours, breaks, blocked holidays, custom lesson packages, and UK teaching postcodes.
            </CardDescription>
          </div>
          <Badge variant="outline" className="w-fit text-[11px] font-medium bg-primary/10 text-primary border-primary/20">
            Real-Time Diary Sync Active
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="schedule" className="space-y-4">
          <TabsList className="grid grid-cols-4 w-full h-10">
            <TabsTrigger value="schedule" className="text-xs flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Working Hours
            </TabsTrigger>
            <TabsTrigger value="time_off" className="text-xs flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> Holidays / Off
            </TabsTrigger>
            <TabsTrigger value="pricing" className="text-xs flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5" /> Pricing & Packages
            </TabsTrigger>
            <TabsTrigger value="areas" className="text-xs flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> Teaching Areas
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: WEEKLY SCHEDULE & BREAKS */}
          <TabsContent value="schedule" className="space-y-3">
            <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground flex items-center gap-2">
              <Coffee className="h-4 w-4 text-primary shrink-0" />
              <span>
                Set regular working hours and lunch break windows. The system automatically reserves travel buffers between bookings.
              </span>
            </div>

            <div className="space-y-2.5">
              {slotsByDay.map(({ day, dayIndex, slots: daySlots }) => (
                <div
                  key={dayIndex}
                  className="rounded-xl border border-border/60 bg-card p-3.5 transition-all hover:border-primary/30"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm w-28 text-foreground">{day}</span>
                      <div className="flex flex-wrap gap-2">
                        {daySlots.length === 0 ? (
                          <span className="text-xs text-muted-foreground italic">Rest day (No slots scheduled)</span>
                        ) : (
                          daySlots.map((slot) => (
                            <div key={slot.id} className="flex items-center gap-1.5">
                              <Badge
                                variant={slot.is_available ? "default" : "secondary"}
                                className="cursor-pointer text-xs font-mono py-1 px-2.5"
                                onClick={() => handleToggleSlot(slot)}
                                title="Click to toggle availability"
                              >
                                <Clock className="h-3 w-3 mr-1" />
                                {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                                {slot.break_start && slot.break_end && (
                                  <span className="ml-1 opacity-80 font-sans text-[10px]">
                                    (Break: {slot.break_start.slice(0, 5)}-{slot.break_end.slice(0, 5)})
                                  </span>
                                )}
                              </Badge>
                              <button
                                onClick={() => handleDeleteSlot(slot.id)}
                                className="text-muted-foreground hover:text-destructive transition-colors p-1"
                                title="Delete slot"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs shrink-0 self-end sm:self-center"
                      onClick={() => {
                        setAddingDay(addingDay === dayIndex ? null : dayIndex);
                        setNewStart("09:00");
                        setNewEnd("17:00");
                        setBreakStart("12:30");
                        setBreakEnd("13:30");
                      }}
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      {addingDay === dayIndex ? "Close" : "Add Hours"}
                    </Button>
                  </div>

                  {addingDay === dayIndex && (
                    <div className="mt-3.5 pt-3 border-t border-border/50 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                      <div>
                        <label className="text-[11px] font-medium text-muted-foreground uppercase">Working Shift</label>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Select value={newStart} onValueChange={setNewStart}>
                            <SelectTrigger className="h-8 text-xs font-mono">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {TIME_SLOTS.map((t) => (
                                <SelectItem key={t} value={t}>{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <span className="text-xs text-muted-foreground">to</span>
                          <Select value={newEnd} onValueChange={setNewEnd}>
                            <SelectTrigger className="h-8 text-xs font-mono">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {TIME_SLOTS.map((t) => (
                                <SelectItem key={t} value={t}>{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-muted-foreground uppercase">Lunch Break (Optional)</label>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Select value={breakStart} onValueChange={setBreakStart}>
                            <SelectTrigger className="h-8 text-xs font-mono">
                              <SelectValue placeholder="None" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">No Break</SelectItem>
                              {TIME_SLOTS.map((t) => (
                                <SelectItem key={t} value={t}>{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <span className="text-xs text-muted-foreground">to</span>
                          <Select value={breakEnd} onValueChange={setBreakEnd}>
                            <SelectTrigger className="h-8 text-xs font-mono">
                              <SelectValue placeholder="None" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">No Break</SelectItem>
                              {TIME_SLOTS.map((t) => (
                                <SelectItem key={t} value={t}>{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-muted-foreground uppercase">Travel Buffer</label>
                        <Select value={String(bufferMins)} onValueChange={(v) => setBufferMins(Number(v))}>
                          <SelectTrigger className="h-8 text-xs mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="10">10 mins</SelectItem>
                            <SelectItem value="15">15 mins (Standard)</SelectItem>
                            <SelectItem value="20">20 mins</SelectItem>
                            <SelectItem value="30">30 mins</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" className="h-8 text-xs flex-1" onClick={handleAddSlot} disabled={loadingSchedule}>
                          {loadingSchedule ? "Saving..." : "Save Shift"}
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => setAddingDay(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          {/* TAB 2: BLOCKED DATES & HOLIDAYS */}
          <TabsContent value="time_off" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold">Blocked Dates & Annual Leave</h4>
                <p className="text-xs text-muted-foreground">
                  Prevent learners from booking lessons during your holidays or vehicle maintenance days.
                </p>
              </div>
              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => setAddingBlock(!addingBlock)}>
                <Plus className="h-3.5 w-3.5 mr-1" /> {addingBlock ? "Cancel" : "Add Time Off"}
              </Button>
            </div>

            {addingBlock && (
              <form onSubmit={handleAddBlockedDate} className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                <h5 className="text-xs font-semibold uppercase tracking-wider text-primary">Block Out Calendar Period</h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-medium">Start Date</label>
                    <Input
                      type="date"
                      required
                      value={newBlockStart}
                      onChange={(e) => setNewBlockStart(e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium">End Date</label>
                    <Input
                      type="date"
                      required
                      value={newBlockEnd}
                      onChange={(e) => setNewBlockEnd(e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium">Reason (Optional)</label>
                    <Input
                      type="text"
                      placeholder="e.g. Annual Holiday, Car MOT"
                      value={blockReason}
                      onChange={(e) => setBlockReason(e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <Button type="button" variant="ghost" size="sm" className="h-8 text-xs" onClick={() => setAddingBlock(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="h-8 text-xs">
                    Confirm Blocked Period
                  </Button>
                </div>
              </form>
            )}

            {blockedDates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
                <Calendar className="h-8 w-8 mx-auto mb-2 opacity-40" />
                No time-off periods scheduled. All active working days are available for bookings.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {blockedDates.map((block) => (
                  <div key={block.id} className="rounded-xl border border-border p-3.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        {block.start_date} &rarr; {block.end_date}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {block.reason || "Time Off"}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteBlockedDate(block.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* TAB 3: PRICING & LESSON PACKAGES */}
          <TabsContent value="pricing" className="space-y-5">
            {/* Standard Rates */}
            <div className="rounded-xl border border-border p-4 space-y-4">
              <div>
                <h4 className="text-sm font-semibold">Standard Lesson Rates (£ GBP)</h4>
                <p className="text-xs text-muted-foreground">
                  Configurable prices for individual lesson durations and test day car hire.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">1-Hour Standard (£)</label>
                  <Input
                    type="number"
                    min="20"
                    max="150"
                    value={pricing.hourly_rate}
                    onChange={(e) => setPricing({ ...pricing, hourly_rate: Number(e.target.value) })}
                    className="h-9 font-mono text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">1.5-Hour Lesson (£)</label>
                  <Input
                    type="number"
                    min="30"
                    max="225"
                    value={pricing.rate_90min}
                    onChange={(e) => setPricing({ ...pricing, rate_90min: Number(e.target.value) })}
                    className="h-9 font-mono text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">2-Hour Lesson (£)</label>
                  <Input
                    type="number"
                    min="40"
                    max="300"
                    value={pricing.rate_120min}
                    onChange={(e) => setPricing({ ...pricing, rate_120min: Number(e.target.value) })}
                    className="h-9 font-mono text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">Practical Test Day Hire (£)</label>
                  <Input
                    type="number"
                    min="50"
                    max="350"
                    value={pricing.test_day_fee}
                    onChange={(e) => setPricing({ ...pricing, test_day_fee: Number(e.target.value) })}
                    className="h-9 font-mono text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">Refresher Lesson (£/h)</label>
                  <Input
                    type="number"
                    min="20"
                    max="150"
                    value={pricing.refresher_rate}
                    onChange={(e) => setPricing({ ...pricing, refresher_rate: Number(e.target.value) })}
                    className="h-9 font-mono text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">Motorway Lesson (£/h)</label>
                  <Input
                    type="number"
                    min="20"
                    max="150"
                    value={pricing.motorway_rate}
                    onChange={(e) => setPricing({ ...pricing, motorway_rate: Number(e.target.value) })}
                    className="h-9 font-mono text-sm mt-1"
                  />
                </div>
              </div>

              <Button size="sm" className="h-8 text-xs" onClick={handleSavePricing} disabled={savingPricing}>
                {savingPricing ? "Saving..." : "Save Standard Rates"}
              </Button>
            </div>

            {/* Block Lesson Packages */}
            <div className="rounded-xl border border-border p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold">Block Packages & Intensive Deals</h4>
                  <p className="text-xs text-muted-foreground">
                    Offer multi-hour discounts for committed learners (e.g., 10-Hour Block, 20-Hour Intensive).
                  </p>
                </div>
                <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => setShowAddPackage(!showAddPackage)}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> {showAddPackage ? "Cancel" : "Add Package"}
                </Button>
              </div>

              {showAddPackage && (
                <form onSubmit={handleAddPackage} className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-primary">New Lesson Package</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-medium">Package Title</label>
                      <Input
                        type="text"
                        required
                        placeholder="e.g. 10-Hour Beginner Kickstart"
                        value={newPkgTitle}
                        onChange={(e) => setNewPkgTitle(e.target.value)}
                        className="h-8 text-xs mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium">Hours</label>
                      <Input
                        type="number"
                        min="1"
                        max="60"
                        required
                        value={newPkgHours}
                        onChange={(e) => setNewPkgHours(e.target.value)}
                        className="h-8 text-xs mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium">Total Price (£)</label>
                      <Input
                        type="number"
                        min="10"
                        max="3000"
                        required
                        value={newPkgPrice}
                        onChange={(e) => setNewPkgPrice(e.target.value)}
                        className="h-8 text-xs mt-1 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium">Category</label>
                      <Select value={newPkgType} onValueChange={(v) => setNewPkgType(v as any)}>
                        <SelectTrigger className="h-8 text-xs mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner Course</SelectItem>
                          <SelectItem value="intensive">Intensive Package</SelectItem>
                          <SelectItem value="refresher">Refresher Course</SelectItem>
                          <SelectItem value="pass_plus">Pass Plus</SelectItem>
                          <SelectItem value="test_prep">Test Preparation</SelectItem>
                          <SelectItem value="standard">Standard Block</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs font-medium">Description</label>
                      <Input
                        type="text"
                        placeholder="e.g. Includes mock driving test and dual-carriageway training"
                        value={newPkgDesc}
                        onChange={(e) => setNewPkgDesc(e.target.value)}
                        className="h-8 text-xs mt-1"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <Button type="button" variant="ghost" size="sm" className="h-8 text-xs" onClick={() => setShowAddPackage(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" className="h-8 text-xs">
                      Create Package
                    </Button>
                  </div>
                </form>
              )}

              {packages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                  <Package className="h-8 w-8 mx-auto mb-2 opacity-40" />
                  No lesson packages published yet. Click "Add Package" to create your first bundle.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {packages.map((pkg) => (
                    <div key={pkg.id} className="rounded-xl border border-border p-3.5 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-foreground">{pkg.title}</span>
                          <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                            {pkg.hours} hrs
                          </Badge>
                        </div>
                        <p className="text-xs font-bold text-primary mt-1 font-mono">
                          £{pkg.price} <span className="text-[10px] text-muted-foreground font-normal">({(pkg.price / pkg.hours).toFixed(2)}/hr)</span>
                        </p>
                        {pkg.description && (
                          <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                            {pkg.description}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDeletePackage(pkg.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* TAB 4: TEACHING AREAS & POLICIES */}
          <TabsContent value="areas" className="space-y-4">
            <div className="rounded-xl border border-border p-4 space-y-4">
              <div>
                <h4 className="text-sm font-semibold">Postcode Coverage & Service Radius</h4>
                <p className="text-xs text-muted-foreground">
                  Specify the UK postcodes and maximum driving radius where you pick up learners.
                </p>
              </div>

              <div>
                <label className="text-xs font-medium">Covered Postcodes / Sectors</label>
                <div className="flex gap-2 mt-1">
                  <Input
                    placeholder="e.g. SW1, SW2, CR0, BR1"
                    value={postcodeInput}
                    onChange={(e) => setPostcodeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddPostcode();
                      }
                    }}
                    className="h-8 text-xs font-mono max-w-xs uppercase"
                  />
                  <Button size="sm" variant="outline" className="h-8 text-xs" onClick={handleAddPostcode}>
                    Add Postcode
                  </Button>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {postcodeList.length === 0 ? (
                    <span className="text-xs text-muted-foreground italic">No specific postcodes set. Add your local areas above.</span>
                  ) : (
                    postcodeList.map((code) => (
                      <Badge key={code} variant="secondary" className="text-xs font-mono pl-2 pr-1 py-0.5 flex items-center gap-1">
                        {code}
                        <button
                          type="button"
                          onClick={() => handleRemovePostcode(code)}
                          className="hover:text-destructive text-muted-foreground"
                        >
                          &times;
                        </button>
                      </Badge>
                    ))
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border/50">
                <div>
                  <label className="text-xs font-medium">Service Radius (Miles)</label>
                  <Input
                    type="number"
                    min="1"
                    max="50"
                    value={coverageRadius}
                    onChange={(e) => setCoverageRadius(Number(e.target.value))}
                    className="h-8 text-xs mt-1"
                  />
                  <span className="text-[10px] text-muted-foreground">Maximum radius from your base address</span>
                </div>

                <div>
                  <label className="text-xs font-medium">Minimum Notice (Hours)</label>
                  <Select value={String(minNoticeHours)} onValueChange={(v) => setMinNoticeHours(Number(v))}>
                    <SelectTrigger className="h-8 text-xs mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12">12 Hours Notice</SelectItem>
                      <SelectItem value="24">24 Hours Notice (Standard)</SelectItem>
                      <SelectItem value="48">48 Hours Notice</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-[10px] text-muted-foreground">Cutoff before lesson slot start</span>
                </div>

                <div>
                  <label className="text-xs font-medium">Advance Booking (Days)</label>
                  <Select value={String(maxAdvanceDays)} onValueChange={(v) => setMaxAdvanceDays(Number(v))}>
                    <SelectTrigger className="h-8 text-xs mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">Up to 30 Days Ahead</SelectItem>
                      <SelectItem value="60">Up to 60 Days Ahead</SelectItem>
                      <SelectItem value="90">Up to 90 Days Ahead</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-[10px] text-muted-foreground">How far in advance pupils can book</span>
                </div>
              </div>

              <div className="pt-2 border-t border-border/50 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                    <Zap className="h-3.5 w-3.5 text-amber-500" /> Electric Vehicle (EV) Dual-Control Available
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Highlight EV tuition on your public profile for eco-conscious students.
                  </p>
                </div>
                <Switch checked={evAvailable} onCheckedChange={setEvAvailable} />
              </div>

              <Button size="sm" className="h-8 text-xs" onClick={handleSaveCoverage} disabled={savingAreas}>
                {savingAreas ? "Saving..." : "Save Teaching Areas & Policies"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default InstructorAvailability;
