# Physics & Telemetry (`PHYSICS_AND_TELEMETRY.md`)

Implemented in `packages/physics/src/`:

## 1. City Presets (`constants.ts`)
| City | Lat | Lon | Fallback AQI | Fallback PM2.5 | Fallback PM10 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| New Delhi | 28.6139 | 77.2090 | 382 | 234 | 345 |
| Gurugram | 28.4595 | 77.0266 | 356 | 212 | 318 |
| Bhopal | 23.2599 | 77.4126 | 158 | 68 | 124 |
| Mumbai | 19.0760 | 72.8777 | 142 | 54 | 112 |
| Bengaluru | 12.9716 | 77.5946 | 84 | 28 | 62 |

## 2. Inversion & Peak Window Math (`calculations.ts`)
- `classifyInversionRisk(boundaryLayerHeightM, windSpeedKmh)`:
  - `BLH < 300 && windSpeedKmh < 8` → `"HIGH"`
  - `BLH < 700` → `"MODERATE"`
  - Otherwise → `"LOW"`
- `findPeakSafeWindow(hourlyBlh)`:
  - Evaluates 3-hour rolling averages from `h = 10` to `h = 16` (`10:00`–`18:00`) and returns `"HH:00 - HH:00"` for the highest average window (defaults to `"13:00 - 15:30"` if array length `< 18`).
- `computeBaselineMetrics(pm25, profile)`:
  - `roundTripKm = profile.commuteDistanceKm * 2`
  - `dailyCommuteCo2Kg = (co2GPerKm * roundTripKm) / 1000`
  - `cigaretteEquivalent = pm25 / 22`

## 3. Telemetry Fetcher (`telemetry.ts`)
- Calls Open-Meteo (`current=temperature_2m,wind_speed_10m&hourly=boundary_layer_height`) and WAQI (`feed/geo:${lat};${lon}/?token=...`) in parallel with `fetchWithTimeout(..., 3000)`.
- Returns `sourceMode: "LIVE"` when WAQI returns `status === "ok"` with numeric `aqi`; otherwise `sourceMode: "FALLBACK"`.
- On network failure or 3-second `AbortController` timeout, returns the deterministic `CityPreset` fallback snapshot.

## 4. Unit Tests (`packages/physics/src/__tests__/`)
- `physics.test.ts`: Verifies `classifyInversionRisk` (`190m` + `3.5 km/h` -> `HIGH`, `450m` -> `MODERATE`, `900m` -> `LOW`), `findPeakSafeWindow` rolling peak, `computeBaselineMetrics`, and `getTelemetryContext` live + 3s timeout fallback.
- `calculations.test.ts` & `telemetry.test.ts`: Additional boundary and error-resilience coverage.
