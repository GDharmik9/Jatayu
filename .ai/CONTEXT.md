# Domain & Cultural Context (`.ai/CONTEXT.md`)

> Essential atmospheric physics, public health math, and South Asian urban winter smog context for Jatayu.

---

## 1. Meteorological Boundary-Layer Inversion Physics

In North Indian plains (e.g., Delhi-NCR, Gurugram) and winter basins during November–February:
- **Morning & Night Temperature Inversions:** Cold surface air settles beneath a warmer air layer, compressing the **Planetary Boundary Layer Height (BLH)** to `< 300m` (often `150m–250m`). Combined with low wind (`< 8 km/h`), vehicle exhaust, biomass burning, and dust are trapped at breathing height.
- **Afternoon Thermal Lift:** Solar heating between `12:30` and `16:00` raises the BLH (`700m–1400m`), dispersing ground-level concentrations.
- **Jatayu Action Rule:**
  - `HIGH` inversion risk (`BLH < 300m && windSpeedKmh < 8`): Seal windows, avoid morning/evening outdoor exercise, lock cross-ventilation strictly to the computed `peakSafeWindow`.
  - `AQI > 400` across all hours: Trigger `shelterInPlaceMode = true` and switch from schedule-shifting to indoor air scrubbing.

---

## 2. Public Health & Emission Math

- **Berkeley Earth Cigarette Equivalence:**
  $$\text{Cigarettes/Day} = \frac{\text{PM}_{2.5}\;(\mu\text{g/m}^3)}{22}$$
  Pre-computed in `@jatayu/physics` (`computeBaselineMetrics`) so Gemini never hallucinates exposure math.
- **Transport Emission Factors (per passenger-km):**
  - Solo Petrol Car: `170g CO2/km`, `0.12g NOx/km`, `0.015g PM2.5/km`
  - Petrol Two-Wheeler: `65g CO2/km`, `0.08g NOx/km`, `0.012g PM2.5/km`
  - Metro / Electric Bus: `25g CO2/km`, `0.01g NOx/km`, `0.002g PM2.5/km`
  - Walk / Cycle / Work From Home: `0g`
- **Round-Trip Baseline:** `commuteDistanceKm * 2` (user inputs one-way distance).

---

## 3. Household Conflict Resolution & Cultural Realism

- **Zero-Purifier Reality:** Most urban Indian households own `0` HEPA purifiers and cook with `LPG / Piped Gas` or `Solid Fuel / Biomass`. Advice must prioritize zero-cost interventions (wet mopping instead of dry sweeping, damp-towel door-track seals, exhaust-adjacent kitchen venting only during active cooking).
- **Medical Safety Guardrails:** Traditional winter remedies (e.g., jaggery/gur) are **blocked** whenever `"Diabetes / Metabolic"` is in `HouseholdProfile.sensitivities`, replaced with unsweetened tulsi-ginger water, amla/citrus, and saline nasal rinses, always paired with a non-medical disclaimer.

---

## 4. Trilingual Localization (`en` / `hi` / `hi-Latn`)

- `en`: Crisp, empathetic, action-oriented English.
- `hi`: Natural Hindi in **Devanagari** script (`हिंदी`) for seniors and Hindi-first readers.
- `hi-Latn`: Conversational **Hinglish** (Hindi in Roman script) for everyday urban family communication.
- **Universal Scannability Rule:** Always preserve scientific tokens and numerals (`AQI`, `PM2.5`, `CO2`, `NOx`, `N95`, `µg/m³`) in standard Latin/Arabic numerals across all three languages.
