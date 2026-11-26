# ADR-001: Non-Destructive Code Policy

- **Status:** Accepted
- **Date:** 2026-11-26

## Context
During rapid iterative development and AI-assisted refactoring, deleting or overwriting existing working files risks losing verified behavior, breaking imports mid-refactor, or discarding reference implementations.

## Decision
1. Existing working files **must never** be deleted or destructively overwritten when refactoring or replacing an architecture.
2. Before replacing a file, copy/move the existing file into:
   - `apps/web/src/_archive/<YYYYMMDD_HHMMSS>_<filename>` (for app code), or
   - `<name>.legacy.ts` (for workspace packages).
3. Prepend a `@deprecated` JSDoc header referencing the superseding file path and date.

## Consequences
- Zero accidental loss of working features during Atomic Design migration or API upgrades.
- Clean audit trail of architectural evolution.
