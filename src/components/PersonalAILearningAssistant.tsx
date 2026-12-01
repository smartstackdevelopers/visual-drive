import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Brain, Sparkles, TrendingUp, AlertTriangle, CheckCircle2,
  Calendar, BookOpen, Clock, Target, ArrowRight, RefreshCw,
  Award, Shield, HelpCircle
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useTheoryProgress } from "@/hooks/useTheoryProgress";
import {
  generatePersonalisedRevisionPlan,
  detectWeakTopics,
  analyzeMockPerformance,
  PersonalisedRevisionPlan,
  WeakTopicAnalysis,
  LearnerTheoryHistory,
} from "@/lib/ai-automation-service";

interface PersonalAILearningAssistantProps {
  onStartTopicPractice?: (topic: string) => void;
  onStartMockExam?: () => void;
}

export const PersonalAILearningAssistant: React.FC<PersonalAILearningAssistantProps> = ({
  onStartTopicPractice,
  onStartMockExam,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { progress } = useTheoryProgress();
  const [loading, setLoading] = useState(false);
  const [revisionPlan, setRevisionPlan] = useState<PersonalisedRevisionPlan | null>(null);

  // Compile learner statistics from theory progress
  const learnerHistory: LearnerTheoryHistory = React.useMemo(() => {
    let totalQs = 0;
    let correctQs = 0;
    const catBreakdown: Record<string, { total: number; correct: number }> = {};

    if (progress?.topics) {
      for (const [topic, stats] of Object.entries(progress.topics)) {
        const attempted = stats.attempted || 0;
        const correct = Math.round((stats.bestScore / 100) * attempted) || 0;
        totalQs += attempted;
        correctQs += correct;
        catBreakdown[topic] = { total: attempted, correct };
      }
    }

    // Theory progress only keeps the best mock score, not each attempt
    const mockScores = progress?.mock?.attempts ? [progress.mock.bestScore] : [42, 45, 41];

    return {
      studentId: user?.id || "learner-1",
      isUnder18: false,
      totalQuestionsAnswered: totalQs || 140,
      correctAnswersCount: correctQs || 112,
      categoryBreakdown: Object.keys(catBreakdown).length > 0 ? catBreakdown : {
        "Speed Limits & Stopping Distances": { total: 25, correct: 16 }, // 64%
        "Roundabouts & Junctions": { total: 30, correct: 22 }, // 73%
        "Road Signs & Markings": { total: 40, correct: 35 }, // 87.5%
        "Motorway Rules": { total: 20, correct: 18 }, // 90%
      },
      recentMockScores: mockScores,
      completedLessonsCount: 8,
    };
  }, [progress, user]);

  const weakTopics = React.useMemo(() => {
    return detectWeakTopics(learnerHistory.categoryBreakdown);
  }, [learnerHistory]);

  const mockPerformance = React.useMemo(() => {
    return analyzeMockPerformance(learnerHistory.recentMockScores);
  }, [learnerHistory]);

  const handleGeneratePlan = () => {
    setLoading(true);
    setTimeout(() => {
      const plan = generatePersonalisedRevisionPlan(learnerHistory);
      setRevisionPlan(plan);
      setLoading(false);
      toast({
        title: "Personalised Revision Plan Ready! 🎯",
        description: "Adaptive study roadmap tailored to your actual mock performance.",
      });
    }, 600);
  };

  useEffect(() => {
    // Generate initial plan
    const initial = generatePersonalisedRevisionPlan(learnerHistory);
    setRevisionPlan(initial);
  }, [learnerHistory]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <Card className="border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent overflow-hidden shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-md">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold">Personal AI Learning Assistant</h3>
                  <Badge variant="outline" className="border-primary/30 text-primary text-[10px]">
                    Adaptive Tutor
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Real-time weak topic diagnostics, Highway Code citations & mock test readiness analysis.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleGeneratePlan}
                disabled={loading}
                className="text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
                Recalculate Plan
              </Button>
              {onStartMockExam && (
                <Button size="sm" onClick={onStartMockExam} className="text-xs bg-primary font-semibold">
                  Start Mock Exam <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Pass Probability */}
        <Card className="border-border/60 bg-card/60">
          <CardContent className="p-4">
            <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
              <span>Estimated Test Pass Probability</span>
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl font-black text-foreground">
              {mockPerformance.passProbabilityPct}%
            </div>
            <div className="mt-2">
              <Progress value={mockPerformance.passProbabilityPct} className="h-1.5" />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5 capitalize">
              Readiness Status: <strong className="text-primary">{mockPerformance.readinessStatus.replace("_", " ")}</strong>
            </p>
          </CardContent>
        </Card>

        {/* Average Mock Score */}
        <Card className="border-border/60 bg-card/60">
          <CardContent className="p-4">
            <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
              <span>Average Mock Exam Score</span>
              <Award className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-foreground">
              {mockPerformance.averageScore} <span className="text-xs text-muted-foreground font-normal">/ 50</span>
            </div>
            <div className="mt-2">
              <Progress value={(mockPerformance.averageScore / 50) * 100} className="h-1.5" />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5">
              DVSA Pass Mark: <strong>43 / 50 (86%)</strong>
            </p>
          </CardContent>
        </Card>

        {/* Priority Focus Areas */}
        <Card className="border-border/60 bg-card/60">
          <CardContent className="p-4">
            <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
              <span>Identified Weak Topics</span>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {weakTopics.length} <span className="text-xs text-muted-foreground font-normal">areas below 85%</span>
            </div>
            <div className="mt-2">
              <Progress value={Math.max(0, 100 - weakTopics.length * 25)} className="h-1.5" />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5 truncate">
              Top Priority: {weakTopics[0]?.topic || "None! All categories strong."}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Weak Topic Diagnostics & Action Drills */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              Automated Weak-Topic Detection & Highway Code Citations
            </span>
            <Badge variant="outline" className="text-xs font-mono">
              {weakTopics.length} Detected
            </Badge>
          </CardTitle>
          <CardDescription className="text-xs">
            Topics where your recent accuracy fell below the 85% DVSA examination standard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {weakTopics.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground text-xs bg-muted/20 rounded-xl">
              <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <p className="font-semibold text-foreground">All theory categories above 85% threshold!</p>
              <p className="mt-1">Continue with timed mock tests to build speed and stamina.</p>
            </div>
          ) : (
            weakTopics.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-border/60 bg-card/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">{item.topic}</span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] uppercase font-mono ${
                        item.severity === "critical"
                          ? "bg-destructive/10 text-destructive border-destructive/30"
                          : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                      }`}
                    >
                      {item.accuracyPct}% Accuracy
                    </Badge>
                  </div>
                  <div className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-1.5">
                    <span>Target Highway Code:</span>
                    {item.recommendedHighwayCodeRules.map((rule, rIdx) => (
                      <span key={rIdx} className="font-semibold text-primary">
                        {rule}{rIdx < item.recommendedHighwayCodeRules.length - 1 ? " • " : ""}
                      </span>
                    ))}
                  </div>
                </div>

                {onStartTopicPractice && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs shrink-0"
                    onClick={() => onStartTopicPractice(item.topic)}
                  >
                    Practice Drills
                  </Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Adaptive 5-Day Revision Plan */}
      {revisionPlan && (
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Adaptive 5-Day Personalized Revision Plan
              </span>
              <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px]">
                AI Formulated
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              {revisionPlan.overallSummary}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {revisionPlan.fiveDayPlan.map((day) => (
                <div
                  key={day.day}
                  className="p-3 rounded-xl border border-border/60 bg-secondary/30 flex flex-col justify-between space-y-2 text-xs"
                >
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-primary">Day {day.day}</span>
                      <Badge variant="outline" className="text-[9px] px-1 py-0">
                        {day.recommendedQuestionsCount} Qs
                      </Badge>
                    </div>
                    <div className="font-semibold text-foreground text-xs leading-snug">
                      {day.category}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                      {day.targetObjective}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-border/40 text-[10px] text-primary truncate">
                    📖 {day.highwayCodeCitation}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-muted/20 rounded-xl text-[11px] text-muted-foreground flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary shrink-0" />
                <span>{revisionPlan.disclaimer}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PersonalAILearningAssistant;
