import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, TrendingUp, AlertTriangle, CheckCircle, Info, CheckCircle2,
  HelpCircle, ChevronDown, ChevronUp, UserCheck, Sparkles, Award
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { THEORY_TOPICS } from "@/data/theory-questions";
import type { TheoryProgress } from "@/hooks/useTheoryProgress";
import { apiClient } from "@/lib/api-client";

export type ReadinessCategory =
  | "early_learning"
  | "developing"
  | "making_progress"
  | "approaching_readiness"
  | "test_ready";

export interface ReadinessCategoryInfo {
  key: ReadinessCategory;
  label: string;
  minScore: number;
  maxScore: number;
  badgeClass: string;
  textColor: string;
  description: string;
}

export const READINESS_CATEGORIES: Record<ReadinessCategory, ReadinessCategoryInfo> = {
  early_learning: {
    key: "early_learning",
    label: "Early Learning",
    minScore: 0,
    maxScore: 39,
    badgeClass: "bg-destructive/10 text-destructive border-destructive/20",
    textColor: "text-destructive",
    description: "Focus on understanding core highway code categories and foundational road rules.",
  },
  developing: {
    key: "developing",
    label: "Developing",
    minScore: 40,
    maxScore: 59,
    badgeClass: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    textColor: "text-amber-600",
    description: "Good initial momentum. Broaden category coverage and eliminate repeat errors.",
  },
  making_progress: {
    key: "making_progress",
    label: "Making Progress",
    minScore: 60,
    maxScore: 74,
    badgeClass: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    textColor: "text-blue-600",
    description: "Steady progress across all topics. Time to start taking full 50-question mock tests.",
  },
  approaching_readiness: {
    key: "approaching_readiness",
    label: "Approaching Test Readiness",
    minScore: 75,
    maxScore: 84,
    badgeClass: "bg-primary/20 text-primary border-primary/30",
    textColor: "text-primary",
    description: "Close to official testing standard. Target remaining weak topics to surpass 85%.",
  },
  test_ready: {
    key: "test_ready",
    label: "Test Ready",
    minScore: 85,
    maxScore: 100,
    badgeClass: "bg-emerald-500/20 text-emerald-600 border-emerald-500/30",
    textColor: "text-emerald-600",
    description: "Outstanding preparation! High mock test consistency and solid road safety competency.",
  },
};

export const getReadinessCategory = (score: number): ReadinessCategoryInfo => {
  if (score >= 85) return READINESS_CATEGORIES.test_ready;
  if (score >= 75) return READINESS_CATEGORIES.approaching_readiness;
  if (score >= 60) return READINESS_CATEGORIES.making_progress;
  if (score >= 40) return READINESS_CATEGORIES.developing;
  return READINESS_CATEGORIES.early_learning;
};

interface ExamReadinessScoreProps {
  progress: TheoryProgress;
  studentId?: string;
  practicalScore?: number;
  isInstructorView?: boolean;
  onVerify?: (verified: boolean, notes: string) => void;
}

const ExamReadinessScore = ({
  progress,
  studentId,
  practicalScore,
  isInstructorView = false,
  onVerify,
}: ExamReadinessScoreProps) => {
  const [showFormulaDetails, setShowFormulaDetails] = useState(false);
  const [verificationDialogOpen, setVerificationDialogOpen] = useState(false);
  const [verificationNotes, setVerificationNotes] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  const { readiness, category, factors, weakTopics, nextTierDistance } = useMemo(() => {
    let topicMasteryScore = 0;
    let topicsAttempted = 0;
    const weak: string[] = [];

    THEORY_TOPICS.forEach((t) => {
      const tp = progress.topics[t];
      if (tp && tp.attempted > 0) {
        topicsAttempted++;
        const topicScore = Math.min(tp.bestScore, 100);
        topicMasteryScore += topicScore;
        if (tp.bestScore < 75) weak.push(t);
      } else {
        weak.push(t);
      }
    });

    // Factor 1: Mock Test Results (30% weight)
    let mockFactor = 0;
    if (progress.mock && progress.mock.attempts > 0) {
      const recentMocks = (progress.mockHistory || []).slice(-5);
      const recentAvg =
        recentMocks.length > 0
          ? recentMocks.reduce((sum, m) => sum + m.percentage, 0) / recentMocks.length
          : progress.mock.bestScore;
      mockFactor = Math.min(100, Math.round(progress.mock.bestScore * 0.4 + recentAvg * 0.6));
    }

    // Factor 2: Category Performance / Topic Mastery across all topics (30% weight)
    const avgTopicScore = topicsAttempted > 0 ? topicMasteryScore / THEORY_TOPICS.length : 0;
    const topicFactor = Math.min(100, Math.round(avgTopicScore));

    // Factor 3: Practice Consistency & Streak (20% weight)
    const streakPoints = Math.min(50, (progress.streak?.count || 0) * 10);
    const activityBonus = Math.min(50, (progress.dailyChallenge?.scores?.length || 0) * 5);
    const consistencyFactor = Math.min(100, streakPoints + activityBonus);

    // Factor 4: Practical Driving Progress / Competencies (20% weight)
    let practicalFactor = 0;
    if (practicalScore !== undefined) {
      practicalFactor = Math.min(100, practicalScore);
    } else {
      // Default to estimated baseline aligned with theory coverage
      practicalFactor = Math.min(100, Math.round((topicsAttempted / THEORY_TOPICS.length) * 70));
    }

    const calculatedReadiness = Math.min(
      100,
      Math.round(
        mockFactor * 0.3 +
        topicFactor * 0.3 +
        consistencyFactor * 0.2 +
        practicalFactor * 0.2
      )
    );

    const categoryInfo = getReadinessCategory(calculatedReadiness);

    let nextDistance = 0;
    if (calculatedReadiness < 40) nextDistance = 40 - calculatedReadiness;
    else if (calculatedReadiness < 60) nextDistance = 60 - calculatedReadiness;
    else if (calculatedReadiness < 75) nextDistance = 75 - calculatedReadiness;
    else if (calculatedReadiness < 85) nextDistance = 85 - calculatedReadiness;

    return {
      readiness: calculatedReadiness,
      category: categoryInfo,
      factors: [
        {
          label: "Mock Test Performance",
          value: mockFactor,
          weight: "30%",
          description: "Recent mock exams and top score",
        },
        {
          label: "Category Mastery",
          value: topicFactor,
          weight: "30%",
          description: "Knowledge balance across all 14 official topics",
        },
        {
          label: "Practice Consistency",
          value: consistencyFactor,
          weight: "20%",
          description: "Daily streak and regular active revision",
        },
        {
          label: "Practical Driving Progress",
          value: practicalFactor,
          weight: "20%",
          description: "Lesson experience and driving competencies",
        },
      ],
      weakTopics: weak.slice(0, 4),
      nextTierDistance: nextDistance,
    };
  }, [progress, practicalScore]);

  // Save calculated readiness score to database if studentId is provided
  useEffect(() => {
    if (!studentId) return;

    apiClient.theory
      .saveReadinessScore({
        student_id: studentId,
        overall_score: readiness,
        readiness_category: category.key,
        factors: factors.reduce((acc: any, f) => {
          acc[f.label] = f.value;
          return acc;
        }, {}),
        weak_topics: weakTopics,
        instructor_verified: isVerified,
        verification_notes: verificationNotes || null,
      })
      .catch((err) => {
        console.error("Failed to auto-save readiness score:", err);
      });
  }, [studentId, readiness, category.key, isVerified]);

  const handleConfirmVerification = () => {
    setIsVerified(true);
    setVerificationDialogOpen(false);
    if (onVerify) {
      onVerify(true, verificationNotes);
    }
  };

  return (
    <Card className="overflow-hidden border-border/60 bg-card/90 shadow-sm">
      <CardContent className="p-4 sm:p-5 space-y-4">
        {/* Header with Readiness Score and Category Badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">Test-Ready Score</p>
                <Badge variant="outline" className={`text-[10px] font-semibold border ${category.badgeClass}`}>
                  {category.label}
                </Badge>
                {isVerified && (
                  <Badge variant="secondary" className="text-[10px] bg-emerald-500/10 text-emerald-600 gap-1 border-0">
                    <CheckCircle2 className="h-3 w-3" /> Instructor Verified
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{category.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <p className={`text-3xl font-display font-bold ${category.textColor}`}>{readiness}%</p>
            {isInstructorView && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setVerificationDialogOpen(true)}
                className="h-8 text-xs rounded-xl border-primary/30 text-primary gap-1"
              >
                <UserCheck className="h-3.5 w-3.5" />
                {isVerified ? "Update Verification" : "Verify Readiness"}
              </Button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <Progress value={readiness} className="h-2.5 rounded-full" />
          <div className="flex justify-between text-[10px] text-muted-foreground pt-0.5">
            <span>Early Learning (0-39%)</span>
            <span>Making Progress (60-74%)</span>
            <span className="font-semibold text-primary">Test Ready (85%+)</span>
          </div>
        </div>

        {/* 4 Multi-Factor Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {factors.map((f) => (
            <div key={f.label} className="rounded-xl bg-secondary/40 border border-border/40 p-2.5 text-center space-y-1">
              <p className="text-[11px] font-medium text-muted-foreground truncate" title={f.label}>
                {f.label}
              </p>
              <p className="text-base font-bold font-display">{f.value}%</p>
              <p className="text-[10px] text-primary font-medium">{f.weight} weight</p>
            </div>
          ))}
        </div>

        {/* Weak Topics and Target Advice */}
        {weakTopics.length > 0 && (
          <div className="rounded-xl bg-destructive/[0.04] border border-destructive/20 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-destructive font-semibold text-xs">
                <AlertTriangle className="h-3.5 w-3.5" /> Focus Areas to Boost Score
              </div>
              {nextTierDistance > 0 && (
                <span className="text-[11px] text-muted-foreground">
                  +{nextTierDistance}% needed for next readiness tier
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {weakTopics.map((wt) => (
                <Badge key={wt} variant="secondary" className="text-[10px] bg-background border border-border/60">
                  {wt}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Formula Explanation Accordion */}
        <div className="pt-1">
          <button
            onClick={() => setShowFormulaDetails(!showFormulaDetails)}
            className="w-full flex items-center justify-between text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
          >
            <span className="flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5" /> How is the Test-Ready Score calculated?
            </span>
            {showFormulaDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          <AnimatePresence>
            {showFormulaDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-2 p-3 rounded-xl bg-secondary/30 border border-border/40 text-xs text-muted-foreground space-y-2">
                  <p>
                    The Test-Ready Score uses a transparent, weighted 4-factor formula that evaluates your entire driving
                    education:
                  </p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>
                      <strong>30% Mock Test Performance:</strong> Based on your best and recent 50-question mock exams.
                    </li>
                    <li>
                      <strong>30% Category Mastery:</strong> Evaluates mastery across all 14 official UK theory topics.
                    </li>
                    <li>
                      <strong>20% Practice Consistency:</strong> Rewards regular practice habits, streaks, and speed drills.
                    </li>
                    <li>
                      <strong>20% Practical Progress:</strong> Integrates practical driving lessons and competencies assessed by an ADI.
                    </li>
                  </ul>
                  <p className="text-[11px] pt-1 border-t border-border/50 text-foreground/80">
                    <strong>Official Disclaimer:</strong> The Test-Ready Score is an educational estimation tool designed
                    to assist learning progression. It does NOT guarantee passing the official DVSA driving test.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </CardContent>

      {/* Instructor Verification Dialog */}
      <Dialog open={verificationDialogOpen} onOpenChange={setVerificationDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <UserCheck className="h-5 w-5 text-primary" /> Verify Learner Test Readiness
            </DialogTitle>
            <DialogDescription className="text-xs">
              Review and certify the learner's test readiness based on both theory scores and in-car driving competence.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="rounded-xl bg-secondary/40 p-3 border border-border/50 space-y-1">
              <div className="flex justify-between font-semibold">
                <span>Calculated Score: {readiness}%</span>
                <span className="text-primary">{category.label}</span>
              </div>
              <p className="text-muted-foreground">
                Weak areas identified: {weakTopics.join(", ") || "None"}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">Instructor Verification Notes (optional):</label>
              <Textarea
                placeholder="e.g. Excellent car control and road awareness observed. Ready to book official practical test..."
                value={verificationNotes}
                onChange={(e) => setVerificationNotes(e.target.value)}
                rows={3}
                className="text-xs rounded-xl"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setVerificationDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button size="sm" onClick={handleConfirmVerification} className="rounded-xl font-semibold">
              Confirm Verification
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default ExamReadinessScore;
