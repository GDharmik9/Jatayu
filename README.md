<div align="center">

# 🦅 JATAYU

### Atmospheric Intelligence for Families

**GenAI-powered Urban Air Quality & Winter Smog Assistant** that turns live boundary-layer meteorology and pollution physics into personalized, household-specific daily action.

[![Next.js](https://img.shields.io/badge/Next.js-15%20App%20Router-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x%20Strict-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Gemini](https://img.shields.io/badge/Google%20GenAI-gemini--2.5--flash-4285F4?style=flat-square&logo=google)](https://ai.google.dev/)
[![Turborepo](https://img.shields.io/badge/Turborepo-pnpm%20Workspaces-EF4444?style=flat-square&logo=turborepo)](https://turbo.build/)
[![Vitest](https://img.shields.io/badge/Vitest-25%20Suites%20%7C%2079%20Tests-6E9F18?style=flat-square&logo=vitest)](https://vitest.dev/)

[**📚 Documentation Portal (`docs/README.md`)**](./docs/README.md) · [**🏗️ Architecture (`HLD`)**](./docs/01-architecture/HLD.md) · [**🤖 AI & Guardrails**](./docs/02-llm-and-ai/LLM_ARCHITECTURE.md) · [**🔌 API Contracts**](./docs/03-backend/API_SPECIFICATION.md) · [**⚛️ Atomic UI**](./docs/04-frontend/ATOMIC_DESIGN_SYSTEM.md) · [**🧪 QA & Tests**](./docs/05-testing-and-qa/TESTING_STRATEGY.md)

</div>

---

## 🌟 Why Jatayu?

Standard weather apps show a single scary red AQI number. **Jatayu** answers the real questions families face every winter morning:
- *Is smog trapped at ground level right now, and what exact 2-hour afternoon window is safest to open windows?*
- *How do we protect a toddler, an elderly parent with asthma, and an LPG-heated kitchen with zero air purifiers?*
- *If we have to drive 14 km today, what is the exact personal exposure and community emission trade-off?*

---

## ✨ Core Capabilities

| Layer | Highlights | Deep-Dive Docs |
| :--- | :--- | :--- |
| **Atmospheric Physics (`@jatayu/physics`)** | Parallel **Open-Meteo** (`boundary_layer_height`, wind, temp) + **WAQI** (`aqi`, `pm25`, `pm10`) with 3s `AbortController` timeout, deterministic 5-city fallbacks, `HIGH`/`MODERATE`/`LOW` inversion classifier, 3-hour rolling `peakSafeWindow`, and Berkeley Earth cigarette equivalence (`PM2.5 / 22`). | [PHYSICS_AND_TELEMETRY.md](./docs/03-backend/PHYSICS_AND_TELEMETRY.md) |
| **Structured GenAI (`@jatayu/ai`)** | `@google/genai` (`gemini-2.5-flash`) with `responseMimeType: "application/json"` and strict `responseSchema` across all 4 workflows, trilingual output (`EN`, `हिं`, `Hinglish`), medical safety filters (excludes jaggery for `Diabetes / Metabolic`), and non-room image rejection. | [LLM_ARCHITECTURE.md](./docs/02-llm-and-ai/LLM_ARCHITECTURE.md) · [SAFETY_AND_GUARDRAILS.md](./docs/02-llm-and-ai/SAFETY_AND_GUARDRAILS.md) |
| **Atomic Design UI (`apps/web`)** | Zero-auth `localStorage` hydration with pre-loaded default family preset; **Atoms → Molecules → Organisms → Templates**; Multimodal Room Vision Scanner (`<1024px` JPEG canvas compression); PNG **Clean Breath Scorecard** (`html-to-image`); **Community Smog Watch** & Municipal/RWA drafter; sticky **What-If** bar with native Web Speech API (`hi-IN` / `en-IN`). | [ATOMIC_DESIGN_SYSTEM.md](./docs/04-frontend/ATOMIC_DESIGN_SYSTEM.md) · [SCORECARD_EXPORT.md](./docs/04-frontend/SCORECARD_EXPORT.md) |
| **Shared Contracts (`@jatayu/types`)** | Strict TypeScript interfaces + zero-dependency runtime type-guard validators (`isValidTelemetryContext`, `isValidHouseholdProfile`, etc.). | [DATA_MODELS.md](./docs/03-backend/DATA_MODELS.md) |

---

## 🏗️ Monorepo Architecture

```text
jatayu-monorepo/
├── README.md                         # Project overview (linked to docs/)
├── AGENTS.md                         # Universal AI agent rules (Non-Destructive, Docs-First, Test-While-Building)
├── CLAUDE.md · .cursorrules          # Agent-specific guardrails
├── .ai/                              # INDEX.md, CONTEXT.md, CODING_STANDARDS.md
├── docs/                             # 📚 Complete 5-section Engineering Documentation Portal
│   ├── README.md                     # Master Docs Portal & Reading Order
│   ├── 01-architecture/              # HLD, LLD, System Design, Monorepo Structure & ADRs
│   ├── 02-llm-and-ai/                # Gemini 2.5 Flash, Prompts, Schemas, Vision & Safety
│   ├── 03-backend/                   # API Specs, Physics/Telemetry, Data Models & Community Store
│   ├── 04-frontend/                  # Frontend Arch, Atomic Design, Hooks, I18n/Voice & Scorecard
│   └── 05-testing-and-qa/            # Testing Strategy, Component Test Matrix & Demo Checklist
├── packages/
│   ├── types/                        # @jatayu/types — Shared interfaces & runtime validators
│   ├── physics/                      # @jatayu/physics — Telemetry, BLH & emission math
│   └── ai/                           # @jatayu/ai — Gemini 2.5 Flash client, schemas & prompts
└── apps/
    └── web/                          # Next.js 15 App Router + Tailwind CSS v4 + Atomic Design UI
        └── src/
            ├── app/                  # layout.tsx, page.tsx, api/{plan,audit,simulate,community}/
            ├── components/           # atoms/, molecules/, organisms/, templates/
            ├── hooks/                # useHouseholdProfile, useVoiceInput, useTelemetryPlan, useCommunityWatch
            ├── services/             # apiClient.ts
            ├── stores/               # localStorageAdapter.ts
            ├── utils/                # imagePrep.ts, scoreCalculator.ts, formatters.ts
            └── _archive/             # Non-destructive archive of superseded files (ADR-001)
```

---

## 🔌 API Endpoints

Full request/response contracts are documented in [docs/03-backend/API_SPECIFICATION.md](./docs/03-backend/API_SPECIFICATION.md).

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/plan` | `POST` | Fetches live/fallback telemetry, computes `BaselineMetrics`, and returns a structured `JatayuPlanResponse`. |
| `/api/audit` | `POST` | Accepts compressed room/kitchen image (`multipart/form-data`) and returns `RoomAuditResponse`. |
| `/api/simulate` | `POST` | Evaluates Option A vs. Option B exposure & emissions with same-day offset steps (`WhatIfSimulationResponse`). |
| `/api/community` | `GET` / `POST` | Lists or logs neighborhood `SmogReport` entries and generates AI hotspot summary + Municipal/RWA drafts. |

---

## 🚀 Getting Started

### 1. Prerequisites & Install
- **Node.js** 20+ and **pnpm** (`9.15.0`)
```bash
pnpm install
```

### 2. Configure Environment Variables
Copy `apps/web/.env.local.example` to `apps/web/.env.local`:
```env
GEMINI_API_KEY=your_google_ai_studio_api_key
WAQI_TOKEN=demo
```
> **Note:** `WAQI_TOKEN=demo` works out of the box for major cities (or get a free token at [aqicn.org](https://aqicn.org/data-platform/token/)). Open-Meteo requires no API key.

### 3. Run Locally
```bash
pnpm dev
# or run only the web app:
pnpm --filter web dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## 🧪 Verification & Quality Gates

All test suites and typechecks are tracked in [docs/05-testing-and-qa/COMPONENT_TEST_MATRIX.md](./docs/05-testing-and-qa/COMPONENT_TEST_MATRIX.md).

| Command | Scope | Current Status |
| :--- | :--- | :--- |
| `pnpm test` | Runs Vitest across `@jatayu/types`, `@jatayu/physics`, `@jatayu/ai`, and `apps/web` | **25 files · 79 tests passing** |
| `pnpm -r typecheck` | Strict `tsc --noEmit` across all 4 workspace projects | **0 errors** |
| `pnpm --filter web build` | Production Next.js 15 App Router build (`/` + 4 API routes) | **Passing** |

---

## 📚 Connected Documentation Index

Start at [**`docs/README.md`**](./docs/README.md) or jump directly to any section:
- **Architecture:** [HLD](./docs/01-architecture/HLD.md) · [LLD](./docs/01-architecture/LLD.md) · [System Design](./docs/01-architecture/SYSTEM_DESIGN.md) · [Monorepo Structure](./docs/01-architecture/MONOREPO_STRUCTURE.md) · [ADRs](./docs/01-architecture/adr/ADR-001-non-destructive-code.md)
- **LLM & AI:** [LLM Architecture](./docs/02-llm-and-ai/LLM_ARCHITECTURE.md) · [Prompt Engineering](./docs/02-llm-and-ai/PROMPT_ENGINEERING.md) · [Structured Schemas](./docs/02-llm-and-ai/STRUCTURED_SCHEMAS.md) · [Vision Pipeline](./docs/02-llm-and-ai/MULTIMODAL_VISION_PIPELINE.md) · [Safety & Guardrails](./docs/02-llm-and-ai/SAFETY_AND_GUARDRAILS.md)
- **Backend & Physics:** [API Specification](./docs/03-backend/API_SPECIFICATION.md) · [Physics & Telemetry](./docs/03-backend/PHYSICS_AND_TELEMETRY.md) · [Data Models](./docs/03-backend/DATA_MODELS.md) · [Community Store](./docs/03-backend/COMMUNITY_STORE.md)
- **Frontend & UX:** [Frontend Architecture](./docs/04-frontend/FRONTEND_ARCHITECTURE.md) · [Atomic Design System](./docs/04-frontend/ATOMIC_DESIGN_SYSTEM.md) · [State & Hooks](./docs/04-frontend/STATE_AND_HOOKS.md) · [I18n & Voice UX](./docs/04-frontend/I18N_AND_VOICE_UX.md) · [Scorecard Export](./docs/04-frontend/SCORECARD_EXPORT.md)
- **Testing & QA:** [Testing Strategy](./docs/05-testing-and-qa/TESTING_STRATEGY.md) · [Component Test Matrix](./docs/05-testing-and-qa/COMPONENT_TEST_MATRIX.md) · [Demo Verification Checklist](./docs/05-testing-and-qa/DEMO_VERIFICATION_CHECKLIST.md)
