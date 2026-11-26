# ADR-003: Atomic Design Frontend & Co-Located Testing Strategy

- **Status:** Accepted
- **Date:** 2026-11-26

## Context
Monolithic page/tab components are harder to unit-test, reuse, and maintain as trilingual UX, multimodal vision audits, and scorecard exports grow.

## Decision
Adopt **Atomic Design** inside `apps/web/src/components/`:
- `atoms/` — Stateless UI primitives (`Badge`, `Button`, `SeverityPill`, `StatCounter`, `IconBox`, `RiskBorder`, `Spinner`, `Input`).
- `molecules/` — Composed domain units (`AqiGaugeCard`, `MemberStepper`, `SensitivityChipGroup`, `RoutineTimelineItem`, `HackCard`, `SwapImpactCard`, `WellnessTipCard`, `QuickPromptChips`, `VoiceMicButton`).
- `organisms/` — Feature sections (`Navbar`, `AtmosphericHero`, `HouseholdDrawer`, `SafeRoutineSection`, `IndoorAuditSection`, `RoomVisionScanner`, `ImpactSwapsSection`, `CleanBreathScorecardModal`, `CommunityWatchSection`, `WhatIfChatBar`).
- `templates/` — Page/tab layout shells (`DashboardTemplate`, `TabPanelTemplate`).

Each new module is paired with a Vitest test (`*.test.ts` / `*.test.tsx`) and existing components are preserved non-destructively in `src/_archive/` when migrated.

## Consequences
- High testability and clear prop boundaries between presentation and state hooks.
- Consistent visual tokens across all 4 dashboard tabs.
