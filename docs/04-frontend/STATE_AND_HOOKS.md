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

## 6. Hook & Utility Tests
- `apps/web/src/__tests__/hooks.and.utils.test.ts`: Tests `localStorageAdapter` (`getStoredItem`/`setStoredItem`), `useHouseholdProfile` persistence, `calculateShieldScore`, and `formatters`.
- `apps/web/src/hooks/__tests__/`: `useHouseholdProfile.test.ts`, `useVoiceInput.test.ts`, `useTelemetryPlan.test.ts`, `useCommunityWatch.test.ts`, `useHapticsAndPwa.test.ts` (verified via `@testing-library/react` + `jsdom`).
- `apps/web/src/utils/__tests__/scoreCalculator.test.ts`: Verifies Household Shield Score and capped PM2.5 reduction math.
