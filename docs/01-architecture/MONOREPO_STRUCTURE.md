# Monorepo Structure (`MONOREPO_STRUCTURE.md`)

## 1. Workspace Dependency Graph

```text
                 +-------------------+
                 |   apps/web        |
                 |  (Next.js 15 UI)  |
                 +---------+---------+
                           |
         +-----------------+-----------------+
         |                 |                 |
         v                 v                 v
+----------------+ +---------------+ +---------------+
| @jatayu/ai     | |@jatayu/physics| | @jatayu/types |
| (@google/genai)| | (BLH & Math)  | | (Pure TS)     |
+--------+-------+ +-------+-------+ +---------------+
         |                 |                 ^
         +-----------------+-----------------+
```

## 2. Package Responsibilities

- **`packages/types` (`@jatayu/types`):** Zero runtime dependencies. Exports all interfaces (`TelemetryContext`, `HouseholdProfile`, `BaselineMetrics`, `JatayuPlanResponse`, `RoomAuditResponse`, `WhatIfSimulationResponse`, `SmogReport`, `CommunityDigestResponse`).
- **`packages/physics` (`@jatayu/physics`):** Depends only on `@jatayu/types`. Exports `PRESET_CITIES`, `COMMUTE_EMISSION_FACTORS`, `classifyInversionRisk`, `findPeakSafeWindow`, `computeBaselineMetrics`, and `getTelemetryContext`.
- **`packages/ai` (`@jatayu/ai`):** Depends on `@jatayu/types` and `@google/genai`. Exports `GEMINI_MODEL`, `getAiClient`, `getLanguageDirective`, all 4 `responseSchema` objects, and all 4 `*_SYSTEM_INSTRUCTION` strings.
- **`apps/web` (`web`):** Consumes all three `@jatayu/*` packages via `workspace:*` and `transpilePackages` in `next.config.ts`.

## 3. Turborepo Pipeline (`turbo.json`)

- `build`: `dependsOn: ["^build"]`, caches `.next/**` (excluding `.next/cache/**`) and `dist/**`.
- `dev`: `cache: false`, `persistent: true`.
- `typecheck` & `lint`: `dependsOn: ["^typecheck"]` / `["^lint"]`.
