import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Repeat, CalendarDays, MapPin, MessageCircle, Send, Lock, Loader2, CheckCircle2, Trash2, Sparkles } from "lucide-react";
import { format } from "date-fns";

interface Swap {
  id: string;
  user_id: string;
  test_date: string;
  test_time: string | null;
  centre_name: string;
  test_type: "practical" | "theory";
  preferred_dates_from: string | null;
  preferred_dates_to: string | null;
  notes: string | null;
  status: "open" | "swapped" | "cancelled";
  created_at: string;
  poster_name?: string;
}

interface Reply {
  id: string;
  swap_id: string;
  user_id: string;
  content: string;
  created_at: string;
  author_name?: string;
}

const STUDENT_PRICE_ID = "price_1TY5BkLrez1701WscvKAVF6y";

export default function TestSwapBoard({ adminMode = false }: { adminMode?: boolean }) {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [swaps, setSwaps] = useState<Swap[]>([]);
  const [filter, setFilter] = useState<"all" | "practical" | "theory">("all");
  const [postOpen, setPostOpen] = useState(false);
  const [posting, setPosting] = useState(false);

  // Reply state per swap
  const [replies, setReplies] = useState<Record<string, Reply[]>>({});
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});

  // Form
  const [form, setForm] = useState({
    test_date: "",
    test_time: "",
    centre_name: "",
    test_type: "practical" as "practical" | "theory",
    preferred_dates_from: "",
    preferred_dates_to: "",
    notes: "",
  });

  useEffect(() => {
    if (!user) return;
    if (searchParams.get("checkout") === "success") {
      void (async () => {
        try { await supabase.functions.invoke("check-student-subscription"); } catch {}
        const p = new URLSearchParams(searchParams);
        p.delete("checkout");
        setSearchParams(p, { replace: true });
        toast({ title: "Welcome to Test Swap!", description: "Your community pass is now active." });
        await init();
      })();
      return;
    }
    void init();
  }, [user, role]);

  const init = async () => {
    setLoading(true);
    if (adminMode || role === "admin") {
      setHasAccess(true);
      await loadSwaps(true);
    } else {
      const { data } = await supabase
        .from("profiles")
        .select("student_subscription_active, student_subscription_end")
        .eq("user_id", user!.id)
        .maybeSingle();
      const active = !!(data?.student_subscription_active &&
        (!data?.student_subscription_end || new Date(data.student_subscription_end) > new Date()));
      setHasAccess(active);
      if (active) await loadSwaps(false);
    }
    setLoading(false);
  };

  const refreshAccess = async () => {
    setLoading(true);
    try {
      await supabase.functions.invoke("check-student-subscription");
    } catch (e) { /* ignore */ }
    await init();
  };

  const loadSwaps = async (admin: boolean) => {
    const { data, error } = await supabase
      .from("test_swaps")
      .select("*")
      .order("test_date", { ascending: true });
    if (error) { toast({ title: "Failed to load swaps", description: error.message, variant: "destructive" }); return; }
    const rows = (data || []) as Swap[];
    if (rows.length === 0) { setSwaps([]); return; }
    const ids = Array.from(new Set(rows.map(r => r.user_id)));
    const { data: profs } = await supabase.from("profiles").select("user_id, full_name").in("user_id", ids);
    const nameMap = new Map((profs || []).map((p: any) => [p.user_id, p.full_name]));
    setSwaps(rows.map(r => ({ ...r, poster_name: nameMap.get(r.user_id) || "Student" })));
  };

  const loadReplies = async (swapId: string) => {
    const { data } = await supabase
      .from("test_swap_replies")
      .select("*")
      .eq("swap_id", swapId)
      .order("created_at", { ascending: true });
    const rows = (data || []) as Reply[];
    if (rows.length === 0) { setReplies(p => ({ ...p, [swapId]: [] })); return; }
    const ids = Array.from(new Set(rows.map(r => r.user_id)));
    const { data: profs } = await supabase.from("profiles").select("user_id, full_name").in("user_id", ids);
    const nameMap = new Map((profs || []).map((p: any) => [p.user_id, p.full_name]));
    setReplies(p => ({ ...p, [swapId]: rows.map(r => ({ ...r, author_name: nameMap.get(r.user_id) || "Student" })) }));
  };

  const toggleReplies = async (swapId: string) => {
    const isOpen = openReplies[swapId];
    setOpenReplies(p => ({ ...p, [swapId]: !isOpen }));
    if (!isOpen && !replies[swapId]) await loadReplies(swapId);
  };

  const startCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", { body: { priceId: STUDENT_PRICE_ID } });
      if (error) throw error;
      if (data?.url) window.location.href = data.url;
    } catch (e: any) {
      toast({ title: "Could not start checkout", description: e.message, variant: "destructive" });
      setCheckoutLoading(false);
    }
  };

  const submitPost = async () => {
    if (!form.test_date || !form.centre_name.trim()) {
      toast({ title: "Missing details", description: "Test date and centre are required.", variant: "destructive" });
      return;
    }
    setPosting(true);
    const { error } = await supabase.from("test_swaps").insert({
      user_id: user!.id,
      test_date: form.test_date,
      test_time: form.test_time || null,
      centre_name: form.centre_name.trim(),
      test_type: form.test_type,
      preferred_dates_from: form.preferred_dates_from || null,
      preferred_dates_to: form.preferred_dates_to || null,
      notes: form.notes.trim() || null,
    });
    setPosting(false);
    if (error) { toast({ title: "Failed to post", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Posted", description: "Your test date is now visible to the community." });
    setForm({ test_date: "", test_time: "", centre_name: "", test_type: "practical", preferred_dates_from: "", preferred_dates_to: "", notes: "" });
    setPostOpen(false);
    await loadSwaps(adminMode || role === "admin");
  };

  const sendReply = async (swapId: string) => {
    const content = (replyDraft[swapId] || "").trim();
    if (!content) return;
    const { error } = await supabase.from("test_swap_replies").insert({ swap_id: swapId, user_id: user!.id, content });
    if (error) { toast({ title: "Failed to reply", description: error.message, variant: "destructive" }); return; }
    setReplyDraft(p => ({ ...p, [swapId]: "" }));
    await loadReplies(swapId);
  };

  const updateStatus = async (id: string, status: "open" | "swapped" | "cancelled") => {
    const { error } = await supabase.from("test_swaps").update({ status }).eq("id", id);
    if (error) { toast({ title: "Failed", description: error.message, variant: "destructive" }); return; }
    await loadSwaps(adminMode || role === "admin");
  };

  const deleteSwap = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    const { error } = await supabase.from("test_swaps").delete().eq("id", id);
    if (error) { toast({ title: "Failed", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Deleted" });
    await loadSwaps(adminMode || role === "admin");
  };

  const deleteReply = async (replyId: string, swapId: string) => {
    const { error } = await supabase.from("test_swap_replies").delete().eq("id", replyId);
    if (error) { toast({ title: "Failed", description: error.message, variant: "destructive" }); return; }
    await loadReplies(swapId);
  };

  const startDM = (otherId: string) => navigate(`/student-dashboard?tab=messages&u=${otherId}`);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  if (!hasAccess) {
    return (
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background">
        <CardContent className="p-8 sm:p-10 text-center">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <Lock className="h-7 w-7 text-primary" />
          </div>
          <h3 className="font-display text-2xl font-bold mb-2">Unlock Test Swap</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            Post your driving test date and find another learner to swap with — get an earlier (or more convenient) test slot.
          </p>
          <div className="inline-flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <Sparkles className="h-4 w-4 text-primary" /> Cancel anytime
          </div>
          <div className="flex flex-col items-center gap-3">
            <Button size="lg" onClick={startCheckout} disabled={checkoutLoading} className="btn-brand">
              {checkoutLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Repeat className="h-4 w-4 mr-2" />}
              Unlock Test Swap — £5.99/mo
            </Button>
            <Button variant="ghost" size="sm" onClick={refreshAccess}>I already paid — refresh status</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const filtered = swaps.filter(s => filter === "all" ? true : s.test_type === filter);
  const isAdmin = role === "admin";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold flex items-center gap-2"><Repeat className="h-6 w-6 text-primary" /> Test Swap Community</h2>
          <p className="text-sm text-muted-foreground">Post your test date and connect with learners who want to swap.</p>
        </div>
        {!adminMode && (
          <Dialog open={postOpen} onOpenChange={setPostOpen}>
            <DialogTrigger asChild>
              <Button className="btn-brand"><Send className="h-4 w-4 mr-2" /> Post your test date</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Post your test date</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>Test date</Label><Input type="date" value={form.test_date} onChange={e => setForm({ ...form, test_date: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Time (optional)</Label><Input type="time" value={form.test_time} onChange={e => setForm({ ...form, test_time: e.target.value })} /></div>
                </div>
                <div className="space-y-1.5"><Label>Test centre</Label><Input placeholder="e.g. Birmingham (Kings Heath)" value={form.centre_name} onChange={e => setForm({ ...form, centre_name: e.target.value })} maxLength={120} /></div>
                <div className="space-y-1.5"><Label>Test type</Label>
                  <Select value={form.test_type} onValueChange={(v: any) => setForm({ ...form, test_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="practical">Practical</SelectItem><SelectItem value="theory">Theory</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>Earliest swap</Label><Input type="date" value={form.preferred_dates_from} onChange={e => setForm({ ...form, preferred_dates_from: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Latest swap</Label><Input type="date" value={form.preferred_dates_to} onChange={e => setForm({ ...form, preferred_dates_to: e.target.value })} /></div>
                </div>
                <div className="space-y-1.5"><Label>Notes (optional)</Label><Textarea placeholder="Anything else — e.g. only mornings work for me." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} maxLength={500} /></div>
                <Button className="w-full btn-brand" onClick={submitPost} disabled={posting}>{posting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}Post</Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex gap-2">
        {(["all", "practical", "theory"] as const).map(f => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">{f}</Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-muted-foreground">No posts yet. Be the first to post your test date.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(s => {
            const isMine = s.user_id === user!.id;
            const swapReplies = replies[s.id] || [];
            return (
              <Card key={s.id} className={s.status !== "open" ? "opacity-60" : ""}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-base">{s.poster_name}{isMine && <span className="text-xs text-muted-foreground ml-2">(you)</span>}</CardTitle>
                        <Badge variant="secondary" className="capitalize">{s.test_type}</Badge>
                        {s.status !== "open" && <Badge variant="outline" className="capitalize">{s.status}</Badge>}
                      </div>
                      <div className="mt-2 grid sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        <div className="flex items-center gap-2 text-foreground"><CalendarDays className="h-4 w-4 text-primary" /><strong>{format(new Date(s.test_date), "EEE d MMM yyyy")}</strong>{s.test_time && <span className="text-muted-foreground">· {s.test_time}</span>}</div>
                        <div className="flex items-center gap-2 text-foreground"><MapPin className="h-4 w-4 text-primary" />{s.centre_name}</div>
                        {(s.preferred_dates_from || s.preferred_dates_to) && (
                          <div className="sm:col-span-2 text-xs text-muted-foreground">
                            Wants a swap{s.preferred_dates_from ? ` from ${format(new Date(s.preferred_dates_from), "d MMM")}` : ""}{s.preferred_dates_to ? ` to ${format(new Date(s.preferred_dates_to), "d MMM")}` : ""}
                          </div>
                        )}
                        {s.notes && <div className="sm:col-span-2 text-sm text-muted-foreground mt-1">{s.notes}</div>}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      {!isMine && !adminMode && s.status === "open" && (
                        <Button size="sm" variant="outline" onClick={() => startDM(s.user_id)}><MessageCircle className="h-4 w-4 mr-1" /> Message</Button>
                      )}
                      {(isMine || isAdmin) && s.status === "open" && (
                        <Button size="sm" variant="outline" onClick={() => updateStatus(s.id, "swapped")}><CheckCircle2 className="h-4 w-4 mr-1" /> Mark swapped</Button>
                      )}
                      {(isMine || isAdmin) && (
                        <Button size="sm" variant="ghost" onClick={() => deleteSwap(s.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <Button variant="ghost" size="sm" onClick={() => toggleReplies(s.id)} className="text-xs">
                    {openReplies[s.id] ? "Hide" : "Show"} replies{swapReplies.length > 0 ? ` (${swapReplies.length})` : ""}
                  </Button>
                  {openReplies[s.id] && (
                    <div className="mt-3 space-y-2 border-t pt-3">
                      {swapReplies.map(r => (
                        <div key={r.id} className="flex items-start justify-between gap-2 rounded-lg bg-muted/40 p-3">
                          <div className="text-sm">
                            <div className="font-medium text-xs text-muted-foreground">{r.author_name} · {format(new Date(r.created_at), "d MMM, HH:mm")}</div>
                            <div className="mt-0.5 whitespace-pre-wrap break-words">{r.content}</div>
                          </div>
                          {(r.user_id === user!.id || isAdmin) && (
                            <Button size="sm" variant="ghost" onClick={() => deleteReply(r.id, s.id)} className="text-destructive shrink-0"><Trash2 className="h-3.5 w-3.5" /></Button>
                          )}
                        </div>
                      ))}
                      {!adminMode && s.status === "open" && (
                        <div className="flex gap-2">
                          <Input placeholder="Write a reply…" value={replyDraft[s.id] || ""} onChange={e => setReplyDraft(p => ({ ...p, [s.id]: e.target.value }))} onKeyDown={e => { if (e.key === "Enter") sendReply(s.id); }} maxLength={1000} />
                          <Button size="sm" onClick={() => sendReply(s.id)}><Send className="h-4 w-4" /></Button>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}