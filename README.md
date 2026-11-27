<div align="center">

# 🦅 JATAYU

### Atmospheric Intelligence for Families

**GenAI-powered Urban Air Quality & Winter Smog Assistant** that turns live boundary-layer meteorology and pollution physics into personalized, household-specific daily action.

[![Next.js](https://img.shields.io/badge/Next.js-15%20App%20Router-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x%20Strict-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Gemini](https://img.shields.io/badge/Google%20GenAI-gemini--3.5--flash--lite-4285F4?style=flat-square&logo=google)](https://ai.google.dev/)
[![Turborepo](https://img.shields.io/badge/Turborepo-pnpm%20Workspaces-EF4444?style=flat-square&logo=turborepo)](https://turbo.build/)
[![Vitest](https://img.shields.io/badge/Vitest-39%20Suites%20%7C%20114%20Tests-6E9F18?style=flat-square&logo=vitest)](https://vitest.dev/)

[**📚 Documentation Portal (`docs/README.md`)**](./docs/README.md) · [**🏗️ Architecture (`HLD`)**](./docs/01-architecture/HLD.md) · [**🤖 AI & Guardrails**](./docs/02-llm-and-ai/LLM_ARCHITECTURE.md) · [**🔌 API Contracts**](./docs/03-backend/API_SPECIFICATION.md) · [**⚛️ Atomic UI**](./docs/04-frontend/ATOMIC_DESIGN_SYSTEM.md) · [**🧪 QA & Tests**](./docs/05-testing-and-qa/TESTING_STRATEGY.md)

</div>

---

## 🌟 Chosen Vertical & Problem Statement

- **Chosen Vertical:** **Urban Air Quality, Winter Smog & Family Respiratory Health** (*Environmental Intelligence Assistant for Urban Families*).
- **Problem:** Standard weather apps show a single static red AQI number. **Jatayu** answers the real decisions families face every winter morning:
  - *Is smog trapped at ground level right now, and what exact 2-hour afternoon window is safest to open windows?*
  - *How do we protect a toddler, an elderly parent with asthma, and an LPG-heated kitchen with zero air purifiers?*
  - *If we have to drive 14 km today, what is the exact personal exposure and community emission trade-off?*

---

## 🧠 Approach & Logic

1. **Deterministic Physics First (Zero Math Hallucinations):**
   - `@jatayu/physics` fetches live **Open-Meteo** `boundary_layer_height` (BLH) and wind speed alongside **WAQI** AQI/PM2.5/PM10 with a 3-second `AbortController` timeout and deterministic city fallbacks.
   - `classifyInversionRisk` flags `HIGH` risk when `BLH < 300m && wind < 8 km/h`; `findPeakSafeWindow` scans the 24-hour BLH curve (10:00–17:00) for the highest 3-hour rolling thermal-lift window; `computeBaselineMetrics` computes round-trip commute emissions and Berkeley Earth cigarette equivalence (`PM2.5 / 22`).
2. **Progressive AI + Offline Resilience:**
   - **0ms Instant Load:** `useTelemetryPlan` immediately renders a deterministic physics + fallback plan snapshot (`buildFallbackPlan`) so the dashboard never blanks while waiting for external APIs.
   - **Local Caching & Instant i18n:** `/api/plan` responses are cached in `localStorage` for 15 minutes per `(city, language, profile)`, and static UI chrome switches instantaneously across `EN / हिं / Hinglish` via `apps/web/src/i18n/translations.ts` with zero API calls.
   - **Structured GenAI (`@jatayu/ai`):** Calls `gemini-3.5-flash-lite` (overridable via `GEMINI_MODEL`) with strict `responseSchema` JSON enforcement, conflict resolution (indoor cooking vs. outdoor smog), and medical safety rules (e.g., excluding jaggery when `Diabetes / Metabolic` is selected).
3. **Security & Efficiency:**
   - All `/api/*` routes are hardened by `withApiGuard` (`apps/web/src/lib/apiGuard.ts`): Origin/CORS lock (`403`), `crypto.timingSafeEqual` API key / 15-minute HMAC-SHA256 browser session tokens (`401`), sliding-window rate limits (`429` + `Retry-After`), and payload size guards (`413`).

---

## ⚙️ How the Solution Works

1. **Instant Landing & Personalization:** Opens with a pre-loaded default family profile (`2 Adults, 1 Child, 1 Senior, Asthma, 0 Purifiers, LPG Gas, 14 km Solo Car`) in `localStorage`; users can customize members, sensitivities, fuel, commute, and budget in the slide-over `HouseholdDrawer`.
2. **Safe Routine & Kitchen Lung-Shield:** Time-blocked daily schedule (`AVOID_OUTDOORS`, `CAUTION`, `SAFE`) locked to the city's `peakSafeWindow`, paired with medically filtered dietary tips.
3. **Multimodal Room Vision Audit:** Client-side `<canvas>` compresses room/kitchen photos (`<1024px` JPEG) before `POST /api/audit` inspects infiltration gaps and outputs 3 budget-ranked fixes.
4. **Direct Impact Swaps & Scorecard Export:** Dual-metric habit swaps update a live Shield Score (`0–100`) and export a PNG **Clean Breath Scorecard** via `html-to-image`.
5. **Scrollable "What-If" Side Assistant & Voice Input:** Full-height right-docked panel (`WhatIfChatBar`) with multi-turn scrollable history, Hide toggle, and browser-native Web Speech API (`hi-IN` / `en-IN`).
6. **Community Smog Watch:** Neighborhood incident logger + AI hotspot clustering with 1-click Municipal/PCB complaint and RWA WhatsApp notice drafts.

---

## 📋 Assumptions Made

- **Zero-Auth Client Persistence:** Household profiles, language preference, and completed swaps are stored in browser `localStorage` so families get instant value without creating an account.
- **Commute & Exposure Constants:** Daily commute emissions assume a round trip (`commuteDistanceKm * 2`) using standard passenger-km factors (`Solo Car`: 170g CO₂/km, `Two-Wheeler`: 65g CO₂/km, `Metro/Bus`: 25g CO₂/km); cigarette equivalence uses the Berkeley Earth rule (`PM2.5 / 22`).
- **External API Fallbacks:** `WAQI_TOKEN=demo` only serves sample feeds; deterministic city snapshots ensure uninterrupted operation when `WAQI_TOKEN` or `GEMINI_API_KEY` is unavailable or rate-limited.
- **Community Store:** `/api/community` uses an in-memory store pre-seeded with 4 realistic neighborhood reports for zero-database setup.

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
| `pnpm test` | Runs Vitest across `@jatayu/types`, `@jatayu/physics`, `@jatayu/ai`, and `apps/web` | **28 files · 87 tests passing** |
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
