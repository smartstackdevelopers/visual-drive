import { useState, useEffect } from "react";
import {
  Target,
  TrendingUp,
  CheckCircle,
  Clock,
  Sparkles,
  Loader2,
  ChevronDown,
  ChevronUp,
  Award,
  AlertCircle,
  Calendar,
  BookOpen,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { aiApi, type LearningMilestoneRecord } from "@/lib/api-client";
import {
  UK_DRIVING_COMPETENCY_AREAS,
  COMPETENCY_STATUS_CONFIG,
  OFFICIAL_MILESTONES,
  type SkillAssessmentStatus,
} from "@/data/uk-driving-competencies";

interface LearningProgressTrackerProps {
  studentId?: string;
  readOnly?: boolean;
}

interface SkillData {
  skill_name: string;
  rating: number;
  status: SkillAssessmentStatus;
  competency_area?: string | null;
  evidence_notes?: string | null;
  last_assessed_at?: string;
}

const LearningProgressTracker = ({ studentId, readOnly = false }: LearningProgressTrackerProps) => {
  const { user } = useAuth();
  const targetUserId = studentId || user?.id;

  const [skills, setSkills] = useState<SkillData[]>([]);
  const [completedLessons, setCompletedLessons] = useState(0);
  const [upcomingLessons, setUpcomingLessons] = useState(0);
  const [milestones, setMilestones] = useState<LearningMilestoneRecord[]>([]);
  const [expandedCat, setExpandedCat] = useState<string | null>(null);

  // AI Learning Assistant state
  const [aiSummaryData, setAiSummaryData] = useState<any | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!targetUserId) return;

    const fetchData = async () => {
      try {
        const [{ data: skillData }, { data: bookingsData }, { data: milestoneData }] = await Promise.all([
          supabase.from("skill_progress").select("*").eq("student_id", targetUserId),
          supabase.from("bookings").select("id, status, booking_date").eq("student_id", targetUserId),
          supabase.from("learning_milestones").select("*").eq("student_id", targetUserId).order("achieved_at", { ascending: true }),
        ]);

        if (skillData) {
          const map: SkillData[] = skillData.map((s: any) => {
            let status: SkillAssessmentStatus = "not_started";
            if (s.status && COMPETENCY_STATUS_CONFIG[s.status as SkillAssessmentStatus]) {
              status = s.status as SkillAssessmentStatus;
            } else if (s.rating >= 4) {
              status = "competent";
            } else if (s.rating === 3) {
              status = "requires_further_practice";
            } else if (s.rating === 2) {
              status = "needs_improvement";
            } else if (s.rating === 1) {
              status = "learning";
            }

            return {
              skill_name: s.skill_name,
              rating: s.rating || 0,
              status,
              competency_area: s.competency_area,
              evidence_notes: s.evidence_notes || s.notes,
              last_assessed_at: s.last_assessed_at || s.updated_at,
            };
          });
          setSkills(map);
        }

        if (bookingsData) {
          const completed = bookingsData.filter((b: any) => b.status === "completed").length;
          const upcoming = bookingsData.filter((b: any) => b.status === "confirmed" || b.status === "pending").length;
          setCompletedLessons(completed);
          setUpcomingLessons(upcoming);
        }

        if (milestoneData) {
          setMilestones(milestoneData as LearningMilestoneRecord[]);
        }
      } catch (err) {
        console.error("Error loading learner progress tracker data:", err);
      }
    };

    fetchData();
  }, [targetUserId]);

  const handleGenerateAiSummary = async () => {
    if (!targetUserId) return;
    setAiLoading(true);
    try {
      const res = await aiApi.summarizeLearnerProgress(targetUserId);
      if (res.success && res.data) {
        setAiSummaryData(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch AI progress summary:", err);
    } finally {
      setAiLoading(false);
    }
  };

  // Calculations
  const skillMap = new Map(skills.map((s) => [s.skill_name, s]));
  const allSubSkills = UK_DRIVING_COMPETENCY_AREAS.flatMap((a) => a.subSkills);
  const totalSubSkills = allSubSkills.length;

  const competentSkills = skills.filter((s) => s.status === "competent");
  const practiceSkills = skills.filter((s) => s.status === "requires_further_practice");
  const needsImprovementSkills = skills.filter((s) => s.status === "needs_improvement");
  const learningSkills = skills.filter((s) => s.status === "learning");

  // DVSA Test Readiness formula:
  // - 50% based on competent skills coverage
  // - 30% based on total skills introduced / practiced
  // - 20% based on minimum recommended lessons completed (capped at 35 lessons)
  const competenceScore = (competentSkills.length / (totalSubSkills || 1)) * 50;
  const coverageScore = ((competentSkills.length + practiceSkills.length + learningSkills.length) / (totalSubSkills || 1)) * 30;
  const lessonScore = Math.min(completedLessons / 35, 1) * 20;
  const testReadiness = Math.min(Math.round(competenceScore + coverageScore + lessonScore), 100);

  return (
    <div className="space-y-4">
      {/* Hero Readiness Card */}
      <Card className="overflow-hidden border-border/50 bg-card rounded-2xl shadow-xs">
        <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
            {/* Circular Progress Gauge */}
            <div className="relative h-28 w-28 shrink-0">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="40" fill="none" strokeWidth="8" className="stroke-secondary" />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  strokeWidth="8"
                  strokeLinecap="round"
                  className="stroke-primary transition-all duration-1000"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - testReadiness / 100)}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-primary font-display">{testReadiness}%</span>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Test Ready</span>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="flex-1 min-w-0 text-center sm:text-left space-y-3">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg flex items-center justify-center sm:justify-start gap-2">
                  <Target className="h-5 w-5 text-primary" /> DVSA Driving Progress Overview
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Based on certified instructor assessments across official DVSA national competencies.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <div className="p-2.5 rounded-xl bg-secondary/40 border border-border/40 text-center">
                  <div className="text-base font-bold text-foreground">{completedLessons}</div>
                  <div className="text-[10px] text-muted-foreground">Lessons Completed</div>
                </div>
                <div className="p-2.5 rounded-xl bg-secondary/40 border border-border/40 text-center">
                  <div className="text-base font-bold text-foreground">{upcomingLessons}</div>
                  <div className="text-[10px] text-muted-foreground">Upcoming Booked</div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                  <div className="text-base font-bold text-emerald-600">{competentSkills.length}</div>
                  <div className="text-[10px] text-muted-foreground">Competent Skills</div>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                  <div className="text-base font-bold text-amber-600">{needsImprovementSkills.length}</div>
                  <div className="text-[10px] text-muted-foreground">Focus Areas</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* AI Learning Assistant Module */}
      <Card className="border-border/60 bg-gradient-to-br from-violet-500/5 via-primary/5 to-transparent rounded-2xl shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-foreground">AI Learning Tutor & Progress Advisor</h4>
                <p className="text-xs text-muted-foreground">
                  Synthesizes real lesson records to recommend personalized revision topics and practice drills.
                </p>
              </div>
            </div>

            <Button
              size="sm"
              variant="outline"
              className="rounded-xl h-8 px-3 text-xs border-primary/40 hover:bg-primary/10 text-primary font-semibold self-start sm:self-auto"
              onClick={handleGenerateAiSummary}
              disabled={aiLoading}
            >
              {aiLoading ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 mr-1.5" />}
              {aiSummaryData ? "Refresh AI Analysis" : "Generate Progress Insights"}
            </Button>
          </div>

          {aiSummaryData && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 pt-2">
              <div className="p-3.5 rounded-xl bg-background/80 border border-border/50 text-xs text-foreground leading-relaxed">
                {aiSummaryData.aiSummary}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Weak areas & drills */}
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1.5">
                  <span className="font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" /> Recommended Practice Drills
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-foreground/90 text-[11px]">
                    {aiSummaryData.recommendedPractice?.map((drill: string, i: number) => (
                      <li key={i}>{drill}</li>
                    ))}
                  </ul>
                </div>

                {/* Revision topics */}
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 space-y-1.5">
                  <span className="font-bold text-blue-800 dark:text-blue-400 flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4" /> Highway Code Theory Topics
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-foreground/90 text-[11px]">
                    {aiSummaryData.suggestedRevisionTopics?.map((topic: string, i: number) => (
                      <li key={i}>{topic}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="text-[10px] text-muted-foreground italic text-center">
                ⚠️ {aiSummaryData.disclaimer || "AI-generated suggestions for revision. Official test competency must be certified by an ADI."}
              </p>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Learning Milestones Timeline */}
      <Card className="border-border/50 bg-card rounded-2xl shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-border/40 pb-2.5">
            <h4 className="text-sm font-bold flex items-center gap-2">
              <Award className="h-4 w-4 text-primary" /> Certified Learning Milestones
            </h4>
            <span className="text-xs text-muted-foreground">
              {milestones.length} achieved
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-1">
            {OFFICIAL_MILESTONES.map((def) => {
              const achieved = milestones.find((m) => m.milestone_key === def.key);

              return (
                <div
                  key={def.key}
                  className={`p-3 rounded-xl border transition-all text-xs flex flex-col justify-between ${
                    achieved
                      ? "bg-primary/5 border-primary/20 shadow-xs"
                      : "bg-secondary/20 border-border/40 opacity-60"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-lg">{def.icon}</span>
                      {achieved ? (
                        <Badge variant="outline" className="text-[9px] h-4 px-1.5 bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                          Achieved
                        </Badge>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">Locked</span>
                      )}
                    </div>
                    <div className="font-semibold text-foreground text-xs leading-tight">{def.title}</div>
                    <p className="text-[10px] text-muted-foreground leading-normal">{def.description}</p>
                  </div>

                  {achieved && (
                    <div className="mt-2 pt-1 border-t border-border/30 text-[9px] text-muted-foreground">
                      Unlocked {new Date(achieved.achieved_at).toLocaleDateString("en-GB")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Accordion of 14 Driving Competency Areas */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-1">
          Detailed Competency Area Breakdown
        </h4>
        {UK_DRIVING_COMPETENCY_AREAS.map((cat) => {
          const catSkills = cat.subSkills.map((s) => ({ name: s, data: skillMap.get(s) }));
          const catCompetent = catSkills.filter((s) => s.data && s.data.status === "competent").length;
          const isExpanded = expandedCat === cat.id;
          const catPct = Math.round((catCompetent / (cat.subSkills.length || 1)) * 100);

          return (
            <Card key={cat.id} className="bg-card border-border/40 overflow-hidden hover:shadow-xs transition-all rounded-xl">
              <button
                type="button"
                onClick={() => setExpandedCat(isExpanded ? null : cat.id)}
                className="w-full text-left px-4 py-3 flex items-center justify-between hover:bg-secondary/20 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-lg shrink-0">{cat.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-foreground truncate">{cat.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {catCompetent}/{cat.subSkills.length} competent ({catPct}%)
                    </p>
                  </div>
                  <div className="w-24 hidden sm:block">
                    <Progress value={catPct} className="h-1.5" />
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground ml-2 shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground ml-2 shrink-0" />
                )}
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-3 space-y-1.5 border-t border-border/20 pt-2.5">
                      {catSkills.map(({ name, data }) => {
                        const statusKey: SkillAssessmentStatus = data?.status || "not_started";
                        const cfg = COMPETENCY_STATUS_CONFIG[statusKey];

                        return (
                          <div
                            key={name}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl px-3 py-2 border transition-all text-xs ${
                              statusKey === "competent"
                                ? "bg-emerald-500/5 border-emerald-500/20"
                                : statusKey === "not_started"
                                  ? "bg-secondary/20 border-border/20 text-muted-foreground"
                                  : "bg-secondary/40 border-border/30"
                            }`}
                          >
                            <span className="font-medium">{name}</span>
                            <Badge variant="outline" className={`text-[10px] h-5 px-1.5 font-medium self-start sm:self-auto ${cfg.badgeClass}`}>
                              {cfg.label}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default LearningProgressTracker;
