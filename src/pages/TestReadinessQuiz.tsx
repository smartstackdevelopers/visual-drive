import { useState, useMemo, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, CheckCircle, XCircle, RotateCw, Trophy, ArrowLeft, Timer, ChevronRight, Lock, Target, BarChart3, Clock, Flame, Zap, Calendar, Eye, RotateCcw, FileText, BookOpen, Flag, History } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import RoadSign from "@/components/RoadSign";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useTheoryProgress, updateStreak, addWrongAnswer, markReviewed, getDueReviews } from "@/hooks/useTheoryProgress";
import {
  ALL_QUESTIONS,
  THEORY_TOPICS,
  MOCK_TEST_COUNT,
  MOCK_PASS_MARK,
  getQuestionsByTopic,
  getRandomQuestions,
  TOPIC_ICONS,
  type TheoryQuestion,
} from "@/data/theory-questions";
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

type Mode = "dashboard" | "quiz" | "results" | "speed-round" | "daily-challenge" | "review" | "hazard-perception" | "study-notes" | "highway-code" | "mock-history" | "flagged-questions";

const TestReadinessQuiz = () => {
  useSEO({
    title: "Free Theory Test Practice — 800+ Questions",
    description: "Practice for your UK driving theory test with 800+ DVSA-standard questions, mock tests, hazard perception, and daily challenges. Track your progress free.",
    path: "/quiz",
    breadcrumbs: [{ name: "Theory Practice", path: "/quiz" }],
    ogImage: "https://visualdrive.co.uk/og/og-quiz.jpg",
  });
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlMode = (searchParams.get("mode") || (searchParams.get("tab") === "hazard" ? "hazard-perception" : null)) as Mode | null;
  const { progress, saveProgress, loading: progressLoading } = useTheoryProgress();
  const [mode, setMode] = useState<Mode>(urlMode || "dashboard");

  useEffect(() => {
    const m = (searchParams.get("mode") || (searchParams.get("tab") === "hazard" ? "hazard-perception" : null)) as Mode | null;
    if (m) setMode(m);
  }, [searchParams]);
  const [questions, setQuestions] = useState<TheoryQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [quizTitle, setQuizTitle] = useState("");
  const [isMock, setIsMock] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    if (!timerActive || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { setTimerActive(false); setMode("results"); return 0; }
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
    setQuestions(qs.sort(() => Math.random() - 0.5));
    setQuizTitle(topic);
    setIsMock(false);
    setTimerActive(false);
    resetQuiz();
  };

  const startMockTest = () => {
    setQuestions(getRandomQuestions(MOCK_TEST_COUNT));
    setQuizTitle("Mock Theory Test");
    setIsMock(true);
    setTimeLeft(57 * 60);
    setTimerActive(true);
    resetQuiz();
  };

  const resetQuiz = () => {
    setCurrentQ(0);
    setSelected(null);
    setAnswers([]);
    setShowResult(false);
    setMode("quiz");
  };

  const handleSelect = (idx: number) => {
    if (showResult) return;
    setSelected(idx);
    setShowResult(true);
    setAnswers([...answers, idx]);

    // Track wrong answers for spaced repetition
    const q = questions[currentQ];
    if (idx !== q.correct) {
      const updated = addWrongAnswer(progress, q.id);
      saveProgress(updated);
    }
  };

  const handleFlagQuestion = () => {
    const q = questions[currentQ];
    const already = progress.flaggedQuestions.find(f => f.questionId === q.id);
    if (already) return;
    const updated = {
      ...progress,
      flaggedQuestions: [
        ...progress.flaggedQuestions,
        { questionId: q.id, timestamp: new Date().toISOString(), reason: "guessed" as const },
      ],
    };
    saveProgress(updated);
  };

  const isCurrentFlagged = questions[currentQ] ? progress.flaggedQuestions.some(f => f.questionId === questions[currentQ].id) : false;

  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelected(null);
      setShowResult(false);
    } else {
      setTimerActive(false);
      setMode("results");
    }
  };

  const score = answers.reduce((acc, ans, i) => acc + (ans === questions[i]?.correct ? 1 : 0), 0);
  const percentage = questions.length ? Math.round((score / questions.length) * 100) : 0;
  const passed = isMock ? score >= MOCK_PASS_MARK : percentage >= 85;
  const q = questions[currentQ];

  // Save progress when results are shown
  useEffect(() => {
    if (mode !== "results" || questions.length === 0) return;
    let updated = { ...progress };
    updated = updateStreak(updated);
    if (isMock) {
      updated.mock = { ...updated.mock };
      updated.mock.attempts += 1;
      if (passed) updated.mock.passed += 1;
      if (percentage > updated.mock.bestScore) updated.mock.bestScore = percentage;
      updated.mock.lastAttempt = new Date().toISOString();
      // Save to mock history
      const topicBreakdown: Record<string, { correct: number; total: number }> = {};
      questions.forEach((tq, idx) => {
        if (!topicBreakdown[tq.topic]) topicBreakdown[tq.topic] = { correct: 0, total: 0 };
        topicBreakdown[tq.topic].total++;
        if (answers[idx] === tq.correct) topicBreakdown[tq.topic].correct++;
      });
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
      ].slice(-50); // Keep last 50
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

  const dueReviews = useMemo(() => getDueReviews(progress), [progress]);

  const topicCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    THEORY_TOPICS.forEach((t) => { counts[t] = getQuestionsByTopic(t).length; });
    return counts;
  }, []);

  const overallStats = useMemo(() => {
    let totalAttempted = 0, totalCorrect = 0, topicsStarted = 0, topicsMastered = 0;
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
      totalAttempted, totalCorrect,
      accuracy: totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0,
      topicsStarted, topicsMastered,
      overallProgress: Math.round((topicsMastered / THEORY_TOPICS.length) * 100),
    };
  }, [progress]);

  const todayStr = new Date().toISOString().split("T")[0];
  const dailyCompleted = progress.dailyChallenge?.lastDate === todayStr;
  const todayScore = progress.dailyChallenge?.scores?.find(s => s.date === todayStr);

  // Access gate
  if (!loading && (!user || (role && role !== "student"))) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container px-4 pt-24 pb-16 max-w-lg">
          <Card className="text-center">
            <CardContent className="p-8 space-y-4">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
                <Lock className="h-8 w-8 text-muted-foreground" />
              </div>
              <h1 className="font-display text-2xl font-bold">Students Only</h1>
              <p className="text-muted-foreground text-sm">Sign up for a free student account to access all theory practice materials.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <Button onClick={() => navigate("/register")}>Create Free Account</Button>
                <Button variant="outline" onClick={() => navigate("/login")}>Sign In</Button>
              </div>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container px-4 pt-24 pb-16 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 pt-24 pb-16 max-w-4xl">
        <AnimatePresence mode="wait">
          {/* ─── DASHBOARD ─── */}
          {mode === "dashboard" && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold">Theory Test Centre</h1>
                  <p className="text-sm text-muted-foreground">{ALL_QUESTIONS.length} questions · {THEORY_TOPICS.length} topics</p>
                </div>
              </div>

              {/* Exam Readiness Score */}
              <ExamReadinessScore progress={progress} />

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Card><CardContent className="p-3.5 text-center">
                  <Target className="h-4 w-4 text-primary mx-auto mb-1" />
                  <p className="text-xl font-bold font-display">{overallStats.accuracy}%</p>
                  <p className="text-[10px] text-muted-foreground">Accuracy</p>
                </CardContent></Card>
                <Card><CardContent className="p-3.5 text-center">
                  <BarChart3 className="h-4 w-4 text-primary mx-auto mb-1" />
                  <p className="text-xl font-bold font-display">{overallStats.totalAttempted}</p>
                  <p className="text-[10px] text-muted-foreground">Answered</p>
                </CardContent></Card>
                <Card><CardContent className="p-3.5 text-center">
                  <Flame className="h-4 w-4 text-primary mx-auto mb-1" />
                  <p className="text-xl font-bold font-display">{progress.streak?.count || 0}</p>
                  <p className="text-[10px] text-muted-foreground">Day Streak</p>
                </CardContent></Card>
                <Card><CardContent className="p-3.5 text-center">
                  <Trophy className="h-4 w-4 text-primary mx-auto mb-1" />
                  <p className="text-xl font-bold font-display">{progress.mock.passed}</p>
                  <p className="text-[10px] text-muted-foreground">Mocks Passed</p>
                </CardContent></Card>
              </div>

              {/* Quick Actions Row */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                <button onClick={() => setMode("daily-challenge")} className="relative flex flex-col items-center gap-1.5 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <Calendar className="h-5 w-5 text-primary" />
                  <p className="text-xs font-semibold">Daily Challenge</p>
                  {dailyCompleted && <Badge className="absolute top-1.5 right-1.5 text-[8px] h-4 bg-primary/20 text-primary border-0">Done</Badge>}
                </button>
                <button onClick={() => setMode("speed-round")} className="flex flex-col items-center gap-1.5 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <Zap className="h-5 w-5 text-primary" />
                  <p className="text-xs font-semibold">Speed Round</p>
                  {progress.speedRoundBest > 0 && <p className="text-[10px] text-muted-foreground">Best: {progress.speedRoundBest}</p>}
                </button>
                <button onClick={() => setMode("review")} className="relative flex flex-col items-center gap-1.5 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <RotateCcw className="h-5 w-5 text-primary" />
                  <p className="text-xs font-semibold">Review</p>
                  {dueReviews.length > 0 && <Badge className="absolute top-1.5 right-1.5 text-[8px] h-4 bg-destructive text-destructive-foreground border-0">{dueReviews.length}</Badge>}
                </button>
                <button onClick={() => setMode("hazard-perception")} className="flex flex-col items-center gap-1.5 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <Eye className="h-5 w-5 text-primary" />
                  <p className="text-xs font-semibold">Hazard Perception</p>
                </button>
                <button onClick={() => setMode("study-notes")} className="flex flex-col items-center gap-1.5 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <FileText className="h-5 w-5 text-primary" />
                  <p className="text-xs font-semibold">Study Notes</p>
                </button>
                <button onClick={() => setMode("highway-code")} className="flex flex-col items-center gap-1.5 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <p className="text-xs font-semibold">Highway Code</p>
                </button>
                <button onClick={() => setMode("mock-history")} className="relative flex flex-col items-center gap-1.5 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <History className="h-5 w-5 text-primary" />
                  <p className="text-xs font-semibold">Mock History</p>
                  {progress.mockHistory.length > 0 && <p className="text-[10px] text-muted-foreground">{progress.mockHistory.length} tests</p>}
                </button>
                <button onClick={() => setMode("flagged-questions")} className="relative flex flex-col items-center gap-1.5 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <Flag className="h-5 w-5 text-primary" />
                  <p className="text-xs font-semibold">Flagged</p>
                  {progress.flaggedQuestions.length > 0 && <Badge className="absolute top-1.5 right-1.5 text-[8px] h-4 bg-amber-500/20 text-amber-600 border-0">{progress.flaggedQuestions.length}</Badge>}
                </button>
              </div>

              {/* Mock Test */}
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Timer className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="font-display text-base font-bold">Mock Theory Test</h2>
                      <p className="text-xs text-muted-foreground mt-0.5">{MOCK_TEST_COUNT} questions · 57 min · Pass: {MOCK_PASS_MARK}/{MOCK_TEST_COUNT}</p>
                      {progress.mock.attempts > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          <Badge variant="secondary" className="text-[10px]">{progress.mock.attempts} attempts</Badge>
                          <Badge variant="secondary" className="text-[10px]">Best: {progress.mock.bestScore}%</Badge>
                        </div>
                      )}
                    </div>
                    <Button onClick={startMockTest} size="sm" className="shrink-0 w-full sm:w-auto">Start Mock</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Achievements */}
              <TheoryAchievements progress={progress} />

              {/* Topics */}
              <div className="space-y-3">
                <h2 className="font-display text-base font-bold">Practice by Topic</h2>
                <div className="grid gap-1.5">
                  {THEORY_TOPICS.map((topic) => {
                    const tp = progress.topics[topic];
                    const mastered = tp && tp.bestScore >= 85;
                    const started = tp && tp.attempted > 0;
                    return (
                      <button key={topic} onClick={() => startTopicQuiz(topic)} className="w-full flex items-center gap-3 p-3 sm:p-3.5 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all text-left group">
                        <span className="text-lg sm:text-xl">{TOPIC_ICONS[topic]}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-xs sm:text-sm truncate">{topic}</p>
                            {mastered && <Badge className="text-[9px] h-4 bg-primary/20 text-primary border-0">Mastered</Badge>}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-[10px] text-muted-foreground">{topicCounts[topic]} Qs</p>
                            {started && <><span className="text-[10px] text-muted-foreground">·</span><p className="text-[10px] text-muted-foreground">Best: {tp.bestScore}%</p></>}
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

          {/* ─── QUIZ MODE ─── */}
          {mode === "quiz" && q && (
            <motion.div key={`q-${currentQ}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 max-w-3xl mx-auto">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => { setMode("dashboard"); setTimerActive(false); }}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{quizTitle}</p>
                  <p className="text-xs text-muted-foreground">Question {currentQ + 1} of {questions.length}</p>
                </div>
                {isMock && timerActive && (
                  <div className={`flex items-center gap-1.5 text-sm font-mono font-semibold ${timeLeft < 300 ? "text-destructive" : "text-muted-foreground"}`}>
                    <Clock className="h-4 w-4" />
                    {formatTime(timeLeft)}
                  </div>
                )}
                <span className="text-xs text-muted-foreground font-medium">{Math.round(((currentQ + 1) / questions.length) * 100)}%</span>
              </div>
              <Progress value={((currentQ + 1) / questions.length) * 100} className="h-1.5" />

              <Card className="border-border">
                <CardContent className="p-5 sm:p-6 space-y-5">
                  {q.signKey && (
                    <div className="flex justify-center py-2">
                      <RoadSign signKey={q.signKey} size={100} />
                    </div>
                  )}
                  <h2 className="font-display text-lg sm:text-xl font-semibold">{q.question}</h2>
                  <div className="space-y-2">
                    {q.options.map((opt, i) => {
                      let cls = "rounded-lg border border-border p-3.5 text-sm cursor-pointer transition-all hover:border-primary/50";
                      if (showResult) {
                        if (i === q.correct) cls = "rounded-lg border-2 border-primary bg-primary/10 p-3.5 text-sm";
                        else if (i === selected && i !== q.correct) cls = "rounded-lg border-2 border-destructive bg-destructive/10 p-3.5 text-sm";
                        else cls = "rounded-lg border border-border p-3.5 text-sm opacity-50";
                      }
                      return (
                        <button key={i} onClick={() => handleSelect(i)} className={`${cls} w-full text-left flex items-center gap-3`} disabled={showResult}>
                          <span className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center text-xs font-bold shrink-0">{String.fromCharCode(65 + i)}</span>
                          <span className="flex-1">{opt}</span>
                          {showResult && i === q.correct && <CheckCircle className="h-4 w-4 text-primary shrink-0" />}
                          {showResult && i === selected && i !== q.correct && <XCircle className="h-4 w-4 text-destructive shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {showResult && (
                    <div className="rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">Explanation: </span>{q.explanation}
                    </div>
                  )}
                </CardContent>
              </Card>
              {showResult && (
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    className={`gap-1.5 text-xs ${isCurrentFlagged ? "border-amber-400 text-amber-600 bg-amber-50" : ""}`}
                    onClick={handleFlagQuestion}
                    disabled={isCurrentFlagged}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    {isCurrentFlagged ? "Flagged" : "Flag as Guessed"}
                  </Button>
                  <Button onClick={nextQuestion}>{currentQ < questions.length - 1 ? "Next Question" : "See Results"}</Button>
                </div>
              )}
            </motion.div>
          )}

          {/* ─── RESULTS ─── */}
          {mode === "results" && (
            <motion.div key="results" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
              <Card>
                <CardContent className="p-6 sm:p-8 text-center space-y-5">
                  <div className={`mx-auto h-20 w-20 rounded-2xl flex items-center justify-center ${passed ? "bg-primary/10" : "bg-destructive/10"}`}>
                    <Trophy className={`h-10 w-10 ${passed ? "text-primary" : "text-destructive"}`} />
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold">{passed ? "You Passed! 🎉" : "Not Quite Yet"}</h1>
                  <p className={`text-5xl font-display font-bold ${passed ? "text-primary" : "text-destructive"}`}>{percentage}%</p>
                  <p className="text-muted-foreground">
                    <span className="font-semibold text-foreground">{score}</span> out of {questions.length} correct.
                    {isMock && <span className="block mt-1 text-sm">Pass mark: {MOCK_PASS_MARK}/{MOCK_TEST_COUNT}</span>}
                  </p>

                  {isMock && (
                    <div className="text-left space-y-2 pt-4 border-t">
                      <p className="text-sm font-semibold mb-3">Topic Breakdown</p>
                      {THEORY_TOPICS.map((topic) => {
                        const topicQs = questions.filter(tq => tq.topic === topic);
                        if (topicQs.length === 0) return null;
                        const topicCorrect = topicQs.reduce((acc, tq) => {
                          const qIndex = questions.indexOf(tq);
                          return acc + (answers[qIndex] === tq.correct ? 1 : 0);
                        }, 0);
                        const topicPct = Math.round((topicCorrect / topicQs.length) * 100);
                        return (
                          <div key={topic} className="flex items-center gap-2 text-sm">
                            <span className="text-base">{TOPIC_ICONS[topic]}</span>
                            <span className="flex-1 truncate text-muted-foreground">{topic}</span>
                            <span className={`font-semibold ${topicPct >= 85 ? "text-primary" : topicPct >= 60 ? "text-foreground" : "text-destructive"}`}>
                              {topicCorrect}/{topicQs.length}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                    <Button onClick={() => { resetQuiz(); setQuestions(isMock ? getRandomQuestions(MOCK_TEST_COUNT) : questions.sort(() => Math.random() - 0.5)); if (isMock) { setTimeLeft(57 * 60); setTimerActive(true); } }} className="gap-2">
                      <RotateCw className="h-4 w-4" /> Try Again
                    </Button>
                    <Button variant="outline" onClick={() => setMode("dashboard")}>Back to Dashboard</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── SPEED ROUND ─── */}
          {mode === "speed-round" && (
            <SpeedRound
              onBack={() => setMode("dashboard")}
              onComplete={(correct, total) => {
                let updated = { ...progress };
                updated = updateStreak(updated);
                if (correct > updated.speedRoundBest) updated.speedRoundBest = correct;
                saveProgress(updated);
              }}
            />
          )}

          {/* ─── DAILY CHALLENGE ─── */}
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
                
                // Calculate daily challenge streak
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

          {/* ─── REVIEW MODE ─── */}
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

          {/* ─── HAZARD PERCEPTION ─── */}
          {mode === "hazard-perception" && (
            <HazardPerception onBack={() => setMode("dashboard")} />
          )}

          {/* ─── STUDY NOTES ─── */}
          {mode === "study-notes" && (
            <PrintableStudyNotes progress={progress} onBack={() => setMode("dashboard")} />
          )}

          {/* ─── HIGHWAY CODE ─── */}
          {mode === "highway-code" && (
            <HighwayCodeLibrary onBack={() => setMode("dashboard")} />
          )}
          {/* ─── MOCK HISTORY ─── */}
          {mode === "mock-history" && (
            <MockTestHistory history={progress.mockHistory} onBack={() => setMode("dashboard")} />
          )}

          {/* ─── FLAGGED QUESTIONS ─── */}
          {mode === "flagged-questions" && (
            <FlaggedQuestions
              flaggedQuestions={progress.flaggedQuestions}
              onBack={() => setMode("dashboard")}
              onRemoveFlag={(qId) => {
                const updated = {
                  ...progress,
                  flaggedQuestions: progress.flaggedQuestions.filter(f => f.questionId !== qId),
                };
                saveProgress(updated);
              }}
            />
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
};

export default TestReadinessQuiz;
