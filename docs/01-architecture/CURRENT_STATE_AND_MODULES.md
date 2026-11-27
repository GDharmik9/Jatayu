# Jatayu — Current Project State & Module Reference

> **Status:** Production-ready monorepo (`apps/web` + `apps/api` + `packages/*`)  
> **Verification:** `17` FastAPI `pytest` tests · `39` Vitest suites (`114` tests) · `4/4` TypeScript workspaces passing · `0` ESLint warnings/errors

---

## 1. Monorepo Architecture

```text
jatayu-monorepo/
├── apps/
│   ├── web/                    # Next.js 15 App Router + React 19 + Tailwind CSS v4 + PWA
│   └── api/                    # Python FastAPI Physics, Indoor, Health, Transport & Community API
├── packages/
│   ├── types/                  # @jatayu/types — Shared TS contracts & runtime validators
│   ├── physics/                # @jatayu/physics — BLH/inversion math, WAQI + Open-Meteo telemetry
│   └── ai/                     # @jatayu/ai — Google GenAI SDK structured schemas & fallbacks
├── scripts/
│   └── deploy-cloudrun.ps1     # Automated Cloud Run deployment for jatayu-api + jatayu-web
├── docs/                       # 5-section engineering documentation portal
├── Dockerfile                  # Next.js standalone production image (port 8080)
└── cloudbuild.yaml             # Cloud Build pipeline for Artifact Registry + Cloud Run
```

---

## 2. Implemented Feature Chunks & Real-World Edge Cases

| Module | Frontend (`apps/web`) | Backend (`apps/api`) | Key Physics & Safeguards |
| :--- | :--- | :--- | :--- |
| **Chunk 1: Atmospheric Engine & Dynamic Ventilation** | `useAtmosphericTelemetry.ts`, `SafeRoutineSection.tsx` | `atmospheric_engine.py`, `routes/telemetry.py` | `VC = PBLH * wind_speed_mps`; `STAGNANT` (`<2000`), `MODERATE` (`2000–5999`), `CONVECTIVE_LIFT` (`>=6000`); Monthly MLH dilution (`-14` Dec, `-13` Jan, `-7` Feb µg/m³ per 100m); Morning Fumigation lock (`07:30–10:00`); **Dense Fog (`RH > 85%` / `vis < 500m`)** & **Dust Storm (`PM10 > 500`)** locks. |
| **Chunk 2: Kitchen Lung-Shield & Filter Monitor** | `indoorChemistry.ts`, `KitchenShieldCard.tsx` | `routes/indoor.py` | 19-day activated carbon saturation cliff (`effective_no2_capture(days)`); `-51%` NO₂ induction swap; `-78%` bedroom door isolation; negative-pressure 1-inch make-up air tip for ducted chimneys. |
| **Chunk 3: C-R Box Sizer, Vision Audit & Hygiene** | `cadrCalculator.ts`, `CRBoxSizerCard.tsx`, `VisionAuditCard.tsx`, `SurfaceHygieneCard.tsx` | `vision_audit_service.py`, `routes/indoor.py` | `Required_CADR = (Volume * ACH) / 60`; Rutgers MERV 13 benchmark (~400 CFM); undersized purifier warning (`< 2 ACH`); Gemini Vision leakage audit with fallback; Wet Mop (`+15` Shield Score) vs. Dry Sweep (`+65%` to `+220%` spike). |
| **Chunk 4: Toxic Dose & Vulnerability Log** | `exposureCalculator.ts`, `LungLoadTrackerCard.tsx` | `health_exposure_engine.py`, `routes/health.py` | Activity inhalation rates (`0.45`, `0.60`, `1.20`, `2.10 m³/h`); `2.2×` pediatric alveolar multiplier; Berkeley Earth cigarette equivalence (`PM2.5 / 22`); WHO 2021 `15 µg/m³` exceedance; asthma bronchospasm alert (`> 100 µg/m³`). |
| **Chunk 5: Commute What-If & 1080×1080 Scorecard** | `commuteLca.ts`, `CommuteSimulatorCard.tsx`, `CleanBreathScorecardCanvas.tsx` | `transport_lca_service.py`, `routes/transport.py` | Mode LCA (`200g` car, `40g` Metro, `44g` Electric Bus CO₂/pkm); `70%` HVAC recirculation PM2.5 barrier; HTML5 Canvas `1080×1080` PNG export & Web Share / WhatsApp sharing. |
| **Chunk 6: Community Smog Watch & Complaint Drafter** | `complaintTemplates.ts`, `exifReader.ts`, `CivicComplaintGenerator.tsx` | `complaint_service.py`, `routes/community.py` | Zero-dependency JPEG EXIF GPS/timestamp parser; EN (CAQM GRAP, Sec 133 CrPC, Sec 15 EPA 1986), Hindi, and Hinglish RWA drafts with live PBLH/AQI/VC evidence. |
| **3-Tier Location & Resilience** | `useUserLocation.ts`, `LocationPicker.tsx`, `notificationPolicy.ts` | `telemetry_service.py` | `navigator.geolocation` (`Permissions-Policy: geolocation=(self)`), BigDataCloud IP fallback with *"Detected near [Locality]? Tap to correct."*, microclimate skew (`+15%` arterial / `+25%` construction), `>90 min` stale station detection, high-rise `floorLevel` (`Ground–5th` / `6th–15th` / `16th+`), Quiet Hours (`22:00–06:30`), offline fallback banner. |

---

## 3. API Endpoint Inventory

### Next.js App Router (`apps/web/src/app/api/`)
- `POST /api/plan` — Live/fallback telemetry + Gemini structured household shield plan
- `POST /api/audit` — Multimodal room photo audit
- `POST /api/simulate` — What-If commute & habit simulation
- `GET` / `POST /api/community` — Neighborhood smog reports & AI hotspot summary
- `GET /api/health` — Liveness check
- `GET /api/openapi.json` & `/api-docs` — OpenAPI spec & Swagger UI

### FastAPI Physics & Environmental Service (`apps/api/src/routes/`)
- `POST /api/telemetry/evaluate-inversion` — VC, dispersion class, fumigation/fog/dust locks, dilution potential
- `GET /api/telemetry/safe-window-forecast` — 24-hour diurnal dispersion forecast
- `GET /api/telemetry/live-coords` — Nearest WAQI station + Open-Meteo BLH/wind with `>90 min` stale check
- `POST /api/indoor/kitchen-risk-assessment` — Kitchen PM2.5/NO₂ reductions & carbon saturation warning
- `POST /api/indoor/cadr-calculate` — Room CADR & Corsi-Rosenthal sizing
- `POST /api/indoor/vision-audit` — Multipart image leakage inspection via Gemini Vision
- `POST /api/health/calculate-dose` — Microenvironmental inhaled dose & cigarette equivalence
- `POST /api/transport/simulate-trip` — Commute LCA & cabin recirculation simulation
- `POST /api/community/draft-complaint` — Multilingual statutory complaint drafts
- `GET /health` — FastAPI liveness check

---

## 4. Deployment & Verification Commands

- **Run Backend Tests:** `python -m pytest apps/api/tests -v`
- **Run Frontend & Package Tests:** `pnpm test`
- **Typecheck All JS/TS Workspaces:** `pnpm -r typecheck`
- **Lint Web App:** `pnpm --filter web lint`
- **Build Web App:** `pnpm --filter web build`
- **Deploy to Google Cloud Run:** `.\scripts\deploy-cloudrun.ps1 -ProjectId <PROJECT_ID> -Region asia-south1`
