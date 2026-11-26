# CLAUDE.md — Operational Guardrails for Jatayu

Follow all rules in [AGENTS.md](./AGENTS.md), [.ai/INDEX.md](./.ai/INDEX.md), [.ai/CONTEXT.md](./.ai/CONTEXT.md), and [.ai/CODING_STANDARDS.md](./.ai/CODING_STANDARDS.md).

## Non-Negotiable Guardrails
1. **Non-Destructive Edits:** Never delete or overwrite working files without archiving the prior version to `apps/web/src/_archive/<timestamp>_<filename>` (or `<name>.legacy.ts` in packages) with a `@deprecated` banner.
2. **Atomic Design Frontend:** All new UI components in `apps/web/src/components/` follow strict Atomic Design:
   - `atoms/` — Pure, stateless UI primitives (`Badge`, `Button`, `SeverityPill`, `StatCounter`, `IconBox`, `RiskBorder`, `Spinner`, `Input`).
   - `molecules/` — Composed functional units (`AqiGaugeCard`, `MemberStepper`, `SensitivityChipGroup`, `RoutineTimelineItem`, `HackCard`, `SwapImpactCard`, `WellnessTipCard`, `QuickPromptChips`, `VoiceMicButton`).
   - `organisms/` — Feature sections (`Navbar`, `AtmosphericHero`, `HouseholdDrawer`, `SafeRoutineSection`, `IndoorAuditSection`, `RoomVisionScanner`, `ImpactSwapsSection`, `CleanBreathScorecardModal`, `CommunityWatchSection`, `WhatIfChatBar`).
   - `templates/` — Layout shells (`DashboardTemplate`, `TabPanelTemplate`).
3. **TypeScript Strictness:** `strict: true` across all packages. Zero `any` in domain types or API contracts; import shared types exclusively from `@jatayu/types`.
4. **Gemini Structured Output Rules:**
   - Always use `GEMINI_MODEL = "gemini-2.5-flash"` via `@google/genai`.
   - Always enforce `responseMimeType: "application/json"` and a `responseSchema` from `@jatayu/ai`.
   - Never let Gemini invent physics or emission math—pre-compute telemetry & `BaselineMetrics` in `@jatayu/physics` and pass them as grounded inputs.
5. **Test-While-Building:** Every new module requires a `*.test.ts` or `*.test.tsx` verified with Vitest (`vitest.workspace.ts`).
