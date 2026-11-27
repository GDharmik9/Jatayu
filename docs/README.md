# 📚 Jatayu Engineering Documentation Portal

Welcome to the **Jatayu ("Atmospheric Intelligence for Families")** engineering documentation.  
← Back to [**Project Overview (`README.md`)**](../README.md) · [**Master AI Index (`.ai/INDEX.md`)**](../.ai/INDEX.md)

---

## Recommended Reading Order

1. **Project & AI Context (Root):**
   - [README.md](../README.md) — Quickstart, monorepo map, API overview & verification status
   - [AGENTS.md](../AGENTS.md) · [CLAUDE.md](../CLAUDE.md) · [.cursorrules](../.cursorrules) — Engineering rules & non-destructive policy
   - [.ai/CONTEXT.md](../.ai/CONTEXT.md) · [.ai/CODING_STANDARDS.md](../.ai/CODING_STANDARDS.md) — Atmospheric physics & code standards

2. **01 — Architecture (`docs/01-architecture/`):**
   - [CURRENT_STATE_AND_MODULES.md](./01-architecture/CURRENT_STATE_AND_MODULES.md) — **Current state of all 6 chunks, FastAPI/Next.js endpoints, edge-case safeguards & deploy map**
   - [HLD.md](./01-architecture/HLD.md) — High-Level Design & System Context
   - [LLD.md](./01-architecture/LLD.md) — Low-Level Design & Fallback State Machines
   - [SYSTEM_DESIGN.md](./01-architecture/SYSTEM_DESIGN.md) — Latency Budgets, Resilience & Scalability
   - [MONOREPO_STRUCTURE.md](./01-architecture/MONOREPO_STRUCTURE.md) — Turborepo + pnpm Dependency Graph
   - [GCP_CLOUD_RUN.md](./01-architecture/GCP_CLOUD_RUN.md) — Cloud Run & Docker deployment architecture
   - ADRs: [ADR-001 (Non-Destructive Code)](./01-architecture/adr/ADR-001-non-destructive-code.md) · [ADR-002 (Boundary Layer Physics)](./01-architecture/adr/ADR-002-boundary-layer-physics.md) · [ADR-003 (Atomic Frontend)](./01-architecture/adr/ADR-003-atomic-frontend.md)

3. **02 — LLM & AI (`docs/02-llm-and-ai/`):**
   - [LLM_ARCHITECTURE.md](./02-llm-and-ai/LLM_ARCHITECTURE.md) — Gemini 2.5 Flash orchestration & temperature budgets
   - [PROMPT_ENGINEERING.md](./02-llm-and-ai/PROMPT_ENGINEERING.md) — System instructions, conflict resolution & personas
   - [STRUCTURED_SCHEMAS.md](./02-llm-and-ai/STRUCTURED_SCHEMAS.md) — Strict `responseSchema` contracts
   - [MULTIMODAL_VISION_PIPELINE.md](./02-llm-and-ai/MULTIMODAL_VISION_PIPELINE.md) — Client JPEG resize & room hazard detection
   - [SAFETY_AND_GUARDRAILS.md](./02-llm-and-ai/SAFETY_AND_GUARDRAILS.md) — Diabetes/jaggery filter & anti-hallucination rules

4. **03 — Backend & Physics (`docs/03-backend/`):**
   - [API_SPECIFICATION.md](./03-backend/API_SPECIFICATION.md) — `/api/plan`, `/api/audit`, `/api/simulate`, `/api/community`
   - [PHYSICS_AND_TELEMETRY.md](./03-backend/PHYSICS_AND_TELEMETRY.md) — Inversion classification, BLH peak window & fallbacks
   - [DATA_MODELS.md](./03-backend/DATA_MODELS.md) — `@jatayu/types` interfaces & runtime validators
   - [COMMUNITY_STORE.md](./03-backend/COMMUNITY_STORE.md) — Smog report clustering & Municipal/RWA drafter

5. **04 — Frontend & UX (`docs/04-frontend/`):**
   - [FRONTEND_ARCHITECTURE.md](./04-frontend/FRONTEND_ARCHITECTURE.md) — Next.js 15 App Router & zero-auth `localStorage`
   - [ATOMIC_DESIGN_SYSTEM.md](./04-frontend/ATOMIC_DESIGN_SYSTEM.md) — Atoms, Molecules, Organisms & Templates
   - [STATE_AND_HOOKS.md](./04-frontend/STATE_AND_HOOKS.md) — `useHouseholdProfile`, `useVoiceInput`, `useTelemetryPlan`, `useCommunityWatch`
   - [I18N_AND_VOICE_UX.md](./04-frontend/I18N_AND_VOICE_UX.md) — Trilingual (`en`/`hi`/`hi-Latn`) & Web Speech voice UX
   - [SCORECARD_EXPORT.md](./04-frontend/SCORECARD_EXPORT.md) — `html-to-image` PNG export & WhatsApp sharing

6. **05 — Testing & QA (`docs/05-testing-and-qa/`):**
   - [TESTING_STRATEGY.md](./05-testing-and-qa/TESTING_STRATEGY.md) — Unit, Integration, Component & E2E test pyramid
   - [COMPONENT_TEST_MATRIX.md](./05-testing-and-qa/COMPONENT_TEST_MATRIX.md) — Complete test file matrix (**39 Vitest files · 114 tests + 17 pytest tests**)
   - [DEMO_VERIFICATION_CHECKLIST.md](./05-testing-and-qa/DEMO_VERIFICATION_CHECKLIST.md) — End-to-end verification checklist
