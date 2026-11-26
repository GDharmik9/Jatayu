# Frontend Architecture (`FRONTEND_ARCHITECTURE.md`)

## 1. Zero-Auth Client Hydration Flow

- Built on **Next.js 15 App Router** (`apps/web/src/app/page.tsx` as `"use client"` dashboard orchestrator).
- `useHouseholdProfile` initializes `hydrated = false` on SSR, reads `jatayu_profile_v1`, `jatayu_lang_v1`, and `jatayu_completed_swaps_v1` from `localStorage` inside `useEffect`, then sets `hydrated = true`.
- Default family preset (`2 Adults, 1 Child, 1 Senior, Asthma, 0 Purifiers, LPG Gas, 14 km Solo Car`) ensures immediate rendering on first visit without an onboarding wall.

## 2. Semantic Color Tokens (Tailwind CSS v4)

- **Crimson (`red-600`):** High inversion risk, `AVOID_OUTDOORS` windows, `AQI > 300`, `shelterInPlaceMode` banner.
- **Amber (`amber-500/600`):** `CAUTION` windows, `150 < AQI <= 300`, Kitchen Lung-Shield accents.
- **Emerald (`emerald-600/900`):** `SAFE` ventilation windows, emission savings, Household Shield Score.
- **Slate (`slate-50/900`):** High-contrast calm backdrop and primary typography.
