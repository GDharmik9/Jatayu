# Scorecard Export (`SCORECARD_EXPORT.md`)

## 1. Household Shield Score Calculation (`utils/scoreCalculator.ts`)
- `shieldScore = swaps.length > 0 ? Math.round((completedSwaps.length / swaps.length) * 100) : 0`
- `totalPmDrop = Math.min(85, sum(pm25ReductionPercent))`
- `totalCo2 = sum(co2SavedKg).toFixed(2)`
- `totalNox = sum(noxSavedGrams).toFixed(2)`

## 2. Client-Side PNG Export (`html-to-image`)
- `CleanBreathScorecardModal` renders a styled card (`ref={cardRef}`) with Jatayu branding, `{city} • AQI {aqi}` badge, `-{totalPmDrop}% Inhaled Smog`, and CO₂/NOₓ savings.
- Clicking **Download PNG for WhatsApp / Social** invokes `toPng(cardRef.current, { pixelRatio: 2 })` and triggers a client download (`jatayu-clean-breath-scorecard-<city>.png`).
