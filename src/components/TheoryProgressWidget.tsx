import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Brain, Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { THEORY_TOPICS } from "@/data/theory-questions";
import { useTheoryProgress } from "@/hooks/useTheoryProgress";

const TheoryProgressWidget = () => {
  const navigate = useNavigate();
  const { progress, loading } = useTheoryProgress();

  const stats = useMemo(() => {
    let totalAttempted = 0;
    let totalCorrect = 0;
    let topicsMastered = 0;

    THEORY_TOPICS.forEach((t) => {
      const tp = progress.topics?.[t];
      if (tp && tp.attempted > 0) {
        totalAttempted += tp.attempted;
        totalCorrect += tp.correct;
        if (tp.bestScore >= 85) topicsMastered++;
      }
    });

    return {
      accuracy: totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0,
      topicsMastered,
      overallProgress: Math.round((topicsMastered / THEORY_TOPICS.length) * 100),
      totalAttempted,
    };
  }, [progress]);

  const streak = progress.streak?.count || 0;

  if (loading) return null;

  return (
    <Card className="h-full rounded-2xl border border-border/60 bg-card p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
            <Brain className="h-5 w-5" />
          </div>
          <Badge variant="secondary" className="text-[10px]">
            {stats.topicsMastered}/{THEORY_TOPICS.length} Mastered
          </Badge>
        </div>

        {/* Title & Description */}
        <h3 className="font-display text-base font-bold text-foreground">Highway Code & Theory Progress</h3>
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
          Practice 14 DVSA syllabus topics and simulated hazard perception test clips.
        </p>

        {/* Middle Stats Container */}
        <div className="mt-4 p-3.5 rounded-xl bg-secondary/50 border border-border/40">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-base font-bold text-foreground">{stats.accuracy}%</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Accuracy</p>
            </div>
            <div className="border-x border-border/50 px-1">
              <p className="text-base font-bold text-primary">{stats.topicsMastered}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Topics</p>
            </div>
            <div>
              <p className="text-base font-bold text-orange-500 flex items-center justify-center gap-0.5">
                <Flame className="h-3.5 w-3.5" /> {streak}d
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Streak</p>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
              <span>Overall DVSA Mastery</span>
              <span className="font-semibold text-foreground">{stats.overallProgress}%</span>
            </div>
            <Progress value={stats.overallProgress} className="h-1.5" />
          </div>
        </div>
      </div>

      {/* Footer Action Button */}
      <Button
        size="sm"
        className="mt-4 rounded-xl text-xs w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-sm"
        onClick={() => navigate("/quiz")}
      >
        <Brain className="h-3.5 w-3.5 mr-1.5" /> Start Theory Practice
      </Button>
    </Card>
  );
};

export default TheoryProgressWidget;
