# Data Models (`DATA_MODELS.md`)

All domain types and zero-dependency runtime validators live in `@jatayu/types` (`packages/types/src/`).

---

## 1. Core Primitives (`packages/types/src/index.ts`)

- `SupportedLanguage`: `"en" | "hi" | "hi-Latn"`
- `InversionRisk`: `"HIGH" | "MODERATE" | "LOW"`
- `RespiratorySensitivity`: `"Asthma" | "COPD / Bronchitis" | "Allergic Rhinitis" | "Heart Condition" | "Diabetes / Metabolic"`

## 2. Shared Domain Interfaces

| Interface | Producer | Consumers | Key Fields |
| :--- | :--- | :--- | :--- |
| `TelemetryContext` | `@jatayu/physics` | `/api/plan`, Hero, ChatBar | `city`, `aqi`, `pm25`, `pm10`, `windSpeedKmh`, `boundaryLayerHeightM`, `inversionRisk`, `peakSafeWindow`, `sourceMode` |
| `HouseholdProfile` | `useHouseholdProfile` | `/api/plan`, `/api/audit`, `/api/simulate` | `members`, `sensitivities`, `dwellingType`, `purifiersOwned`, `cookingFuel`, `ventilationSetup`, `primaryCommute`, `commuteDistanceKm`, `budgetTier` |
| `BaselineMetrics` | `@jatayu/physics` | `/api/plan`, `AtmosphericHero` | `dailyCommuteCo2Kg`, `dailyCommuteNoxGrams`, `dailyCommutePm25Grams`, `cigaretteEquivalent` |
| `JatayuPlanResponse` | `/api/plan` | `AtmosphericHero`, Tabs | `smogAlertHeadline`, `inversionExplanation`, `shelterInPlaceMode`, `dailyRoutine`, `iaqHacks`, `sustainableSwaps`, `wellnessTips` |
| `RoomAuditResponse` | `/api/audit` | `IndoorAuditTab` | `isValidRoomImage`, `rejectionReason`, `roomVulnerabilityScore`, `detectedHazards`, `rankedFixes`, `estimatedIndoorPm25DropPercent`, `plainLanguageSummary` |
| `WhatIfSimulationResponse` | `/api/simulate` | `WhatIfChatBar` | `scenarioTitle`, `optionA`, `optionB`, `sameDayOffsetMicroPlan`, `humanAnalogy` |
| `SmogReport` | `/api/community` | `CommunityWatchTab` | `id`, `city`, `neighborhood`, `category`, `description`, `reportedAt`, `upvotes` |
| `CommunityDigestResponse` | `/api/community` | `CommunityWatchTab` | `aiClusterSummary`, `hotspotSeverity`, `municipalComplaintDraft`, `rwaWhatsAppNotice` |

## 3. Runtime Type Guards (`packages/types/src/validators.ts`)

Zero-dependency runtime guards exported from `@jatayu/types`:
- `isSupportedLanguage(v)`
- `isValidTelemetryContext(v)` / `isTelemetryContext(v)`
- `isValidHouseholdProfile(v)` / `isHouseholdProfile(v)`
- `isBaselineMetrics(v)`
- `isJatayuPlanResponse(v)`
- `isRoomAuditResponse(v)`
- `isWhatIfSimulationResponse(v)`
- `isSmogReport(v)`
- `isCommunityDigestResponse(v)`

Verified by `packages/types/src/__tests__/types.test.ts` via `pnpm test`.
