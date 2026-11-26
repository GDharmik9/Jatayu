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
