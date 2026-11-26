# Coding & Testing Standards (`.ai/CODING_STANDARDS.md`)

---

## 1. Non-Destructive Refactoring Workflow

1. Never use `rm` or overwrite a working file directly when replacing an architecture/module.
2. Copy/move the superseded file to `apps/web/src/_archive/<YYYYMMDD_HHMMSS>_<filename>` (or `<module>.legacy.ts` inside `packages/*`).
3. Add a top-of-file JSDoc banner:
   ```ts
   /**
    * @deprecated Superseded by <new-file-path> on YYYY-MM-DD.
    * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
    */
   ```
4. Implement the replacement cleanly, update imports, and verify `pnpm -r typecheck` + `pnpm test`.

---

## 2. Naming & Module Conventions

- **Packages:** `@jatayu/<domain>` (`types`, `physics`, `ai`) with explicit `exports` in `package.json`.
- **Atomic Components:** `PascalCase.tsx` inside `atoms/`, `molecules/`, `organisms/`, `templates/`.
- **Hooks:** `use<Domain>.ts` (`"use client"` at line 1).
- **Services & Stores:** `camelCase.ts` (`apiClient.ts`, `localStorageAdapter.ts`).
- **Tests:** Co-located `*.test.ts` or `*.test.tsx` next to the module under test.

---

## 3. TypeScript & Error Handling

- `strict: true`, `isolatedModules: true`, `skipLibCheck: true`.
- Prefer `import type { ... }` for type-only imports from `@jatayu/types`.
- External fetches (WAQI, Open-Meteo) must use `AbortController` with a `3000ms` timeout and deterministic fallback—never throw unhandled rejections to the UI.
- API routes (`apps/web/src/app/api/*`) must validate inputs, catch errors, log structured context, and return clean JSON `{ error: string }` with appropriate HTTP status codes (`400`, `500`).

---

## 4. Vitest Testing Standards

- **Pure Logic (`@jatayu/physics`, `utils/`):** Test boundary conditions (`BLH = 299` vs `300`, `wind = 7.9` vs `8.0`, `pm25 = 0`, empty `hourlyBlh`).
- **AI Schemas (`@jatayu/ai`):** Verify required fields, enum values, and language directive outputs for `en`, `hi`, `hi-Latn`.
- **API Routes:** Mock `@jatayu/ai` and `@jatayu/physics` to test request parsing, error handling, and response shapes deterministically without live API keys.
- **Components & Hooks:** Use `@testing-library/react` + `jsdom` to test rendering, user interactions, `localStorage` hydration, and accessibility attributes.
