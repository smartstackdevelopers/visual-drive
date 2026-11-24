import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Building2, Users, Plus, Mail, Trash2, CheckCircle, XCircle, BarChart3 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface School {
  id: string;
  owner_id: string;
  name: string;
  logo_url: string | null;
  brand_color: string;
  description: string | null;
  website: string | null;
  phone: string | null;
  created_at: string;
}

interface SchoolInstructor {
  id: string;
  school_id: string;
  instructor_id: string;
  status: string;
  joined_at: string;
  profile?: { full_name: string; hourly_rate: number | null; location: string | null };
}

const SchoolManagement = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [school, setSchool] = useState<School | null>(null);
  const [instructors, setInstructors] = useState<SchoolInstructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    website: "",
    phone: "",
    brand_color: "#6366f1",
  });

  useEffect(() => {
    if (user) fetchSchool();
  }, [user]);

  const fetchSchool = async () => {
    if (!user) return;
    setLoading(true);

    const { data: schools } = await supabase
      .from("driving_schools")
      .select("*")
      .eq("owner_id", user.id)
      .limit(1);

    if (schools && schools.length > 0) {
      const s = schools[0] as School;
      setSchool(s);

      // Fetch instructors in this school
      const { data: members } = await supabase
        .from("school_instructors")
        .select("*")
        .eq("school_id", s.id)
        .order("joined_at", { ascending: false });

      if (members) {
        // Fetch profiles for each instructor
        const ids = members.map((m: any) => m.instructor_id);
        const { data: profiles } = await supabase
          .from("profiles_public")
          .select("user_id, full_name, hourly_rate, location")
          .in("user_id", ids);

        const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p]));
        setInstructors(members.map((m: any) => ({
          ...m,
          profile: profileMap.get(m.instructor_id),
        })));
      }
    }
    setLoading(false);
  };

  const handleCreateSchool = async () => {
    if (!user || !form.name) return;
    const { error } = await supabase.from("driving_schools").insert({
      owner_id: user.id,
      name: form.name,
      description: form.description || null,
      website: form.website || null,
      phone: form.phone || null,
      brand_color: form.brand_color,
    });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "School created!" });
    setCreateDialogOpen(false);
    fetchSchool();
  };

  const handleRemoveInstructor = async (id: string) => {
    const { error } = await supabase.from("school_instructors").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Instructor removed" });
    fetchSchool();
  };

  if (loading) return null;

  if (!school) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" /> Multi-Car School Management
          </h3>
        </div>

        <Card className="border-dashed">
          <CardContent className="py-10 text-center space-y-3">
            <Building2 className="h-10 w-10 text-muted-foreground/25 mx-auto" />
            <p className="text-sm text-muted-foreground">You haven't set up a driving school yet.</p>
            <p className="text-xs text-muted-foreground">Create a school to manage multiple instructors, track performance, and grow your business.</p>
            <Button size="sm" className="h-9 text-xs" onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-3 w-3 mr-1" /> Create Driving School
            </Button>
          </CardContent>
        </Card>

        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base">Create Driving School</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">School Name *</label>
                <Input
                  placeholder="e.g. Smith's School of Motoring"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="h-9 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Description</label>
                <Textarea
                  placeholder="Tell students about your school..."
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="mt-1 text-sm"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Website</label>
                  <Input
                    placeholder="https://..."
                    value={form.website}
                    onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                    className="h-9 text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Phone</label>
                  <Input
                    placeholder="07..."
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className="h-9 text-sm mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Brand Colour</label>
                <div className="flex gap-2 mt-1">
                  <input type="color" value={form.brand_color} onChange={e => setForm(f => ({ ...f, brand_color: e.target.value }))} className="h-9 w-12 rounded border" />
                  <Input value={form.brand_color} onChange={e => setForm(f => ({ ...f, brand_color: e.target.value }))} className="h-9 text-sm font-mono" />
                </div>
              </div>
              <Button className="w-full h-9 text-sm" onClick={handleCreateSchool} disabled={!form.name}>
                Create School
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" /> {school.name}
        </h3>
        <Badge variant="secondary" className="text-[9px]">{instructors.length} instructors</Badge>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="border-border/50"><CardContent className="p-3 text-center">
          <p className="text-[10px] text-muted-foreground">Instructors</p>
          <p className="text-xl font-bold">{instructors.filter(i => i.status === "active").length}</p>
        </CardContent></Card>
        <Card className="border-border/50"><CardContent className="p-3 text-center">
          <p className="text-[10px] text-muted-foreground">Pending</p>
          <p className="text-xl font-bold text-amber-500">{instructors.filter(i => i.status === "pending").length}</p>
        </CardContent></Card>
        <Card className="border-border/50"><CardContent className="p-3 text-center">
          <p className="text-[10px] text-muted-foreground">Total</p>
          <p className="text-xl font-bold">{instructors.length}</p>
        </CardContent></Card>
      </div>

      <Button size="sm" className="h-8 text-xs" onClick={() => setInviteDialogOpen(true)}>
        <Plus className="h-3 w-3 mr-1" /> Add Instructor
      </Button>

      {instructors.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <Users className="h-8 w-8 text-muted-foreground/25 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No instructors yet. Add your first instructor to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {instructors.map(inst => (
            <Card key={inst.id} className="border-border/50">
              <CardContent className="py-3 px-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{inst.profile?.full_name || "Instructor"}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {inst.profile?.location || "No location"} · {inst.profile?.hourly_rate ? `£${inst.profile.hourly_rate}/h` : "No rate set"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={inst.status === "active" ? "default" : "secondary"} className="text-[9px]">
                    {inst.status}
                  </Badge>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => handleRemoveInstructor(inst.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Add Instructor</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Enter the instructor's email to send them an invitation to join your school.
              They must already have a Visual Drive instructor account.
            </p>
            <Input
              type="email"
              placeholder="instructor@email.com"
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              className="h-9 text-sm"
            />
            <Button className="w-full h-9 text-sm" disabled={!inviteEmail}>
              <Mail className="h-3 w-3 mr-1" /> Send Invitation
            </Button>
            <p className="text-[10px] text-muted-foreground text-center">
              Instructor invitation system coming soon. For now, contact support to add instructors.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SchoolManagement;
