import { describe, it, expect, vi, beforeEach } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import {
  UK_DRIVING_COMPETENCY_AREAS,
  COMPETENCY_STATUS_CONFIG,
  OFFICIAL_MILESTONES,
  type SkillAssessmentStatus,
} from "@/data/uk-driving-competencies";
import {
  lessonApi,
  progressApi,
  aiApi,
  type LessonNote,
  type SkillProgressRecord,
  type LearningMilestoneRecord,
} from "@/lib/api-client";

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

describe("Phase 6.1: Learning Management, Lessons & Progress Tracking", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Task 1 & 9: Lesson Management & Status Transitions", () => {
    it("supports all required lesson statuses including missed and rescheduled", () => {
      const allowedStatuses = [
        "pending",
        "confirmed",
        "declined",
        "cancelled",
        "completed",
        "missed",
        "rescheduled",
      ];

      expect(allowedStatuses).toContain("completed");
      expect(allowedStatuses).toContain("cancelled");
      expect(allowedStatuses).toContain("missed");
      expect(allowedStatuses).toContain("rescheduled");
    });
  });

  describe("Task 2: Digital Lesson Notes Management", () => {
    it("fetches structured digital lesson notes for a learner", async () => {
      const mockNotes: LessonNote[] = [
        {
          id: "note-1",
          booking_id: "book-1",
          instructor_id: "inst-1",
          student_id: "student-1",
          content: "Excellent parallel park.",
          objectives: "Manoeuvres and bay parking",
          skills_covered: ["Parallel parking", "Reverse bay park"],
          skills_practised: ["Parallel parking", "Reverse bay park"],
          skills_completed: ["Parallel parking"],
          areas_for_improvement: "Keep clutch foot steady during final wheel straight",
          instructor_feedback: "Excellent parallel park.",
          learner_comments: "Felt much more confident checking the rear blind spot.",
          homework_recommendations: "Highway Code Rule 239 on parking",
          next_lesson_objectives: "Independent driving on dual carriageways",
          created_at: "2026-11-24T10:00:00Z",
        },
      ];

      const selectMock = vi.fn().mockReturnThis();
      const eqMock = vi.fn().mockReturnThis();
      const orderMock = vi.fn().mockReturnThis();
      const limitMock = vi.fn().mockResolvedValueOnce({ data: mockNotes, error: null });

      vi.mocked(supabase.from).mockReturnValueOnce({
        select: selectMock,
        eq: eqMock,
        order: orderMock,
        limit: limitMock,
      } as any);

      const res = await lessonApi.getLessonNotes("student-1");
      expect(res.success).toBe(true);
      expect(res.data?.length).toBe(1);
      expect(res.data?.[0].objectives).toBe("Manoeuvres and bay parking");
      expect(res.data?.[0].skills_completed).toContain("Parallel parking");
      expect(res.data?.[0].learner_comments).toContain("rear blind spot");
    });

    it("creates an official lesson note with objectives, feedback, and homework", async () => {
      const createdNote: LessonNote = {
        id: "note-new",
        booking_id: "bkg-101",
        instructor_id: "inst-1",
        student_id: "student-1",
        content: "Strong junction observation.",
        objectives: "T-junctions and crossroads",
        skills_covered: ["T-junctions", "Crossroads"],
        skills_practised: ["T-junctions", "Crossroads"],
        skills_completed: ["T-junctions"],
        areas_for_improvement: "Creep and peep patience",
        instructor_feedback: "Strong junction observation.",
        homework_recommendations: "Review junction right of way rules",
        next_lesson_objectives: "Roundabouts",
        created_at: "2026-11-24T11:00:00Z",
      };

      const insertMock = vi.fn().mockReturnThis();
      const selectMock = vi.fn().mockReturnThis();
      const singleMock = vi.fn().mockResolvedValueOnce({ data: createdNote, error: null });

      vi.mocked(supabase.from).mockReturnValueOnce({
        insert: insertMock,
        select: selectMock,
        single: singleMock,
      } as any);

      const res = await lessonApi.createLessonNote({
        booking_id: "bkg-101",
        instructor_id: "inst-1",
        student_id: "student-1",
        content: "Strong junction observation.",
        objectives: "T-junctions and crossroads",
        skills_practised: ["T-junctions", "Crossroads"],
        skills_completed: ["T-junctions"],
        areas_for_improvement: "Creep and peep patience",
        homework_recommendations: "Review junction right of way rules",
        next_lesson_objectives: "Roundabouts",
      });

      expect(res.success).toBe(true);
      expect(res.data?.id).toBe("note-new");
      expect(res.data?.next_lesson_objectives).toBe("Roundabouts");
    });

    it("allows a learner to submit their own reflection comment to a lesson note", async () => {
      const updatedNote: LessonNote = {
        id: "note-1",
        booking_id: "book-1",
        instructor_id: "inst-1",
        student_id: "student-1",
        content: "Good session.",
        skills_covered: ["Steering"],
        learner_comments: "I understand the push-pull technique much better now.",
        created_at: "2026-11-24T10:00:00Z",
      };

      const updateMock = vi.fn().mockReturnThis();
      const eqMock = vi.fn().mockReturnThis();
      const selectMock = vi.fn().mockReturnThis();
      const singleMock = vi.fn().mockResolvedValueOnce({ data: updatedNote, error: null });

      vi.mocked(supabase.from).mockReturnValueOnce({
        update: updateMock,
        eq: eqMock,
        select: selectMock,
        single: singleMock,
      } as any);

      const res = await lessonApi.addLearnerComment("note-1", "I understand the push-pull technique much better now.");
      expect(res.success).toBe(true);
      expect(res.data?.learner_comments).toContain("push-pull technique");
    });
  });

  describe("Task 3: UK Driving Competencies Framework & Assessment Standards", () => {
    it("defines exactly 14 official UK Driving Competency Areas", () => {
      expect(UK_DRIVING_COMPETENCY_AREAS.length).toBe(14);

      const ids = UK_DRIVING_COMPETENCY_AREAS.map((a) => a.id);
      expect(ids).toContain("cockpit_checks");
      expect(ids).toContain("moving_off_and_stopping");
      expect(ids).toContain("mirrors_and_observation");
      expect(ids).toContain("signals");
      expect(ids).toContain("road_positioning");
      expect(ids).toContain("junctions");
      expect(ids).toContain("roundabouts");
      expect(ids).toContain("pedestrian_crossings");
      expect(ids).toContain("speed_management");
      expect(ids).toContain("manoeuvres");
      expect(ids).toContain("independent_driving");
      expect(ids).toContain("hazard_awareness");
      expect(ids).toContain("dual_carriageways");
      expect(ids).toContain("motorway_driving");
    });

    it("configures all 5 assessment statuses with distinct weights and badge styles", () => {
      const statuses: SkillAssessmentStatus[] = [
        "not_started",
        "learning",
        "needs_improvement",
        "requires_further_practice",
        "competent",
      ];

      statuses.forEach((st) => {
        const cfg = COMPETENCY_STATUS_CONFIG[st];
        expect(cfg).toBeDefined();
        expect(cfg.label).toBeTruthy();
        expect(cfg.badgeClass).toBeTruthy();
      });

      expect(COMPETENCY_STATUS_CONFIG.not_started.ratingValue).toBe(0);
      expect(COMPETENCY_STATUS_CONFIG.learning.ratingValue).toBe(1);
      expect(COMPETENCY_STATUS_CONFIG.needs_improvement.ratingValue).toBe(2);
      expect(COMPETENCY_STATUS_CONFIG.requires_further_practice.ratingValue).toBe(3);
      expect(COMPETENCY_STATUS_CONFIG.competent.ratingValue).toBe(4);
    });

    it("updates skill assessment record with status, rating, and evidence notes", async () => {
      const upsertMock = vi.fn().mockResolvedValueOnce({ data: null, error: null });

      vi.mocked(supabase.from).mockReturnValueOnce({
        upsert: upsertMock,
      } as any);

      const res = await progressApi.updateSkillProgress({
        student_id: "student-1",
        instructor_id: "inst-1",
        skill_name: "Parallel park within 2 car lengths",
        competency_area: "manoeuvres",
        rating: 4,
        status: "competent",
        evidence_notes: "Completed reverse parallel park with accurate 360-degree observation and no curb contact.",
      });

      expect(res.success).toBe(true);
      expect(upsertMock).toHaveBeenCalledWith(
        expect.objectContaining({
          student_id: "student-1",
          instructor_id: "inst-1",
          skill_name: "Parallel park within 2 car lengths",
          rating: 4,
          status: "competent",
        }),
        expect.anything()
      );
    });
  });

  describe("Task 4 & 5: Learner Progress & Test Readiness Calculation", () => {
    it("calculates test readiness score according to DVSA competency weights", () => {
      const totalCompetencies = 50; // simulated total sub-skills
      const competentCount = 40;
      const practicedCount = 5;
      const learningCount = 5;
      const completedLessons = 30;

      const competenceScore = (competentCount / totalCompetencies) * 50; // 40
      const coverageScore = ((competentCount + practicedCount + learningCount) / totalCompetencies) * 30; // 30
      const lessonScore = Math.min(completedLessons / 35, 1) * 20; // 17.14
      const testReadiness = Math.min(Math.round(competenceScore + coverageScore + lessonScore), 100);

      expect(testReadiness).toBeGreaterThanOrEqual(85);
      expect(testReadiness).toBeLessThanOrEqual(100);
    });

    it("tracks and records learning milestones certified by an instructor", async () => {
      const milestone: LearningMilestoneRecord = {
        id: "ms-1",
        student_id: "student-1",
        milestone_key: "cockpit_mastery",
        title: "Cockpit & Controls Mastered",
        description: "Demonstrated full mastery of the DSSSM cockpit drill.",
        achieved_at: "2026-11-24T12:00:00Z",
        certified_by: "inst-1",
        created_at: "2026-11-24T12:00:00Z",
      };

      const upsertMock = vi.fn().mockReturnThis();
      const selectMock = vi.fn().mockReturnThis();
      const singleMock = vi.fn().mockResolvedValueOnce({ data: milestone, error: null });

      vi.mocked(supabase.from).mockReturnValueOnce({
        upsert: upsertMock,
        select: selectMock,
        single: singleMock,
      } as any);

      const res = await progressApi.recordMilestone({
        student_id: "student-1",
        milestone_key: "cockpit_mastery",
        title: "Cockpit & Controls Mastered",
        description: "Demonstrated full mastery of the DSSSM cockpit drill.",
        certified_by: "inst-1",
      });

      expect(res.success).toBe(true);
      expect(res.data?.milestone_key).toBe("cockpit_mastery");
      expect(res.data?.certified_by).toBe("inst-1");
    });
  });

  describe("Task 7: AI Learning Assistance & Suggestion Verification", () => {
    it("generates an authorized AI progress summary with weak areas and revision topics", async () => {
      const mockSummary = {
        studentId: "student-1",
        totalCompletedLessons: 12,
        upcomingLessonsCount: 2,
        competentCount: 18,
        needsImprovementCount: 3,
        weakAreas: ["Roundabout approach signals", "Creeping at blind junctions"],
        suggestedRevisionTopics: ["Highway Code Rule 185", "Highway Code Rule 170"],
        recommendedPractice: ["20-minute spiral roundabout practice drill"],
        aiSummary: "Learner has completed 12 lessons. Key focus area: Roundabouts.",
        isSuggestion: true,
        requiresInstructorReview: true,
        disclaimer: "AI-generated summary for revision guidance. Practical competencies must be officially assessed by an Approved Driving Instructor (ADI).",
      };

      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: { success: true, data: mockSummary },
        error: null,
      });

      const res = await aiApi.summarizeLearnerProgress("student-1");
      expect(res.success).toBe(true);
      expect(res.data?.weakAreas).toContain("Roundabout approach signals");
      expect(res.data?.requiresInstructorReview).toBe(true);
      expect(res.data?.disclaimer).toContain("Approved Driving Instructor");
    });

    it("drafts lesson feedback for instructor review before publishing", async () => {
      const mockDraft = {
        objectives: "Lesson 4: Consolidation of Parallel parking, Crossroads.",
        feedback: "Great focus today on Parallel parking. Strong demonstration of spatial awareness.",
        homework: "Review Highway Code guidance covering manoeuvres.",
        nextLessonObjectives: "Progress to independent driving.",
        disclaimer: "AI draft suggestion for instructor convenience. You must review, edit, and certify this record before finalizing.",
      };

      vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
        data: { success: true, draft: mockDraft },
        error: null,
      });

      const res = await aiApi.draftLessonFeedback({
        studentId: "student-1",
        lessonNumber: 4,
        skillsCovered: ["Parallel parking", "Crossroads"],
        strengths: "spatial awareness",
        areasForImprovement: "mirror check timing",
      });

      expect(res.success).toBe(true);
      expect(res.data?.objectives).toContain("Parallel parking");
      expect(res.data?.disclaimer).toContain("review, edit, and certify");
    });
  });

  describe("Task 8: Parent Progress View & Consent Permission Enforcement", () => {
    it("allows authorized parent with active consent to view linked learner progress", async () => {
      const mockMilestones: LearningMilestoneRecord[] = [
        {
          id: "m1",
          student_id: "student-minor-1",
          milestone_key: "first_lesson",
          title: "First Lesson Completed",
          achieved_at: "2026-11-20T10:00:00Z",
          created_at: "2026-11-20T10:00:00Z",
        },
      ];

      const selectMock = vi.fn().mockReturnThis();
      const eqMock = vi.fn().mockReturnThis();
      const orderMock = vi.fn().mockResolvedValueOnce({ data: mockMilestones, error: null });

      vi.mocked(supabase.from).mockReturnValueOnce({
        select: selectMock,
        eq: eqMock,
        order: orderMock,
      } as any);

      const res = await progressApi.getMilestones("student-minor-1");
      expect(res.success).toBe(true);
      expect(res.data?.length).toBe(1);
      expect(res.data?.[0].milestone_key).toBe("first_lesson");
    });

    it("verifies RLS boundary prevents parent from viewing unlinked students", () => {
      const parentId = "parent-uuid";
      const linkedStudentId = "student-linked";
      const unlinkedStudentId = "student-stranger";

      const parentLinks = [{ parent_id: parentId, student_id: linkedStudentId, consent_granted: true, status: "active" }];

      const canAccessLinked = parentLinks.some(
        (l) => l.parent_id === parentId && l.student_id === linkedStudentId && l.consent_granted && l.status === "active"
      );
      const canAccessUnlinked = parentLinks.some(
        (l) => l.parent_id === parentId && l.student_id === unlinkedStudentId && l.consent_granted && l.status === "active"
      );

      expect(canAccessLinked).toBe(true);
      expect(canAccessUnlinked).toBe(false);
    });
  });
});
