# VisualDrive 2.0: AI Learner Tutor, RAG & Knowledge Base (Phase 5.2)

## Executive Summary
Phase 5.2 delivers an intelligent, compliant, and grounded **AI Driving Learner Tutor** for **VisualDrive 2.0 UK Driving School SaaS**, powered by a Retrieval-Augmented Generation (RAG) knowledge engine and personalized learner analytics.

### Key Capabilities Built:
1. **RAG Knowledge Base & Hybrid Full-Text Search**: Built on PostgreSQL `tsvector` with GIN indexing and `search_knowledge_base` RPC, indexing official UK Highway Code rules and driving school curricula with source citation tracking.
2. **Personalized Study Plan Generator**: Analyzes genuine learner data from `public.theory_progress` (`topic_scores`, `wrong_answers`, `mock_scores`, `test_date`) to generate structured 7–14 day daily revision plans targeting weak DVSA categories.
3. **Mistake Explanation Engine**: Integrated directly into learner mock test reviews (`ReviewMode`), explaining *why* chosen incorrect options are dangerous/illegal under UK road traffic law and citing the governing Highway Code rules.
4. **Instructor AI Assistant with Mandatory Approval Gating**: Generates draft lesson summaries, student homework, and parent updates from instructor voice notes, requiring explicit instructor verification before saving or publishing to student records.
5. **Accurate, Guardrailed & Compliant Guidance**: Enforces Crown Copyright / OGL v3.0 compliance, disclaims qualification as an ADI, rejects test pass guarantees, and cites specific Highway Code rule numbers for every recommendation.

---

## 1. RAG Knowledge Base Architecture

The knowledge base pipeline indexes verified UK Highway Code and driving school documentation with metadata filtering and full-text search:

```
[User Query / Question]
          │
          ▼
[search_knowledge_base RPC] ───> [PostgreSQL GIN Indexed tsvector on knowledge_base_chunks]
          │                                      │
          ▼                                      ▼
[Top Ranked Context Rules] ────────────> [RAG System Prompt Context Injection]
                                                 │
                                                 ▼
                                        [Central AI Engine (OpenAI/Anthropic/Mock)]
                                                 │
                                                 ▼
                                        [Answer + Source Rule Citations]
```

### Database Schema (`20261124100000_phase5_2_rag_knowledge_base.sql`)

#### `public.knowledge_base_documents`
Stores document metadata, ownership, versioning, and publishing state:
- `id` (UUID, Primary Key)
- `school_id` (UUID, nullable for universal platform docs, set for tenant-specific policies)
- `title` (TEXT)
- `category` (TEXT: `highway_code`, `road_safety`, `vehicle_control`, `school_policy`, etc.)
- `source_reference` (TEXT: official citation, e.g., "The Official Highway Code (Crown Copyright / OGL v3.0)")
- `version` (INT, default 1)
- `is_published` (BOOLEAN, default true)

#### `public.knowledge_base_chunks`
Stores granular, searchable rule chunks:
- `id` (UUID, Primary Key)
- `document_id` (UUID references `knowledge_base_documents`)
- `school_id` (UUID, nullable)
- `chunk_index` (INT)
- `rule_number` (TEXT: e.g., "Rule 126", "Rules 185-187")
- `topic` (TEXT: e.g., "Stopping Distances", "Roundabouts")
- `content` (TEXT: full rule text)
- `key_facts` (TEXT ARRAY: bullet points of critical regulations)
- `tags` (TEXT ARRAY: searchable taxonomy)
- `tsv_content` (`tsvector` generated automatically via trigger across `rule_number`, `topic`, `content`, and `tags`)
- **Index**: `CREATE INDEX idx_kb_chunks_tsv ON public.knowledge_base_chunks USING gin (tsv_content);`

#### Full-Text Search Function (`search_knowledge_base`)
```sql
CREATE OR REPLACE FUNCTION public.search_knowledge_base(
  p_query TEXT,
  p_category TEXT DEFAULT NULL,
  p_school_id UUID DEFAULT NULL,
  p_limit INT DEFAULT 5
)
RETURNS TABLE (
  chunk_id UUID,
  document_id UUID,
  rule_number TEXT,
  topic TEXT,
  content TEXT,
  key_facts TEXT[],
  source_reference TEXT,
  rank REAL
)
```
Scores documents using `ts_rank_cd(c.tsv_content, plainto_tsquery('english', p_query))` with tenant filtering (`c.school_id IS NULL OR c.school_id = p_school_id`).

---

## 2. Seeded Approved UK Knowledge Sources

In full compliance with UK Open Government Licence v3.0 (Crown Copyright), initial knowledge documents were seeded into the database:
1. **The Official Highway Code - Stopping Distances & Speed Limits**
   - **Rule 124**: National speed limits by vehicle type (Cars/Motorcycles 30mph built-up, 60mph single carriageway, 70mph dual carriageway/motorway).
   - **Rule 125**: Speed limit as an absolute maximum, driving to road conditions.
   - **Rule 126**: Following distances (2-second rule in dry, 4-second in wet, 10x in ice/snow) and typical stopping distances at 20, 30, 40, 50, 60, and 70 mph.
2. **The Official Highway Code - Junctions & Roundabouts**
   - **Rules 170-172**: Priority at junctions, looking right-left-right, giving way to pedestrians crossing at junctions.
   - **Rules 184-187**: Roundabout approach, lane discipline, signaling left for first exit, signaling right for right exits, staying in lane without signal when taking intermediate exits until passing the exit prior.
3. **The Official Highway Code - Pedestrian Crossings**
   - **Rules 19-21**: Zebra crossings (must give way once a pedestrian steps onto crossing), Pelican crossings (flashing amber means give way to pedestrians on the crossing), Puffin & Toucan crossings (sensor-controlled, no flashing amber).

---

## 3. Learner AI Tutor Capabilities

The AI Learner Tutor module (`learner_tutor`) is wired with:
1. **UK Driving Theory Concepts**: Explains braking distances, skid recovery, blind spots, aquaplaning, and dual carriageway joining.
2. **Road Signs & Road Markings**: Distinguishes mandatory signs (circles with red rings / blue circles), warning signs (triangles), and informational signs (rectangles).
3. **Junction & Roundabout Protocol**: Step-by-step MSPSL (Mirrors, Signal, Position, Speed, Look) routine breakdown.
4. **Hazard Perception Techniques**: Early scanning, identifying developing hazards vs static potential hazards, 12-second road scanning rule.
5. **Personalized Study Plans**: Generates customized study schedules based on actual student progress.
6. **Mistake Dissections**: Explains why incorrect mock answers are wrong under UK regulations.

---

## 4. Personalised Study Plan Generator

### API Endpoint: `aiApi.generateStudyPlan(learnerId)`
Fetches real learner progress from `public.theory_progress`:
- `topic_scores`: Identifies topics with scores < 80% (e.g., Road Signs: 65%, Alertness: 72%).
- `mock_scores`: Tracks recent test scores against the 43/50 DVSA pass threshold.
- `wrong_answers`: Extracts specific questions the student frequently failed.
- `test_date`: Calculates remaining days until the scheduled DVSA Theory Test.

### Output Structure:
```json
{
  "summary": "7-Day Tailored Revision Plan targeting Road Signs & Alertness",
  "weak_topics": ["Road Signs", "Alertness"],
  "test_date": "2026-12-15",
  "days_until_test": 21,
  "daily_plan": [
    { "day": 1, "topic": "Road Signs", "focus": "Warning Signs & Triangular Plates", "target_minutes": 25 },
    { "day": 2, "topic": "Road Signs", "focus": "Regulatory Signs & Speed Limits (Rules 124-126)", "target_minutes": 30 },
    { "day": 3, "topic": "Alertness", "focus": "Driver Fatigue, Distractions & Stopping Distances", "target_minutes": 25 },
    ...
  ],
  "disclaimer": "This AI-generated plan is for study guidance only and does not guarantee passing the DVSA Theory Test."
}
```

---

## 5. Mistake Explanation Engine

### API Endpoint: `aiApi.explainMistake({ question, selectedOption, correctOption, explanation, category })`
Invoked directly from `ReviewMode.tsx` when a student reviews incorrect questions:
1. Identifies why `selectedOption` is unsafe or non-compliant under UK Highway Code rules.
2. Explains why `correctOption` is the legally mandated safe practice.
3. Cites exact governing Highway Code rules retrieved from the RAG knowledge base.
4. Provides an actionable tip for remembering the rule on test day.

---

## 6. Instructor AI Assistant & Mandatory Approval Gating

### Strict Safety & Integrity Policy
AI-generated lesson notes, student homework, and parent updates must **never** be automatically saved to student records or communicated to pupils/parents without instructor verification.

### Workflow:
1. **Instructor Voice Input**: Instructor records or types raw lesson notes.
2. **AI Structuring**: `aiApi.instructorAssist` structures raw input into DL25 competencies (Faults, Strengths, Action Items for Next Lesson).
3. **Draft Status**: System sets:
   - `status: "draft"`
   - `approved: false`
   - `disclaimer: "Draft notes generated by AI assistant. Requires instructor review and approval before publishing."`
4. **Instructor Verification**: `InstructorVoiceToNotes.tsx` displays:
   - Amber badge: `⏳ Draft (Pending Instructor Review)`
   - Editable fields for Strengths, Faults, and Practice Items.
   - Primary Action: `Approve & Publish to Student Records`.
5. **Published Record**: Only after instructor approval is the note committed to official student history as `approved: true`.

---

## 7. Frontend Integration Highlights

| Component | Upgrades Added |
|---|---|
| `src/components/UnifiedAIChat.tsx` | - Verified source citation badges (`[Rule 126]`, `[Rules 185-187]`)<br>- Thumbs up / Thumbs down feedback buttons with toast confirmation<br>- Direct "📅 Study Plan" action button in the chat header for learners |
| `src/components/quiz/ReviewMode.tsx` | - "💡 Ask AI Tutor Why I Was Wrong" button on incorrect quiz questions<br>- Dynamic explanation card displaying Highway Code rule breakdown |
| `src/components/InstructorVoiceToNotes.tsx` | - Explicit `Draft (Pending Instructor Review)` warning banner<br>- Enforced `Approve & Publish` gate before saving to pupil records |

---

## 8. Verification & Test Metrics

- **Unit & Integration Suite**: `src/test/ai-learner-tutor-rag.test.ts` (9 tests passing in 3.07s)
  - Full-text search and RAG context injection
  - Official Highway Code rule citations
  - Tailored study plan generation with weak topic identification
  - Mistake explanation with UK safety rationale
  - Mandatory instructor approval gating (`status: draft`, `approved: false`)
  - AI disclaimer and ADI non-qualification checks
  - Feedback submission tracking
- **Full Vitest Suite**: 11 test files, **128 tests passing** with 0 errors.
- **Production Vite Build**: Compiled in 21.63s with 0 errors.
