import { useMemo } from "react";
import { motion } from "framer-motion";
import { Shield, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { THEORY_TOPICS } from "@/data/theory-questions";
import type { TheoryProgress } from "@/hooks/useTheoryProgress";

interface ExamReadinessScoreProps {
  progress: TheoryProgress;
}

const ExamReadinessScore = ({ progress }: ExamReadinessScoreProps) => {
  const { readiness, factors, weakTopics } = useMemo(() => {
    let topicMasteryScore = 0;
    let topicsAttempted = 0;
    const weak: string[] = [];

    THEORY_TOPICS.forEach(t => {
      const tp = progress.topics[t];
      if (tp && tp.attempted > 0) {
        topicsAttempted++;
        const topicScore = Math.min(tp.bestScore, 100);
        topicMasteryScore += topicScore;
        if (tp.bestScore < 70) weak.push(t);
      }
    });

    // Factor 1: Topic mastery (40% weight)
    const avgTopicScore = topicsAttempted > 0 ? topicMasteryScore / THEORY_TOPICS.length : 0;
    const topicFactor = Math.min(avgTopicScore, 100);

    // Factor 2: Mock test performance (30% weight)
    const mockFactor = progress.mock.bestScore;

    // Factor 3: Coverage - how many topics attempted (15% weight)
    const coverageFactor = Math.round((topicsAttempted / THEORY_TOPICS.length) * 100);

    // Factor 4: Consistency - streak & recent activity (15% weight)
    const streakBonus = Math.min((progress.streak?.count || 0) * 10, 100);
    const consistencyFactor = streakBonus;

    const readiness = Math.round(
      topicFactor * 0.4 +
      mockFactor * 0.3 +
      coverageFactor * 0.15 +
      consistencyFactor * 0.15
    );

    return {
      readiness: Math.min(readiness, 100),
      factors: [
        { label: "Topic Mastery", value: Math.round(topicFactor), weight: "40%" },
        { label: "Mock Tests", value: Math.round(mockFactor), weight: "30%" },
        { label: "Topic Coverage", value: coverageFactor, weight: "15%" },
        { label: "Consistency", value: consistencyFactor, weight: "15%" },
      ],
      weakTopics: weak,
    };
  }, [progress]);

  const getReadinessLabel = (score: number) => {
    if (score >= 85) return { label: "Test Ready! 🎉", color: "text-primary" };
    if (score >= 70) return { label: "Almost There", color: "text-primary" };
    if (score >= 50) return { label: "Getting There", color: "text-amber-500" };
    return { label: "Keep Practising", color: "text-destructive" };
  };

  const { label, color } = getReadinessLabel(readiness);

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">Exam Readiness</p>
            <p className={`text-2xl font-display font-bold ${color}`}>{readiness}%</p>
          </div>
          <p className={`text-sm font-semibold ${color}`}>{label}</p>
        </div>

        <Progress value={readiness} className="h-2.5" />

        <div className="grid grid-cols-2 gap-2">
          {factors.map(f => (
            <div key={f.label} className="rounded-lg bg-secondary/50 p-2.5 text-center">
              <p className="text-xs text-muted-foreground">{f.label}</p>
              <p className="text-sm font-bold font-display">{f.value}%</p>
              <p className="text-[10px] text-muted-foreground">{f.weight} weight</p>
            </div>
          ))}
        </div>

        {weakTopics.length > 0 && (
          <div className="rounded-lg bg-destructive/5 border border-destructive/20 p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
              <p className="text-xs font-semibold text-destructive">Focus Areas</p>
            </div>
            <p className="text-xs text-muted-foreground">{weakTopics.join(", ")}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ExamReadinessScore;
