# VisualDrive 2.0 – Phase 6.2: Theory Tests, Test-Ready Score & Parent Analytics

## 1. Executive Summary

Phase 6.2 delivers an intelligent, multi-tier UK driving theory examination engine, a transparent 4-factor **Test-Ready Score**, and multi-stakeholder performance analytics for the **VisualDrive 2.0** UK Driving School SaaS platform.

The system adheres strictly to the official DVSA testing structure (50 questions, 57 minutes, 43/50 pass mark) using only original, legally compliant Highway Code learning materials. It integrates AI-driven mistake explanations and revision roadmaps while maintaining clear educational disclaimers and rigorous UK GDPR / ICO Children's Code consent controls.

---

## 2. Core Architecture & Features

### 2.1 Realistic UK Mock Theory Test Engine
- **Test Format**: 50 configurable multiple-choice questions spanning all 14 official UK Highway Code topic categories.
- **Official Duration**: 57-minute real-time countdown timer with visual and auditory warnings under 5 minutes.
- **Pass Threshold**: 43 out of 50 correct answers (86%) in strict alignment with UK DVSA standards.
- **Question Navigation Grid**: 1–50 numbered button drawer showing live status:
  - Current question (ring highlight)
  - Answered questions (primary badge)
  - Unanswered questions (muted outline)
  - Flagged for review questions (amber flag badge)
  - One-click jump to any question
- **Test Controls**:
  - `Previous` and `Next` question stepping.
  - `Flag Question` toggle for questions requiring second review.
  - `Review Examination` modal prior to submission displaying answered, flagged, and unanswered question counts.
  - Automated timed submission if the 57-minute window expires.

### 2.2 Category-Wise Results & Performance Analytics
Upon submission, learners receive a detailed score report:
- **Pass/Fail Status Banner**: Clear pass/fail outcome, overall percentage score, and total time spent.
- **Official Topic Breakdown**: Granular scores across all 14 categories (Road signs, Rules of the road, Hazard awareness, Safety margins, Motorway rules, Vehicle handling, etc.) with mastery badges.
- **Review Incorrect Answers**: Complete list of mistakes displaying:
  - The question prompt
  - Selected answer vs. correct answer
  - Highway Code rule rationale
  - One-click **"✨ AI Explain Why I Got This Wrong"** breakdown.

### 2.3 AI Driving Tutor & Targeted Revision Strategies
Integrated with the Phase 5.1 Central AI service:
- **Mistake Explanation (`aiApi.explainMistake`)**: Generates instant, targeted Highway Code rationale explaining why the chosen option creates road hazards and referencing relevant UK road rules.
- **Targeted Revision Plan (`aiApi.recommendTheoryRevisionPlan`)**: Formulates an actionable 3-day study schedule based on the learner's specific weak categories.
- **AI Practice Questions (`aiApi.generatePracticeQuestions`)**: Dynamically produces fresh practice questions on identified weak topics for immediate drilling.
- **Mandatory Educational Disclaimer**: Explicit notice displayed across all AI outputs:
  > *"VisualDrive AI revision recommendations and mock test scores are educational estimations and do not constitute an official DVSA driving test result or pass guarantee."*

---

## 3. Multi-Factor Test-Ready Score

### 3.1 Transparent 4-Factor Weighted Formula
The Test-Ready Score evaluates holistic pupil readiness using an open, transparent formula:

$$\text{Test-Ready Score} = (0.30 \times \text{Mock Tests}) + (0.30 \times \text{Category Mastery}) + (0.20 \times \text{Consistency}) + (0.20 \times \text{Practical Progress})$$

1. **Mock Test Performance (30% weight)**: Blended average of recent mock test scores and top score.
2. **Category Mastery (30% weight)**: Knowledge balance and scores achieved across all 14 official UK categories.
3. **Practice Consistency (20% weight)**: Daily study streaks, frequency, and speed-round activity.
4. **Practical Driving Progress (20% weight)**: Logged lesson hours and in-car driving competencies assessed by an Approved Driving Instructor (ADI).

### 3.2 Standardized Readiness Bands
| Score Range | Category Key | Official Label | Description |
| :--- | :--- | :--- | :--- |
| **0 – 39%** | `early_learning` | Early Learning | Foundational stage; focusing on Highway Code basics. |
| **40 – 59%** | `developing` | Developing | Building momentum; expanding category coverage. |
| **60 – 74%** | `making_progress` | Making Progress | Steady competence; starting full 50-question mocks. |
| **75 – 84%** | `approaching_readiness` | Approaching Test Readiness | Near DVSA testing standard; targeting final weak areas. |
| **85 – 100%** | `test_ready` | Test Ready | Outstanding preparation; consistent mock test passes. |

### 3.3 Instructor Verification & ADI Sign-Off
Instructors can review the student's calculated score, verify readiness based on practical in-car driving observations, and attach certification notes directly to the student's profile.

---

## 4. Stakeholder Analytics & Portals

### 4.1 Instructor Dashboard (`InstructorDashboard.tsx`)
- In the **Students** management section, instructors can view each pupil's:
  - Calculated Test-Ready Score and readiness badge.
  - Mock exams completed, mock pass rate (≥86%), and latest test date.
  - Identified weak topic categories requiring targeted instruction.
  - **"Verify Test Readiness"** action with custom ADI sign-off notes.

### 4.2 Upgraded Parent Portal (`ParentDashboard.tsx`)
- **New Dedicated "Theory & Test Readiness" Tab**:
  - Live Test-Ready Score gauge with category badge and 4-factor breakdown.
  - Complete history of all 50-question mock test attempts.
  - Identified focus areas to help parents guide practice outside lessons.
  - **Recommended Private Practice Guidelines for Parents**: Practical tips on mirror routines, hazard anticipation, and roundabout discipline.
  - **UK Legal Supervision Reminders**: Must be 21+, held a full UK licence for 3+ years, car insured for the learner, and L-plates displayed.
- **ICO Safeguarding Enforcement**: When `consent_granted` is false or pending, detailed performance analytics are withheld in compliance with the UK Age Appropriate Design Code.

### 4.3 School & Super Admin Analytics (`AdminPanel.tsx`)
- In the **Analytics & Revenue** section, administrators gain real-time platform metrics:
  - **Mock Exams Taken**: Total mock tests completed across the school/platform.
  - **Theory Pass Rate**: Platform-wide mock test pass rate based on the 43/50 threshold.
  - **Learners Test-Ready**: Count of active students in the *Approaching Test Readiness* and *Test Ready* bands.
  - Complete tenant-level isolation enforced via Row-Level Security (RLS).

---

## 5. Database Schema & API Integration

### 5.1 Tables Created & Enhanced
- **`public.theory_mock_attempts`**:
  - `id` (UUID PK), `student_id` (UUID FK), `school_id` (UUID FK nullable), `test_type` (text)
  - `total_questions` (int), `correct_answers` (int), `score_percentage` (int), `passed` (bool)
  - `time_taken_seconds` (int), `category_scores` (jsonb), `incorrect_questions` (jsonb), `flagged_question_ids` (int[])
  - `created_at` (timestamptz)
- **`public.theory_readiness_scores`**:
  - `id` (UUID PK), `student_id` (UUID FK unique), `school_id` (UUID FK nullable)
  - `overall_score` (int), `readiness_category` (text), `factors` (jsonb), `weak_topics` (text[])
  - `instructor_verified` (bool), `verified_by` (UUID FK), `verification_notes` (text), `verified_at` (timestamptz)
  - `updated_at` (timestamptz)

### 5.2 Row Level Security (RLS)
- Students have full access to select and insert their own mock attempts and readiness scores.
- Instructors can view theory progress for assigned students and verify readiness scores.
- Parents can view theory scores only when `parent_student_links.consent_granted = true`.
- School Admins can view analytics strictly isolated to their own `school_id`.

---

## 6. Verification & Automated Test Results

- **Unit & Integration Suite**: `src/test/theory-learning-and-analytics.test.ts`
  - 18 dedicated tests covering all tasks of Phase 6.2.
  - Verified 50 questions, 57-minute duration, 43/50 pass mark, 4-factor formula, 5 readiness categories, and database API integration.
  - **Result**: `18 passed (18)`
- **Full Project Regression Test**:
  - 15 test files executed across the entire repository.
  - **Result**: `196 passed (196)` (100% green).
- **Production Bundle Compilation**:
  - `npm run build` executed and compiled cleanly via Vite.
  - Zero build errors.
