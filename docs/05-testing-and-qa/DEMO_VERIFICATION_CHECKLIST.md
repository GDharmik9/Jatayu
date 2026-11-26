# Demo Verification Checklist (`DEMO_VERIFICATION_CHECKLIST.md`)

1. **Instant Landing (0:00–0:20):**
   - Open `http://localhost:3000` on **New Delhi** without logging in.
   - Verify `AtmosphericHero` displays live or fallback AQI, `PM2.5`, `Inversion Ceiling (m)` with `HIGH/MODERATE/LOW RISK` badge, `Peak Safe Ventilation` window, and `Passive Exposure Load` (cigs/day).
2. **Household Personalization (0:20–0:50):**
   - Open `HouseholdDrawer` (`4 Members • 0 Purifier`), toggle sensitivities (e.g., `Diabetes / Metabolic`), click **Save & Recalculate Jatayu Plan**, and verify `SafeRoutineTab` updates without jaggery recommendations.
3. **Multimodal Room Vision Audit (0:50–1:25):**
   - Switch to **Indoor Hacks & Vision Audit**, upload a room/window photo, verify client compression + `POST /api/audit` returns `roomVulnerabilityScore`, `detectedHazards`, and 3 `rankedFixes`.
   - Upload a non-room photo (e.g., portrait/street) and verify `isValidRoomImage: false` shows a polite prompt.
4. **Impact Swaps & What-If Simulator (1:25–1:45):**
   - Switch to **Direct Impact & Swaps**, check off a swap, verify Shield Score updates, and open **Generate Clean Breath Scorecard** -> **Download PNG**.
   - Click a quick-prompt chip in `WhatIfChatBar` and verify Option A vs. Option B comparison renders.
5. **Community Smog Watch & Trilingual Toggle (1:45–2:00):**
   - Switch to **Community Smog Watch**, submit a report, and test **Copy** on Municipal Complaint and RWA WhatsApp Notice.
   - Switch language pill to `हिं` and `Hinglish` and verify plan content localizes while preserving `AQI`, `PM2.5`, and `N95` metrics.
