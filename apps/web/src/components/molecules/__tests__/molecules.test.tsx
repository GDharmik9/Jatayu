// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  DailyHabitRing,
  MemberStepper,
  RoutineTimelineItem,
  SwapImpactCard,
} from "../index";

describe("molecules/__tests__/molecules.test.tsx", () => {
  it("tests swap toggling, stepper increments, and timeline rendering", () => {
    const onInc = vi.fn();
    const onToggle = vi.fn();

    render(
      <div>
        <MemberStepper
          label="Seniors (60+)"
          count={1}
          onDecrement={vi.fn()}
          onIncrement={onInc}
        />
        <RoutineTimelineItem
          block={{
            timeWindow: "01:00 PM - 03:30 PM",
            riskLevel: "SAFE",
            activityTitle: "Cross-Ventilation Window",
            actionableAdvice: "Open opposite windows for 20 mins.",
            personaNote: "Safe for senior walk.",
          }}
        />
        <SwapImpactCard
          swap={{
            id: "swap-1",
            currentHabit: "Solo Car",
            recommendedSwap: "Metro",
            personalHealthImpact: "-45% PM2.5",
            pm25ReductionPercent: 45,
            communityEmissionImpact: "-4.06 kg CO2",
            co2SavedKg: 4.06,
            noxSavedGrams: 3.08,
            humanAnalogy: "5 scooters off street",
          }}
          checked={false}
          onToggle={onToggle}
        />
      </div>
    );

    fireEvent.click(screen.getByRole("button", { name: "Increase Seniors (60+)" }));
    expect(onInc).toHaveBeenCalledTimes(1);

    expect(screen.getByText("Cross-Ventilation Window")).toBeTruthy();
    expect(screen.getByText("SAFE WINDOW")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Mark Done" }));
    expect(onToggle).toHaveBeenCalledWith("swap-1");
  });

  it("renders DailyHabitRing with score, streak, and alert button", () => {
    render(
      <DailyHabitRing
        score={67}
        streakDays={5}
        completedTasksCount={2}
        totalTasksCount={3}
      />
    );
    expect(screen.getByText("67%")).toBeTruthy();
    expect(screen.getByText("5 Day Winter Shield Streak")).toBeTruthy();
    expect(screen.getByText("2 of 3 habits completed today")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /Enable Inversion Alerts/i })
    ).toBeTruthy();
  });
});
