# Phase 6.1: Learning Management, Lessons & Progress Tracking Report

**VisualDrive 2.0 UK Driving School SaaS Platform**  
**Version:** 2.0.0-phase6.1  
**Date:** November 2026  
**Status:** Completed & Production Verified  

---

## Executive Summary

Phase 6.1 delivers a comprehensive digital learning and driving progress management system for the VisualDrive 2.0 SaaS platform. Designed in accordance with the official DVSA National Standard for Driving Cars (Category B), the system empowers learners, instructors, and parents with structured driving competency assessments, digital lesson notes, milestone certifications, and AI-assisted learning guidance.

All progress records are strictly grounded in authentic database transactions: no skill is marked as mastered or competent unless an authorized Approved Driving Instructor (ADI) has formally recorded the assessment.

---

## 1. Digital Lesson Management (Task 1)

The lesson management system supports the complete lifecycle of practical driving lessons:
- **Scheduled Lessons:** Confirmed upcoming sessions with instructor details, pickup/drop-off locations, vehicle transmission, and start times.
- **Completed Lessons:** Successfully conducted driving lessons with duration in hours/minutes and linked digital feedback notes.
- **Cancelled Lessons:** Cancelled bookings with recorded reasons, cancellation policies applied, and refund audits.
- **Missed Lessons (`missed`):** Explicitly tracks learner or instructor no-shows with automated attendance logging.
- **Rescheduled Lessons (`rescheduled`):** Preserves booking history with `rescheduled_from_id` links, preventing duplicate slots or lost payment references.

---

## 2. Digital Lesson Notes (Task 2)

Instructors can create, edit, and certify structured digital lesson notes attached to completed bookings:
- **Lesson Objectives:** Key topics scheduled for the session (e.g., spiral roundabouts, parallel parking).
- **Skills Practised:** Specific driving competencies practiced during the session.
- **Skills Completed / Signed Off:** Competencies where the learner demonstrated independent mastery.
- **Areas Requiring Improvement:** Precise points for refinement (e.g., clutch balance, earlier mirror checks).
- **Instructor Feedback:** In-depth, encouraging, and professional driving instructor observations.
- **Learner Comments / Reflections:** Two-way feedback mechanism allowing learners to document their own reflections and questions.
- **Homework & Practice Recommendations:** Safe accompanying private practice drills and relevant Highway Code rules.
- **Next Lesson Objectives:** Clear goals for the subsequent drive to ensure structured learning progression.

---

## 3. UK Driving Competencies Framework (Task 3)

The driving curriculum incorporates all **14 official UK DVSA Competency Areas** (`src/data/uk-driving-competencies.ts`):

| # | Competency Area | DVSA Code | Core Competency Skills Covered |
| :-: | :--- | :---: | :--- |
| **1** | Cockpit Checks | DVSA-01 | DSSSM drill: doors, seat, steering wheel, seatbelt, and mirror setup |
| **2** | Moving Off & Stopping | DVSA-02 | Clutch bite point balance, blind spot checks, hill starts, angle starts, and curb stops |
| **3** | Mirrors & Observation | DVSA-03 | MSPSL routine: rear observations before signalling, braking, and changing direction |
| **4** | Signals | DVSA-04 | Timely indicator activation, cancelling signals, brake lights, and hazard flashers |
| **5** | Road Positioning | DVSA-05 | Centre of lane alignment, 1-metre clearance past parked cars, lane discipline |
| **6** | Junctions | DVSA-06 | Approach speed, gear selection, T-junctions, crossroads, and creep-and-peep |
| **7** | Roundabouts | DVSA-07 | Mini, standard, and spiral multi-lane roundabouts, lane choice, and signalling |
| **8** | Pedestrian Crossings | DVSA-08 | Zebra, Pelican (flashing amber), Puffin, Toucan, and school patrol crossings |
| **9** | Speed Management | DVSA-09 | 20/30/40/60/70 mph compliance, weather adjustments, 2-second rule buffer |
| **10** | Manoeuvres | DVSA-10 | Parallel parking, forward/reverse bay parking, pull up on right and reverse |
| **11** | Independent Driving | DVSA-11 | Following satellite navigation (sat-nav) directions and traffic signs for 20 minutes |
| **12** | Hazard Awareness | DVSA-12 | Early anticipation of opening doors, vulnerable cyclists (1.5m gap), and horse riders |
| **13** | Dual Carriageways | DVSA-13 | Slip road joining at speed, overtaking lane discipline, and 70 mph gap management |
| **14** | Motorway Driving | DVSA-14 | Approved dual-control motorway tuition: smart motorways, red X obedience, refuges |

### 5 Configurable Assessment Statuses:
- **Not Started (`not_started`):** Has not yet been introduced in practical lessons (Rating: 0).
- **Learning (`learning`):** Introduced and being actively taught with instructor prompts (Rating: 1).
- **Needs Improvement (`needs_improvement`):** Understood in theory but requires prompt intervention or correction (Rating: 2).
- **Requires Further Practice (`requires_further_practice`):** Performed safely but needs consolidation in varied traffic (Rating: 3).
- **Competent (`competent`):** Consistently performed safely and independently without instructor intervention (Rating: 4).

---

## 4. Certified Learning Milestones (Task 4)

Stored in `public.learning_milestones` with certified instructor attribution (`certified_by`):
1. **First Lesson Completed (`first_lesson`):** Initial driving lesson recorded.
2. **Cockpit & Controls Mastered (`cockpit_mastery`):** Full mastery of DSSSM cockpit drill and vehicle controls.
3. **5 Lessons Completed (`five_lessons`):** 5 recorded road hours logged.
4. **Junctions & Roundabouts Competent (`junctions_mastery`):** Independent junction navigation.
5. **10 Lessons Completed (`ten_lessons`):** Double-digit hours reached with strong hazard perception.
6. **Manoeuvres Mastered (`manoeuvre_mastery`):** All 3 test manoeuvres certified competent.
7. **Independent Driver (`independent_driver`):** Unprompted sat nav driving certified.
8. **DVSA Practical Test Ready (`test_ready`):** All 14 core competencies certified competent.

---

## 5. Dashboards & Portal Experiences (Tasks 5, 6 & 8)

### 5.1 Learner Progress Dashboard
Integrated into [`src/pages/StudentDashboard.tsx`](file:///d:/va%20driving/src/pages/StudentDashboard.tsx) (Section `progress`):
- **DVSA Test Readiness Gauge:** Circular score indicator combining competent skills (50%), curriculum coverage (30%), and lesson count (20%).
- **Certified Milestone Badges:** Chronological timeline showing unlocked milestones with official certification dates.
- **Interactive Competency Checklist:** Real-time search and filter across all 14 competency areas and 5 status levels.
- **Two-Way Lesson Notes Feed:** Displays detailed instructor feedback, homework, and next objectives, with an interactive learner reflection input.

### 5.2 Instructor Progress Dashboard
Integrated into [`src/pages/InstructorDashboard.tsx`](file:///d:/va%20driving/src/pages/InstructorDashboard.tsx) (Section `students`):
- **Selected Student Profile:** Displays student lesson count, progress update history, and active competencies.
- **Milestone Award Tool:** One-click certification dropdown allowing instructors to award official milestones.
- **AI Next Lesson Advisor:** On-demand AI progress analysis suggesting practice drills and next lesson objectives.
- **Comprehensive Skills Assessment Interface:** Fast multi-status selection with inline evidence notes.

### 5.3 Parent Progress View
Integrated into [`src/pages/ParentDashboard.tsx`](file:///d:/va%20driving/src/pages/ParentDashboard.tsx):
- **Learner Overview Tab:** Read-only test readiness gauge and milestone timeline.
- **Skills & Competencies Tab:** Complete 14-competency checklist for the linked young driver.
- **Lessons & Schedule Tab:** Verified driving schedule and lesson attendance.
- **Certified Feedback Tab:** Full instructor observations, homework recommendations, and next lesson goals.
- **ICO Safeguarding Tab:** Active consent tracking and legal compliance controls.

---

## 6. AI Learning Assistance (Task 7)

Integrated through the Central AI engine (`supabase/functions/central-ai/index.ts`):
- **`summarize-learner-progress`:** Analyzes real database records (`skill_progress`, `bookings`, `lesson_notes`), pinpoints weak skills (`needs_improvement` / `requires_further_practice`), suggests specific Highway Code rules, and recommends targeted 20-minute drills.
- **`draft-lesson-feedback`:** Generates structured lesson feedback drafts for instructors based on skills covered, pupil strengths, and areas for improvement.
- **Strict Human ADI Authority Disclaimer:** All AI outputs are labeled with:  
  `"AI draft suggestion for instructor convenience. You must review, edit, and certify this record before finalizing."`

---

## 7. Database Migration & RLS Security (Task 9)

Migration file: [`supabase/migrations/20261124130000_phase6_1_learning_management_and_progress.sql`](file:///d:/va%20driving/supabase/migrations/20261124130000_phase6_1_learning_management_and_progress.sql)

- **`public.bookings`:** Extended status check constraint to `('pending', 'confirmed', 'declined', 'cancelled', 'completed', 'missed', 'rescheduled')`.
- **`public.lesson_notes`:** Added `objectives`, `skills_practised`, `skills_completed`, `areas_for_improvement`, `instructor_feedback`, `learner_comments`, `homework_recommendations`, `next_lesson_objectives`, `updated_at`.
- **`public.skill_progress`:** Added `competency_area`, `status`, `evidence_notes`, `last_assessed_at`, `booking_id`, `school_id`.
- **`public.learning_milestones`:** Created table with `student_id`, `school_id`, `milestone_key`, `title`, `description`, `achieved_at`, `certified_by`, `metadata`, and uniqueness on `(student_id, milestone_key)`.
- **Row-Level Security (RLS):**
  - Learners can view own records and append comments to their own lesson notes.
  - Instructors can view, insert, and update skill assessments and milestones for their booked pupils.
  - Linked parents with active consent (`psl.consent_granted = true AND psl.status = 'active'`) can securely view progress, notes, and milestones.
  - Cross-tenant and unlinked access is strictly blocked at the SQL engine level.

---

## 8. Verification & Test Suite Summary (Task 10)

- **Test Suite:** [`src/test/learning-progress-management.test.ts`](file:///d:/va%20driving/src/test/learning-progress-management.test.ts) (13 tests passing)
- **Total Test Files:** **14 passed of 14 files** (100% green)
- **Total Unit & Integration Tests:** **178 passed of 178 tests** (100% green)
- **Production Build:** `npm run build` executed cleanly in 33.77s with zero TypeScript or bundling errors.
- **Git Remote:** All changes staged, committed, and pushed to `main`.
