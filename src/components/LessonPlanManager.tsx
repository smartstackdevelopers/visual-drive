import { useState, useEffect } from "react";
import { Plus, Trash2, GraduationCap, Users, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Milestone {
  id: string;
  title: string;
  description: string;
}

interface LessonPlan {
  id: string;
  title: string;
  description: string | null;
  milestones: Milestone[];
  created_at: string;
}

interface Assignment {
  id: string;
  plan_id: string;
  student_id: string;
  progress: Record<string, boolean>;
  student_name?: string;
}

interface StudentInfo {
  userId: string;
  name: string;
}

const LessonPlanManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [plans, setPlans] = useState<LessonPlan[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [assignDialog, setAssignDialog] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState("");

  // Create form
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [milestones, setMilestones] = useState<Milestone[]>([
    { id: crypto.randomUUID(), title: "", description: "" },
  ]);

  useEffect(() => {
    if (!user) return;
    fetchPlans();
    fetchAssignments();
    fetchStudents();
  }, [user]);

  const fetchPlans = async () => {
    const { data } = await supabase
      .from("lesson_plans")
      .select("*")
      .eq("instructor_id", user!.id)
      .order("created_at", { ascending: false });
    setPlans(
      (data || []).map((p: any) => ({
        ...p,
        milestones: Array.isArray(p.milestones) ? p.milestones : [],
      }))
    );
  };

  const fetchAssignments = async () => {
    const { data } = await supabase
      .from("student_plan_assignments")
      .select("*")
      .eq("instructor_id", user!.id);

    if (data && data.length > 0) {
      const studentIds = [...new Set(data.map((a: any) => a.student_id))];
      const { data: profiles } = await supabase
        .from("profiles_safe")
        .select("user_id, full_name")
        .in("user_id", studentIds);
      const nameMap = new Map(profiles?.map((p) => [p.user_id, p.full_name]) || []);

      setAssignments(
        data.map((a: any) => ({
          ...a,
          progress: typeof a.progress === "object" ? a.progress : {},
          student_name: nameMap.get(a.student_id) || "Student",
        }))
      );
    } else {
      setAssignments([]);
    }
  };

  const fetchStudents = async () => {
    const { data } = await supabase
      .from("bookings")
      .select("student_id, student_name")
      .eq("instructor_id", user!.id);
    if (data) {
      const map = new Map<string, string>();
      data.forEach((b: any) => {
        if (!map.has(b.student_id)) map.set(b.student_id, b.student_name || "Student");
      });
      setStudents(Array.from(map.entries()).map(([userId, name]) => ({ userId, name })));
    }
  };

  const createPlan = async () => {
    if (!newTitle.trim()) return;
    const validMilestones = milestones.filter((m) => m.title.trim());
    const { error } = await supabase.from("lesson_plans").insert([{
      instructor_id: user!.id,
      title: newTitle.trim(),
      description: newDesc.trim() || null,
      milestones: validMilestones as any,
    }]);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Lesson plan created! 📋" });
      setShowCreate(false);
      setNewTitle("");
      setNewDesc("");
      setMilestones([{ id: crypto.randomUUID(), title: "", description: "" }]);
      fetchPlans();
    }
  };

  const deletePlan = async (id: string) => {
    await supabase.from("lesson_plans").delete().eq("id", id);
    toast({ title: "Plan deleted" });
    fetchPlans();
    fetchAssignments();
  };

  const assignPlan = async () => {
    if (!assignDialog || !selectedStudent) return;
    const { error } = await supabase.from("student_plan_assignments").insert({
      plan_id: assignDialog,
      student_id: selectedStudent,
      instructor_id: user!.id,
      progress: {},
    });
    if (error) {
      toast({
        title: error.code === "23505" ? "Already assigned" : "Error",
        description: error.code === "23505" ? "This student already has this plan." : error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Plan assigned to student! ✅" });
    }
    setAssignDialog(null);
    setSelectedStudent("");
    fetchAssignments();
  };

  const toggleMilestone = async (assignmentId: string, milestoneId: string, currentProgress: Record<string, boolean>) => {
    const updated = { ...currentProgress, [milestoneId]: !currentProgress[milestoneId] };
    await supabase
      .from("student_plan_assignments")
      .update({ progress: updated })
      .eq("id", assignmentId);
    fetchAssignments();
  };

  const addMilestoneField = () => {
    setMilestones([...milestones, { id: crypto.randomUUID(), title: "", description: "" }]);
  };

  const removeMilestoneField = (id: string) => {
    setMilestones(milestones.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-semibold text-lg flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" /> Lesson Plans
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Create curriculum templates and assign them to students</p>
        </div>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-1" /> New Plan
        </Button>
      </div>

      {/* Plans list */}
      {plans.length === 0 ? (
        <Card className="bg-card border-border/60 border-dashed">
          <CardContent className="py-10 text-center">
            <GraduationCap className="h-10 w-10 text-muted-foreground/25 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No lesson plans yet. Create one to get started.</p>
          </CardContent>
        </Card>
      ) : (
        plans.map((plan) => {
          const planAssignments = assignments.filter((a) => a.plan_id === plan.id);
          const isExpanded = expandedPlan === plan.id;
          return (
            <Card key={plan.id} className="bg-card border-border/60">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <button
                    className="flex items-start gap-2 text-left flex-1"
                    onClick={() => setExpandedPlan(isExpanded ? null : plan.id)}
                  >
                    {isExpanded ? <ChevronDown className="h-4 w-4 mt-1 text-primary" /> : <ChevronRight className="h-4 w-4 mt-1 text-muted-foreground" />}
                    <div>
                      <h4 className="font-medium text-sm">{plan.title}</h4>
                      {plan.description && <p className="text-xs text-muted-foreground mt-0.5">{plan.description}</p>}
                      <div className="flex gap-2 mt-1.5">
                        <Badge variant="secondary" className="text-[10px]">{plan.milestones.length} milestones</Badge>
                        <Badge variant="secondary" className="text-[10px]">
                          <Users className="h-3 w-3 mr-0.5" /> {planAssignments.length} assigned
                        </Badge>
                      </div>
                    </div>
                  </button>
                  <div className="flex gap-1.5 shrink-0">
                    <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setAssignDialog(plan.id)}>
                      <Users className="h-3 w-3 mr-1" /> Assign
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground hover:text-destructive" onClick={() => deletePlan(plan.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 pl-6 space-y-4">
                    {/* Milestones */}
                    <div className="space-y-2">
                      {plan.milestones.map((m, i) => (
                        <div key={m.id} className="flex items-start gap-2 text-sm">
                          <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-[10px] font-bold text-primary">{i + 1}</span>
                          </div>
                          <div>
                            <p className="font-medium text-sm">{m.title}</p>
                            {m.description && <p className="text-xs text-muted-foreground">{m.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Assignments with progress */}
                    {planAssignments.length > 0 && (
                      <div className="border-t border-border/40 pt-3 space-y-3">
                        <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Student Progress</h5>
                        {planAssignments.map((asn) => {
                          const completedCount = plan.milestones.filter((m) => asn.progress[m.id]).length;
                          return (
                            <div key={asn.id} className="rounded-lg border border-border/40 p-3">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-sm">{asn.student_name}</span>
                                <Badge variant="secondary" className="text-[10px]">{completedCount}/{plan.milestones.length}</Badge>
                              </div>
                              <div className="space-y-1.5">
                                {plan.milestones.map((m) => (
                                  <label key={m.id} className="flex items-center gap-2 cursor-pointer">
                                    <Checkbox
                                      checked={!!asn.progress[m.id]}
                                      onCheckedChange={() => toggleMilestone(asn.id, m.id, asn.progress)}
                                    />
                                    <span className={`text-xs ${asn.progress[m.id] ? "line-through text-muted-foreground" : ""}`}>
                                      {m.title}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })
      )}

      {/* Create dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">Create Lesson Plan</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Plan Title *</label>
              <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Beginner to Test Ready" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Description</label>
              <Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Brief overview of this plan..." rows={2} />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Milestones</label>
              <div className="space-y-3">
                {milestones.map((m, i) => (
                  <div key={m.id} className="flex gap-2">
                    <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                      <span className="text-[10px] font-bold text-primary">{i + 1}</span>
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <Input
                        placeholder="Milestone title"
                        value={m.title}
                        onChange={(e) => {
                          const updated = [...milestones];
                          updated[i] = { ...m, title: e.target.value };
                          setMilestones(updated);
                        }}
                      />
                      <Input
                        placeholder="Description (optional)"
                        value={m.description}
                        onChange={(e) => {
                          const updated = [...milestones];
                          updated[i] = { ...m, description: e.target.value };
                          setMilestones(updated);
                        }}
                        className="text-xs"
                      />
                    </div>
                    {milestones.length > 1 && (
                      <button onClick={() => removeMilestoneField(m.id)} className="text-muted-foreground hover:text-destructive mt-1">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={addMilestoneField} className="mt-2">
                <Plus className="h-3 w-3 mr-1" /> Add Milestone
              </Button>
            </div>
            <Button onClick={createPlan} className="w-full" disabled={!newTitle.trim()}>
              Create Plan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Assign dialog */}
      <Dialog open={!!assignDialog} onOpenChange={() => setAssignDialog(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Assign to Student</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger><SelectValue placeholder="Select a student" /></SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.userId} value={s.userId}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={assignPlan} className="w-full" disabled={!selectedStudent}>
              Assign Plan
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LessonPlanManager;
