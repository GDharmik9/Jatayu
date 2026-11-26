# AGENTS.md — Universal AI Agent Master Instructions

> **Project:** Jatayu ("Atmospheric Intelligence for Families")  
> **Stack:** Turborepo + pnpm Workspaces · Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · Google GenAI SDK (`@google/genai`, `gemini-2.5-flash`) · Vitest

---

## 1. Mandatory Engineering Thumb Rules

### Rule 1 — Non-Destructive Code Policy (CRITICAL)
- **NEVER** delete, wipe, or destructively overwrite existing working code or files.
- When replacing or refactoring an existing module:
  1. Copy/move the existing file into `src/_archive/<YYYYMMDD_HHMMSS>_<filename>` (or `<name>.legacy.ts`).
  2. Prepend a deprecation header (`@deprecated Superseded by <new-path> on <date>. Reason: <why>.`).
  3. Create the new implementation alongside it and update imports cleanly.

### Rule 2 — Docs-First & Continuous Sync
- Every architectural decision, API contract, LLM prompt/schema, and Atomic UI component **must** be documented in `docs/` inside its dedicated subfolder **before or at the same time** as implementation.
- Update `.ai/INDEX.md` whenever a new package, doc, or component layer is added.

### Rule 3 — Test-While-Building
- Every package function, API route, hook, and UI component **must** have a co-located or mirrored test file (`*.test.ts` / `*.test.tsx`) verified via `vitest` before advancing to the next implementation chunk.

---

## 2. Monorepo Map

```text
jatayu-monorepo/
├── AGENTS.md                   # Universal AI agent instructions (this file)
├── CLAUDE.md                   # Claude Code operational guardrails
├── .cursorrules                # Cursor AI rules
├── .ai/
│   ├── INDEX.md                # Master context & documentation index
│   ├── CONTEXT.md              # Domain physics & cultural localization context
│   └── CODING_STANDARDS.md     # Refactoring, naming, error & test standards
├── docs/                       # 5-section engineering documentation portal
├── packages/
│   ├── types/                  # @jatayu/types — Shared TS interfaces
│   ├── physics/                # @jatayu/physics — Telemetry, BLH & emission math
│   └── ai/                     # @jatayu/ai — Gemini 2.5 Flash schemas & prompts
└── apps/
    └── web/                    # Next.js App Router + Atomic Design UI
```

---

## 3. Verification Commands

- Typecheck all workspaces: `pnpm -r typecheck`
- Build web app: `pnpm --filter web build`
- Run unit/component tests: `pnpm test`
