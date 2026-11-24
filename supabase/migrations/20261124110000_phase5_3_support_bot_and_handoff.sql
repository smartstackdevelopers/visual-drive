-- ==============================================================================
-- PHASE 5.3: AI SUPPORT BOT, SUPPORT KNOWLEDGE BASE & HUMAN HANDOFF
-- Description:
--   1. Support tickets table with priority, status, escalation reasons, and AI summaries
--   2. Support ticket messages for multi-party conversation and agent replies
--   3. Approved platform support knowledge documents and searchable chunks
--   4. Role-based RLS security policies for users, support agents, and admins
-- ==============================================================================

-- 1. Create support ticket sequence for sequential ticket numbers
CREATE SEQUENCE IF NOT EXISTS public.support_ticket_seq START WITH 10001;

-- 2. Support Tickets Table
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text UNIQUE NOT NULL DEFAULT ('TICK-' || nextval('public.support_ticket_seq')::text),
  school_id uuid REFERENCES public.driving_schools(id) ON DELETE SET NULL,
  user_id uuid NOT NULL,
  subject text NOT NULL,
  description text NOT NULL,
  category text NOT NULL DEFAULT 'general' CHECK (
    category IN ('booking', 'payment', 'account', 'instructor_verification', 'dispute', 'technical', 'safeguarding', 'subscription', 'general')
  ),
  priority text NOT NULL DEFAULT 'medium' CHECK (
    priority IN ('low', 'medium', 'high', 'urgent')
  ),
  status text NOT NULL DEFAULT 'open' CHECK (
    status IN ('open', 'assigned', 'pending', 'resolved', 'closed')
  ),
  escalation_reason text CHECK (
    escalation_reason IS NULL OR escalation_reason IN (
      'user_request', 'payment_dispute', 'booking_dispute', 'security', 'safeguarding', 'unresolved_ai', 'repeated_failure', 'other'
    )
  ),
  assigned_to uuid,
  ai_summary text,
  conversation_id uuid REFERENCES public.ai_conversations(id) ON DELETE SET NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

-- Index for speedy triage and tenant queries
CREATE INDEX IF NOT EXISTS idx_support_tickets_user_id ON public.support_tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_school_id ON public.support_tickets(school_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON public.support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_priority ON public.support_tickets(priority);
CREATE INDEX IF NOT EXISTS idx_support_tickets_assigned_to ON public.support_tickets(assigned_to);

-- 3. Support Ticket Messages Table
CREATE TABLE IF NOT EXISTS public.support_ticket_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL,
  sender_role text NOT NULL DEFAULT 'user' CHECK (
    sender_role IN ('user', 'agent', 'system', 'ai')
  ),
  message text NOT NULL,
  attachments text[] DEFAULT ARRAY[]::text[],
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_ticket_messages_ticket_id ON public.support_ticket_messages(ticket_id);

-- Enable RLS
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_messages ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for Support Tickets
DROP POLICY IF EXISTS "Users can view own support tickets" ON public.support_tickets;
CREATE POLICY "Users can view own support tickets"
  ON public.support_tickets
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    public.has_role(auth.uid(), 'admin') OR
    public.has_role(auth.uid(), 'support') OR
    public.has_role(auth.uid(), 'super_admin')
  );

DROP POLICY IF EXISTS "Users can create own support tickets" ON public.support_tickets;
CREATE POLICY "Users can create own support tickets"
  ON public.support_tickets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() OR
    public.has_role(auth.uid(), 'admin') OR
    public.has_role(auth.uid(), 'support') OR
    public.has_role(auth.uid(), 'super_admin')
  );

DROP POLICY IF EXISTS "Staff can update support tickets" ON public.support_tickets;
CREATE POLICY "Staff can update support tickets"
  ON public.support_tickets
  FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid() OR
    public.has_role(auth.uid(), 'admin') OR
    public.has_role(auth.uid(), 'support') OR
    public.has_role(auth.uid(), 'super_admin')
  );

-- 5. RLS Policies for Support Ticket Messages
DROP POLICY IF EXISTS "Users and staff can view ticket messages" ON public.support_ticket_messages;
CREATE POLICY "Users and staff can view ticket messages"
  ON public.support_ticket_messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.support_tickets st
      WHERE st.id = support_ticket_messages.ticket_id
      AND (
        st.user_id = auth.uid() OR
        public.has_role(auth.uid(), 'admin') OR
        public.has_role(auth.uid(), 'support') OR
        public.has_role(auth.uid(), 'super_admin')
      )
    )
  );

DROP POLICY IF EXISTS "Users and staff can post ticket messages" ON public.support_ticket_messages;
CREATE POLICY "Users and staff can post ticket messages"
  ON public.support_ticket_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.support_tickets st
      WHERE st.id = support_ticket_messages.ticket_id
      AND (
        st.user_id = auth.uid() OR
        public.has_role(auth.uid(), 'admin') OR
        public.has_role(auth.uid(), 'support') OR
        public.has_role(auth.uid(), 'super_admin')
      )
    )
  );

-- 6. Seed Approved Support Knowledge Base Documents & Chunks
DO $$
DECLARE
  v_support_doc_id uuid := 'e0000000-0000-0000-0000-000000000001';
  v_onboard_doc_id uuid := 'e0000000-0000-0000-0000-000000000002';
  v_billing_doc_id uuid := 'e0000000-0000-0000-0000-000000000003';
BEGIN
  -- Insert Support Document 1: Platform Support & Policies
  INSERT INTO public.knowledge_base_documents (id, title, category, source_reference, version, is_published)
  VALUES (
    v_support_doc_id,
    'VisualDrive 2.0 Customer Support & Platform Policy Handbook',
    'support_policy',
    'VisualDrive 2.0 Official Platform Operations & Service Standards',
    1,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  -- Chunks for Support Document 1
  INSERT INTO public.knowledge_base_chunks (
    document_id, chunk_index, rule_number, topic, content, key_facts, tags
  )
  VALUES
    (
      v_support_doc_id,
      1,
      'POL-BKG-01',
      'Lesson Booking & Rescheduling Policy',
      'Driving lessons can be booked directly through the learner portal with real-time instructor availability. Rescheduling is completely free of charge when requested more than 48 hours prior to lesson start time. To reschedule, navigate to Bookings > Select Lesson > Reschedule Slot. For changes within 48 hours, instructor consent is required to protect instructor livelihood.',
      ARRAY['Free rescheduling up to 48 hours before', 'Direct calendar sync with instructor', 'Instant slot reservation with automated confirmation'],
      ARRAY['booking', 'reschedule', 'lesson', 'timing', 'calendar', '48 hours']
    ),
    (
      v_support_doc_id,
      2,
      'POL-CAN-02',
      'Cancellation and Refund Policy',
      'VisualDrive enforces a transparent 48-hour cancellation policy: Cancellations made at least 48 hours before the lesson start time receive a 100% automatic refund back to the original payment method, processed within 5-10 business days. Cancellations made with less than 48 hours notice may forfeit the lesson fee unless medical evidence or exceptional emergency circumstances are provided.',
      ARRAY['100% refund when cancelled >48 hours in advance', 'Refunds processed within 5-10 business days via Stripe', 'Late cancellations subject to instructor discretion or medical exception'],
      ARRAY['cancellation', 'refund', 'policy', 'late fee', 'emergency', 'stripe']
    ),
    (
      v_support_doc_id,
      3,
      'POL-ACC-03',
      'Account Registration, Login & Password Recovery',
      'Learners and instructors can register via email and password or magic link authentication. For forgotten passwords, click "Forgot Password" on the sign-in screen to receive a secure time-limited reset link. If you experience 2FA issues or locked accounts, support agents can trigger a manual identity verification reset upon confirming proof of ID.',
      ARRAY['Self-service password reset via email', 'Time-limited secure reset tokens', 'Identity verification required for manual account unlock'],
      ARRAY['account', 'login', 'password', 'reset', 'recovery', '2fa', 'authentication']
    ),
    (
      v_support_doc_id,
      4,
      'POL-DISP-04',
      'Dispute Mediation and Escalation Protocols',
      'If a student or instructor encounters a disagreement regarding lesson delivery, no-shows, or payment discrepancies, they may raise a dispute from the completed booking card. VisualDrive Support mediates disputes impartially by reviewing GPS lesson tracking logs, in-app messaging history, and cancellation timestamps. Resolutions are rendered within 48 hours.',
      ARRAY['Formal dispute filing from booking details', 'Impartial mediation using GPS and timestamp logs', '48-hour resolution SLA for support triage'],
      ARRAY['dispute', 'mediation', 'no-show', 'escalation', 'complaint', 'support']
    )
  ON CONFLICT DO NOTHING;

  -- Insert Support Document 2: Instructor Onboarding & Verification
  INSERT INTO public.knowledge_base_documents (id, title, category, source_reference, version, is_published)
  VALUES (
    v_onboard_doc_id,
    'Instructor Verification & Onboarding Standards',
    'onboarding_guide',
    'DVSA ADI Registrar Compliance & VisualDrive Safety Criteria',
    1,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.knowledge_base_chunks (
    document_id, chunk_index, rule_number, topic, content, key_facts, tags
  )
  VALUES
    (
      v_onboard_doc_id,
      1,
      'ONB-ADI-01',
      'DVSA ADI Badge & Document Verification',
      'All instructors on VisualDrive must hold a valid Green ADI (Approved Driving Instructor) or Pink PDI (Trainee Driving Instructor) licence issued by the Driver and Vehicle Standards Agency (DVSA). Required upload documents: 1) Both sides of ADI/PDI badge, 2) Enhanced DBS disclosure certificate issued within past 3 years, 3) Dual-control vehicle insurance certificate. Review is completed within 24 to 48 hours.',
      ARRAY['Mandatory Green ADI or Pink PDI badge', 'Enhanced DBS certificate (<3 years old)', 'Dual-control insurance policy certificate', '24-48 hour admin review turnaround'],
      ARRAY['instructor', 'adi', 'pdi', 'verification', 'dbs', 'insurance', 'badge', 'onboarding']
    ),
    (
      v_onboard_doc_id,
      2,
      'ONB-PAY-02',
      'Stripe Connect Payouts & Commission Rates',
      'Instructors receive earnings directly via Stripe Connect Express. VisualDrive transfers lesson fees minus the configured platform commission (default 10% for individual instructors, 0% on direct school packages). Payouts are dispatched to the instructor nominated UK bank account automatically on a rolling weekly schedule every Monday.',
      ARRAY['Stripe Connect Express onboarding', 'Rolling weekly Monday automated payouts', 'Transparent breakdown of platform fee vs earnings', 'Zero processing delays on verified bank accounts'],
      ARRAY['payouts', 'stripe connect', 'earnings', 'bank account', 'commission', 'fees']
    )
  ON CONFLICT DO NOTHING;

  -- Insert Support Document 3: Technical Troubleshooting & FAQ
  INSERT INTO public.knowledge_base_documents (id, title, category, source_reference, version, is_published)
  VALUES (
    v_billing_doc_id,
    'Technical Diagnostics, Subscriptions & Frequently Asked Questions',
    'troubleshooting',
    'VisualDrive 2.0 Engineering & Platform Diagnostics Guide',
    1,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.knowledge_base_chunks (
    document_id, chunk_index, rule_number, topic, content, key_facts, tags
  )
  VALUES
    (
      v_billing_doc_id,
      1,
      'TECH-APP-01',
      'Browser and Mobile App Diagnostics',
      'If encountering display anomalies or loading errors: 1) Hard refresh (Ctrl+F5 or Cmd+Shift+R), 2) Clear site cookies and local cache, 3) Ensure device permissions for microphone (for instructor voice notes) and camera (for document upload) are set to "Allow". VisualDrive works on Chrome, Safari, Edge, Firefox, iOS, and Android.',
      ARRAY['Hard refresh to clear stale ServiceWorker', 'Microphone permissions needed for Voice-to-Notes', 'Camera permissions needed for ADI uploads', 'Supported on iOS, Android, and all major desktop browsers'],
      ARRAY['technical', 'troubleshooting', 'browser', 'cache', 'permissions', 'microphone', 'camera']
    ),
    (
      v_billing_doc_id,
      2,
      'SUB-TIER-02',
      'Instructor Subscription Plans and Invoicing',
      'VisualDrive offers 4 instructor subscription tiers: Free (Pay-as-you-go with 15% booking commission), Basic (£19/month, 10% commission, unlimited calendar booking), Pro (£39/month, 7% commission, AI lesson voice notes, priority student matching), Premium (£79/month, for driving schools, fleet management, unlimited instructors). Invoices are downloadable as PDF from Account Settings > Billing.',
      ARRAY['4 tiers: Free, Basic (£19), Pro (£39), Premium (£79)', 'Monthly billing via Stripe subscriptions', 'Instant upgrade/downgrade with prorated adjustments', 'VAT-compliant PDF invoices available anytime'],
      ARRAY['subscription', 'plans', 'pricing', 'tiers', 'invoices', 'vat', 'pro', 'premium']
    )
  ON CONFLICT DO NOTHING;
END $$;
