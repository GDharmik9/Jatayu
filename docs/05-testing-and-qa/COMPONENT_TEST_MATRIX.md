# Component Test Matrix (`COMPONENT_TEST_MATRIX.md`)

| Layer | Test File | Verified Assertions |
| :--- | :--- | :--- |
| **Types** | `packages/types/src/__tests__/types.test.ts` | Compile-time `expectTypeOf` + runtime validators for all 8 shared schemas |
| **Physics** | `packages/physics/src/__tests__/calculations.test.ts` | `BLH < 300 && wind < 8` -> `HIGH`, rolling `findPeakSafeWindow`, emission & cigarette math |
| **Physics** | `packages/physics/src/__tests__/telemetry.test.ts` | Live WAQI+Open-Meteo merge (`LIVE`), non-ok & `AbortError` timeout fallbacks (`FALLBACK`) |
| **AI** | `packages/ai/src/__tests__/schemas.test.ts` | Required fields, nullable `rejectionReason`, enum constraints on all 4 schemas |
| **AI** | `packages/ai/src/__tests__/prompts.test.ts` | `gemini-2.5-flash`, trilingual directives, diabetes/jaggery filter, non-room rejection |
| **API** | `apps/web/src/app/api/plan/route.test.ts` | Returns `{ telemetry, baselineMetrics, plan }`; handles errors with 500 |
| **API** | `apps/web/src/app/api/audit/route.test.ts` | Returns 400 when `image` missing; returns `RoomAuditResponse` on valid FormData |
| **API** | `apps/web/src/app/api/simulate/route.test.ts` | Returns `WhatIfSimulationResponse` for user scenario |
| **API** | `apps/web/src/app/api/community/route.test.ts` | `GET` returns seeded reports + digest; `POST` prepends new report |
| **Hooks** | `apps/web/src/hooks/__tests__/*.test.ts` | `useHouseholdProfile`, `useVoiceInput`, `useTelemetryPlan`, `useCommunityWatch`, `useHaptics`, `usePwaAndNotifications`, `useAtmosphericTelemetry`, `useUserLocation` |
| **Utils** | `apps/web/src/utils/__tests__/*.test.ts` | `scoreCalculator`, `indoorChemistry` (19-day carbon cliff), `cadrCalculator`, `exposureCalculator`, `commuteLca`, `complaintTemplates`, `notificationPolicy` (Quiet Hours) |
| **Indoor UI** | `apps/web/src/components/indoor/KitchenShieldCard.test.tsx` | Carbon filter Day 19+ saturation banner & appliance controls |
| **A11y & Routes** | `apps/web/src/__tests__/a11y.and.routes.test.tsx` | Skip link, `<main>` landmark, ARIA `tab`/`tabpanel`, `/api/health`, `manifest.ts` |
| **FastAPI (`pytest`)** | `apps/api/tests/test_*.py` (**17 tests**) | `test_atmospheric_engine.py`, `test_telemetry_service.py`, `test_indoor_route.py`, `test_indoor_routes.py`, `test_health_routes.py`, `test_transport_routes.py`, `test_community_routes.py` |
| **Atoms** | `atoms/atoms.test.tsx` & `atoms/__tests__/atoms.test.tsx` | `Badge`, `Button`, `SeverityPill`, `StatCounter`, `IconBox`, `RiskBorder`, `Spinner`, `Input`, `TextInput`, `JatayuLogo` |
| **Molecules** | `molecules/molecules.test.tsx` & `molecules/__tests__/molecules.test.tsx` | `AqiGaugeCard`, `MemberStepper`, `SensitivityChipGroup`, `RoutineTimelineItem`, `HackCard`, `SwapImpactCard`, `WellnessTipCard`, `QuickPromptChips`, `VoiceMicButton`, `DailyHabitRing` |
| **Organisms** | `organisms/organisms.test.tsx` & `organisms/__tests__/organisms.test.tsx` | `Navbar`, `AtmosphericHero`, `HouseholdDrawer`, `SafeRoutineSection`, `IndoorAuditSection`, `ImpactSwapsSection`, `CleanBreathScorecardModal`, `CommunityWatchSection`, `WhatIfChatBar` |
| **Templates** | `apps/web/src/components/templates/templates.test.tsx` | `DashboardTemplate` slots + `TabPanelTemplate` loading skeleton & tab switching |
