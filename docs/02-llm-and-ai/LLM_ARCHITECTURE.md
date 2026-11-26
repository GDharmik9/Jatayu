# LLM Architecture (`LLM_ARCHITECTURE.md`)

## 1. Model & SDK Configuration

- **SDK:** Official `@google/genai` (`GoogleGenAI`)
- **Model:** `gemini-2.5-flash` (`GEMINI_MODEL`)
- **Output Mode:** `responseMimeType: "application/json"` paired with strict `responseSchema` (`Type.OBJECT`, `Type.ARRAY`, `enum`, `required`) across all 4 workflows.
- **Initialization:** `getAiClient()` lazily instantiates `GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" })` so Next.js static analysis and builds do not fail if env vars are absent at build time.

## 2. Temperature & Determinism Budgets

| Endpoint | Temperature | Rationale |
| :--- | :--- | :--- |
| `/api/plan` | `0.30` | Balances deterministic physics grounding with natural trilingual phrasing. |
| `/api/audit` | `0.25` | Low variance for accurate visual hazard identification and cost-tier ranking. |
| `/api/simulate` | `0.30` | Consistent emission math with relatable plain-language analogies. |
| `/api/community` | `0.30` | Reliable report clustering and formal Municipal/PCB complaint formatting. |

## 3. Grounding Principle

Gemini **never** computes raw atmospheric or emission math from scratch. All deterministic values (`boundaryLayerHeightM`, `inversionRisk`, `peakSafeWindow`, `dailyCommuteCo2Kg`, `dailyCommuteNoxGrams`, `cigaretteEquivalent`) are pre-computed in `@jatayu/physics` and injected into the prompt.

## 4. Schema & Prompt Guardrail Tests (`packages/ai/src/__tests__/`)

- `schemas.test.ts`: Verifies required fields, nullable `rejectionReason`, and enum constraints across all 4 `responseSchema` definitions.
- `prompts.test.ts`: Verifies `GEMINI_MODEL === "gemini-2.5-flash"`, trilingual directives (`en`, `hi`, `hi-Latn`), meteorological grounding, diabetes/jaggery safety guardrail, and non-room image rejection instructions.
