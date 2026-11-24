import { useState, useEffect } from "react";
import { CheckCircle, Circle, AlertCircle, Clock, Award, Shield, Search, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  UK_DRIVING_COMPETENCY_AREAS,
  COMPETENCY_STATUS_CONFIG,
  type SkillAssessmentStatus,
} from "@/data/uk-driving-competencies";

interface SkillChecklistProps {
  studentId?: string;
  masteredSkills?: string[];
  readOnly?: boolean;
}

interface SkillRecord {
  skill_name: string;
  competency_area?: string | null;
  rating: number;
  status: SkillAssessmentStatus;
  notes?: string | null;
  evidence_notes?: string | null;
  last_assessed_at?: string;
}

const SkillChecklist = ({ studentId, masteredSkills = [], readOnly = true }: SkillChecklistProps) => {
  const { user } = useAuth();
  const targetUserId = studentId || user?.id;

  const [records, setRecords] = useState<Record<string, SkillRecord>>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAreaId, setSelectedAreaId] = useState<string>("all");

  useEffect(() => {
    if (!targetUserId) return;

    const loadSkills = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("skill_progress")
          .select("*")
          .eq("student_id", targetUserId);

        if (!error && data) {
          const map: Record<string, SkillRecord> = {};
          data.forEach((row: any) => {
            // Determine status
            let status: SkillAssessmentStatus = "not_started";
            if (row.status && COMPETENCY_STATUS_CONFIG[row.status as SkillAssessmentStatus]) {
              status = row.status as SkillAssessmentStatus;
            } else if (row.rating >= 4) {
              status = "competent";
            } else if (row.rating === 3) {
              status = "requires_further_practice";
            } else if (row.rating === 2) {
              status = "needs_improvement";
            } else if (row.rating === 1) {
              status = "learning";
            }

            map[row.skill_name] = {
              skill_name: row.skill_name,
              competency_area: row.competency_area,
              rating: row.rating || 0,
              status,
              notes: row.notes,
              evidence_notes: row.evidence_notes,
              last_assessed_at: row.last_assessed_at || row.updated_at,
            };
          });
          setRecords(map);
        }
      } catch (err) {
        console.error("Error loading skills:", err);
      } finally {
        setLoading(false);
      }
    };

    loadSkills();
  }, [targetUserId]);

  // Aggregate stats across all 14 competencies
  const allSubSkills = UK_DRIVING_COMPETENCY_AREAS.flatMap((area) =>
    area.subSkills.map((sub) => ({ ...area, subSkillName: sub }))
  );
  const totalSubSkills = allSubSkills.length;

  let competentCount = 0;
  let learningCount = 0;
  let needsImprovementCount = 0;
  let practiceCount = 0;

  allSubSkills.forEach(({ subSkillName }) => {
    const record = records[subSkillName];
    if (record) {
      if (record.status === "competent") competentCount++;
      else if (record.status === "learning") learningCount++;
      else if (record.status === "needs_improvement") needsImprovementCount++;
      else if (record.status === "requires_further_practice") practiceCount++;
    }
  });

  const percentCompetent = Math.round((competentCount / (totalSubSkills || 1)) * 100);

  // Filter competencies based on area and search query
  const filteredAreas = UK_DRIVING_COMPETENCY_AREAS.filter((area) => {
    if (selectedAreaId !== "all" && area.id !== selectedAreaId) return false;
    if (!searchQuery.trim()) return true;

    const q = searchQuery.toLowerCase();
    const areaMatches = area.name.toLowerCase().includes(q) || area.description.toLowerCase().includes(q);
    const subMatches = area.subSkills.some((s) => s.toLowerCase().includes(q));
    return areaMatches || subMatches;
  });

  return (
    <div className="space-y-4">
      {/* Top Header Summary Card */}
      <div className="rounded-2xl border border-border/60 bg-card p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              UK DVSA 14 Driving Competencies Checklist
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Assessed strictly by certified Approved Driving Instructors (ADI) according to official test standards.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-2xl font-black text-primary font-display">{percentCompetent}%</span>
            <div className="text-[11px] text-muted-foreground leading-tight">
              <div>Competent</div>
              <div className="font-semibold text-foreground">{competentCount}/{totalSubSkills} skills</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <Progress value={percentCompetent} className="h-2 rounded-full" />

        {/* Status Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
            <div>
              <div className="font-semibold text-emerald-700 dark:text-emerald-400">{competentCount}</div>
              <div className="text-[10px] text-muted-foreground">Competent</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
            <Clock className="h-4 w-4 text-indigo-600 shrink-0" />
            <div>
              <div className="font-semibold text-indigo-700 dark:text-indigo-400">{practiceCount}</div>
              <div className="text-[10px] text-muted-foreground">Needs Practice</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <Award className="h-4 w-4 text-blue-600 shrink-0" />
            <div>
              <div className="font-semibold text-blue-700 dark:text-blue-400">{learningCount}</div>
              <div className="text-[10px] text-muted-foreground">Learning</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
            <div>
              <div className="font-semibold text-amber-700 dark:text-amber-400">{needsImprovementCount}</div>
              <div className="text-[10px] text-muted-foreground">Needs Focus</div>
            </div>
          </div>
        </div>

        {/* Search & Area Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search driving skills or competencies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xl bg-secondary/40 border-border/50"
            />
          </div>
          <select
            value={selectedAreaId}
            onChange={(e) => setSelectedAreaId(e.target.value)}
            className="h-9 px-3 text-xs rounded-xl bg-secondary/40 border border-border/50 text-foreground focus:outline-none"
          >
            <option value="all">All 14 Competency Areas</option>
            {UK_DRIVING_COMPETENCY_AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Competency Areas Accordion / List */}
      <div className="space-y-3">
        {filteredAreas.map((area) => {
          const areaSubSkills = area.subSkills;
          const areaCompetent = areaSubSkills.filter((s) => records[s]?.status === "competent").length;
          const areaPct = Math.round((areaCompetent / (areaSubSkills.length || 1)) * 100);

          return (
            <div
              key={area.id}
              className="rounded-2xl border border-border/50 bg-card overflow-hidden shadow-xs transition-all"
            >
              <div className="p-3.5 sm:p-4 bg-secondary/15 flex items-center justify-between gap-3 border-b border-border/40">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xl shrink-0">{area.icon}</span>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-foreground truncate">{area.name}</h4>
                    <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">{area.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-bold text-primary">{areaCompetent}/{areaSubSkills.length}</span>
                  <Badge variant="outline" className="text-[9px] h-5 px-1.5 hidden sm:inline-flex">
                    {area.dvsaCode}
                  </Badge>
                </div>
              </div>

              {/* Sub-skills grid */}
              <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                {areaSubSkills.map((subSkill) => {
                  const rec = records[subSkill];
                  const statusKey: SkillAssessmentStatus = rec?.status || "not_started";
                  const statusCfg = COMPETENCY_STATUS_CONFIG[statusKey];

                  return (
                    <div
                      key={subSkill}
                      className={`flex flex-col p-2.5 rounded-xl border transition-all text-xs ${
                        statusKey === "competent"
                          ? "bg-emerald-500/5 border-emerald-500/20"
                          : statusKey === "requires_further_practice"
                            ? "bg-indigo-500/5 border-indigo-500/20"
                            : statusKey === "needs_improvement"
                              ? "bg-amber-500/5 border-amber-500/20"
                              : statusKey === "learning"
                                ? "bg-blue-500/5 border-blue-500/20"
                                : "bg-secondary/30 border-border/40 text-muted-foreground"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {statusKey === "competent" ? (
                            <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Circle className="h-4 w-4 text-muted-foreground/60 shrink-0" />
                          )}
                          <span className={`font-medium truncate ${statusKey === "competent" ? "text-foreground" : ""}`}>
                            {subSkill}
                          </span>
                        </div>
                        <Badge variant="outline" className={`text-[10px] h-5 px-1.5 font-medium shrink-0 ${statusCfg.badgeClass}`}>
                          {statusCfg.label}
                        </Badge>
                      </div>

                      {/* Instructor notes / evidence if present */}
                      {(rec?.evidence_notes || rec?.notes) && (
                        <div className="mt-2 pt-1.5 border-t border-border/30 text-[11px] text-muted-foreground/90 italic">
                          " {rec.evidence_notes || rec.notes} "
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SkillChecklist;
