import { useMemo } from "react";
import { Trophy, Flame, Target, Zap, Brain, Star, Award, Shield } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { THEORY_TOPICS } from "@/data/theory-questions";
import type { TheoryProgress } from "@/hooks/useTheoryProgress";

interface TheoryAchievementsProps {
  progress: TheoryProgress;
}

interface AchievementDef {
  key: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  check: (p: TheoryProgress) => boolean;
}

const ACHIEVEMENTS: AchievementDef[] = [
  {
    key: "first-quiz",
    label: "First Steps",
    description: "Complete your first quiz",
    icon: <Star className="h-4 w-4" />,
    check: (p) => Object.values(p.topics).some(t => t.attempted > 0),
  },
  {
    key: "streak-3",
    label: "On a Roll",
    description: "3-day study streak",
    icon: <Flame className="h-4 w-4" />,
    check: (p) => (p.streak?.count || 0) >= 3,
  },
  {
    key: "streak-7",
    label: "Week Warrior",
    description: "7-day study streak",
    icon: <Flame className="h-4 w-4" />,
    check: (p) => (p.streak?.count || 0) >= 7,
  },
  {
    key: "streak-30",
    label: "Monthly Master",
    description: "30-day study streak",
    icon: <Flame className="h-4 w-4" />,
    check: (p) => (p.streak?.count || 0) >= 30,
  },
  {
    key: "topic-master-1",
    label: "Topic Expert",
    description: "Master 1 topic (85%+)",
    icon: <Target className="h-4 w-4" />,
    check: (p) => Object.values(p.topics).some(t => t.bestScore >= 85),
  },
  {
    key: "topic-master-7",
    label: "Half Way There",
    description: "Master 7 topics",
    icon: <Target className="h-4 w-4" />,
    check: (p) => Object.values(p.topics).filter(t => t.bestScore >= 85).length >= 7,
  },
  {
    key: "topic-master-all",
    label: "Complete Scholar",
    description: "Master all 14 topics",
    icon: <Award className="h-4 w-4" />,
    check: (p) => {
      const mastered = Object.values(p.topics).filter(t => t.bestScore >= 85).length;
      return mastered >= THEORY_TOPICS.length;
    },
  },
  {
    key: "mock-pass",
    label: "Mock Champion",
    description: "Pass a mock test",
    icon: <Trophy className="h-4 w-4" />,
    check: (p) => p.mock.passed > 0,
  },
  {
    key: "mock-pass-3",
    label: "Consistent Passer",
    description: "Pass 3 mock tests",
    icon: <Trophy className="h-4 w-4" />,
    check: (p) => p.mock.passed >= 3,
  },
  {
    key: "mock-90",
    label: "Top Scorer",
    description: "Score 90%+ on a mock test",
    icon: <Shield className="h-4 w-4" />,
    check: (p) => p.mock.bestScore >= 90,
  },
  {
    key: "speed-10",
    label: "Quick Thinker",
    description: "Get 10+ correct in a speed round",
    icon: <Zap className="h-4 w-4" />,
    check: (p) => p.speedRoundBest >= 10,
  },
  {
    key: "speed-20",
    label: "Lightning Fast",
    description: "Get 20+ correct in a speed round",
    icon: <Zap className="h-4 w-4" />,
    check: (p) => p.speedRoundBest >= 20,
  },
  {
    key: "100-questions",
    label: "Century",
    description: "Answer 100 questions",
    icon: <Brain className="h-4 w-4" />,
    check: (p) => {
      const total = Object.values(p.topics).reduce((a, t) => a + t.attempted, 0);
      return total >= 100;
    },
  },
  {
    key: "500-questions",
    label: "Dedicated Learner",
    description: "Answer 500 questions",
    icon: <Brain className="h-4 w-4" />,
    check: (p) => {
      const total = Object.values(p.topics).reduce((a, t) => a + t.attempted, 0);
      return total >= 500;
    },
  },
];

const TheoryAchievements = ({ progress }: TheoryAchievementsProps) => {
  const { earned, total } = useMemo(() => {
    const earned = ACHIEVEMENTS.filter(a => a.check(progress));
    return { earned, total: ACHIEVEMENTS.length };
  }, [progress]);

  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold">Achievements</p>
          </div>
          <Badge variant="secondary" className="text-xs">{earned.length}/{total}</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ACHIEVEMENTS.map(a => {
            const isEarned = a.check(progress);
            return (
              <div
                key={a.key}
                className={`rounded-lg p-2.5 text-center transition-all ${
                  isEarned
                    ? "bg-primary/10 border border-primary/30"
                    : "bg-secondary/30 border border-border opacity-50"
                }`}
              >
                <div className={`mx-auto h-8 w-8 rounded-full flex items-center justify-center mb-1 ${
                  isEarned ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                }`}>
                  {a.icon}
                </div>
                <p className="text-[11px] font-semibold truncate">{a.label}</p>
                <p className="text-[9px] text-muted-foreground truncate">{a.description}</p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default TheoryAchievements;
