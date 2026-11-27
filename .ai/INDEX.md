# Master AI Context Index (`.ai/INDEX.md`)

> Single entry point for AI assistants and engineers to navigate Jatayu's documentation, packages, and Atomic frontend layers.

---

## 1. Documentation Portal (`docs/`)

| Section | Document | Purpose |
| :--- | :--- | :--- |
| **Portal** | [docs/README.md](../docs/README.md) | Master documentation map & reading order |
| **01 Architecture** | [CURRENT_STATE_AND_MODULES.md](../docs/01-architecture/CURRENT_STATE_AND_MODULES.md) | Complete current-state reference (Chunks 1–6, FastAPI, edge cases) |
| | [HLD.md](../docs/01-architecture/HLD.md) | System context, data flow, external APIs |
| | [LLD.md](../docs/01-architecture/LLD.md) | Module internals, state machines, caching, fallbacks |
| | [SYSTEM_DESIGN.md](../docs/01-architecture/SYSTEM_DESIGN.md) | Latency budgets (<2s vision), fault tolerance, rate limits |
| | [MONOREPO_STRUCTURE.md](../docs/01-architecture/MONOREPO_STRUCTURE.md) | Turborepo + pnpm dependency graph |
| | [ADR-001](../docs/01-architecture/adr/ADR-001-non-destructive-code.md) | Non-destructive code & archiving policy |
| | [ADR-002](../docs/01-architecture/adr/ADR-002-boundary-layer-physics.md) | Pairing Open-Meteo BLH with WAQI AQI |
| | [ADR-003](../docs/01-architecture/adr/ADR-003-atomic-frontend.md) | Atomic Design + Vitest/Playwright strategy |
| **02 LLM & AI** | [LLM_ARCHITECTURE.md](../docs/02-llm-and-ai/LLM_ARCHITECTURE.md) | Gemini 2.5 Flash orchestration & token/temp budgets |
| | [PROMPT_ENGINEERING.md](../docs/02-llm-and-ai/PROMPT_ENGINEERING.md) | System instructions, conflict resolution, personas |
| | [STRUCTURED_SCHEMAS.md](../docs/02-llm-and-ai/STRUCTURED_SCHEMAS.md) | `responseSchema` contracts (Plan, Audit, Simulate, Community) |
| | [MULTIMODAL_VISION_PIPELINE.md](../docs/02-llm-and-ai/MULTIMODAL_VISION_PIPELINE.md) | Client JPEG resize, image validation, hazard detection |
| | [SAFETY_AND_GUARDRAILS.md](../docs/02-llm-and-ai/SAFETY_AND_GUARDRAILS.md) | Medical filters (diabetes/jaggery), anti-hallucination |
| **03 Backend** | [API_SPECIFICATION.md](../docs/03-backend/API_SPECIFICATION.md) | Contracts for `/api/plan`, `/api/audit`, `/api/simulate`, `/api/community` |
| | [PHYSICS_AND_TELEMETRY.md](../docs/03-backend/PHYSICS_AND_TELEMETRY.md) | Inversion classifier, BLH rolling peak, emission constants |
| | [DATA_MODELS.md](../docs/03-backend/DATA_MODELS.md) | `@jatayu/types` interfaces & contracts |
| | [COMMUNITY_STORE.md](../docs/03-backend/COMMUNITY_STORE.md) | Smog report clustering, municipal & RWA drafter |
| **04 Frontend** | [FRONTEND_ARCHITECTURE.md](../docs/04-frontend/FRONTEND_ARCHITECTURE.md) | Next.js App Router, hydration, zero-auth `localStorage` |
| | [ATOMIC_DESIGN_SYSTEM.md](../docs/04-frontend/ATOMIC_DESIGN_SYSTEM.md) | Atoms, Molecules, Organisms, Templates prop contracts |
| | [STATE_AND_HOOKS.md](../docs/04-frontend/STATE_AND_HOOKS.md) | `useHouseholdProfile`, `useVoiceInput`, `useTelemetryPlan`, `useCommunityWatch` |
| | [I18N_AND_VOICE_UX.md](../docs/04-frontend/I18N_AND_VOICE_UX.md) | Trilingual (`en`/`hi`/`hi-Latn`) & Web Speech voice UX |
| | [SCORECARD_EXPORT.md](../docs/04-frontend/SCORECARD_EXPORT.md) | `html-to-image` PNG export & WhatsApp sharing |
| **05 Testing & QA** | [TESTING_STRATEGY.md](../docs/05-testing-and-qa/TESTING_STRATEGY.md) | Unit, Integration, Component & E2E test pyramid |
| | [COMPONENT_TEST_MATRIX.md](../docs/05-testing-and-qa/COMPONENT_TEST_MATRIX.md) | Per-component test checklist |
| | [DEMO_VERIFICATION_CHECKLIST.md](../docs/05-testing-and-qa/DEMO_VERIFICATION_CHECKLIST.md) | E2E verification & fallback resilience checks |

---

## 2. Workspace Packages (`packages/`)

| Package | Path | Responsibility |
| :--- | :--- | :--- |
| `@jatayu/types` | `packages/types/src/index.ts` | Single source of truth for all TS interfaces |
| `@jatayu/physics` | `packages/physics/src/` | City presets, emission factors, BLH & inversion math, WAQI + Open-Meteo telemetry |
| `@jatayu/ai` | `packages/ai/src/` | `@google/genai` client, `gemini-2.5-flash` schemas & system prompts |

---

## 3. Atomic Frontend Layers (`apps/web/src/`)

| Layer | Path | Key Modules |
| :--- | :--- | :--- |
| **App & API** | `apps/web/src/app/` | `layout.tsx`, `page.tsx`, `api/{plan,audit,simulate,community,health,openapi.json}/route.ts` |
| **FastAPI (`apps/api`)** | `apps/api/src/` | `main.py`, `services/{atmospheric_engine,telemetry_service,vision_audit_service,health_exposure_engine,transport_lca_service,complaint_service}.py`, `routes/{telemetry,indoor,health,transport,community}.py` |
| **Feature Cards** | `apps/web/src/components/` | `navigation/LocationPicker`, `indoor/{KitchenShieldCard,CRBoxSizerCard,VisionAuditCard,SurfaceHygieneCard}`, `health/LungLoadTrackerCard`, `impact/{CommuteSimulatorCard,CleanBreathScorecardCanvas}`, `community/CivicComplaintGenerator` |
| **Atoms** | `apps/web/src/components/atoms/` | `Badge`, `Button`, `SeverityPill`, `StatCounter`, `IconBox`, `RiskBorder`, `Spinner`, `Input` |
| **Molecules** | `apps/web/src/components/molecules/` | `AqiGaugeCard`, `MemberStepper`, `SensitivityChipGroup`, `RoutineTimelineItem`, `HackCard`, `SwapImpactCard`, `WellnessTipCard`, `QuickPromptChips`, `VoiceMicButton` |
| **Organisms** | `apps/web/src/components/organisms/` | `Navbar`, `AtmosphericHero`, `HouseholdDrawer`, `SafeRoutineSection`, `IndoorAuditSection`, `RoomVisionScanner`, `ImpactSwapsSection`, `CleanBreathScorecardModal`, `CommunityWatchSection`, `WhatIfChatBar` |
| **Templates** | `apps/web/src/components/templates/` | `DashboardTemplate`, `TabPanelTemplate` |
| **Hooks** | `apps/web/src/hooks/` | `useHouseholdProfile`, `useVoiceInput`, `useTelemetryPlan`, `useCommunityWatch` |
| **Services** | `apps/web/src/services/` | `apiClient.ts` |
| **Stores** | `apps/web/src/stores/` | `localStorageAdapter.ts` |
| **Utils** | `apps/web/src/utils/` | `imagePrep.ts`, `formatters.ts`, `scoreCalculator.ts` |
| **Archive** | `apps/web/src/_archive/` | Non-destructive backups of superseded files |
