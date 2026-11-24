import { useState, useEffect } from "react";
import { CheckCircle, Circle, Save, Loader2, Award, Shield, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  UK_DRIVING_COMPETENCY_AREAS,
  COMPETENCY_STATUS_CONFIG,
  type SkillAssessmentStatus,
} from "@/data/uk-driving-competencies";

interface InstructorSkillUpdateProps {
  studentId: string;
  instructorId: string;
}

interface SkillState {
  status: SkillAssessmentStatus;
  notes: string;
}

const InstructorSkillUpdate = ({ studentId, instructorId }: InstructorSkillUpdateProps) => {
  const { toast } = useToast();
  const [skillStates, setSkillStates] = useState<Record<string, SkillState>>({});
  const [initialStates, setInitialStates] = useState<Record<string, SkillState>>({});
  const [activeAreaId, setActiveAreaId] = useState<string>(UK_DRIVING_COMPETENCY_AREAS[0].id);
  const [editingNotesSkill, setEditingNotesSkill] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("skill_progress")
          .select("skill_name, rating, status, notes, evidence_notes")
          .eq("student_id", studentId)
          .eq("instructor_id", instructorId);

        if (!error && data) {
          const map: Record<string, SkillState> = {};
          data.forEach((d: any) => {
            let status: SkillAssessmentStatus = "not_started";
            if (d.status && COMPETENCY_STATUS_CONFIG[d.status as SkillAssessmentStatus]) {
              status = d.status as SkillAssessmentStatus;
            } else if (d.rating >= 4) {
              status = "competent";
            } else if (d.rating === 3) {
              status = "requires_further_practice";
            } else if (d.rating === 2) {
              status = "needs_improvement";
            } else if (d.rating === 1) {
              status = "learning";
            }

            map[d.skill_name] = {
              status,
              notes: d.evidence_notes || d.notes || "",
            };
          });
          setSkillStates(map);
          setInitialStates(map);
        }
      } catch (err) {
        console.error("Error loading instructor skill ratings:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [studentId, instructorId]);

  const setStatus = (skillName: string, status: SkillAssessmentStatus) => {
    setSkillStates((prev) => ({
      ...prev,
      [skillName]: {
        notes: prev[skillName]?.notes || "",
        status: prev[skillName]?.status === status ? "not_started" : status,
      },
    }));
  };

  const setNotes = (skillName: string, notes: string) => {
    setSkillStates((prev) => ({
      ...prev,
      [skillName]: {
        status: prev[skillName]?.status || "learning",
        notes,
      },
    }));
  };

  const hasChanges = JSON.stringify(skillStates) !== JSON.stringify(initialStates);

  const saveAll = async () => {
    setSaving(true);
    try {
      const upserts: any[] = [];
      const toDelete: string[] = [];

      // Find the area for each skill
      const skillToAreaMap: Record<string, string> = {};
      UK_DRIVING_COMPETENCY_AREAS.forEach((a) => {
        a.subSkills.forEach((s) => {
          skillToAreaMap[s] = a.id;
        });
      });

      Object.entries(skillStates).forEach(([skill, state]) => {
        if (state.status === "not_started" && !state.notes.trim()) {
          toDelete.push(skill);
        } else {
          const config = COMPETENCY_STATUS_CONFIG[state.status];
          upserts.push({
            student_id: studentId,
            instructor_id: instructorId,
            skill_name: skill,
            competency_area: skillToAreaMap[skill] || null,
            rating: config.ratingValue,
            status: state.status,
            evidence_notes: state.notes.trim() || null,
            notes: state.notes.trim() || null,
            last_assessed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }
      });

      if (upserts.length > 0) {
        const { error: upsertErr } = await supabase
          .from("skill_progress")
          .upsert(upserts, { onConflict: "student_id,instructor_id,skill_name" });
        if (upsertErr) throw upsertErr;
      }

      for (const skill of toDelete) {
        await supabase
          .from("skill_progress")
          .delete()
          .eq("student_id", studentId)
          .eq("instructor_id", instructorId)
          .eq("skill_name", skill);
      }

      setInitialStates({ ...skillStates });
      toast({
        title: "Skills Assessment Saved ✅",
        description: "Official driving competencies have been updated on student's record.",
      });
    } catch (err: any) {
      toast({
        title: "Save Failed",
        description: err.message || "Could not save skill progress.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const allSubSkills = UK_DRIVING_COMPETENCY_AREAS.flatMap((a) => a.subSkills);
  const totalCount = allSubSkills.length;
  const assessedCount = Object.values(skillStates).filter((s) => s.status !== "not_started").length;
  const competentCount = Object.values(skillStates).filter((s) => s.status === "competent").length;

  const currentArea = UK_DRIVING_COMPETENCY_AREAS.find((a) => a.id === activeAreaId) || UK_DRIVING_COMPETENCY_AREAS[0];

  return (
    <div className="space-y-4 rounded-2xl border border-border/50 bg-card p-4 sm:p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/40 pb-3">
        <div>
          <h4 className="text-sm font-bold flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            ADI Skills Assessment (DVSA National Standard)
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            {competentCount}/{totalCount} competencies marked Competent ({Math.round((competentCount / totalCount) * 100)}%)
          </p>
        </div>

        {hasChanges && (
          <Button
            size="sm"
            className="rounded-xl h-8 px-3 text-xs bg-primary text-primary-foreground font-semibold"
            onClick={saveAll}
            disabled={saving}
          >
            {saving ? <Loader2 className="h-3 w-3 mr-1.5 animate-spin" /> : <Save className="h-3 w-3 mr-1.5" />}
            Save Assessments
          </Button>
        )}
      </div>

      {/* Area Selector Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {UK_DRIVING_COMPETENCY_AREAS.map((area) => {
          const areaSkills = area.subSkills;
          const areaCompetent = areaSkills.filter((s) => skillStates[s]?.status === "competent").length;
          const isActive = area.id === activeAreaId;

          return (
            <button
              key={area.id}
              onClick={() => setActiveAreaId(area.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all border ${
                isActive
                  ? "bg-primary text-primary-foreground border-primary font-semibold shadow-xs"
                  : "bg-secondary/40 border-border/40 text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
              }`}
            >
              <span>{area.icon}</span>
              <span>{area.name.replace(/^\d+\.\s*/, "")}</span>
              <span className={`text-[10px] px-1 rounded-full ${isActive ? "bg-white/20" : "bg-secondary"}`}>
                {areaCompetent}/{areaSkills.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Area Details */}
      <div className="p-3 rounded-xl bg-secondary/20 border border-border/40 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{currentArea.icon}</span>
          <div>
            <h5 className="text-xs font-bold text-foreground">{currentArea.name}</h5>
            <p className="text-[11px] text-muted-foreground">{currentArea.description}</p>
          </div>
        </div>
        <Badge variant="outline" className="text-[10px] h-5 px-1.5 shrink-0">
          {currentArea.dvsaCode}
        </Badge>
      </div>

      {/* Subskills Assessment List */}
      <div className="space-y-3">
        {currentArea.subSkills.map((skillName) => {
          const current = skillStates[skillName] || { status: "not_started", notes: "" };
          const isNoteOpen = editingNotesSkill === skillName;

          return (
            <div
              key={skillName}
              className="p-3 rounded-xl border border-border/50 bg-background/50 space-y-2.5 transition-all hover:border-border"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-medium text-foreground">{skillName}</span>

                {/* 5 Status Buttons */}
                <div className="flex flex-wrap gap-1">
                  {(["not_started", "learning", "needs_improvement", "requires_further_practice", "competent"] as SkillAssessmentStatus[]).map(
                    (st) => {
                      const cfg = COMPETENCY_STATUS_CONFIG[st];
                      const isSelected = current.status === st;

                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatus(skillName, st)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-medium border transition-all ${
                            isSelected
                              ? `${cfg.badgeClass} ring-1 ring-primary/40 font-bold`
                              : "bg-secondary/40 text-muted-foreground border-transparent hover:bg-secondary/80"
                          }`}
                        >
                          {cfg.label}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Note toggle & inline editor */}
              <div className="pt-1">
                {isNoteOpen ? (
                  <div className="space-y-1.5">
                    <Textarea
                      placeholder="Add specific driving observation or evidence for this skill..."
                      value={current.notes}
                      onChange={(e) => setNotes(skillName, e.target.value)}
                      className="text-xs min-h-[60px] rounded-xl bg-secondary/30 border-border/50"
                    />
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 text-[11px] px-2"
                        onClick={() => setEditingNotesSkill(null)}
                      >
                        Done Note
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingNotesSkill(skillName)}
                    className="text-[11px] text-muted-foreground hover:text-primary flex items-center gap-1.5 transition-colors"
                  >
                    <FileText className="h-3 w-3" />
                    <span>{current.notes ? `Note: "${current.notes.slice(0, 40)}..."` : "Add assessment note..."}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InstructorSkillUpdate;
