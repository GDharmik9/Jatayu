# Structured JSON Schemas (`STRUCTURED_SCHEMAS.md`)

All schemas are defined in `packages/ai/src/schemas.ts` using `@google/genai` `Type` and `Schema`.

## 1. `jatayuPlanSchema` (`/api/plan`)
- `smogAlertHeadline` (`STRING`)
- `inversionExplanation` (`STRING`)
- `shelterInPlaceMode` (`BOOLEAN`)
- `dailyRoutine` (`ARRAY` of `{ timeWindow, riskLevel: "SAFE" | "CAUTION" | "AVOID_OUTDOORS", activityTitle, actionableAdvice, personaNote }`)
- `iaqHacks` (`ARRAY` of `{ id, hackTitle, costTier: "ZERO_COST" | "LOW_COST_DIY" | "UPGRADE", steps, estimatedPm25DropPercent }`)
- `sustainableSwaps` (`ARRAY` of `{ id, currentHabit, recommendedSwap, personalHealthImpact, pm25ReductionPercent, communityEmissionImpact, co2SavedKg, noxSavedGrams, humanAnalogy }`)
- `wellnessTips` (`ARRAY` of `{ timing: "Morning" | "Post-Commute" | "Evening", title, action, safetyNote }`)

## 2. `roomAuditSchema` (`/api/audit`)
- `isValidRoomImage` (`BOOLEAN`)
- `rejectionReason` (`STRING`, `nullable: true`)
- `roomVulnerabilityScore` (`NUMBER`, 1–10)
- `detectedHazards` (`ARRAY` of `{ hazard, severity: "HIGH" | "MODERATE" | "LOW", locationInImage }`)
- `rankedFixes` (`ARRAY` of `{ rank, costTier: "ZERO_COST" | "LOW_COST_DIY" | "UPGRADE", title, actionSteps, estimatedCostInr }`)
- `estimatedIndoorPm25DropPercent` (`NUMBER`)
- `plainLanguageSummary` (`STRING`)

## 3. `whatIfSimulationSchema` (`/api/simulate`)
- `scenarioTitle` (`STRING`)
- `optionA` / `optionB` (`{ label, personalExposureDelta, communityEmissions }`)
- `sameDayOffsetMicroPlan` (`ARRAY` of `STRING`)
- `humanAnalogy` (`STRING`)

## 4. `communityDigestSchema` (`/api/community`)
- `aiClusterSummary` (`STRING`)
- `hotspotSeverity` (`"CRITICAL" | "ELEVATED" | "MODERATE"`)
- `municipalComplaintDraft` (`STRING`)
- `rwaWhatsAppNotice` (`STRING`)

Verified by `packages/ai/src/__tests__/ai.test.ts` and `schemas.test.ts`.
