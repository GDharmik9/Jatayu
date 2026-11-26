# System Design: Latency, Resilience & Scalability

## 1. Latency Budgets

| Operation | Target Budget | Mechanism |
| :--- | :--- | :--- |
| External Telemetry (WAQI + Open-Meteo) | `< 3,000 ms` | Parallel `Promise.all` + `AbortController` 3s hard timeout |
| Client Image Compression | `< 400 ms` | Browser HTML5 `<canvas>` resize to `maxDim = 1024px`, JPEG `0.82` |
| Multimodal Vision Audit (`/api/audit`) | `< 2,000 ms` | Compressed payload (~120–250 KB) + `gemini-2.5-flash` (`temp: 0.25`) |
| Daily Plan Generation (`/api/plan`) | `< 3,000 ms` | Grounded prompt + `responseSchema` (`temp: 0.3`) |
| What-If Simulation (`/api/simulate`) | `< 1,800 ms` | Compact JSON context + `gemini-2.5-flash` |

## 2. Fault Tolerance & Graceful Degradation

- **Zero-Crash Telemetry:** External API failures or 3s timeouts seamlessly fall back to `CityPreset` snapshots (`sourceMode: "FALLBACK"`), keeping the dashboard functional offline or during API rate limits.
- **Lazy AI Client Initialization:** `getAiClient()` initializes `GoogleGenAI` at request time rather than module import time so `next build` succeeds without `GEMINI_API_KEY` present in CI.
- **UI Error Recovery:** Failed `/api/plan` requests surface a non-blocking banner with a 1-click **Retry** button rather than a white screen.

## 3. Rate Limits & Cost Control

- Client-side `compressRoomImage` prevents multi-megabyte raw camera uploads from hitting Next.js body limits or inflating Gemini token costs.
- `temperature` is capped (`0.25–0.30`) for deterministic, concise JSON output.
- Web Speech API (`SpeechRecognition`) and `html-to-image` run 100% client-side with zero external API cost.
