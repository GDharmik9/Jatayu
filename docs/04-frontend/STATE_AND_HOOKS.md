# State & Hooks (`STATE_AND_HOOKS.md`)

## 1. `useHouseholdProfile` (`hooks/useHouseholdProfile.ts`)
- Manages `profile: HouseholdProfile`, `language: SupportedLanguage`, `completedSwapIds: string[]`, and `hydrated: boolean`.
- Persists changes via `localStorage` (`stores/localStorageAdapter.ts`) with try/catch guards for restricted environments.

## 2. `useVoiceInput` (`hooks/useVoiceInput.ts`)
- Wraps `window.SpeechRecognition || window.webkitSpeechRecognition`.
- Maps `"hi"` → `"hi-IN"` and `"en"` / `"hi-Latn"` → `"en-IN"`.
- Exposes `{ isListening, voiceError, toggleListening }`.

## 3. `useTelemetryPlan` (`hooks/useTelemetryPlan.ts`)
- Encapsulates `POST /api/plan` fetching, loading/error states, and automatic refresh when `(selectedCity, profile, language)` change after `hydrated === true`.

## 4. `useCommunityWatch` (`hooks/useCommunityWatch.ts`)
- Encapsulates `GET /api/community?city=...` and `POST /api/community` submission via `apiClient.ts`, loading state, `CommunityDigestResponse` state, and clipboard copy state (`copiedKey`, `copyText`).

## 5. `useHaptics` & `usePwaAndNotifications`
- `useHaptics`: Exposes `triggerHaptic(type)` (`"light" | "success" | "caution" | "danger" | "celebrate"`) via `navigator.vibrate`.
- `usePwaAndNotifications`: Registers `/sw.js`, captures `beforeinstallprompt`, manages `Notification.permission`, and triggers `installPwa()` / `requestNotifications()`.

## 6. `useAtmosphericTelemetry` (`hooks/useAtmosphericTelemetry.ts`)
- Evaluates `VC`, dispersion classification, morning fumigation risk, dense-fog (`RH > 85%` / `vis < 500m`) and dust-storm (`PM10 > 500`) locks via `POST /api/telemetry/evaluate-inversion` with deterministic offline fallback (`evaluateAtmosphericTelemetryLocal`).

## 7. `useUserLocation` (`hooks/useUserLocation.ts`)
- Implements 3-tier location resolution: `navigator.geolocation` (with `Permissions-Policy: geolocation=(self)`), BigDataCloud IP fallback (`needsConfirmation` prompt), `ExposureAdjustment` (`STANDARD`, `ARTERIAL_ROAD` +15%, `CONSTRUCTION_ZONE` +25%), and cross-hook sync via `jatayu-location-changed` + `localStorage`.

## 8. Hook & Utility Tests
- `apps/web/src/__tests__/hooks.and.utils.test.ts`: Tests `localStorageAdapter`, `useHouseholdProfile` persistence, `calculateShieldScore`, and `formatters`.
- `apps/web/src/hooks/__tests__/`: `useHouseholdProfile.test.ts`, `useVoiceInput.test.ts`, `useTelemetryPlan.test.ts`, `useCommunityWatch.test.ts`, `useHapticsAndPwa.test.ts`, `useAtmosphericTelemetry.test.ts`, `useUserLocation.test.ts`.
- `apps/web/src/utils/__tests__/`: `scoreCalculator.test.ts`, `indoorChemistry.test.ts`, `cadrCalculator.test.ts`, `exposureCalculator.test.ts`, `commuteLca.test.ts`, `complaintTemplates.test.ts`, `notificationPolicy.test.ts`.
