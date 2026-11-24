import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface TopicProgress {
  attempted: number;
  correct: number;
  bestScore: number;
  lastAttempt: string | null;
}

interface MockProgress {
  attempts: number;
  passed: number;
  bestScore: number;
  lastAttempt: string | null;
}

interface StreakData {
  count: number;
  lastDate: string | null;
}

interface WrongAnswer {
  questionId: number;
  timestamp: string;
  reviewCount: number;
  nextReview: string;
}

interface DailyChallenge {
  lastDate: string | null;
  scores: { date: string; score: number; total: number }[];
  bestStreak: number;
}

export interface MockHistoryEntry {
  date: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  topicBreakdown?: Record<string, { correct: number; total: number }>;
}

export interface FlaggedQuestion {
  questionId: number;
  timestamp: string;
  reason: "guessed" | "unsure";
}

export interface TheoryProgress {
  topics: Record<string, TopicProgress>;
  mock: MockProgress;
  streak: StreakData;
  testDate: string | null;
  theoryPassed: boolean;
  drivingTestDate: string | null;
  wrongAnswers: WrongAnswer[];
  dailyChallenge: DailyChallenge;
  speedRoundBest: number;
  mockHistory: MockHistoryEntry[];
  flaggedQuestions: FlaggedQuestion[];
}

const DEFAULT_PROGRESS: TheoryProgress = {
  topics: {},
  mock: { attempts: 0, passed: 0, bestScore: 0, lastAttempt: null },
  streak: { count: 0, lastDate: null },
  testDate: null,
  theoryPassed: false,
  drivingTestDate: null,
  wrongAnswers: [],
  dailyChallenge: { lastDate: null, scores: [], bestStreak: 0 },
  speedRoundBest: 0,
  mockHistory: [],
  flaggedQuestions: [],
};

export function updateStreak(progress: TheoryProgress): TheoryProgress {
  const today = new Date().toISOString().split("T")[0];
  const last = progress.streak?.lastDate;
  if (last === today) return progress;

  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  const newCount = last === yesterday ? (progress.streak?.count || 0) + 1 : 1;

  return {
    ...progress,
    streak: { count: newCount, lastDate: today },
  };
}

// Spaced repetition intervals (in hours): 1h, 4h, 1d, 3d, 7d, 14d, 30d
const REVIEW_INTERVALS = [1, 4, 24, 72, 168, 336, 720];

export function addWrongAnswer(progress: TheoryProgress, questionId: number): TheoryProgress {
  const existing = progress.wrongAnswers.find(w => w.questionId === questionId);
  const now = new Date().toISOString();
  
  if (existing) {
    // Reset review count on re-miss
    existing.reviewCount = 0;
    existing.timestamp = now;
    existing.nextReview = now;
    return { ...progress, wrongAnswers: [...progress.wrongAnswers] };
  }

  return {
    ...progress,
    wrongAnswers: [
      ...progress.wrongAnswers,
      { questionId, timestamp: now, reviewCount: 0, nextReview: now },
    ],
  };
}

export function markReviewed(progress: TheoryProgress, questionId: number, correct: boolean): TheoryProgress {
  const updated = progress.wrongAnswers.map(w => {
    if (w.questionId !== questionId) return w;
    if (correct) {
      const newCount = w.reviewCount + 1;
      const intervalHours = REVIEW_INTERVALS[Math.min(newCount, REVIEW_INTERVALS.length - 1)];
      const nextReview = new Date(Date.now() + intervalHours * 3600000).toISOString();
      return { ...w, reviewCount: newCount, nextReview };
    }
    // Wrong again - reset
    return { ...w, reviewCount: 0, nextReview: new Date().toISOString() };
  });

  // Remove fully learned (reviewed 7+ times correctly)
  const filtered = updated.filter(w => w.reviewCount < REVIEW_INTERVALS.length);

  return { ...progress, wrongAnswers: filtered };
}

export function getDueReviews(progress: TheoryProgress): number[] {
  const now = new Date().toISOString();
  return progress.wrongAnswers
    .filter(w => w.nextReview <= now)
    .map(w => w.questionId);
}

export function useTheoryProgress() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<TheoryProgress>(DEFAULT_PROGRESS);
  const [loading, setLoading] = useState(true);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!user) {
      setProgress(DEFAULT_PROGRESS);
      setLoading(false);
      return;
    }

    const load = async () => {
      const { data } = await supabase
        .from("theory_progress")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (data) {
        const topicScores = (typeof data.topic_scores === "object" && data.topic_scores !== null ? data.topic_scores : {}) as unknown as Record<string, TopicProgress>;
        const mockScores = (typeof data.mock_scores === "object" && data.mock_scores !== null ? data.mock_scores : DEFAULT_PROGRESS.mock) as unknown as MockProgress;
        const streak = (typeof data.streak === "object" && data.streak !== null ? data.streak : DEFAULT_PROGRESS.streak) as unknown as StreakData;
        const wrongAnswers = (Array.isArray((data as any).wrong_answers) ? (data as any).wrong_answers : []) as WrongAnswer[];
        const dailyChallenge = (typeof (data as any).daily_challenge === "object" && (data as any).daily_challenge !== null ? (data as any).daily_challenge : DEFAULT_PROGRESS.dailyChallenge) as DailyChallenge;
        const speedRoundBest = (typeof (data as any).speed_round_best === "number" ? (data as any).speed_round_best : 0);

        const mockHistory = (Array.isArray((data as any).mock_history) ? (data as any).mock_history : []) as MockHistoryEntry[];
        const flaggedQuestions = (Array.isArray((data as any).flagged_questions) ? (data as any).flagged_questions : []) as FlaggedQuestion[];

        // Extract theoryPassed and drivingTestDate from mock_scores JSON (stored there to avoid schema changes)
        const rawMock = (typeof data.mock_scores === "object" && data.mock_scores !== null ? data.mock_scores : {}) as any;
        const theoryPassed = rawMock.theoryPassed === true;
        const drivingTestDate = typeof rawMock.drivingTestDate === "string" ? rawMock.drivingTestDate : null;

        setProgress({
          topics: topicScores,
          mock: mockScores,
          streak,
          testDate: data.test_date,
          theoryPassed,
          drivingTestDate,
          wrongAnswers,
          dailyChallenge,
          speedRoundBest,
          mockHistory,
          flaggedQuestions,
        });
      }
      setLoading(false);
    };

    load();
  }, [user]);

  const saveProgress = useCallback(
    (updated: TheoryProgress) => {
      setProgress(updated);
      if (!user) return;

      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(async () => {
        await supabase.from("theory_progress").upsert(
          {
            user_id: user.id,
            topic_scores: updated.topics as any,
            mock_scores: { ...updated.mock, theoryPassed: updated.theoryPassed, drivingTestDate: updated.drivingTestDate } as any,
            streak: updated.streak as any,
            test_date: updated.testDate,
            wrong_answers: updated.wrongAnswers as any,
            daily_challenge: updated.dailyChallenge as any,
            speed_round_best: updated.speedRoundBest,
            mock_history: updated.mockHistory as any,
            flagged_questions: updated.flaggedQuestions as any,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );
      }, 500);
    },
    [user]
  );

  return { progress, saveProgress, loading };
}
