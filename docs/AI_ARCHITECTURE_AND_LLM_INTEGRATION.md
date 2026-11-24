# VisualDrive 2.0: AI Architecture & LLM Integration (Phase 5.1)

## Executive Summary
Phase 5.1 establishes a scalable, provider-independent, and multi-tenant AI infrastructure for **VisualDrive 2.0 UK Driving School SaaS**.

Key design principles:
1. **Provider Independence**: Unified adapter architecture supporting OpenAI (`gpt-4o-mini`, `gpt-4o`), Anthropic (`claude-3-5-sonnet`, `claude-3-haiku`), and an intelligent Mock / Offline fallback provider.
2. **5 Distinct Domain Modules**: Role-scoped assistants for Learners, Instructors, Platform Support, Parents, and Driving School Admins.
3. **Multi-Tenant Context & Privacy**: Conversations and message histories strictly partitioned by tenant (`school_id`) and authenticated user (`user_id`).
4. **Real-time Streaming & Controls**: Server-Sent Events (SSE) streaming with animated typing, client-side abort controls (`AbortController`), and instant retry capabilities.
5. **Cost & Usage Tracking in GBP (£)**: Dynamic token pricing engine tracking prompt, completion, total tokens, and estimated cost in GBP per interaction.
6. **Strict Safety Guardrails**: Hard policy enforcement blocking unsafe or illegal driving queries (speed camera evasion, unlicensed driving, test cheating).

---

## 1. Provider Adapter Architecture

The central service layer (`supabase/functions/central-ai/index.ts`) decouples application code from LLM vendors via the `ProviderAdapter` interface:

```typescript
export interface ProviderAdapter {
  chat(options: ChatOptions): Promise<ChatResult>;
  chatStream(options: ChatOptions, onChunk: (chunk: string) => void): Promise<ChatResult>;
}
```

### Supported Adapters:
1. **`OpenAiAdapter`**: Connects to `https://api.openai.com/v1/chat/completions`, supporting standard JSON and chunked SSE streaming (`choices[0].delta.content`).
2. **`AnthropicAdapter`**: Connects to `https://api.anthropic.com/v1/messages`, handling Anthropic message structure and SSE event blocks (`content_block_delta`).
3. **`MockAdapter`**: Embedded domain-specific fallback providing realistic UK Highway Code and driving school responses when API keys are not supplied or in test environments.

---

## 2. Five Domain AI Modules

| Module ID | Target Role | Key Capabilities & System Focus | Access Gate |
|---|---|---|---|
| `learner_tutor` | Student / All | UK Highway Code, stopping distances, road signs, DVSA theory syllabus, mock questions. | Authenticated users |
| `instructor_assistant` | Instructor | DVSA DL25 fault analysis, structured lesson notes, pupil homework, parent updates. | `instructor`, `admin` |
| `support_bot` | All Users | Booking management, cancellation policies, Stripe payment receipts, ADI filters. | Authenticated users |
| `parent_assistant` | Parent | Plain English progress updates, safe private practice tips, test readiness insights. | `parental_consent_status = 'granted'` |
| `admin_assistant` | Admin / Super Admin | Platform token usage analytics, revenue insights, instructor verification compliance. | `admin`, `super_admin` |

---

## 3. Cost & Usage Tracking Engine

The system computes estimated token costs dynamically based on model tier rates:

| Model | Input / 1M Tokens (GBP) | Output / 1M Tokens (GBP) |
|---|---|---|
| `gpt-4o-mini` | £0.12 | £0.48 |
| `gpt-4o` | £2.00 | £8.00 |
| `claude-3-5-sonnet` | £2.40 | £12.00 |
| `claude-3-haiku` | £0.20 | £1.00 |
| `mock-dvsa-tutor` | £0.00 | £0.00 |

Usage logs are persisted to `public.ai_usage_logs` with:
- `user_id`, `school_id`, `service_type`
- `provider`, `model_name`
- `prompt_tokens`, `completion_tokens`
- `estimated_cost_gbp`, `duration_ms`

---

## 4. Database Schema Extensions (`20261124090000_phase5_1_ai_architecture.sql`)

1. `public.ai_conversations`: Conversation sessions partitioned by user and tenant (`school_id`).
2. `public.ai_conversation_messages`: Chronological conversation messages with role tagging.
3. `public.ai_provider_configs`: Tenant-level provider configurations, available models, and daily token limits.
4. `public.check_ai_quota(UUID, UUID)`: Database function validating user daily token limits prior to LLM execution.

---

## 5. Frontend Unified AI Chat Component (`src/components/UnifiedAIChat.tsx`)
- Multi-module selector with tailored quick-prompt chips.
- Real-time token and GBP cost transparency badge.
- Stop Generation button powered by `AbortController`.
- Retry button and full conversation history drawer.
- Integrated into Student Dashboard (`theory` section) and Instructor Dashboard (`notes` section).

---

## 6. Automated Verification
- **Test File**: `src/test/ai-architecture.test.ts` (17 tests passing).
- **Full Suite**: 10 test suites, **119 tests passing** with 0 errors.
- **Vite Build**: Compiled in 23.82s with 0 errors.
