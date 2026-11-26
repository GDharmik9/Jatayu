# Low-Level Design (LLD)

## 1. Telemetry & Fallback State Machine (`@jatayu/physics`)

```text
getTelemetryContext(cityName, lat?, lon?)
  │
  ├─► Resolve CityPreset (New Delhi | Gurugram | Bhopal | Mumbai | Bengaluru)
  │
  ├─► Promise.all([
  │     fetchWithTimeout(Open-Meteo, 3000ms),
  │     fetchWithTimeout(WAQI, 3000ms)
  │   ])
  │     │
  │     ├─► [Both OK & waqi.status === "ok"] ──► sourceMode = "LIVE"
  │     │
  │     ├─► [Open-Meteo OK, WAQI non-ok]     ──► Use live BLH/wind + preset.fallbackAqi,
  │     │                                         sourceMode = "FALLBACK"
  │     │
  │     └─► [Timeout > 3s or Network Error]  ──► Serve deterministic preset snapshot
  │                                             (BLH=190m, wind=3.6 km/h, risk="HIGH"),
  │                                             sourceMode = "FALLBACK"
```

## 2. Client Hydration & Plan Refresh State Machine (`apps/web`)

1. `useHouseholdProfile()` initializes `hydrated = false`, reads `localStorage` inside `useEffect`, and sets `hydrated = true`.
2. `useTelemetryPlan` / `JatayuDashboard` waits for `hydrated === true` before calling `POST /api/plan` so user-saved profiles are respected on first fetch.
3. Changing `selectedCity`, `profile`, or `language` cancels/ignores stale responses or re-fetches `/api/plan` cleanly with loading state indicators.

## 3. Caching & Persistence

- **Browser `localStorage`:**
  - `jatayu_profile_v1`: `HouseholdProfile` JSON
  - `jatayu_lang_v1`: `"en" | "hi" | "hi-Latn"`
  - `jatayu_completed_swaps_v1`: `string[]` of completed swap IDs
- **Server Telemetry:** `cache: "no-store"` on external telemetry fetches so live AQI/BLH updates immediately on city switch.
- **Community Store:** In-memory pre-seeded `REPORTS_STORE` array in `/api/community/route.ts` for zero-config instant demo availability.
