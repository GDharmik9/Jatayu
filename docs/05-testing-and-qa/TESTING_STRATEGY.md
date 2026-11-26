# Testing Strategy (`TESTING_STRATEGY.md`)

Jatayu follows a **Test-While-Building** pyramid powered by **Vitest** (`vitest.workspace.ts`) and **Playwright** (E2E):

1. **Unit Tests (`@jatayu/physics`, `@jatayu/ai`, `utils/`):**
   - Pure mathematical functions (`classifyInversionRisk`, `findPeakSafeWindow`, `computeBaselineMetrics`), `getLanguageDirective`, schema validation, and `scoreCalculator`.
2. **API Integration Tests (`apps/web/src/app/api/*/*.test.ts`):**
   - Route handlers tested with mocked `@jatayu/ai` and `@jatayu/physics` to verify HTTP status codes, JSON shapes, and error handling.
3. **Component & Hook Tests (`apps/web/src/**/*.test.tsx`):**
   - `@testing-library/react` + `jsdom` tests for `useHouseholdProfile`, `useVoiceInput`, Atoms, Molecules, and Organisms.
4. **E2E & Demo Verification (Playwright / Manual):**
   - Full dashboard flow, city switching, Household Drawer recalculation, Room Audit upload, What-If simulation, and Scorecard PNG export.
