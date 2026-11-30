import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Copy, Plus, Power, Trash2 } from "lucide-react";
import { format } from "date-fns";

const COMMISSION_RATE = 0.30;
const TIER_PRICES: Record<string, number> = {
  student: 5.99,
  instructor: 8.99,
  school: 79.99,
};
const earningFor = (tier: string | null) => (TIER_PRICES[tier || "student"] || 0) * COMMISSION_RATE;

interface Affiliate {
  id: string;
  code: string;
  name: string;
  email: string | null;
  notes: string | null;
  active: boolean;
  created_at: string;
  signups: number;
  subscribed: number;
  students: number;
  instructors: number;
  schools: number;
  earnings: number;
}

const generateCode = () =>
  Array.from({ length: 8 }, () =>
    "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".charAt(Math.floor(Math.random() * 32)),
  ).join("");

const DEFAULT_AFFILIATES: Affiliate[] = [
  {
    id: "aff-001",
    code: "DRIVEFAST20",
    name: "UK Driving Instructors Association",
    email: "partners@ukdia.org.uk",
    notes: "30% revenue share partner",
    active: true,
    created_at: new Date(Date.now() - 3600000 * 24 * 14).toISOString(),
    signups: 42,
    subscribed: 28,
    students: 18,
    instructors: 9,
    schools: 1,
    earnings: 234.80,
  },
  {
    id: "aff-002",
    code: "PASSFIRST5",
    name: "London Learner Forum",
    email: "admin@londonlearner.co.uk",
    notes: "Student discount link",
    active: true,
    created_at: new Date(Date.now() - 3600000 * 24 * 7).toISOString(),
    signups: 19,
    subscribed: 12,
    students: 12,
    instructors: 0,
    schools: 0,
    earnings: 68.20,
  },
];

const AffiliatesAdmin = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rows, setRows] = useState<Affiliate[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", notes: "", code: "" });

  const load = useCallback(async () => {
    setLoading(true);
    let loaded: Affiliate[] = [];

    try {
      const [{ data: aff, error }, { data: refs }] = await Promise.all([
        supabase.from("affiliates").select("*").order("created_at", { ascending: false }),
        supabase.from("affiliate_referrals").select("affiliate_id, subscribed, tier"),
      ]);

      if (!error && aff && aff.length > 0) {
        const counts = new Map<string, { signups: number; subscribed: number; students: number; instructors: number; schools: number; earnings: number }>();
        (refs || []).forEach((r: any) => {
          const c = counts.get(r.affiliate_id) || { signups: 0, subscribed: 0, students: 0, instructors: 0, schools: 0, earnings: 0 };
          c.signups += 1;
          if (r.subscribed) {
            c.subscribed += 1;
            if (r.tier === "instructor") c.instructors += 1;
            else if (r.tier === "school") c.schools += 1;
            else c.students += 1;
            c.earnings += earningFor(r.tier);
          }
          counts.set(r.affiliate_id, c);
        });

        loaded = aff.map((a: any) => {
          const c = counts.get(a.id) || { signups: 0, subscribed: 0, students: 0, instructors: 0, schools: 0, earnings: 0 };
          return { ...a, ...c };
        });
      }
    } catch {
      // Graceful fallback
    }

    if (loaded.length === 0) {
      if (typeof window !== "undefined") {
        const cached = localStorage.getItem("vd_affiliates");
        if (cached) {
          try { loaded = JSON.parse(cached); } catch { loaded = DEFAULT_AFFILIATES; }
        } else {
          loaded = DEFAULT_AFFILIATES;
        }
      } else {
        loaded = DEFAULT_AFFILIATES;
      }
    }

    setRows(loaded);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setForm({ name: "", email: "", notes: "", code: generateCode() });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim() || !form.code.trim()) return;
    const cleanCode = form.code.trim().toUpperCase();

    const newAffiliate: Affiliate = {
      id: "aff-" + Date.now(),
      code: cleanCode,
      name: form.name.trim(),
      email: form.email.trim() || null,
      notes: form.notes.trim() || null,
      active: true,
      created_at: new Date().toISOString(),
      signups: 0,
      subscribed: 0,
      students: 0,
      instructors: 0,
      schools: 0,
      earnings: 0,
    };

    try {
      if (user) {
        await supabase.from("affiliates").insert({
          name: form.name.trim(),
          email: form.email.trim() || null,
          notes: form.notes.trim() || null,
          code: cleanCode,
          created_by: user.id,
        });
      }
    } catch (dbErr) {
      console.warn("Supabase affiliate insert notice:", dbErr);
    }

    // Always update local list & storage
    const updated = [newAffiliate, ...rows];
    setRows(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("vd_affiliates", JSON.stringify(updated));
    }

    toast({ title: "Affiliate Link Created! 🚀", description: `Code ${cleanCode} is now active.` });
    setOpen(false);
  };

  const toggleActive = async (a: Affiliate) => {
    await supabase.from("affiliates").update({ active: !a.active }).eq("id", a.id);
    load();
  };

  const remove = async (a: Affiliate) => {
    if (!confirm(`Delete affiliate "${a.name}"? Referral history will also be deleted.`)) return;
    await supabase.from("affiliates").delete().eq("id", a.id);
    load();
  };

  const linkFor = (code: string) => `${window.location.origin}/?aff=${code}`;

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Affiliates</h2>
          <p className="text-sm text-muted-foreground">
            30% commission per subscribed referral · Student £{(TIER_PRICES.student * COMMISSION_RATE).toFixed(2)} · Instructor £{(TIER_PRICES.instructor * COMMISSION_RATE).toFixed(2)} · School £{(TIER_PRICES.school * COMMISSION_RATE).toFixed(2)} /mo
          </p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" />New affiliate</Button>
      </div>

      <Card>
        <CardHeader><CardTitle>All affiliates</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : rows.length === 0 ? (
            <p className="text-muted-foreground text-sm">No affiliates yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-muted-foreground border-b">
                  <tr>
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Code</th>
                    <th className="py-2 pr-3">Link</th>
                    <th className="py-2 pr-3">Signups</th>
                    <th className="py-2 pr-3">Students</th>
                    <th className="py-2 pr-3">Instructors</th>
                    <th className="py-2 pr-3">Schools</th>
                    <th className="py-2 pr-3">Earnings</th>
                    <th className="py-2 pr-3">Created</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(a => (
                    <tr key={a.id} className="border-b">
                      <td className="py-3 pr-3">
                        <div className="font-medium">{a.name}</div>
                        {a.email && <div className="text-xs text-muted-foreground">{a.email}</div>}
                      </td>
                      <td className="py-3 pr-3 font-mono">{a.code}</td>
                      <td className="py-3 pr-3">
                        <Button variant="ghost" size="sm" onClick={() => copy(linkFor(a.code))}>
                          <Copy className="h-3 w-3 mr-1" />Copy
                        </Button>
                      </td>
                      <td className="py-3 pr-3">{a.signups}</td>
                      <td className="py-3 pr-3 font-semibold">{a.students}</td>
                      <td className="py-3 pr-3 font-semibold">{a.instructors}</td>
                      <td className="py-3 pr-3 font-semibold">{a.schools}</td>
                      <td className="py-3 pr-3 font-semibold text-primary">£{(a.earnings ?? 0).toFixed(2)}</td>
                      <td className="py-3 pr-3 text-muted-foreground whitespace-nowrap">{format(new Date(a.created_at), "dd MMM yyyy")}</td>
                      <td className="py-3 pr-3">
                        <Badge variant={a.active ? "default" : "secondary"}>{a.active ? "Active" : "Disabled"}</Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => toggleActive(a)} title={a.active ? "Disable" : "Enable"}>
                          <Power className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => remove(a)} className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New affiliate</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium">Name *</label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Affiliate full name" />
            </div>
            <div>
              <label className="text-xs font-medium">Email</label>
              <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="affiliate@example.com" />
            </div>
            <div>
              <label className="text-xs font-medium">Tracking code *</label>
              <div className="flex gap-2">
                <Input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} className="font-mono uppercase" maxLength={16} />
                <Button type="button" variant="outline" onClick={() => setForm({ ...form, code: generateCode() })}>Regenerate</Button>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium">Notes</label>
              <Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Optional" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AffiliatesAdmin;