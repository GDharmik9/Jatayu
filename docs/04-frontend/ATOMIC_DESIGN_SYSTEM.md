# Atomic Design System (`ATOMIC_DESIGN_SYSTEM.md`)

Directory layout inside `apps/web/src/components/`:

## 1. Atoms (`components/atoms/`)
Stateless, single-purpose UI primitives:
- `Badge`: Compact status/cost tag (`ZERO COST`, `LOW-COST DIY`, `UPGRADE`).
- `Button`: Primary/secondary/ghost button with loading & disabled states.
- `SeverityPill`: Color-coded `HIGH` / `MODERATE` / `LOW` / `CRITICAL` pill.
- `StatCounter`: Numeric metric readout with unit and sublabel.
- `IconBox`: Rounded icon container with semantic background.
- `RiskBorder`: Left-border accent wrapper for timeline items.
- `Spinner`: Accessible loading indicator.
- `Input` / `TextInput`: Styled text/search input primitives.

## 2. Molecules (`components/molecules/`)
Composed functional units combining atoms:
- `AqiGaugeCard`: Live AQI + PM2.5 + `sourceMode` badge.
- `MemberStepper`: `+/-` counter for Adults, Children, Seniors, Pregnant.
- `SensitivityChipGroup`: Toggleable respiratory/metabolic sensitivity pills.
- `RoutineTimelineItem`: Time badge + risk pill + advice + Family Note pill.
- `HackCard`: Cost-tier badge + PM2.5 drop pill + DIY steps.
- `SwapImpactCard`: Habit arrow + Personal Health & Community Air badges + "Mark Done" toggle.
- `WellnessTipCard`: Timing label + pantry action + medical safety note.
- `QuickPromptChips`: Horizontal scrollable starter prompts for What-If simulator.
- `VoiceMicButton`: Native Web Speech API toggle button with pulse state.

## 3. Organisms (`components/organisms/`)
Feature-complete sections:
- `Navbar`, `AtmosphericHero`, `HouseholdDrawer`, `SafeRoutineSection`, `IndoorAuditSection`, `RoomVisionScanner`, `ImpactSwapsSection`, `CleanBreathScorecardModal`, `CommunityWatchSection`, `WhatIfChatBar`.

## 4. Templates (`components/templates/`)
- `DashboardTemplate`: Sticky header + main `max-w-5xl` container + sticky bottom bar.
- `TabPanelTemplate`: Accessible tab switcher + loading skeleton / empty-state wrapper.
