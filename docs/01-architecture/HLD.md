# High-Level Design (HLD)

## 1. System Context

Jatayu bridges raw environmental telemetry and actionable household protection without requiring user authentication or paid external speech/vision services.

```text
+-----------------------------------------------------------------------------+
|                        CLIENT (Next.js App Router)                          |
|  - Zero-auth localStorage (HouseholdProfile, CompletedSwaps, Language)      |
|  - Browser Web Speech API (hi-IN / en-IN)                                   |
|  - Client Canvas Image Compressor (<1024px JPEG @ 0.82 quality)             |
|  - Client PNG Scorecard Export (html-to-image)                              |
+---------+---------------------------+---------------------------+-----------+
          | POST /api/plan            | POST /api/audit           | POST /api/simulate
          v                           v                           v
+-----------------------------------------------------------------------------+
|                     NEXT.JS SERVER ROUTE HANDLERS                           |
|  - Input validation & request normalization                                 |
|  - Calls @jatayu/physics for telemetry + baseline math (on /api/plan)       |
|  - Calls @jatayu/ai (Gemini 2.5 Flash, strict JSON responseSchema)          |
+---------+-------------------------------------------------------+-----------+
          |                                                       |
          v                                                       v
+-----------------------------------+   +-------------------------------------+
|        @jatayu/physics            |   |             @jatayu/ai              |
|  - Open-Meteo API (BLH, Wind)     |   |  - Google GenAI SDK (@google/genai) |
|  - WAQI API (AQI, PM2.5, PM10)    |   |  - Model: gemini-2.5-flash          |
|  - 3s AbortController + Fallbacks |   |  - Structured JSON + Vision         |
+-----------------------------------+   +-------------------------------------+
```

## 2. Core Data Flows

1. **Dashboard Hydration (`/api/plan`):**
   - On mount, `useHouseholdProfile` loads `DEFAULT_PROFILE` (or saved `localStorage` state) and triggers `POST /api/plan`.
   - Server fetches live Open-Meteo + WAQI telemetry in parallel, computes `inversionRisk`, `peakSafeWindow`, and `BaselineMetrics`, and passes all grounded numbers to Gemini 2.5 Flash.
2. **Room Vision Audit (`/api/audit`):**
   - Client resizes photo to max `1024px` JPEG, posts `multipart/form-data` to `/api/audit`.
   - Gemini Vision validates room/kitchen content, detects infiltration/source hazards, and outputs 3 budget-ranked fixes.
3. **What-If Simulator (`/api/simulate`):**
   - User types or speaks (via Web Speech API) a scenario; `/api/simulate` returns an A/B comparison card with exposure/emission deltas and same-day offsets.
4. **Community Smog Watch (`/api/community`):**
   - `GET`/`POST` manages neighborhood `SmogReport` items and uses Gemini to synthesize hotspot severity, a Municipal/PCB complaint draft, and an RWA WhatsApp notice.
