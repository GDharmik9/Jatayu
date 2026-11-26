# ADR-002: Pairing Open-Meteo Boundary Layer Height with WAQI AQI

- **Status:** Accepted
- **Date:** 2026-11-26

## Context
Standard AQI apps display a single static pollution number (e.g., `AQI 382`), which fails to tell families *when* pollution is trapped at ground level versus when thermal lift will disperse it.

## Decision
Pair **WAQI** pollutant readings (`aqi`, `pm25`, `pm10`) with **Open-Meteo** hourly `boundary_layer_height` (BLH in meters) and `wind_speed_10m`:
- `BLH < 300m && windSpeedKmh < 8` classifies `inversionRisk` as `HIGH`.
- A 3-hour rolling average scan over `10:00–17:00` extracts `peakSafeWindow` directly from local meteorology before calling Gemini.

## Consequences
- Open-Meteo requires zero API keys, keeping setup frictionless.
- Routine time blocks are grounded in real atmospheric physics rather than generic LLM guesses.
