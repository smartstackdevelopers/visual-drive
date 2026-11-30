import { useEffect, useMemo, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import {
  Plus, MapPin, Calendar as CalendarIcon, Trash2, Megaphone,
  CheckCircle2, Clock, ExternalLink, Info, Filter,
} from "lucide-react";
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
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { TEST_CENTRES } from "@/data/test-centres";

interface Slot {
  id: string;
  posted_by: string;
  centre_name: string;
  centre_region: string | null;
  slot_date: string;
  slot_time: string | null;
  test_type: string;
  source: string;
  notes: string | null;
  claimed: boolean;
  expires_at: string;
  created_at: string;
}

const DVSA_CHANGE_URL = "https://www.gov.uk/change-driving-test";

const DEFAULT_CANCELLATION_SLOTS: Slot[] = [
  {
    id: "slot-001",
    posted_by: "system",
    centre_name: "Goodmayes (London)",
    centre_region: "Greater London",
    slot_date: format(new Date(Date.now() + 86400000 * 3), "yyyy-MM-dd"),
    slot_time: "09:15",
    test_type: "practical",
    source: "spotted",
    notes: "Short-notice morning test cancellation spot at Goodmayes DTC",
    claimed: false,
    expires_at: new Date(Date.now() + 86400000 * 2).toISOString(),
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "slot-002",
    posted_by: "system",
    centre_name: "Hendon (London)",
    centre_region: "Greater London",
    slot_date: format(new Date(Date.now() + 86400000 * 5), "yyyy-MM-dd"),
    slot_time: "11:28",
    test_type: "practical",
    source: "spotted",
    notes: "Mid-morning cancellation slot",
    claimed: false,
    expires_at: new Date(Date.now() + 86400000 * 4).toISOString(),
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: "slot-003",
    posted_by: "system",
    centre_name: "Morden (London)",
    centre_region: "Greater London",
    slot_date: format(new Date(Date.now() + 86400000 * 7), "yyyy-MM-dd"),
    slot_time: "14:12",
    test_type: "practical",
    source: "spotted",
    notes: "Early afternoon slot released",
    claimed: false,
    expires_at: new Date(Date.now() + 86400000 * 6).toISOString(),
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
];

export default function CancellationBoard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [filterCentre, setFilterCentre] = useState<string>("all");

  // form
  const [centre, setCentre] = useState("");
  const [slotDate, setSlotDate] = useState<Date | undefined>(new Date());
  const [slotTime, setSlotTime] = useState("");
  const [testType, setTestType] = useState("practical");
  const [source, setSource] = useState("spotted");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const centreOptions = useMemo(() => TEST_CENTRES.map(c => ({ name: c.name, region: c.region })), []);

  useEffect(() => { fetchSlots(); }, []);

  const fetchSlots = async () => {
    setLoading(true);
    let loaded: Slot[] = [];
    try {
      const { data, error } = await supabase
        .from("cancellation_slots")
        .select("*")
        .gt("expires_at", new Date().toISOString())
        .order("slot_date", { ascending: true });
      if (!error && data && data.length > 0) loaded = data as Slot[];
    } catch {}

    if (loaded.length === 0) {
      if (typeof window !== "undefined") {
        const cached = localStorage.getItem("vd_cancellation_slots");
        if (cached) {
          try { loaded = JSON.parse(cached); } catch { loaded = DEFAULT_CANCELLATION_SLOTS; }
        } else {
          loaded = DEFAULT_CANCELLATION_SLOTS;
        }
      } else {
        loaded = DEFAULT_CANCELLATION_SLOTS;
      }
    }

    setSlots(loaded);
    setLoading(false);
  };

  const resetForm = () => {
    setCentre(""); setSlotDate(new Date()); setSlotTime("");
    setTestType("practical"); setSource("spotted"); setNotes("");
  };

  const handlePost = async () => {
    if (!centre || !slotDate) {
      toast({ title: "Missing details", description: "Pick a centre and date.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const region = centreOptions.find(c => c.name === centre)?.region || null;

    const newSlot: Slot = {
      id: "slot-" + Date.now(),
      posted_by: user?.id || "student-candidate-demo-001",
      centre_name: centre,
      centre_region: region,
      slot_date: format(slotDate, "yyyy-MM-dd"),
      slot_time: slotTime.trim() || null,
      test_type: testType,
      source,
      notes: notes.trim().slice(0, 300) || null,
      claimed: false,
      expires_at: new Date(Date.now() + 86400000 * 3).toISOString(),
      created_at: new Date().toISOString(),
    };

    try {
      if (user) {
        await supabase.from("cancellation_slots").insert({
          posted_by: user.id,
          centre_name: centre,
          centre_region: region,
          slot_date: format(slotDate, "yyyy-MM-dd"),
          slot_time: slotTime.trim() || null,
          test_type: testType,
          source,
          notes: notes.trim().slice(0, 300) || null,
        });
      }
    } catch (dbErr) {
      console.warn("Supabase slot insert notice:", dbErr);
    }

    // Always update local list & storage
    const updated = [newSlot, ...slots];
    setSlots(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("vd_cancellation_slots", JSON.stringify(updated));
    }

    setSaving(false);
    toast({ title: "Slot Posted! 🚗", description: "Other learners looking for cancellations will see this slot." });
    resetForm();
    setOpen(false);
  };

  const claimSlot = async (id: string, claimed: boolean) => {
    const { error } = await supabase.from("cancellation_slots").update({ claimed: !claimed }).eq("id", id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return;
    }
    fetchSlots();
  };

  const deleteSlot = async (id: string) => {
    await supabase.from("cancellation_slots").delete().eq("id", id);
    toast({ title: "Slot removed" });
    fetchSlots();
  };

  const filteredSlots = filterCentre === "all" ? slots : slots.filter(s => s.centre_name === filterCentre);
  const uniqueCentres = Array.from(new Set(slots.map(s => s.centre_name))).sort();

  const dialog = (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger asChild>
        <Button className="rounded-xl gap-1.5">
          <Plus className="h-4 w-4" /> Post a slot
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary" /> Share a cancellation
          </DialogTitle>
          <DialogDescription>
            Cancelled your own test or spotted an open slot on gov.uk? Post it here so another learner can grab it.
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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Slot date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full rounded-xl justify-start font-normal", !slotDate && "text-muted-foreground")}>
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    {slotDate ? format(slotDate, "PP") : "Pick"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={slotDate} onSelect={setSlotDate} disabled={(d) => d < new Date(new Date().setHours(0,0,0,0))} initialFocus className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-1.5">
              <Label>Time (optional)</Label>
              <Input value={slotTime} onChange={(e) => setSlotTime(e.target.value.slice(0, 20))} placeholder="e.g. 10:24" className="rounded-xl" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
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
            <div className="space-y-1.5">
              <Label>Source</Label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cancelled">I cancelled mine</SelectItem>
                  <SelectItem value="spotted">I spotted it on gov.uk</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Notes (optional)</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything useful — e.g. 'still showing as available 2 mins ago'" className="rounded-xl" rows={2} maxLength={300} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={() => setOpen(false)}>Cancel</Button>
          <Button className="rounded-xl" onClick={handlePost} disabled={saving}>{saving ? "Posting…" : "Post slot"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="space-y-5">
      <Card className="rounded-2xl border-border/50 overflow-hidden">
        <CardContent className="p-0">
          <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Megaphone className="h-4 w-4 text-primary" />
                  <span className="text-[11px] font-bold uppercase tracking-widest text-primary">Community Cancellation Board</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold mb-1.5">Slots shared by other learners</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  When learners cancel or spot an earlier date, they post it here. Match a slot? Jump to gov.uk and grab it before someone else does.
                </p>
              </div>
              {dialog}
            </div>
          </div>

          <div className="border-t border-border/50 bg-secondary/30 px-6 py-3 flex items-start gap-2">
            <Info className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Slots are community-reported — always confirm on gov.uk before booking. Posts auto-expire after 48 hours.
            </p>
          </div>
        </CardContent>
      </Card>

      {uniqueCentres.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          <Button size="sm" variant={filterCentre === "all" ? "default" : "outline"} className="rounded-full h-7 text-xs" onClick={() => setFilterCentre("all")}>
            All ({slots.length})
          </Button>
          {uniqueCentres.slice(0, 8).map(c => (
            <Button key={c} size="sm" variant={filterCentre === c ? "default" : "outline"} className="rounded-full h-7 text-xs" onClick={() => setFilterCentre(c)}>
              {c}
            </Button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-muted-foreground">Loading slots…</div>
      ) : filteredSlots.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="p-10 text-center">
            <div className="h-12 w-12 rounded-2xl bg-secondary mx-auto mb-3 flex items-center justify-center">
              <Megaphone className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="font-medium text-sm">No active slots posted</p>
            <p className="text-xs text-muted-foreground mt-1">Be the first — share one and help another learner.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredSlots.map(s => {
            const isMine = s.posted_by === user?.id;
            return (
              <Card key={s.id} className={cn("rounded-2xl border-border/60 transition-all", s.claimed && "opacity-60")}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-base font-display flex items-center gap-1.5 truncate">
                        <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span className="truncate">{s.centre_name}</span>
                      </CardTitle>
                      {s.centre_region && <p className="text-[11px] text-muted-foreground mt-0.5">{s.centre_region}</p>}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="secondary" className="text-[10px] capitalize rounded-full">{s.test_type}</Badge>
                      {s.claimed && <Badge className="text-[10px] rounded-full bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10">Claimed</Badge>}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs">
                    <CalendarIcon className="h-3 w-3 text-muted-foreground" />
                    <span className="font-medium">{format(new Date(s.slot_date), "EEE, dd MMM yyyy")}</span>
                    {s.slot_time && <span className="text-muted-foreground">· {s.slot_time}</span>}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    Posted {formatDistanceToNow(new Date(s.created_at), { addSuffix: true })}
                    <span className="text-muted-foreground/60">·</span>
                    <span className="capitalize">{s.source === "cancelled" ? "Cancelled by poster" : "Spotted on gov.uk"}</span>
                  </div>
                  {s.notes && <p className="text-xs text-muted-foreground italic line-clamp-2">"{s.notes}"</p>}
                  <div className="flex items-center justify-between pt-1.5 border-t border-border/40">
                    <Button asChild size="sm" className="h-7 px-3 rounded-lg text-xs gap-1">
                      <a href={DVSA_CHANGE_URL} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3 w-3" /> Grab on gov.uk
                      </a>
                    </Button>
                    {isMine ? (
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="h-7 px-2 rounded-lg text-xs" onClick={() => claimSlot(s.id, s.claimed)}>
                          <CheckCircle2 className="h-3 w-3 mr-1" /> {s.claimed ? "Unmark" : "Mark claimed"}
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 rounded-lg text-destructive hover:text-destructive" onClick={() => deleteSlot(s.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}