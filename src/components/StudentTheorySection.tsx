import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, CheckCircle, XCircle, RotateCw, Trophy, ArrowLeft, Timer,
  ChevronRight, Target, BarChart3, Clock, Flame, Zap, Calendar, Eye,
  RotateCcw, FileText, BookOpen, Flag, History, Sparkles, ChevronLeft,
  ListFilter, AlertTriangle, ShieldCheck, Check, Lightbulb, Compass,
  BookCheck, ArrowRight,
} from "lucide-react";
import RoadSign from "@/components/RoadSign";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { useTheoryProgress, updateStreak, addWrongAnswer, markReviewed, getDueReviews } from "@/hooks/useTheoryProgress";
import {
  ALL_QUESTIONS, THEORY_TOPICS, MOCK_TEST_COUNT, MOCK_PASS_MARK,
  getQuestionsByTopic, getRandomQuestions, TOPIC_ICONS,
  type TheoryQuestion,
} from "@/data/theory-questions";
import { apiClient } from "@/lib/api-client";
import { useAuth } from "@/contexts/AuthContext";
import SpeedRound from "@/components/quiz/SpeedRound";
import DailyChallenge from "@/components/quiz/DailyChallenge";
import ReviewMode from "@/components/quiz/ReviewMode";
import HazardPerception from "@/components/quiz/HazardPerception";
import ExamReadinessScore from "@/components/quiz/ExamReadinessScore";
import TheoryAchievements from "@/components/quiz/TheoryAchievements";
import PrintableStudyNotes from "@/components/quiz/PrintableStudyNotes";
import HighwayCodeLibrary from "@/components/quiz/HighwayCodeLibrary";
import MockTestHistory from "@/components/quiz/MockTestHistory";
import FlaggedQuestions from "@/components/quiz/FlaggedQuestions";

type Mode =
  | "dashboard"
  | "quiz"
  | "results"
  | "speed-round"
  | "daily-challenge"
  | "review"
  | "hazard-perception"
  | "study-notes"
  | "highway-code"
  | "mock-history"
  | "flagged-questions";

const StudentTheorySection = () => {
  const { user } = useAuth();
  const { progress, saveProgress, loading: progressLoading } = useTheoryProgress();
  const [mode, setMode] = useState<Mode>("dashboard");
  const [questions, setQuestions] = useState<TheoryQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [flaggedIndices, setFlaggedIndices] = useState<number[]>([]);
  const [showImmediateFeedback, setShowImmediateFeedback] = useState(false);
  const [quizTitle, setQuizTitle] = useState("");
  const [isMock, setIsMock] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // AI Feature States
  const [explainingQuestion, setExplainingQuestion] = useState<TheoryQuestion | null>(null);
  const [aiExplanationLoading, setAiExplanationLoading] = useState(false);
  const [aiExplanationText, setAiExplanationText] = useState<string | null>(null);

  const [aiRevisionPlanLoading, setAiRevisionPlanLoading] = useState(false);
  const [aiRevisionPlan, setAiRevisionPlan] = useState<any | null>(null);
  const [showRevisionModal, setShowRevisionModal] = useState(false);

  // Timer countdown
  useEffect(() => {
    if (!timerActive || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setTimerActive(false);
          setMode("results");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const startTopicQuiz = (topic: string) => {
    const qs = getQuestionsByTopic(topic);
    const shuffled = [...qs].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setAnswers(new Array(shuffled.length).fill(null));
    setFlaggedIndices([]);
    setQuizTitle(topic);
    setIsMock(false);
    setShowImmediateFeedback(true);
    setTimerActive(false);
    setCurrentQ(0);
    setMode("quiz");
  };

  const startMockTest = () => {
    const qs = getRandomQuestions(MOCK_TEST_COUNT);
    setQuestions(qs);
    setAnswers(new Array(qs.length).fill(null));
    setFlaggedIndices([]);
    setQuizTitle("UK Mock Theory Test");
    setIsMock(true);
    setShowImmediateFeedback(false);
    setTimeLeft(57 * 60); // Official DVSA 57-minute duration
    setTimerActive(true);
    setCurrentQ(0);
    setMode("quiz");
  };

  const resetQuiz = () => {
    setCurrentQ(0);
    setAnswers(new Array(questions.length).fill(null));
    setFlaggedIndices([]);
    setMode("quiz");
  };

  const handleSelectOption = (optIdx: number) => {
    const nextAnswers = [...answers];
    nextAnswers[currentQ] = optIdx;
    setAnswers(nextAnswers);

    const q = questions[currentQ];
    if (optIdx !== q.correct) {
      const updated = addWrongAnswer(progress, q.id);
      saveProgress(updated);
    }
  };

  const toggleFlagQuestion = (idx: number) => {
    if (flaggedIndices.includes(idx)) {
      setFlaggedIndices(flaggedIndices.filter((i) => i !== idx));
    } else {
      setFlaggedIndices([...flaggedIndices, idx]);
      const q = questions[idx];
      if (q && !progress.flaggedQuestions.some((f) => f.questionId === q.id)) {
        const updated = {
          ...progress,
          flaggedQuestions: [
            ...progress.flaggedQuestions,
            { questionId: q.id, timestamp: new Date().toISOString(), reason: "guessed" as const },
          ],
        };
        saveProgress(updated);
      }
    }
  };

  const jumpToQuestion = (idx: number) => {
    if (idx >= 0 && idx < questions.length) {
      setCurrentQ(idx);
      setShowReviewModal(false);
    }
  };

  const finishTest = () => {
    setTimerActive(false);
    setShowReviewModal(false);
    setMode("results");
  };

  // Score calculation
  const score = answers.reduce((acc, ans, i) => acc + (ans === questions[i]?.correct ? 1 : 0), 0);
  const percentage = questions.length ? Math.round((score / questions.length) * 100) : 0;
  const passed = isMock ? score >= MOCK_PASS_MARK : percentage >= 85;
  const q = questions[currentQ];

  // Save results to database & progress tracking
  useEffect(() => {
    if (mode !== "results" || questions.length === 0) return;

    let updated = { ...progress };
    updated = updateStreak(updated);

    const topicBreakdown: Record<string, { correct: number; total: number }> = {};
    const incorrectQuestionsList: any[] = [];

    questions.forEach((tq, idx) => {
      if (!topicBreakdown[tq.topic]) topicBreakdown[tq.topic] = { correct: 0, total: 0 };
      topicBreakdown[tq.topic].total++;

      const chosenAns = answers[idx];
      const isCorrect = chosenAns === tq.correct;
      if (isCorrect) {
        topicBreakdown[tq.topic].correct++;
      } else {
        incorrectQuestionsList.push({
          questionId: tq.id,
          question: tq.question,
          topic: tq.topic,
          selectedAnswer: chosenAns !== null && chosenAns !== undefined ? tq.options[chosenAns] : "Not answered",
          correctAnswer: tq.options[tq.correct],
          explanation: tq.explanation,
        });
      }
    });

    if (isMock) {
      updated.mock = { ...updated.mock };
      updated.mock.attempts += 1;
      if (passed) updated.mock.passed += 1;
      if (percentage > updated.mock.bestScore) updated.mock.bestScore = percentage;
      updated.mock.lastAttempt = new Date().toISOString();

      updated.mockHistory = [
        ...updated.mockHistory,
        {
          date: new Date().toISOString(),
          score,
          total: questions.length,
          percentage,
          passed,
          topicBreakdown,
        },
      ].slice(-50);

      // Persist mock test to Supabase via apiClient.theory
      const timeTaken = Math.max(1, 57 * 60 - timeLeft);
      apiClient.theory
        .saveMockAttempt({
          student_id: user?.id,
          test_type: "standard_50",
          total_questions: questions.length,
          correct_answers: score,
          score_percentage: percentage,
          passed,
          time_taken_seconds: timeTaken,
          category_scores: topicBreakdown,
          incorrect_questions: incorrectQuestionsList,
          flagged_question_ids: flaggedIndices.map((idx) => questions[idx]?.id).filter(Boolean),
        })
        .catch((err) => {
          console.error("Failed to persist mock test attempt:", err);
        });
    } else {
      const topic = quizTitle;
      const prev = updated.topics[topic] || { attempted: 0, correct: 0, bestScore: 0, lastAttempt: null };
      const newPrev = { ...prev };
      newPrev.attempted += questions.length;
      newPrev.correct += score;
      if (percentage > newPrev.bestScore) newPrev.bestScore = percentage;
      newPrev.lastAttempt = new Date().toISOString();
      updated.topics = { ...updated.topics, [topic]: newPrev };
    }

    saveProgress(updated);
  }, [mode]);

  // AI Mistake Explanation Handler
  const handleRequestAiExplanation = async (question: TheoryQuestion, selectedIdx: number | null) => {
    setExplainingQuestion(question);
    setAiExplanationLoading(true);
    setAiExplanationText(null);

    const userAnsText = selectedIdx !== null && selectedIdx !== undefined ? question.options[selectedIdx] : "Unanswered";
    const correctAnsText = question.options[question.correct];

    try {
      const result = await apiClient.ai.explainMistake({
        question: question.question,
        userAnswer: userAnsText,
        correctAnswer: correctAnsText,
        explanation: question.explanation,
        category: question.topic,
      });

      if (result?.data?.explanation) {
        setAiExplanationText(result.data.explanation);
      } else if ((result as any)?.explanation) {
        setAiExplanationText((result as any).explanation);
      } else {
        setAiExplanationText(
          `According to the UK Highway Code and official rules for ${question.topic}, the correct approach is "${correctAnsText}". ${question.explanation} Please review this concept before your next practical or mock test.`
        );
      }
    } catch (err: any) {
      setAiExplanationText(
        `Highway Code Guidance: "${correctAnsText}". ${question.explanation}. Ensure you observe this rule carefully in everyday traffic.`
      );
    } finally {
      setAiExplanationLoading(false);
    }
  };

  // AI Targeted Revision Plan Handler
  const handleGenerateRevisionPlan = async () => {
    setAiRevisionPlanLoading(true);
    setShowRevisionModal(true);

    // Identify weak categories (<80%)
    const weakCategories: string[] = [];
    THEORY_TOPICS.forEach((t) => {
      const tp = progress.topics[t];
      if (tp && tp.attempted > 0 && tp.bestScore < 80) {
        weakCategories.push(t);
      }
    });

    // Also check current test performance
    questions.forEach((tq, idx) => {
      if (answers[idx] !== tq.correct && !weakCategories.includes(tq.topic)) {
        weakCategories.push(tq.topic);
      }
    });

    try {
      const plan = await apiClient.ai.recommendTheoryRevisionPlan({
        studentId: user?.id,
        weakTopics: weakCategories.length > 0 ? weakCategories : ["Hazard Awareness", "Road Signs", "Safety Margins"],
        mockTestScore: percentage,
      });
      if (plan?.data) {
        setAiRevisionPlan(plan.data);
      } else {
        setAiRevisionPlan(plan);
      }
    } catch (err: any) {
      setAiRevisionPlan({
        planTitle: "Targeted 3-Day UK Theory Revision Strategy",
        priorityTopics: weakCategories.slice(0, 3),
        dailySchedule: [
          { day: "Day 1", focus: "Core Knowledge & High-Yield Road Signs", durationMinutes: 25 },
          { day: "Day 2", focus: "Hazard Awareness & Braking Distances", durationMinutes: 30 },
          { day: "Day 3", focus: "Full 50-Question Timed Mock Simulation", durationMinutes: 50 },
        ],
        actionableAdvice: "Practice 15 minutes daily and review incorrect questions immediately after each session.",
        disclaimer: "VisualDrive AI revision recommendations are for educational guidance only and do not guarantee official DVSA examination results.",
      });
    } finally {
      setAiRevisionPlanLoading(false);
    }
  };

  const dueReviews = useMemo(() => getDueReviews(progress), [progress]);

  const topicCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    THEORY_TOPICS.forEach((t) => {
      counts[t] = getQuestionsByTopic(t).length;
    });
    return counts;
  }, []);

  const overallStats = useMemo(() => {
    let totalAttempted = 0,
      totalCorrect = 0,
      topicsStarted = 0,
      topicsMastered = 0;
    THEORY_TOPICS.forEach((t) => {
      const tp = progress.topics[t];
      if (tp && tp.attempted > 0) {
        topicsStarted++;
        totalAttempted += tp.attempted;
        totalCorrect += tp.correct;
        if (tp.bestScore >= 85) topicsMastered++;
      }
    });
    return {
      totalAttempted,
      totalCorrect,
      accuracy: totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0,
      topicsStarted,
      topicsMastered,
      overallProgress: Math.round((topicsMastered / THEORY_TOPICS.length) * 100),
    };
  }, [progress]);

  const todayStr = new Date().toISOString().split("T")[0];
  const dailyCompleted = progress.dailyChallenge?.lastDate === todayStr;
  const todayScore = progress.dailyChallenge?.scores?.find((s) => s.date === todayStr);

  const answeredCount = answers.filter((a) => a !== null && a !== undefined).length;
  const flaggedCount = flaggedIndices.length;

  if (progressLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-pulse text-muted-foreground">Loading theory learning system...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {/* ─── DASHBOARD ─── */}
        {mode === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold">UK Driving Theory Centre</h2>
                  <p className="text-sm text-muted-foreground">
                    {ALL_QUESTIONS.length} practice questions · {THEORY_TOPICS.length} official categories
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateRevisionPlan}
                className="gap-1.5 rounded-xl border-primary/30 text-primary hover:bg-primary/5"
              >
                <Sparkles className="h-4 w-4" /> AI Study Plan
              </Button>
            </div>

            <ExamReadinessScore progress={progress} studentId={user?.id} />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-3.5 text-center">
                  <Target className="h-4 w-4 text-primary mx-auto mb-1" />
                  <p className="text-xl font-bold font-display">{overallStats.accuracy}%</p>
                  <p className="text-[10px] text-muted-foreground">Theory Accuracy</p>
                </CardContent>
              </Card>
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-3.5 text-center">
                  <BarChart3 className="h-4 w-4 text-primary mx-auto mb-1" />
                  <p className="text-xl font-bold font-display">{overallStats.totalAttempted}</p>
                  <p className="text-[10px] text-muted-foreground">Questions Answered</p>
                </CardContent>
              </Card>
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-3.5 text-center">
                  <Flame className="h-4 w-4 text-primary mx-auto mb-1" />
                  <p className="text-xl font-bold font-display">{progress.streak?.count || 0}</p>
                  <p className="text-[10px] text-muted-foreground">Day Practice Streak</p>
                </CardContent>
              </Card>
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-3.5 text-center">
                  <Trophy className="h-4 w-4 text-primary mx-auto mb-1" />
                  <p className="text-xl font-bold font-display">{progress.mock.passed}</p>
                  <p className="text-[10px] text-muted-foreground">Mocks Passed (≥43/50)</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions Bar */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              <button
                onClick={() => setMode("daily-challenge")}
                className="relative flex flex-col items-center gap-1.5 p-3 sm:p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <Calendar className="h-5 w-5 text-primary" />
                <p className="text-[10px] sm:text-xs font-semibold">Daily</p>
                {dailyCompleted && (
                  <Badge className="absolute top-1 right-1 text-[8px] h-4 bg-primary/20 text-primary border-0">✓</Badge>
                )}
              </button>
              <button
                onClick={() => setMode("speed-round")}
                className="flex flex-col items-center gap-1.5 p-3 sm:p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <Zap className="h-5 w-5 text-primary" />
                <p className="text-[10px] sm:text-xs font-semibold">Speed</p>
              </button>
              <button
                onClick={() => setMode("review")}
                className="relative flex flex-col items-center gap-1.5 p-3 sm:p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <RotateCcw className="h-5 w-5 text-primary" />
                <p className="text-[10px] sm:text-xs font-semibold">Review</p>
                {dueReviews.length > 0 && (
                  <Badge className="absolute top-1 right-1 text-[8px] h-4 bg-destructive text-destructive-foreground border-0">
                    {dueReviews.length}
                  </Badge>
                )}
              </button>
              <button
                onClick={() => setMode("hazard-perception")}
                className="flex flex-col items-center gap-1.5 p-3 sm:p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <Eye className="h-5 w-5 text-primary" />
                <p className="text-[10px] sm:text-xs font-semibold">Hazard</p>
              </button>
              <button
                onClick={() => setMode("study-notes")}
                className="flex flex-col items-center gap-1.5 p-3 sm:p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <FileText className="h-5 w-5 text-primary" />
                <p className="text-[10px] sm:text-xs font-semibold">Notes</p>
              </button>
              <button
                onClick={() => setMode("highway-code")}
                className="flex flex-col items-center gap-1.5 p-3 sm:p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <BookOpen className="h-5 w-5 text-primary" />
                <p className="text-[10px] sm:text-xs font-semibold">Code</p>
              </button>
              <button
                onClick={() => setMode("mock-history")}
                className="flex flex-col items-center gap-1.5 p-3 sm:p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <History className="h-5 w-5 text-primary" />
                <p className="text-[10px] sm:text-xs font-semibold">History</p>
              </button>
              <button
                onClick={() => setMode("flagged-questions")}
                className="relative flex flex-col items-center gap-1.5 p-3 sm:p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <Flag className="h-5 w-5 text-primary" />
                <p className="text-[10px] sm:text-xs font-semibold">Flagged</p>
                {progress.flaggedQuestions.length > 0 && (
                  <Badge className="absolute top-1 right-1 text-[8px] h-4 bg-amber-500/20 text-amber-600 border-0">
                    {progress.flaggedQuestions.length}
                  </Badge>
                )}
              </button>
            </div>

            {/* Official UK Mock Test Card */}
            <Card className="border-primary/30 bg-gradient-to-r from-primary/10 via-background to-secondary/30">
              <CardContent className="p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                    <Timer className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold">Official UK Format Mock Examination</h3>
                      <Badge variant="outline" className="text-[10px] bg-primary/5 border-primary/30 text-primary">
                        Realistic DVSA Format
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      50 multiple-choice questions · 57 minutes · Pass Mark: 43/50 (86%)
                    </p>
                    {progress.mock.attempts > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <Badge variant="secondary" className="text-[10px]">
                          {progress.mock.attempts} completed
                        </Badge>
                        <Badge variant="secondary" className="text-[10px]">
                          Best: {progress.mock.bestScore}%
                        </Badge>
                        <Badge variant="secondary" className="text-[10px]">
                          Pass Rate:{" "}
                          {progress.mock.attempts > 0
                            ? Math.round((progress.mock.passed / progress.mock.attempts) * 100)
                            : 0}
                          %
                        </Badge>
                      </div>
                    )}
                  </div>
                  <Button onClick={startMockTest} size="sm" className="shrink-0 w-full sm:w-auto font-semibold">
                    Start 50-Question Mock Test
                  </Button>
                </div>
              </CardContent>
            </Card>

            <TheoryAchievements progress={progress} />

            {/* Learning Topics */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">Official UK Theory Categories</h3>
                <span className="text-xs text-muted-foreground">Select a category to practice</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {THEORY_TOPICS.map((topic) => {
                  const tp = progress.topics[topic];
                  const mastered = tp && tp.bestScore >= 85;
                  const started = tp && tp.attempted > 0;
                  return (
                    <button
                      key={topic}
                      onClick={() => startTopicQuiz(topic)}
                      className="w-full flex items-center gap-3 p-3 sm:p-3.5 rounded-xl border border-border/50 bg-card/80 hover:border-primary/40 hover:bg-primary/5 transition-all text-left group"
                    >
                      <span className="text-xl">{TOPIC_ICONS[topic] || "📘"}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-xs sm:text-sm truncate">{topic}</p>
                          {mastered && (
                            <Badge className="text-[9px] h-4 bg-primary/20 text-primary border-0">Mastered</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-[10px] text-muted-foreground">{topicCounts[topic]} questions</p>
                          {started && (
                            <>
                              <span className="text-[10px] text-muted-foreground">·</span>
                              <p className="text-[10px] text-muted-foreground">Best: {tp.bestScore}%</p>
                            </>
                          )}
                        </div>
                        {started && <Progress value={tp.bestScore} className="h-1 mt-1.5" />}
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── QUIZ / MOCK EXAMINATION MODE ─── */}
        {mode === "quiz" && q && (
          <motion.div
            key="quiz-active"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5 max-w-4xl mx-auto"
          >
            {/* Top Examination Header */}
            <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-card border border-border/60">
              <div className="flex items-center gap-2.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  onClick={() => {
                    if (isMock) {
                      setShowReviewModal(true);
                    } else {
                      setMode("dashboard");
                    }
                  }}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <p className="font-bold text-sm leading-none">{quizTitle}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Question {currentQ + 1} of {questions.length} · Topic: {q.topic}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {isMock && (
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold ${
                      timeLeft < 300
                        ? "bg-destructive/10 text-destructive border border-destructive/20 animate-pulse"
                        : "bg-secondary/70 text-foreground"
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatTime(timeLeft)}</span>
                  </div>
                )}

                {isMock && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs rounded-xl gap-1.5"
                    onClick={() => setShowReviewModal(true)}
                  >
                    <ListFilter className="h-3.5 w-3.5" />
                    Review ({answeredCount}/{questions.length})
                  </Button>
                )}
              </div>
            </div>

            {/* Question Navigation Drawer / Grid */}
            <div className="rounded-2xl border border-border/50 bg-secondary/20 p-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                <span className="font-semibold text-foreground">Question Navigator</span>
                <div className="flex items-center gap-3 text-[10px]">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-primary" /> Answered ({answeredCount})
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-500" /> Flagged ({flaggedCount})
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-border" /> Remaining ({questions.length - answeredCount})
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1">
                {questions.map((_, idx) => {
                  const isCurrent = idx === currentQ;
                  const isAnswered = answers[idx] !== null && answers[idx] !== undefined;
                  const isFlagged = flaggedIndices.includes(idx);

                  let btnCls = "h-7 w-7 text-[11px] font-semibold rounded-lg transition-all flex items-center justify-center relative";
                  if (isCurrent) {
                    btnCls += " ring-2 ring-primary ring-offset-1 ring-offset-background font-bold";
                  }

                  if (isFlagged) {
                    btnCls += " bg-amber-500/20 text-amber-700 border border-amber-500/40";
                  } else if (isAnswered) {
                    btnCls += " bg-primary text-primary-foreground";
                  } else {
                    btnCls += " bg-background hover:bg-secondary text-muted-foreground border border-border/60";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => jumpToQuestion(idx)}
                      className={btnCls}
                      title={`Jump to Question ${idx + 1}`}
                    >
                      {idx + 1}
                      {isFlagged && (
                        <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Card */}
            <Card className="border-border/60 shadow-sm">
              <CardContent className="p-5 sm:p-7 space-y-6">
                {q.signKey && (
                  <div className="flex justify-center py-2">
                    <RoadSign signKey={q.signKey} size={110} />
                  </div>
                )}

                <h2 className="font-display text-lg sm:text-xl font-semibold leading-relaxed">{q.question}</h2>

                {/* Multiple Choice Options */}
                <div className="space-y-2.5">
                  {q.options.map((opt, i) => {
                    const isSelected = answers[currentQ] === i;
                    const isCorrect = i === q.correct;

                    let optionCls =
                      "rounded-xl border border-border/60 p-4 text-sm cursor-pointer transition-all w-full text-left flex items-center gap-3.5 hover:border-primary/50 hover:bg-primary/[0.02]";

                    if (showImmediateFeedback && answers[currentQ] !== null) {
                      if (isCorrect) {
                        optionCls = "rounded-xl border-2 border-primary bg-primary/10 p-4 text-sm w-full text-left flex items-center gap-3.5";
                      } else if (isSelected && !isCorrect) {
                        optionCls = "rounded-xl border-2 border-destructive bg-destructive/10 p-4 text-sm w-full text-left flex items-center gap-3.5";
                      } else {
                        optionCls = "rounded-xl border border-border/40 p-4 text-sm opacity-50 w-full text-left flex items-center gap-3.5";
                      }
                    } else if (isSelected) {
                      optionCls = "rounded-xl border-2 border-primary bg-primary/10 p-4 text-sm font-medium w-full text-left flex items-center gap-3.5 shadow-sm";
                    }

                    return (
                      <button
                        key={i}
                        onClick={() => handleSelectOption(i)}
                        className={optionCls}
                      >
                        <span
                          className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-foreground"
                          }`}
                        >
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="flex-1 leading-snug">{opt}</span>
                        {showImmediateFeedback && answers[currentQ] !== null && isCorrect && (
                          <CheckCircle className="h-5 w-5 text-primary shrink-0" />
                        )}
                        {showImmediateFeedback && answers[currentQ] !== null && isSelected && !isCorrect && (
                          <XCircle className="h-5 w-5 text-destructive shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Immediate Topic Practice Explanation */}
                {showImmediateFeedback && answers[currentQ] !== null && (
                  <div className="rounded-xl bg-secondary/60 border border-border/50 p-4 text-sm text-muted-foreground space-y-1.5">
                    <span className="font-semibold text-foreground flex items-center gap-1.5">
                      <Lightbulb className="h-4 w-4 text-amber-500" /> Highway Code Explanation:
                    </span>
                    <p className="leading-relaxed">{q.explanation}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bottom Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => jumpToQuestion(currentQ - 1)}
                  disabled={currentQ === 0}
                  className="rounded-xl h-9 text-xs gap-1"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleFlagQuestion(currentQ)}
                  className={`rounded-xl h-9 text-xs gap-1.5 ${
                    flaggedIndices.includes(currentQ)
                      ? "border-amber-400 text-amber-600 bg-amber-500/10"
                      : "text-muted-foreground"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {flaggedIndices.includes(currentQ) ? "Flagged for Review" : "Flag Question"}
                </Button>
              </div>

              <div className="flex items-center gap-2">
                {currentQ < questions.length - 1 ? (
                  <Button
                    onClick={() => jumpToQuestion(currentQ + 1)}
                    className="rounded-xl h-9 text-xs gap-1 font-semibold"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={() => (isMock ? setShowReviewModal(true) : finishTest())}
                    className="rounded-xl h-9 text-xs gap-1.5 font-semibold bg-primary text-primary-foreground"
                  >
                    <BookCheck className="h-4 w-4" /> Finish Test
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── REVIEW MODAL BEFORE SUBMISSION ─── */}
        <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg">
                <ListFilter className="h-5 w-5 text-primary" /> Review Examination Status
              </DialogTitle>
              <DialogDescription>
                Check your answers and flagged items before submitting your test.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-secondary/50 border border-border/50">
                  <p className="text-xl font-bold font-display">{answeredCount}/{questions.length}</p>
                  <p className="text-[11px] text-muted-foreground">Answered</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700">
                  <p className="text-xl font-bold font-display">{flaggedCount}</p>
                  <p className="text-[11px]">Flagged for Review</p>
                </div>
                <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive">
                  <p className="text-xl font-bold font-display">{questions.length - answeredCount}</p>
                  <p className="text-[11px]">Unanswered</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground">Click any question to inspect or change:</p>
                <div className="grid grid-cols-10 gap-1.5 max-h-56 overflow-y-auto p-1 border rounded-xl bg-background">
                  {questions.map((_, i) => {
                    const isAns = answers[i] !== null && answers[i] !== undefined;
                    const isFlg = flaggedIndices.includes(i);
                    return (
                      <button
                        key={i}
                        onClick={() => jumpToQuestion(i)}
                        className={`h-8 rounded-lg text-xs font-semibold flex items-center justify-center relative transition-all ${
                          isFlg
                            ? "bg-amber-500/20 text-amber-700 border border-amber-500/50"
                            : isAns
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-primary/5 border border-primary/20 p-3 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Passing standard: </span>
                43 out of 50 (86%). Unanswered questions count as 0 marks.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setShowReviewModal(false)}>
                  Continue Test
                </Button>
                <Button onClick={finishTest} className="bg-primary text-primary-foreground font-semibold">
                  Submit & View Results
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* ─── TEST RESULTS & PERFORMANCE ANALYTICS ─── */}
        {mode === "results" && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto space-y-6"
          >
            <Card className="overflow-hidden border-border/60">
              <CardContent className="p-6 sm:p-8 text-center space-y-5">
                <div
                  className={`mx-auto h-20 w-20 rounded-2xl flex items-center justify-center ${
                    passed ? "bg-primary/10" : "bg-destructive/10"
                  }`}
                >
                  <Trophy className={`h-10 w-10 ${passed ? "text-primary" : "text-destructive"}`} />
                </div>

                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold">
                    {passed ? "Congratulations! You Passed 🎉" : "Not Quite Yet — Keep Practising"}
                  </h2>
                  <p className={`text-5xl font-display font-bold mt-2 ${passed ? "text-primary" : "text-destructive"}`}>
                    {percentage}%
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    <span className="font-semibold text-foreground">{score}</span> out of {questions.length} questions
                    answered correctly.
                    {isMock && (
                      <span className="block mt-1 font-medium">Official DVSA Pass Mark: {MOCK_PASS_MARK}/{MOCK_TEST_COUNT} (86%)</span>
                    )}
                  </p>
                </div>

                {/* Educational Disclaimer */}
                <div className="rounded-xl bg-secondary/50 border border-border/50 p-3 text-xs text-muted-foreground max-w-xl mx-auto text-left flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <p>
                    <strong>Educational Disclaimer:</strong> VisualDrive mock examination scores and test-ready analytics are
                    for structured learning practice only and do not constitute an official DVSA driving test result or
                    pass guarantee.
                  </p>
                </div>

                {/* Topic Breakdown */}
                <div className="text-left space-y-3 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">Official Category Breakdown</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleGenerateRevisionPlan}
                      className="h-7 text-xs rounded-xl gap-1.5 border-primary/30 text-primary"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> AI Revision Strategy
                    </Button>
                  </div>

                  <div className="grid gap-2">
                    {THEORY_TOPICS.map((topic) => {
                      const topicQs = questions.filter((tq) => tq.topic === topic);
                      if (topicQs.length === 0) return null;

                      const topicCorrect = topicQs.reduce((acc, tq) => {
                        const qIndex = questions.indexOf(tq);
                        return acc + (answers[qIndex] === tq.correct ? 1 : 0);
                      }, 0);
                      const topicPct = Math.round((topicCorrect / topicQs.length) * 100);

                      return (
                        <div
                          key={topic}
                          className="flex items-center gap-3 p-2.5 rounded-xl bg-secondary/30 border border-border/40 text-xs"
                        >
                          <span className="text-base">{TOPIC_ICONS[topic] || "📘"}</span>
                          <span className="flex-1 font-medium truncate">{topic}</span>
                          <span className="text-muted-foreground">{topicCorrect}/{topicQs.length} correct</span>
                          <Badge
                            variant={topicPct >= 85 ? "default" : topicPct >= 60 ? "secondary" : "destructive"}
                            className="text-[10px] h-5"
                          >
                            {topicPct}%
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Review Incorrect Answers with AI Assistance */}
                {questions.some((tq, i) => answers[i] !== tq.correct) && (
                  <div className="text-left space-y-3 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-destructive" /> Questions Requiring Review
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {questions.filter((tq, i) => answers[i] !== tq.correct).length} incorrect
                      </span>
                    </div>

                    <div className="space-y-3">
                      {questions.map((tq, i) => {
                        if (answers[i] === tq.correct) return null;
                        const userAns = answers[i] !== null && answers[i] !== undefined ? tq.options[answers[i]!] : "Unanswered";

                        return (
                          <div
                            key={tq.id}
                            className="p-4 rounded-xl border border-destructive/20 bg-destructive/[0.02] space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-xs leading-snug">{tq.question}</p>
                              <Badge variant="outline" className="text-[9px] shrink-0">
                                {tq.topic}
                              </Badge>
                            </div>

                            <div className="text-xs space-y-1">
                              <p className="text-destructive font-medium">Your answer: {userAns}</p>
                              <p className="text-primary font-medium">Correct answer: {tq.options[tq.correct]}</p>
                            </div>

                            <p className="text-[11px] text-muted-foreground leading-relaxed bg-background/80 p-2.5 rounded-lg border border-border/50">
                              <strong>Highway Code Rule:</strong> {tq.explanation}
                            </p>

                            <div className="flex justify-end pt-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRequestAiExplanation(tq, answers[i])}
                                className="h-7 text-xs rounded-xl border-primary/30 text-primary gap-1.5"
                              >
                                <Sparkles className="h-3 w-3" /> AI Why I Got This Wrong
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-3 border-t">
                  <Button
                    onClick={() => {
                      if (isMock) {
                        startMockTest();
                      } else {
                        resetQuiz();
                      }
                    }}
                    className="gap-2 rounded-xl"
                  >
                    <RotateCw className="h-4 w-4" /> Retake Test
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setMode("dashboard")}
                    className="rounded-xl"
                  >
                    Return to Theory Centre
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* ─── AI EXPLANATION MODAL ─── */}
        <Dialog open={!!explainingQuestion} onOpenChange={(open) => !open && setExplainingQuestion(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-5 w-5 text-primary" /> VisualDrive AI Tutor Explanation
              </DialogTitle>
              <DialogDescription className="text-xs">
                Targeted Highway Code explanation and road safety rationale.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {explainingQuestion && (
                <div className="rounded-xl bg-secondary/40 p-3 border border-border/50 space-y-1.5 text-xs">
                  <p className="font-semibold text-foreground">{explainingQuestion.question}</p>
                  <p className="text-primary font-medium">Correct Answer: {explainingQuestion.options[explainingQuestion.correct]}</p>
                </div>
              )}

              {aiExplanationLoading ? (
                <div className="py-8 flex flex-col items-center justify-center gap-2">
                  <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  <p className="text-xs text-muted-foreground">Consulting UK Highway Code & Road Regulations...</p>
                </div>
              ) : (
                <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-xs leading-relaxed text-foreground space-y-2">
                  <p className="whitespace-pre-wrap">{aiExplanationText}</p>
                  <div className="pt-2 border-t border-primary/10 text-[10px] text-muted-foreground flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-primary" /> Approved UK Driving School Learning Aid
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <Button size="sm" onClick={() => setExplainingQuestion(null)} className="rounded-xl">
                  Close Explanation
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* ─── AI REVISION PLAN MODAL ─── */}
        <Dialog open={showRevisionModal} onOpenChange={setShowRevisionModal}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-5 w-5 text-primary" /> Personalized AI Theory Revision Strategy
              </DialogTitle>
              <DialogDescription className="text-xs">
                Customized according to your recent mock test performance and identified weak areas.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {aiRevisionPlanLoading ? (
                <div className="py-10 flex flex-col items-center justify-center gap-2">
                  <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  <p className="text-xs text-muted-foreground">Generating personalized revision schedule...</p>
                </div>
              ) : aiRevisionPlan ? (
                <div className="space-y-3.5">
                  <div className="rounded-xl bg-primary/10 p-3 text-xs space-y-1">
                    <p className="font-bold text-foreground">{aiRevisionPlan.planTitle || "UK Theory Revision Plan"}</p>
                    <p className="text-muted-foreground">{aiRevisionPlan.actionableAdvice}</p>
                  </div>

                  {aiRevisionPlan.priorityTopics?.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs font-semibold">Priority Focus Categories:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {aiRevisionPlan.priorityTopics.map((pt: string) => (
                          <Badge key={pt} variant="secondary" className="text-xs">
                            {pt}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {aiRevisionPlan.dailySchedule?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold">Daily Study Roadmap:</p>
                      <div className="space-y-2">
                        {aiRevisionPlan.dailySchedule.map((ds: any, idx: number) => (
                          <div key={idx} className="p-2.5 rounded-xl border border-border/50 bg-secondary/30 text-xs flex items-center justify-between">
                            <div>
                              <span className="font-semibold text-primary">{ds.day}: </span>
                              <span className="text-foreground">{ds.focus}</span>
                            </div>
                            <span className="text-[11px] text-muted-foreground">{ds.durationMinutes} mins</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-[10px] text-muted-foreground border-t pt-2 italic">
                    {aiRevisionPlan.disclaimer || "For educational guidance only. Not an official DVSA guarantee."}
                  </p>
                </div>
              ) : null}

              <div className="flex justify-end gap-2 pt-2">
                <Button size="sm" onClick={() => setShowRevisionModal(false)} className="rounded-xl">
                  Got It
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* ─── OTHER MODES ─── */}
        {mode === "speed-round" && (
          <SpeedRound
            onBack={() => setMode("dashboard")}
            onComplete={(correct) => {
              let updated = { ...progress };
              updated = updateStreak(updated);
              if (correct > updated.speedRoundBest) updated.speedRoundBest = correct;
              saveProgress(updated);
            }}
          />
        )}

        {mode === "daily-challenge" && (
          <DailyChallenge
            onBack={() => setMode("dashboard")}
            alreadyCompleted={dailyCompleted}
            lastScore={todayScore ? { score: todayScore.score, total: todayScore.total } : undefined}
            onComplete={(sc, total) => {
              let updated = { ...progress };
              updated = updateStreak(updated);
              const today = new Date().toISOString().split("T")[0];
              const scores = [...(updated.dailyChallenge?.scores || []), { date: today, score: sc, total }].slice(-30);
              let dcStreak = 1;
              for (let i = scores.length - 2; i >= 0; i--) {
                const d = new Date(scores[i].date);
                const prev = new Date(scores[i + 1].date);
                const diff = (prev.getTime() - d.getTime()) / 86400000;
                if (diff <= 1) dcStreak++;
                else break;
              }
              updated.dailyChallenge = {
                lastDate: today,
                scores,
                bestStreak: Math.max(updated.dailyChallenge?.bestStreak || 0, dcStreak),
              };
              saveProgress(updated);
            }}
          />
        )}

        {mode === "review" && (
          <ReviewMode
            dueQuestionIds={dueReviews}
            onBack={() => setMode("dashboard")}
            onAnswer={(qId, correct) => {
              const updated = markReviewed(progress, qId, correct);
              saveProgress(updated);
            }}
            onComplete={() => setMode("dashboard")}
          />
        )}

        {mode === "hazard-perception" && <HazardPerception onBack={() => setMode("dashboard")} />}
        {mode === "study-notes" && <PrintableStudyNotes progress={progress} onBack={() => setMode("dashboard")} />}
        {mode === "highway-code" && <HighwayCodeLibrary onBack={() => setMode("dashboard")} />}
        {mode === "mock-history" && <MockTestHistory history={progress.mockHistory} onBack={() => setMode("dashboard")} />}
        {mode === "flagged-questions" && (
          <FlaggedQuestions
            flaggedQuestions={progress.flaggedQuestions}
            onBack={() => setMode("dashboard")}
            onRemoveFlag={(qId) => {
              const updated = {
                ...progress,
                flaggedQuestions: progress.flaggedQuestions.filter((f) => f.questionId !== qId),
              };
              saveProgress(updated);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default StudentTheorySection;
