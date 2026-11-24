import { useState, useEffect } from "react";
import { CheckCircle, Circle, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const ALL_SKILLS = [
  { category: "Basics", skills: ["Cockpit drill", "Moving off", "Stopping", "Steering", "Gear changing", "Use of mirrors"] },
  { category: "Junctions", skills: ["T-junctions", "Crossroads", "Roundabouts", "Traffic lights", "Pedestrian crossings"] },
  { category: "Manoeuvres", skills: ["Bay parking (forward)", "Bay parking (reverse)", "Parallel parking", "3-point turn", "Emergency stop", "Hill start"] },
  { category: "Road Skills", skills: ["Dual carriageways", "Overtaking", "Lane discipline", "Independent driving", "Motorway driving"] },
  { category: "Awareness", skills: ["Hazard perception", "Anticipation", "Speed management", "Weather conditions", "Night driving"] },
];

const RATING_LABELS = ["", "Introduced", "Developing", "Competent", "Proficient", "Test Ready"];

interface SkillChecklistProps {
  masteredSkills: string[];
}

const SkillChecklist = ({ masteredSkills }: SkillChecklistProps) => {
  const { user } = useAuth();
  const [instructorRatings, setInstructorRatings] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase
        .from("skill_progress")
        .select("skill_name, rating")
        .eq("student_id", user.id);
      if (data) {
        const best: Record<string, number> = {};
        data.forEach((d: any) => {
          if (!best[d.skill_name] || d.rating > best[d.skill_name]) {
            best[d.skill_name] = d.rating;
          }
        });
        setInstructorRatings(best);
      }
    };
    load();
  }, [user]);

  const masteredSet = new Set(masteredSkills.map((s) => s.toLowerCase()));
  const totalSkills = ALL_SKILLS.reduce((acc, cat) => acc + cat.skills.length, 0);
  const assessedCount = Object.keys(instructorRatings).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Skill Checklist</h3>
        <span className="text-xs text-muted-foreground">
          {assessedCount}/{totalSkills} assessed
        </span>
      </div>
      {ALL_SKILLS.map((cat) => (
        <div key={cat.category}>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">{cat.category}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {cat.skills.map((skill) => {
              const rating = instructorRatings[skill] || 0;
              const selfMastered = masteredSet.has(skill.toLowerCase());
              const isAssessed = rating > 0;

              return (
                <div
                  key={skill}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs border ${
                    rating >= 4
                      ? "bg-primary/10 text-primary border-primary/20"
                      : rating >= 3
                        ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                        : rating >= 2
                          ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                          : rating === 1
                            ? "bg-destructive/10 text-destructive border-destructive/20"
                            : selfMastered
                              ? "bg-primary/5 text-primary border-primary/10"
                              : "bg-secondary/50 text-muted-foreground border-transparent"
                  }`}
                >
                  {isAssessed || selfMastered ? (
                    <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="flex-1">{skill}</span>
                  {isAssessed && (
                    <span className="text-[10px] font-medium opacity-80">{RATING_LABELS[rating]}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SkillChecklist;
