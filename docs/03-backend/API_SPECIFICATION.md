# API Specification (`API_SPECIFICATION.md`)

## 1. `POST /api/plan`
Generates live/fallback telemetry, baseline emission metrics, and a personalized `JatayuPlanResponse`.
- **Request JSON:** `{ city: string, lat?: number, lon?: number, profile: HouseholdProfile, preferredLanguage?: SupportedLanguage }`
- **Response `200 OK`:** `{ telemetry: TelemetryContext, baselineMetrics: BaselineMetrics, plan: JatayuPlanResponse }`
- **Error `500`:** `{ error: "Unable to generate atmospheric plan." }`

## 2. `POST /api/audit`
Performs multimodal Gemini Vision inspection on a room, window, or kitchen photo.
- **Request `multipart/form-data`:**
  - `image`: `File` (`image/jpeg` / `image/png`)
  - `roomNote`: `string`
  - `telemetry`: JSON-serialized `TelemetryContext`
  - `profile`: JSON-serialized `HouseholdProfile`
  - `preferredLanguage`: `"en" | "hi" | "hi-Latn"`
- **Response `200 OK`:** `RoomAuditResponse`
- **Error `400`:** `{ error: "No image uploaded." }`

## 3. `POST /api/simulate`
Runs an A/B conversational "What-If" exposure and emission simulation.
- **Request JSON:** `{ message: string, telemetry: TelemetryContext, profile: HouseholdProfile, preferredLanguage?: SupportedLanguage }`
- **Response `200 OK`:** `WhatIfSimulationResponse`

## 4. `GET /api/community` & `POST /api/community`
- **`GET ?city=<city>`:** Returns `{ reports: SmogReport[], ...CommunityDigestResponse }`.
- **`POST`:** `{ city, neighborhood, category, description }` — Prepends a new `SmogReport` and returns updated `{ reports, ...CommunityDigestResponse }`.

## 5. Client Service Wrapper & Integration Tests
- Typed client wrappers live in `apps/web/src/services/apiClient.ts` (`fetchJatayuPlan` / `fetchPlan`, `submitRoomAudit`, `runWhatIfSimulation`, `fetchCommunityDigest`, `postSmogReport` / `submitSmogReport`).
- Vitest route integration tests live at `apps/web/src/__tests__/api.routes.test.ts` and co-located at `apps/web/src/app/api/{plan,audit,simulate,community}/route.test.ts`.

---

## 6. FastAPI Physics & Environmental Service (`apps/api`)

| Method | Path | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/telemetry/evaluate-inversion` | Computes `VC = PBLH * wind_speed_mps`, dispersion class, morning fumigation (`07:30–10:00`), dense-fog (`RH > 85%` / `vis < 500m`) & dust-storm (`PM10 > 500`) locks, and monthly MLH dilution potential |
| `GET` | `/api/telemetry/safe-window-forecast` | Returns 24-hour diurnal dispersion & safe ventilation forecast |
| `GET` | `/api/telemetry/live-coords` | Queries WAQI `/feed/geo:lat;lon/` + Open-Meteo with `>90 min` stale sensor detection |
| `POST` | `/api/indoor/kitchen-risk-assessment` | Evaluates cooking PM2.5/NO₂ reductions, 19-day carbon saturation cliff, and clinical NO₂ risk |
| `POST` | `/api/indoor/cadr-calculate` | Computes room `Required_CADR` (CFM), 20" C-R cube count, and DIY vs. HEPA INR cost |
| `POST` | `/api/indoor/vision-audit` | Multipart image leakage audit via Gemini Vision (`VisionAuditResponse`) with deterministic fallback |
| `POST` | `/api/health/calculate-dose` | Microenvironmental inhaled PM2.5 dose, `2.2×` pediatric multiplier, Berkeley Earth cigarette equivalence |
| `POST` | `/api/transport/simulate-trip` | Mode LCA (`SOLO_CAR`, `METRO`, `ELECTRIC_BUS`, `TWO_WHEELER`) & `70%` HVAC recirculation exposure savings |
| `POST` | `/api/community/draft-complaint` | Generates EN (CAQM GRAP, Sec 133 CrPC, Sec 15 EPA 1986), Hindi, and Hinglish RWA drafts |
| `GET` | `/health` | FastAPI service liveness probe (`{"status": "ok"}`) |
