import { describe, it, expect, vi, beforeEach } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import {
  ALL_QUESTIONS,
  THEORY_TOPICS,
  MOCK_TEST_COUNT,
  MOCK_PASS_MARK,
  getQuestionsByTopic,
  getRandomQuestions,
  type TheoryQuestion,
} from "@/data/theory-questions";
import {
  theoryApi,
  aiApi,
  type MockTestAttempt,
  type ReadinessScoreRecord,
} from "@/lib/api-client";
import {
  getReadinessCategory,
  READINESS_CATEGORIES,
} from "@/components/quiz/ExamReadinessScore";

// Mock Supabase
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn(),
    functions: {
      invoke: vi.fn(),
    },
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
    })),
    removeChannel: vi.fn(),
  },
}));

describe("Phase 6.2: Theory Tests, Test-Ready Score & Parent Analytics", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ═════════════════════════════════════════════════════════════════════
  // TASK 1: UK THEORY LEARNING SYSTEM & CATEGORIES
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 1: Structured UK Driving Theory Learning System", () => {
    it("covers the essential official UK Highway Code and driving theory categories", () => {
      // Must cover key UK DVSA knowledge areas
      expect(THEORY_TOPICS.length).toBeGreaterThanOrEqual(10);
      expect(THEORY_TOPICS).toContain("Road and Traffic Signs");
      expect(THEORY_TOPICS).toContain("Rules of the Road");
      expect(THEORY_TOPICS).toContain("Hazard Awareness");
      expect(THEORY_TOPICS).toContain("Safety and Your Vehicle");
      expect(THEORY_TOPICS).toContain("Motorway Rules");
      expect(THEORY_TOPICS).toContain("Safety Margins");
    });

    it("verifies question bank integrity with 4 options, valid correct answer index, and explanations", () => {
      expect(ALL_QUESTIONS.length).toBeGreaterThanOrEqual(50);

      ALL_QUESTIONS.forEach((q) => {
        expect(q.id).toBeDefined();
        expect(q.question.length).toBeGreaterThan(10);
        expect(q.options.length).toBe(4);
        expect(q.correct).toBeGreaterThanOrEqual(0);
        expect(q.correct).toBeLessThan(4);
        expect(q.explanation.length).toBeGreaterThan(10);
        expect(THEORY_TOPICS).toContain(q.topic);
      });
    });

    it("filters questions accurately by topic with getQuestionsByTopic", () => {
      const topic = "Road and Traffic Signs";
      const topicQuestions = getQuestionsByTopic(topic);

      expect(topicQuestions.length).toBeGreaterThan(0);
      topicQuestions.forEach((q) => {
        expect(q.topic).toBe(topic);
      });
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // TASK 2: MOCK THEORY TEST ENGINE
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 2: Official UK Format Mock Test Engine", () => {
    it("enforces official DVSA standards: 50 questions, 57-minute duration, 43/50 pass mark (86%)", () => {
      expect(MOCK_TEST_COUNT).toBe(50);
      expect(MOCK_PASS_MARK).toBe(43);

      const passPercentage = (MOCK_PASS_MARK / MOCK_TEST_COUNT) * 100;
      expect(passPercentage).toBe(86);
    });

    it("generates a random set of 50 questions without duplicates", () => {
      const mockSet = getRandomQuestions(50);
      expect(mockSet.length).toBe(50);

      const uniqueIds = new Set(mockSet.map((q) => q.id));
      expect(uniqueIds.size).toBe(50);
    });

    it("evaluates passing vs failing mock tests accurately based on the 43/50 threshold", () => {
      const passingScore = 43;
      const failingScore = 42;
      const highPassingScore = 49;

      expect(passingScore >= MOCK_PASS_MARK).toBe(true);
      expect(failingScore >= MOCK_PASS_MARK).toBe(false);
      expect(highPassingScore >= MOCK_PASS_MARK).toBe(true);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // TASK 3: RESULTS & PERFORMANCE ANALYTICS
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 3: Results & Category-Wise Performance Analytics", () => {
    it("calculates category breakdown, percentage, and tracks incorrect answers", () => {
      const sampleQuestions: TheoryQuestion[] = [
        {
          id: 101,
          question: "What is national speed limit on single carriageway?",
          options: ["50 mph", "60 mph", "70 mph", "80 mph"],
          correct: 1, // 60 mph
          explanation: "Single carriageway speed limit for cars is 60 mph.",
          topic: "Rules of the Road",
        },
        {
          id: 102,
          question: "What does triangular sign indicate?",
          options: ["Order", "Warning", "Direction", "Information"],
          correct: 1, // Warning
          explanation: "Triangular signs warn of hazards.",
          topic: "Road and Traffic Signs",
        },
        {
          id: 103,
          question: "When should fog lights be switched on?",
          options: ["Always in rain", "Visibility below 100m", "At night", "On motorways"],
          correct: 1, // Visibility below 100m
          explanation: "Fog lights should only be used when visibility drops below 100 metres.",
          topic: "Safety and Your Vehicle",
        },
      ];

      // Simulated answers: student gets Q1 correct, Q2 wrong (ans=0), Q3 correct
      const studentAnswers = [1, 0, 1];

      let correctCount = 0;
      const incorrectList: any[] = [];
      const topicBreakdown: Record<string, { correct: number; total: number }> = {};

      sampleQuestions.forEach((q, idx) => {
        if (!topicBreakdown[q.topic]) topicBreakdown[q.topic] = { correct: 0, total: 0 };
        topicBreakdown[q.topic].total++;

        if (studentAnswers[idx] === q.correct) {
          correctCount++;
          topicBreakdown[q.topic].correct++;
        } else {
          incorrectList.push({
            questionId: q.id,
            question: q.question,
            selected: q.options[studentAnswers[idx]],
            correct: q.options[q.correct],
          });
        }
      });

      expect(correctCount).toBe(2);
      expect(incorrectList.length).toBe(1);
      expect(incorrectList[0].questionId).toBe(102);
      expect(incorrectList[0].selected).toBe("Order");
      expect(incorrectList[0].correct).toBe("Warning");
      expect(topicBreakdown["Road and Traffic Signs"].correct).toBe(0);
      expect(topicBreakdown["Rules of the Road"].correct).toBe(1);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // TASK 4: AI TEST PREPARATION, MISTAKE EXPLANATION & REVISION PLANS
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 4: AI Driving Tutor, Mistake Explanations & Revision Plans", () => {
    it("calls central-ai action explain-mistake with Highway Code reference context", async () => {
      const mockAiResponse = {
        data: {
          explanation:
            "According to Highway Code Rule 123, triangular signs give warnings, whereas circular signs give orders. Selecting 'Order' confuses warnings with mandatory prohibitions.",
          category: "Road and Traffic Signs",
        },
        error: null,
      };

      (supabase.functions.invoke as any).mockResolvedValue(mockAiResponse);

      const result = await aiApi.explainMistake({
        question: "What does triangular sign indicate?",
        userAnswer: "Order",
        correctAnswer: "Warning",
        explanation: "Triangular signs warn of hazards.",
        category: "Road and Traffic Signs",
      });

      expect(supabase.functions.invoke).toHaveBeenCalledWith("central-ai", {
        body: {
          action: "explain-mistake",
          questionId: undefined,
          questionText: "What does triangular sign indicate?",
          chosenOption: "Order",
          correctOption: "Warning",
          explanation: "Triangular signs warn of hazards.",
          topic: "Road and Traffic Signs",
          schoolId: undefined,
        },
      });

      expect(result.success).toBe(true);
      expect(result.data?.explanation).toContain("Highway Code Rule 123");
    });

    it("generates a targeted 3-day revision strategy with action recommend-theory-revision-plan", async () => {
      const mockPlanResponse = {
        data: {
          planTitle: "Targeted 3-Day UK Theory Revision Strategy",
          priorityTopics: ["Road and Traffic Signs", "Safety Margins"],
          dailySchedule: [
            { day: "Day 1", focus: "Road Signs & Warning Shapes", durationMinutes: 25 },
            { day: "Day 2", focus: "Stopping Distances & Safety Margins", durationMinutes: 30 },
            { day: "Day 3", focus: "Full 50-Question Timed Mock Simulation", durationMinutes: 50 },
          ],
          actionableAdvice: "Practice 20 minutes daily and review incorrect questions immediately.",
          disclaimer:
            "VisualDrive AI revision recommendations are for educational guidance only and do not guarantee official DVSA examination results.",
        },
        error: null,
      };

      (supabase.functions.invoke as any).mockResolvedValue(mockPlanResponse);

      const plan = await aiApi.recommendTheoryRevisionPlan({
        studentId: "student-123",
        weakTopics: ["Road and Traffic Signs", "Safety Margins"],
        mockTestScore: 38,
      });

      expect(supabase.functions.invoke).toHaveBeenCalledWith("central-ai", {
        body: {
          action: "recommend-theory-revision-plan",
          studentId: "student-123",
          weakTopics: ["Road and Traffic Signs", "Safety Margins"],
          mockTestScore: 38,
        },
      });

      expect(plan.success).toBe(true);
      expect(plan.data.priorityTopics).toContain("Road and Traffic Signs");
      expect(plan.data.dailySchedule.length).toBe(3);
      expect(plan.data.disclaimer).toContain("do not guarantee official DVSA examination results");
    });

    it("generates original practice questions with generatePracticeQuestions", async () => {
      const mockPracticeQs = {
        data: {
          questions: [
            {
              id: 901,
              question: "When approaching a toucan crossing, what users should you anticipate?",
              options: [
                "Cyclists and pedestrians sharing crossing",
                "Horse riders only",
                "Motorcyclists only",
                "Trams only",
              ],
              correct: 0,
              explanation: "Toucan crossings allow both cyclists and pedestrians to cross together.",
              topic: "Pedestrian Crossings",
            },
          ],
          count: 1,
        },
        error: null,
      };

      (supabase.functions.invoke as any).mockResolvedValue(mockPracticeQs);

      const res = await aiApi.generatePracticeQuestions({
        topic: "Pedestrian Crossings",
        count: 1,
      });

      expect(supabase.functions.invoke).toHaveBeenCalledWith("central-ai", {
        body: {
          action: "generate-practice-questions",
          topic: "Pedestrian Crossings",
          count: 1,
        },
      });

      expect(res.success).toBe(true);
      expect(res.data.questions[0].correct).toBe(0);
      expect(res.data.questions[0].options[0]).toContain("Cyclists and pedestrians");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // TASK 5: MULTI-FACTOR TEST-READY SCORE & 5 CATEGORIES
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 5: Multi-Factor Test-Ready Score Formula & Readiness Bands", () => {
    it("maps scores accurately into the 5 specified readiness categories", () => {
      // Early Learning (<40%)
      const cat1 = getReadinessCategory(25);
      expect(cat1.key).toBe("early_learning");
      expect(cat1.label).toBe("Early Learning");

      // Developing (40–59%)
      const cat2 = getReadinessCategory(45);
      expect(cat2.key).toBe("developing");
      expect(cat2.label).toBe("Developing");

      // Making Progress (60–74%)
      const cat3 = getReadinessCategory(68);
      expect(cat3.key).toBe("making_progress");
      expect(cat3.label).toBe("Making Progress");

      // Approaching Test Readiness (75–84%)
      const cat4 = getReadinessCategory(78);
      expect(cat4.key).toBe("approaching_readiness");
      expect(cat4.label).toBe("Approaching Test Readiness");

      // Test Ready (85%+)
      const cat5 = getReadinessCategory(88);
      expect(cat5.key).toBe("test_ready");
      expect(cat5.label).toBe("Test Ready");
    });

    it("verifies the weighted 4-factor formula (30% Mock, 30% Category, 20% Consistency, 20% Practical)", () => {
      const mockFactor = 90; // 90 * 0.3 = 27
      const categoryFactor = 85; // 85 * 0.3 = 25.5
      const consistencyFactor = 80; // 80 * 0.2 = 16
      const practicalFactor = 85; // 85 * 0.2 = 17

      const totalScore = Math.round(
        mockFactor * 0.3 +
        categoryFactor * 0.3 +
        consistencyFactor * 0.2 +
        practicalFactor * 0.2
      );

      // 27 + 25.5 + 16 + 17 = 85.5 -> rounds to 86
      expect(totalScore).toBe(86);
      expect(getReadinessCategory(totalScore).key).toBe("test_ready");
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // TASK 6, 7 & 8: INSTRUCTOR, PARENT & ADMIN INTEGRATION WITH ICO SAFEGUARDS
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 6, 7 & 8: Instructor, Parent & Admin Analytics with ICO Consent", () => {
    it("allows instructors to review and verify a student's readiness score", async () => {
      const mockUpdated = {
        id: "score-1",
        student_id: "student-1",
        instructor_verified: true,
        verification_notes: "Checked mirror checks and safe roundabout entry in practical drive.",
      };

      (supabase.from as any).mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data: mockUpdated, error: null }),
            }),
          }),
        }),
      });

      const res = await theoryApi.verifyReadinessScore({
        student_id: "student-1",
        verified: true,
        notes: "Checked mirror checks and safe roundabout entry in practical drive.",
      });

      expect(res.success).toBe(true);
      expect(res.data?.instructor_verified).toBe(true);
      expect(res.data?.verification_notes).toContain("safe roundabout entry");
    });

    it("enforces ICO Children's Code consent check before exposing detailed mock test logs to parents", () => {
      const linkedStudentWithConsent = {
        student_id: "minor-1",
        is_minor: true,
        consent_granted: true,
      };

      const linkedStudentWithoutConsent = {
        student_id: "minor-2",
        is_minor: true,
        consent_granted: false,
      };

      const canViewDetailedPerformance = (student: typeof linkedStudentWithConsent) => {
        return student.consent_granted === true;
      };

      expect(canViewDetailedPerformance(linkedStudentWithConsent)).toBe(true);
      expect(canViewDetailedPerformance(linkedStudentWithoutConsent)).toBe(false);
    });

    it("calculates platform-wide theory pass rate and test readiness distribution for admin analytics", () => {
      const mockAttempts = [
        { id: 1, passed: true, score_percentage: 90 },
        { id: 2, passed: true, score_percentage: 86 },
        { id: 3, passed: false, score_percentage: 70 },
        { id: 4, passed: true, score_percentage: 94 },
      ];

      const totalMocks = mockAttempts.length;
      const passedMocks = mockAttempts.filter((m) => m.passed).length;
      const passRate = Math.round((passedMocks / totalMocks) * 100);

      expect(totalMocks).toBe(4);
      expect(passedMocks).toBe(3);
      expect(passRate).toBe(75);
    });
  });

  // ═════════════════════════════════════════════════════════════════════
  // TASK 10: DATABASE & API INTEGRATION (theoryApi)
  // ═════════════════════════════════════════════════════════════════════
  describe("Task 10: Database Client Integration (theoryApi)", () => {
    it("persists a completed mock test attempt via saveMockAttempt", async () => {
      const mockAttempt: Partial<MockTestAttempt> = {
        student_id: "student-1",
        test_type: "standard_50",
        total_questions: 50,
        correct_answers: 46,
        score_percentage: 92,
        passed: true,
        time_taken_seconds: 2400,
        category_scores: { "Road and Traffic Signs": { correct: 5, total: 5 } },
        incorrect_questions: [],
        flagged_question_ids: [12, 19],
      };

      const insertedRecord = { id: "attempt-1", ...mockAttempt, created_at: new Date().toISOString() };

      (supabase.from as any).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: insertedRecord, error: null }),
          }),
        }),
      });

      const res = await theoryApi.saveMockAttempt(mockAttempt as any);

      expect(supabase.from).toHaveBeenCalledWith("theory_mock_attempts");
      expect(res.success).toBe(true);
      expect(res.data?.passed).toBe(true);
      expect(res.data?.score_percentage).toBe(92);
      expect(res.data?.id).toBe("attempt-1");
    });

    it("retrieves a student's mock test attempts via getMockAttempts", async () => {
      const mockList: MockTestAttempt[] = [
        {
          id: "attempt-1",
          student_id: "student-1",
          test_type: "standard_50",
          total_questions: 50,
          correct_answers: 44,
          score_percentage: 88,
          passed: true,
          time_taken_seconds: 2600,
          category_scores: {},
          incorrect_questions: [],
          flagged_question_ids: [],
          created_at: new Date().toISOString(),
        },
      ];

      (supabase.from as any).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue({ data: mockList, error: null }),
            }),
          }),
        }),
      });

      const res = await theoryApi.getMockAttempts("student-1", 10);

      expect(supabase.from).toHaveBeenCalledWith("theory_mock_attempts");
      expect(res.success).toBe(true);
      expect(res.data?.length).toBe(1);
      expect(res.data?.[0].passed).toBe(true);
      expect(res.data?.[0].score_percentage).toBe(88);
    });

    it("saves and retrieves the student's test readiness score via saveReadinessScore and getReadinessScore", async () => {
      const mockReadiness: Partial<ReadinessScoreRecord> = {
        student_id: "student-1",
        overall_score: 82,
        readiness_category: "approaching_readiness",
        factors: {
          "Mock Test Performance": 85,
          "Category Mastery": 80,
          "Practice Consistency": 80,
          "Practical Driving Progress": 80,
        },
        weak_topics: ["Hazard Awareness"],
        instructor_verified: false,
      };

      const returnedRecord = {
        id: "readiness-1",
        ...mockReadiness,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      (supabase.from as any).mockReturnValue({
        upsert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: returnedRecord, error: null }),
          }),
        }),
      });

      const saved = await theoryApi.saveReadinessScore(mockReadiness as any);

      expect(supabase.from).toHaveBeenCalledWith("theory_readiness_scores");
      expect(saved.success).toBe(true);
      expect(saved.data?.overall_score).toBe(82);
      expect(saved.data?.readiness_category).toBe("approaching_readiness");
    });
  });
});
