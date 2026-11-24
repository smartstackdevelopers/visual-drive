import { useState, useEffect } from "react";
import { Target, TrendingUp, CheckCircle, Star, ChevronDown, ChevronUp, Award, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

const ALL_SKILLS = [
  { category: "Basics", icon: "🚗", skills: ["Cockpit drill", "Moving off", "Stopping", "Steering", "Gear changing", "Use of mirrors"] },
  { category: "Junctions", icon: "🔀", skills: ["T-junctions", "Crossroads", "Roundabouts", "Traffic lights", "Pedestrian crossings"] },
  { category: "Manoeuvres", icon: "🅿️", skills: ["Bay parking (forward)", "Bay parking (reverse)", "Parallel parking", "3-point turn", "Emergency stop", "Hill start"] },
  { category: "Road Skills", icon: "🛣️", skills: ["Dual carriageways", "Overtaking", "Lane discipline", "Independent driving", "Motorway driving"] },
  { category: "Awareness", icon: "👁️", skills: ["Hazard perception", "Anticipation", "Speed management", "Weather conditions", "Night driving"] },
];

const RATING_LABELS = ["", "Introduced", "Developing", "Competent", "Proficient", "Test Ready"];
const RATING_COLORS_BG = [
  "",
  "bg-red-500/10 border-red-500/20",
  "bg-amber-500/10 border-amber-500/20",
  "bg-blue-500/10 border-blue-500/20",
  "bg-primary/10 border-primary/20",
  "bg-emerald-500/10 border-emerald-500/20",
];
const RATING_COLORS_TEXT = ["", "text-red-500", "text-amber-600", "text-blue-600", "text-primary", "text-emerald-600"];
const RATING_BAR_COLORS = ["", "bg-red-500", "bg-amber-500", "bg-blue-500", "bg-primary", "bg-emerald-500"];

interface SkillData {
  skill_name: string;
  rating: number;
  instructor_name?: string;
}

const LearningProgressTracker = () => {
  const { user } = useAuth();
  const [skills, setSkills] = useState<SkillData[]>([]);
  const [completedLessons, setCompletedLessons] = useState(0);
  const [expandedCat, setExpandedCat] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const [{ data: skillData }, { count }] = await Promise.all([
        supabase.from("skill_progress").select("skill_name, rating, instructor_id").eq("student_id", user.id),
        supabase.from("bookings").select("id", { count: "exact", head: true }).eq("student_id", user.id).eq("status", "completed"),
      ]);
      if (skillData && skillData.length > 0) {
        const instructorIds = [...new Set(skillData.map((s: any) => s.instructor_id))];
        const { data: profiles } = await supabase.from("profiles_safe").select("user_id, full_name").in("user_id", instructorIds);
        const nameMap = new Map(profiles?.map(p => [p.user_id, p.full_name]) || []);
        const bestRatings = new Map<string, SkillData>();
        skillData.forEach((s: any) => {
          const existing = bestRatings.get(s.skill_name);
          if (!existing || s.rating > existing.rating) {
            bestRatings.set(s.skill_name, { skill_name: s.skill_name, rating: s.rating, instructor_name: nameMap.get(s.instructor_id) || "Instructor" });
          }
        });
        setSkills(Array.from(bestRatings.values()));
      }
      setCompletedLessons(count || 0);
    };
    fetchData();
  }, [user]);

  const skillMap = new Map(skills.map(s => [s.skill_name, s]));
  const totalSkills = ALL_SKILLS.reduce((a, c) => a + c.skills.length, 0);
  const ratedSkills = skills.filter(s => s.rating > 0);
  const proficientSkills = skills.filter(s => s.rating >= 4);
  const testReadySkills = skills.filter(s => s.rating >= 5);
  const avgRating = ratedSkills.length > 0 ? ratedSkills.reduce((sum, s) => sum + s.rating, 0) / ratedSkills.length : 0;

  const coverageScore = (ratedSkills.length / totalSkills) * 30;
  const proficiencyScore = (proficientSkills.length / totalSkills) * 50;
  const lessonScore = Math.min(completedLessons / 30, 1) * 20;
  const testReadiness = Math.round(coverageScore + proficiencyScore + lessonScore);

  return (
    <div className="space-y-4">
      {/* Hero readiness card */}
      <Card className="overflow-hidden border-border/40">
        <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5 sm:p-6">
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Circular progress */}
            <div className="relative h-24 w-24 shrink-0">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="40" fill="none" strokeWidth="7" className="stroke-secondary" />
                <circle cx="48" cy="48" r="40" fill="none" strokeWidth="7" strokeLinecap="round"
                  className="stroke-primary transition-all duration-1000"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - testReadiness / 100)}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-primary">{testReadiness}%</span>
                <span className="text-[9px] font-medium text-muted-foreground">Ready</span>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-display font-bold text-base mb-1 flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" /> Test Readiness
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                {ratedSkills.length === 0
                  ? "Your instructor will assess your skills after lessons"
                  : `${testReadySkills.length} test ready · ${proficientSkills.length} proficient · ${ratedSkills.length}/${totalSkills} assessed`
                }
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: Zap, label: "Avg Rating", value: avgRating.toFixed(1), color: "text-amber-500" },
                  { icon: Award, label: "Proficient", value: `${proficientSkills.length}/${totalSkills}`, color: "text-primary" },
                  { icon: CheckCircle, label: "Lessons", value: completedLessons, color: "text-emerald-500" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <stat.icon className={`h-4 w-4 ${stat.color} mx-auto mb-0.5 opacity-70`} />
                    <p className="text-sm font-bold leading-none">{stat.value}</p>
                    <p className="text-[9px] text-muted-foreground mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Skill categories */}
      <div className="space-y-2">
        {ALL_SKILLS.map((cat) => {
          const catSkills = cat.skills.map(s => ({ name: s, data: skillMap.get(s) }));
          const catRated = catSkills.filter(s => s.data && s.data.rating > 0).length;
          const catProficient = catSkills.filter(s => s.data && s.data.rating >= 4).length;
          const isExpanded = expandedCat === cat.category;
          const catAvg = catRated > 0 ? catSkills.reduce((sum, s) => sum + (s.data?.rating || 0), 0) / cat.skills.length : 0;

          return (
            <Card key={cat.category} className="bg-card border-border/40 overflow-hidden hover:shadow-sm transition-all">
              <button
                onClick={() => setExpandedCat(isExpanded ? null : cat.category)}
                className="w-full text-left px-4 py-3.5 flex items-center justify-between hover:bg-secondary/20 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-lg">{cat.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">{cat.category}</p>
                    <p className="text-[10px] text-muted-foreground">{catProficient}/{cat.skills.length} proficient · {catRated} assessed</p>
                  </div>
                  <div className="w-24 hidden sm:block">
                    <div className="flex items-center gap-2">
                      <Progress value={(catAvg / 5) * 100} className="h-2 flex-1" />
                      <span className="text-[10px] font-semibold text-muted-foreground w-7 text-right">{Math.round((catAvg / 5) * 100)}%</span>
                    </div>
                  </div>
                </div>
                {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground ml-2 shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground ml-2 shrink-0" />}
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-3 space-y-1.5 border-t border-border/20 pt-2.5">
                      {catSkills.map(({ name, data }) => {
                        const r = data?.rating || 0;
                        return (
                          <div key={name} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border transition-all ${r > 0 ? RATING_COLORS_BG[r] : "bg-secondary/20 border-border/15"}`}>
                            <div className="flex-1 min-w-0">
                              <span className="text-xs font-medium">{name}</span>
                            </div>
                            {r > 0 ? (
                              <div className="flex items-center gap-2">
                                <div className="flex gap-0.5">
                                  {[1, 2, 3, 4, 5].map(level => (
                                    <div key={level} className={`h-2 w-4 rounded-full transition-all ${level <= r ? RATING_BAR_COLORS[r] : "bg-secondary/60"}`} />
                                  ))}
                                </div>
                                <span className={`text-[10px] font-semibold ${RATING_COLORS_TEXT[r]} min-w-[55px] text-right`}>{RATING_LABELS[r]}</span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-muted-foreground/40 italic">Not assessed</span>
                            )}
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
