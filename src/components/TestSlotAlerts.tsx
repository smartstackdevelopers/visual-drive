import { useState, useEffect, useMemo } from "react";
import { format } from "date-fns";
import { Plus, Trash2, MapPin, Calendar as CalendarIcon, ExternalLink, Bell, BellOff, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { TEST_CENTRES } from "@/data/test-centres";

interface SlotAlert {
  id: string;
  centre_name: string;
  centre_region: string | null;
  earliest_date: string;
  latest_date: string;
  test_type: string;
  notes: string | null;
  active: boolean;
}

interface Props {
  initialCentre?: string;
  initialRegion?: string;
  triggerLabel?: string;
  variant?: "section" | "button";
}

const DVSA_BOOK_URL = "https://www.gov.uk/book-driving-test";
const DVSA_CHANGE_URL = "https://www.gov.uk/change-driving-test";

export default function TestSlotAlerts({ initialCentre, initialRegion, triggerLabel, variant = "section" }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [alerts, setAlerts] = useState<SlotAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  // form state
  const [centre, setCentre] = useState(initialCentre || "");
  const [testType, setTestType] = useState("practical");
  const [earliest, setEarliest] = useState<Date | undefined>(new Date());
  const [latest, setLatest] = useState<Date | undefined>(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const centreOptions = useMemo(() => TEST_CENTRES.map(c => ({ name: c.name, region: c.region })), []);

  useEffect(() => {
    if (user) fetchAlerts();
  }, [user]);

  useEffect(() => {
    if (initialCentre) setCentre(initialCentre);
  }, [initialCentre]);

  const fetchAlerts = async () => {
    setLoading(true);
    let loaded: SlotAlert[] = [];
    try {
      if (user) {
        const { data, error } = await supabase
          .from("test_slot_alerts")
          .select("*")
          .eq("student_id", user.id)
          .order("created_at", { ascending: false });
        if (!error && data && data.length > 0) loaded = data as SlotAlert[];
      }
    } catch {}

    if (loaded.length === 0 && typeof window !== "undefined") {
      const cached = localStorage.getItem("vd_test_alerts");
      if (cached) {
        try { loaded = JSON.parse(cached); } catch {}
      }
    }

    setAlerts(loaded);
    setLoading(false);
  };

  const resetForm = () => {
    setCentre(initialCentre || "");
    setTestType("practical");
    setEarliest(new Date());
    setLatest(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
    setNotes("");
  };

  const handleCreate = async () => {
    if (!centre || !earliest || !latest) {
      toast({ title: "Missing details", description: "Pick a centre and date window.", variant: "destructive" });
      return;
    }
    if (latest < earliest) {
      toast({ title: "Invalid dates", description: "Latest date must be after earliest.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const region = centreOptions.find(c => c.name === centre)?.region || initialRegion || null;

    const newAlert: SlotAlert = {
      id: "alert-" + Date.now(),
      centre_name: centre,
      centre_region: region,
      earliest_date: format(earliest, "yyyy-MM-dd"),
      latest_date: format(latest, "yyyy-MM-dd"),
      test_type: testType,
      notes: notes.trim() || null,
      active: true,
    };

    try {
      if (user) {
        await supabase.from("test_slot_alerts").insert({
          student_id: user.id,
          centre_name: centre,
          centre_region: region,
          earliest_date: format(earliest, "yyyy-MM-dd"),
          latest_date: format(latest, "yyyy-MM-dd"),
          test_type: testType,
          notes: notes.trim() || null,
        });
      }
    } catch (dbErr) {
      console.warn("Supabase test alert save notice:", dbErr);
    }

    // Always update local list & storage
    const updated = [newAlert, ...alerts];
    setAlerts(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("vd_test_alerts", JSON.stringify(updated));
    }

    setSaving(false);
    toast({ title: "Alert Saved! 🔔", description: `We'll track ${centre} cancellations for you.` });
    resetForm();
    setOpen(false);
  };

  const toggleActive = async (id: string, active: boolean) => {
    await supabase.from("test_slot_alerts").update({ active: !active }).eq("id", id);
    fetchAlerts();
  };

  const deleteAlert = async (id: string) => {
    await supabase.from("test_slot_alerts").delete().eq("id", id);
    toast({ title: "Alert removed" });
    fetchAlerts();
  };

  const dialog = (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger asChild>
        {variant === "button" ? (
          <Button size="sm" variant="outline" className="rounded-full gap-1.5">
            <Bell className="h-3.5 w-3.5" /> {triggerLabel || "Alert me"}
          </Button>
        ) : (
          <Button className="rounded-xl gap-1.5">
            <Plus className="h-4 w-4" /> New alert
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" /> Track a test centre
          </DialogTitle>
          <DialogDescription>
            We'll save your preferences so you can quickly jump to gov.uk to grab a slot when one opens.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Test centre</Label>
            <Select value={centre} onValueChange={setCentre}>
              <SelectTrigger className="rounded-xl"><SelectValue placeholder="Pick a centre…" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {centreOptions.map(c => (
                  <SelectItem key={c.name} value={c.name}>{c.name} <span className="text-xs text-muted-foreground ml-1">· {c.region}</span></SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Test type</Label>
            <Select value={testType} onValueChange={setTestType}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="practical">Practical</SelectItem>
                <SelectItem value="theory">Theory</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Earliest date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full rounded-xl justify-start font-normal", !earliest && "text-muted-foreground")}>
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    {earliest ? format(earliest, "PP") : "Pick"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={earliest} onSelect={setEarliest} disabled={(d) => d < new Date(new Date().setHours(0,0,0,0))} initialFocus className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-1.5">
              <Label>Latest date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full rounded-xl justify-start font-normal", !latest && "text-muted-foreground")}>
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    {latest ? format(latest, "PP") : "Pick"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={latest} onSelect={setLatest} disabled={(d) => earliest ? d < earliest : false} initialFocus className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Notes (optional)</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. weekday mornings only, must be before my holiday…" className="rounded-xl" rows={2} maxLength={300} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={() => setOpen(false)}>Cancel</Button>
          <Button className="rounded-xl" onClick={handleCreate} disabled={saving}>{saving ? "Saving…" : "Save alert"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (variant === "button") return dialog;

  return (
    <div className="space-y-5">
      {/* Header */}
      <Card className="rounded-2xl border-border/50 overflow-hidden">
        <CardContent className="p-0">
          <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Bell className="h-4 w-4 text-primary" />
                  <span className="text-[11px] font-bold uppercase tracking-widest text-primary">DVSA Test Slot Alerts</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold mb-1.5">Never miss a cancellation</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Save the centres and date windows you want. We'll keep them ready so you can jump straight to gov.uk to grab a slot.
                </p>
              </div>
              {dialog}
            </div>
          </div>

          <div className="border-t border-border/50 bg-secondary/30 px-6 py-3 flex items-start gap-2">
            <Info className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              All test bookings happen on the official DVSA site. We don't store your licence number or take payment — we just save your preferences and link you straight there.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm" className="rounded-full gap-1.5">
          <a href={DVSA_BOOK_URL} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3.5 w-3.5" /> Book a test on gov.uk
          </a>
        </Button>
        <Button asChild variant="outline" size="sm" className="rounded-full gap-1.5">
          <a href={DVSA_CHANGE_URL} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3.5 w-3.5" /> Change / find earlier slot
          </a>
        </Button>
      </div>

      {/* Alerts list */}
      {loading ? (
        <div className="text-sm text-muted-foreground">Loading your alerts…</div>
      ) : alerts.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="p-10 text-center">
            <div className="h-12 w-12 rounded-2xl bg-secondary mx-auto mb-3 flex items-center justify-center">
              <Bell className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="font-medium text-sm">No alerts yet</p>
            <p className="text-xs text-muted-foreground mt-1">Add your first test centre to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {alerts.map(a => (
            <Card key={a.id} className={cn("rounded-2xl border-border/60 transition-all", !a.active && "opacity-60")}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <CardTitle className="text-base font-display flex items-center gap-1.5 truncate">
                      <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="truncate">{a.centre_name}</span>
                    </CardTitle>
                    {a.centre_region && <p className="text-[11px] text-muted-foreground mt-0.5">{a.centre_region}</p>}
                  </div>
                  <Badge variant="secondary" className="text-[10px] capitalize rounded-full">{a.test_type}</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarIcon className="h-3 w-3" />
                  {format(new Date(a.earliest_date), "PP")} → {format(new Date(a.latest_date), "PP")}
                </div>
                {a.notes && <p className="text-xs text-muted-foreground italic line-clamp-2">"{a.notes}"</p>}
                <div className="flex items-center justify-between pt-1 border-t border-border/40">
                  <div className="flex items-center gap-1.5">
                    <Switch checked={a.active} onCheckedChange={() => toggleActive(a.id, a.active)} />
                    <span className="text-[11px] text-muted-foreground">
                      {a.active ? <span className="flex items-center gap-1"><Bell className="h-3 w-3" /> Active</span> : <span className="flex items-center gap-1"><BellOff className="h-3 w-3" /> Paused</span>}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <Button asChild size="sm" variant="ghost" className="h-7 px-2 rounded-lg text-xs">
                      <a href={DVSA_CHANGE_URL} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3 w-3 mr-1" /> Check
                      </a>
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 rounded-lg text-destructive hover:text-destructive" onClick={() => deleteAlert(a.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}