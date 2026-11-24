import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Brain, Target, TrendingUp, AlertTriangle, ChevronRight, Flame } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { THEORY_TOPICS, TOPIC_ICONS } from "@/data/theory-questions";
import { useTheoryProgress } from "@/hooks/useTheoryProgress";

const TheoryProgressWidget = () => {
  const navigate = useNavigate();
  const { progress, loading } = useTheoryProgress();

  const stats = useMemo(() => {
    let totalAttempted = 0;
    let totalCorrect = 0;
    let topicsMastered = 0;
    const weakTopics: string[] = [];

    THEORY_TOPICS.forEach((t) => {
      const tp = progress.topics[t];
      if (tp && tp.attempted > 0) {
        totalAttempted += tp.attempted;
        totalCorrect += tp.correct;
        if (tp.bestScore >= 85) topicsMastered++;
        else if (tp.bestScore < 70) weakTopics.push(t);
      }
    });

    return {
      accuracy: totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0,
      topicsMastered,
      overallProgress: Math.round((topicsMastered / THEORY_TOPICS.length) * 100),
      weakTopics: weakTopics.slice(0, 3),
      totalAttempted,
    };
  }, [progress]);

  const streak = progress.streak?.count || 0;

  if (loading) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-sm flex items-center gap-2">
          <Brain className="h-4 w-4 text-primary" /> Theory Progress
        </h3>
        <button
          onClick={() => navigate("/quiz")}
          className="text-xs text-primary font-medium flex items-center gap-1 hover:underline"
        >
          Go to Theory Centre <ChevronRight className="h-3 w-3" />
        </button>
      </div>

      {stats.totalAttempted === 0 ? (
        <Card>
          <CardContent className="p-5 text-center space-y-3">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
              <Brain className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">Start Your Theory Practice</p>
              <p className="text-xs text-muted-foreground mt-1">
                Practice {THEORY_TOPICS.length} DVSA topics and take mock tests to get test-ready.
              </p>
            </div>
            <Button size="sm" onClick={() => navigate("/quiz")}>
              Start Practising
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Card>
              <CardContent className="p-3 text-center">
                <Target className="h-4 w-4 text-primary mx-auto mb-1" />
                <p className="text-lg font-bold">{stats.accuracy}%</p>
                <p className="text-[10px] text-muted-foreground">Accuracy</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <TrendingUp className="h-4 w-4 text-primary mx-auto mb-1" />
                <p className="text-lg font-bold">{stats.topicsMastered}/{THEORY_TOPICS.length}</p>
                <p className="text-[10px] text-muted-foreground">Mastered</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <Flame className="h-4 w-4 text-orange-500 mx-auto mb-1" />
                <p className="text-lg font-bold">{streak}</p>
                <p className="text-[10px] text-muted-foreground">Day Streak</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-semibold">Overall Mastery</p>
                <span className="text-xs font-bold text-primary">{stats.overallProgress}%</span>
              </div>
              <Progress value={stats.overallProgress} className="h-2" />
            </CardContent>
          </Card>

          {stats.weakTopics.length > 0 && (
            <Card className="border-orange-500/30 bg-orange-500/5">
              <CardContent className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-orange-500" />
                  <p className="text-xs font-semibold">Topics to Improve</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {stats.weakTopics.map((topic) => (
                    <Badge
                      key={topic}
                      variant="secondary"
                      className="text-[10px] cursor-pointer hover:bg-primary/10"
                      onClick={() => navigate("/quiz")}
                    >
                      {TOPIC_ICONS[topic]} {topic}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default TheoryProgressWidget;
