# Safety & Guardrails (`SAFETY_AND_GUARDRAILS.md`)

## 1. Medical & Dietary Safety

- **Diabetes / Metabolic Filter:** Whenever `"Diabetes / Metabolic"` is present in `HouseholdProfile.sensitivities`, `PLAN_SYSTEM_INSTRUCTION` explicitly prohibits high-sugar remedies (e.g., jaggery/gur) in `wellnessTips`, substituting unsweetened tulsi-ginger water, amla/citrus, or warm hydration.
- **Non-Medical Disclaimer:** Every `WellnessTip.safetyNote` must state that dietary habits are supportive alongside prescribed inhalers and medical treatments.

## 2. Anti-Hallucination Math Guardrails

- All emission numbers (`dailyCommuteCo2Kg`, `dailyCommuteNoxGrams`, `dailyCommutePm25Grams`) and `cigaretteEquivalent` (`pm25 / 22`) are computed deterministically in `@jatayu/physics` before calling Gemini.
- `PLAN_SYSTEM_INSTRUCTION` forbids inventing inflated savings outside `baselineMetrics`.

## 3. Vision & Input Guardrails

- Non-room images are rejected via `isValidRoomImage: false` in `roomAuditSchema`.
- Missing `image` on `/api/audit` returns HTTP `400`.
- Empty queries on `/api/simulate` and empty descriptions on `/api/community` are blocked in UI and validated on the server.
- All prompt and schema guardrails are asserted in `packages/ai/src/__tests__/ai.test.ts` and `prompts.test.ts`.
