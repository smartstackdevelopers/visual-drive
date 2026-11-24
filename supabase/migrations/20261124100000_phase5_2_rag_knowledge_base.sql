-- Phase 5.2: AI Learner Tutor, RAG & Knowledge Base Schema
-- Tables: knowledge_base_documents, knowledge_base_chunks, and search_knowledge_base RPC

-- 1. Knowledge Base Documents Table
CREATE TABLE IF NOT EXISTS public.knowledge_base_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  source_reference TEXT NOT NULL DEFAULT 'Official UK Highway Code (Crown Copyright / OGL v3.0)',
  version TEXT NOT NULL DEFAULT '2026.1',
  is_published BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kb_doc_school ON public.knowledge_base_documents(school_id);
CREATE INDEX IF NOT EXISTS idx_kb_doc_cat ON public.knowledge_base_documents(category);

ALTER TABLE public.knowledge_base_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read published knowledge documents" ON public.knowledge_base_documents;
CREATE POLICY "Users can read published knowledge documents"
  ON public.knowledge_base_documents FOR SELECT TO authenticated
  USING (
    is_published = true AND (
      school_id IS NULL OR
      EXISTS (
        SELECT 1 FROM public.school_members sm
        WHERE sm.school_id = knowledge_base_documents.school_id AND sm.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "School owners can manage knowledge documents" ON public.knowledge_base_documents;
CREATE POLICY "School owners can manage knowledge documents"
  ON public.knowledge_base_documents FOR ALL TO authenticated
  USING (
    (school_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.school_members sm
      WHERE sm.school_id = knowledge_base_documents.school_id
        AND sm.user_id = auth.uid()
        AND sm.role IN ('owner', 'admin')
    )) OR
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('admin', 'super_admin')
    )
  );


-- 2. Knowledge Base Chunks Table (Search & Retrieval)
CREATE TABLE IF NOT EXISTS public.knowledge_base_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.knowledge_base_documents(id) ON DELETE CASCADE,
  school_id UUID REFERENCES public.driving_schools(id) ON DELETE CASCADE,
  chunk_index INT NOT NULL DEFAULT 0,
  rule_number TEXT,
  topic TEXT NOT NULL,
  content TEXT NOT NULL,
  key_facts JSONB DEFAULT '[]'::jsonb,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  tsv_content tsvector GENERATED ALWAYS AS (
    to_tsvector('english', topic || ' ' || COALESCE(rule_number, '') || ' ' || content)
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kb_chunks_tsv ON public.knowledge_base_chunks USING gin(tsv_content);
CREATE INDEX IF NOT EXISTS idx_kb_chunks_school ON public.knowledge_base_chunks(school_id);
CREATE INDEX IF NOT EXISTS idx_kb_chunks_doc ON public.knowledge_base_chunks(document_id);
CREATE INDEX IF NOT EXISTS idx_kb_chunks_rule ON public.knowledge_base_chunks(rule_number);

ALTER TABLE public.knowledge_base_chunks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read knowledge chunks" ON public.knowledge_base_chunks;
CREATE POLICY "Users can read knowledge chunks"
  ON public.knowledge_base_chunks FOR SELECT TO authenticated
  USING (
    school_id IS NULL OR
    EXISTS (
      SELECT 1 FROM public.school_members sm
      WHERE sm.school_id = knowledge_base_chunks.school_id AND sm.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "School owners can manage knowledge chunks" ON public.knowledge_base_chunks;
CREATE POLICY "School owners can manage knowledge chunks"
  ON public.knowledge_base_chunks FOR ALL TO authenticated
  USING (
    (school_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.school_members sm
      WHERE sm.school_id = knowledge_base_chunks.school_id
        AND sm.user_id = auth.uid()
        AND sm.role IN ('owner', 'admin')
    )) OR
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('admin', 'super_admin')
    )
  );


-- 3. High-Performance Hybrid Search RPC Function
CREATE OR REPLACE FUNCTION public.search_knowledge_base(
  p_query TEXT,
  p_category TEXT DEFAULT NULL,
  p_school_id UUID DEFAULT NULL,
  p_limit INT DEFAULT 5
)
RETURNS TABLE (
  chunk_id UUID,
  document_id UUID,
  document_title TEXT,
  category TEXT,
  source_reference TEXT,
  rule_number TEXT,
  topic TEXT,
  content TEXT,
  key_facts JSONB,
  rank REAL
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tsquery tsquery;
BEGIN
  -- Normalize query into tsquery with prefix matching
  SELECT plainto_tsquery('english', p_query) INTO v_tsquery;

  RETURN QUERY
  SELECT
    c.id AS chunk_id,
    d.id AS document_id,
    d.title AS document_title,
    d.category,
    d.source_reference,
    c.rule_number,
    c.topic,
    c.content,
    c.key_facts,
    ts_rank(c.tsv_content, v_tsquery) AS rank
  FROM public.knowledge_base_chunks c
  JOIN public.knowledge_base_documents d ON d.id = c.document_id
  WHERE d.is_published = true
    AND (c.school_id IS NULL OR c.school_id = p_school_id)
    AND (p_category IS NULL OR d.category = p_category)
    AND (c.tsv_content @@ v_tsquery OR c.content ILIKE '%' || p_query || '%' OR c.topic ILIKE '%' || p_query || '%')
  ORDER BY rank DESC, c.chunk_index ASC
  LIMIT p_limit;
END;
$$;

GRANT EXECUTE ON FUNCTION public.search_knowledge_base(TEXT, TEXT, UUID, INT) TO authenticated, service_role;


-- 4. Seed Verified Official UK Highway Code Documents & Core Knowledge Chunks
DO $$
DECLARE
  v_doc_id UUID;
BEGIN
  -- Doc 1: Speed Limits & Stopping Distances
  INSERT INTO public.knowledge_base_documents (title, category, source_reference)
  VALUES ('UK Speed Limits & Stopping Distances', 'Speed Limits & Safety', 'UK Highway Code Rules 124-126')
  RETURNING id INTO v_doc_id;

  INSERT INTO public.knowledge_base_chunks (document_id, chunk_index, rule_number, topic, content, key_facts, tags)
  VALUES
    (v_doc_id, 1, 'Rule 126', 'Stopping Distances',
     'At 20 mph: overall 12m (6m thinking + 6m braking). At 30 mph: 23m (9m thinking + 14m braking). At 40 mph: 36m (12m thinking + 24m braking). At 50 mph: 53m (15m thinking + 38m braking). At 60 mph: 73m (18m thinking + 55m braking). At 70 mph: 96m (21m thinking + 75m braking). In wet weather, stopping distances double. In icy weather, multiply by up to ten.',
     '["2-second rule in dry weather", "4-second rule in wet weather", "10x distance in ice"]'::jsonb,
     ARRAY['stopping_distances', 'braking', 'thinking_distance', 'speed']),
    (v_doc_id, 2, 'Rule 124', 'UK Speed Limits',
     'Built-up areas with street lights: 30 mph unless signed 20 mph. Single carriageways: 60 mph for cars, 50 mph for towing. Dual carriageways and motorways: 70 mph for cars, 60 mph for towing.',
     '["Street lights 200 yards apart mean 30 mph", "Dual carriageway national limit is 70 mph for cars"]'::jsonb,
     ARRAY['speed_limits', 'built_up_areas', 'dual_carriageway', 'motorways']);

  -- Doc 2: Roundabouts & Junctions
  INSERT INTO public.knowledge_base_documents (title, category, source_reference)
  VALUES ('Junctions & Roundabouts Navigation', 'Junctions & Roundabouts', 'UK Highway Code Rules 170-187')
  RETURNING id INTO v_doc_id;

  INSERT INTO public.knowledge_base_chunks (document_id, chunk_index, rule_number, topic, content, key_facts, tags)
  VALUES
    (v_doc_id, 1, 'Rules 185-187', 'Roundabouts Priority and Signaling',
     'When reaching a roundabout: give priority to traffic approaching from your right unless signs or road markings state otherwise. Signal left when taking the first exit to the left. When going straight ahead, do not signal on approach, signal left after passing the exit before the one you want. Signal right on approach when taking an exit to the right.',
     '["Priority to the right", "Signal left after passing previous exit", "Check mirrors before changing lanes"]'::jsonb,
     ARRAY['roundabouts', 'junctions', 'indicating', 'priority']),
    (v_doc_id, 2, 'Rule 174', 'Box Junctions',
     'Yellow criss-cross lines. You MUST NOT enter the box unless your exit road or lane is clear. You may enter the box and wait when you want to turn right, and are only prevented from doing so by oncoming traffic or other vehicles waiting to turn right.',
     '["Only wait in yellow box when turning right and exit is clear"]'::jsonb,
     ARRAY['box_junctions', 'yellow_box', 'road_markings']);

  -- Doc 3: Pedestrian Crossings
  INSERT INTO public.knowledge_base_documents (title, category, source_reference)
  VALUES ('Pedestrian Crossings & Vulnerable Road Users', 'Pedestrian Crossings', 'UK Highway Code Rules 19-21')
  RETURNING id INTO v_doc_id;

  INSERT INTO public.knowledge_base_chunks (document_id, chunk_index, rule_number, topic, content, key_facts, tags)
  VALUES
    (v_doc_id, 1, 'Rules 19-21', 'Pedestrian Crossing Types',
     'Zebra crossings: Drivers MUST give way when a pedestrian steps onto the crossing. Pelican crossings: Controlled by traffic lights with a flashing amber phase — drivers must give way to pedestrians on the crossing. Puffin crossings: Fitted with sensor technology, no flashing amber phase. Toucan crossings: Shared pedestrian and cyclist crossings.',
     '["Zebra: give way on foot on crossing", "Pelican: flashing amber give way", "Puffin: infrared sensors"]'::jsonb,
     ARRAY['pedestrian_crossings', 'zebra', 'pelican', 'puffin', 'toucan']);
END $$;
