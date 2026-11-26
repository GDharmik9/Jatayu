# Prompt Engineering (`PROMPT_ENGINEERING.md`)

## 1. Language Directives (`getLanguageDirective`)

Injected at the top of every user prompt in `/api/plan`, `/api/audit`, and `/api/simulate`:
- `"en"`: Crisp, empathetic, action-oriented English.
- `"hi"`: Warm, natural Hindi in Devanagari script, preserving scientific tokens (`AQI`, `PM2.5`, `CO2`, `NOx`, `N95`) in standard Latin/numerals.
- `"hi-Latn"`: Conversational Hinglish (Hindi in Roman script), preserving scientific tokens.

## 2. System Instructions Summary

### `PLAN_SYSTEM_INSTRUCTION`
1. **Meteorological Grounding:** Explicitly cite `boundaryLayerHeightM` and `windSpeedKmh`. Lock outdoor exercise and cross-ventilation strictly to `peakSafeWindow` when `BLH < 300m`. Set `shelterInPlaceMode: true` if `AQI > 400` across all hours.
2. **Conflict Resolution:** Reconcile indoor sources (LPG/biomass cooking) against outdoor smog. When `purifiersOwned === 0`, prioritize zero-cost wet-mopping, damp towel door-track sealing, and brief exhaust-adjacent kitchen venting only during active cooking. Split `personaNote` for kids, seniors, pregnant members, and asthmatics.
3. **Grounded Math:** Base `sustainableSwaps` savings strictly on `baselineMetrics`.
4. **Medical Safety:** Never suggest high-sugar items (e.g., jaggery) when `"Diabetes / Metabolic"` is in `sensitivities`.

### `AUDIT_SYSTEM_INSTRUCTION`
1. **Validation:** Reject non-room images (`isValidRoomImage: false`) with a polite `rejectionReason`.
2. **Hazard Detection:** Pinpoint infiltration gaps (sliding tracks, louvered windows), indoor sources (unvented stoves, agarbatti), and dust traps.
3. **Budget-Ranked Fixes:** Output 3 fixes ranked 1–3 starting with `ZERO_COST`.

### `SIMULATE_SYSTEM_INSTRUCTION`
Compare Option A (user's proposed action) vs. Option B (lower-exposure/lower-emission alternative) using grounded transport emission constants and provide 2–3 same-day offset steps plus `humanAnalogy`.

### `COMMUNITY_SYSTEM_INSTRUCTION`
Synthesize resident `SmogReport[]` into a cluster summary, `hotspotSeverity`, formal Municipal/PCB complaint draft, and neighborly RWA WhatsApp notice.
