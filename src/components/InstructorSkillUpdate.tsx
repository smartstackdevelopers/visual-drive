import { useState, useEffect } from "react";
import { CheckCircle, Circle, Star, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const ALL_SKILLS = [
  { category: "Basics", skills: ["Cockpit drill", "Moving off", "Stopping", "Steering", "Gear changing", "Use of mirrors"] },
  { category: "Junctions", skills: ["T-junctions", "Crossroads", "Roundabouts", "Traffic lights", "Pedestrian crossings"] },
  { category: "Manoeuvres", skills: ["Bay parking (forward)", "Bay parking (reverse)", "Parallel parking", "3-point turn", "Emergency stop", "Hill start"] },
  { category: "Road Skills", skills: ["Dual carriageways", "Overtaking", "Lane discipline", "Independent driving", "Motorway driving"] },
  { category: "Awareness", skills: ["Hazard perception", "Anticipation", "Speed management", "Weather conditions", "Night driving"] },
];

const RATING_LABELS = ["", "Introduced", "Developing", "Competent", "Proficient", "Test Ready"];
const RATING_COLORS = [
  "",
  "bg-destructive/15 text-destructive border-destructive/20",
  "bg-amber-500/15 text-amber-600 border-amber-500/20",
  "bg-blue-500/15 text-blue-600 border-blue-500/20",
  "bg-primary/15 text-primary border-primary/20",
  "bg-green-500/15 text-green-600 border-green-500/20",
];

interface InstructorSkillUpdateProps {
  studentId: string;
  instructorId: string;
}

const InstructorSkillUpdate = ({ studentId, instructorId }: InstructorSkillUpdateProps) => {
  const { toast } = useToast();
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [savedRatings, setSavedRatings] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("skill_progress")
        .select("skill_name, rating")
        .eq("student_id", studentId)
        .eq("instructor_id", instructorId);

      if (data) {
        const map: Record<string, number> = {};
        data.forEach((d: any) => { map[d.skill_name] = d.rating; });
        setRatings(map);
        setSavedRatings(map);
      }
    };
    load();
  }, [studentId, instructorId]);

  const setSkillRating = (skill: string, rating: number) => {
    setRatings(prev => ({ ...prev, [skill]: prev[skill] === rating ? 0 : rating }));
  };

  const hasChanges = JSON.stringify(ratings) !== JSON.stringify(savedRatings);

  const saveAll = async () => {
    setSaving(true);
    const upserts = Object.entries(ratings)
      .filter(([, r]) => r > 0)
      .map(([skill, rating]) => ({
        student_id: studentId,
        instructor_id: instructorId,
        skill_name: skill,
        rating,
        updated_at: new Date().toISOString(),
      }));

    // Delete skills rated 0
    const toDelete = Object.entries(ratings).filter(([, r]) => r === 0).map(([s]) => s);

    if (upserts.length > 0) {
      await supabase.from("skill_progress").upsert(upserts, { onConflict: "student_id,instructor_id,skill_name" });
    }
    if (toDelete.length > 0) {
      for (const skill of toDelete) {
        await supabase.from("skill_progress")
          .delete()
          .eq("student_id", studentId)
          .eq("instructor_id", instructorId)
          .eq("skill_name", skill);
      }
    }

    setSavedRatings({ ...ratings });
    setSaving(false);
    toast({ title: "Skills updated ✅", description: "Student's skill progress has been saved." });
  };

  const totalSkills = ALL_SKILLS.reduce((a, c) => a + c.skills.length, 0);
  const ratedCount = Object.values(ratings).filter(r => r > 0).length;
  const masteredCount = Object.values(ratings).filter(r => r >= 4).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <Star className="h-3.5 w-3.5 text-primary" /> Skill Assessment
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            {ratedCount}/{totalSkills} assessed · {masteredCount} proficient+
          </p>
        </div>
        {hasChanges && (
          <Button size="sm" className="rounded-lg h-8 text-xs" onClick={saveAll} disabled={saving}>
            {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
            Save
          </Button>
        )}
      </div>

      {/* Rating legend */}
      <div className="flex flex-wrap gap-1.5">
        {RATING_LABELS.slice(1).map((label, i) => (
          <Badge key={label} variant="outline" className={`text-[10px] ${RATING_COLORS[i + 1]}`}>
            {i + 1} = {label}
          </Badge>
        ))}
      </div>

      {ALL_SKILLS.map((cat) => (
        <div key={cat.category}>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">{cat.category}</p>
          <div className="space-y-1.5">
            {cat.skills.map((skill) => {
              const r = ratings[skill] || 0;
              return (
                <div key={skill} className="flex items-center gap-2 rounded-lg px-3 py-2 bg-secondary/30 border border-border/30">
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-medium">{skill}</span>
                    {r > 0 && (
                      <span className={`ml-2 text-[10px] font-medium ${RATING_COLORS[r].split(" ")[1]}`}>
                        {RATING_LABELS[r]}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <button
                        key={level}
                        onClick={() => setSkillRating(skill, level)}
                        className={`h-6 w-6 rounded-md text-[10px] font-bold transition-all ${
                          level <= r
                            ? level >= 4
                              ? "bg-primary text-primary-foreground"
                              : level >= 3
                                ? "bg-blue-500 text-white"
                                : level >= 2
                                  ? "bg-amber-500 text-white"
                                  : "bg-destructive text-white"
                            : "bg-secondary/60 text-muted-foreground hover:bg-secondary"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default InstructorSkillUpdate;
