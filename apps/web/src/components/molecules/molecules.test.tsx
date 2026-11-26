// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AqiGaugeCard,
  HackCard,
  MemberStepper,
  QuickPromptChips,
  RoutineTimelineItem,
  SensitivityChipGroup,
  SwapImpactCard,
  VoiceMicButton,
  WellnessTipCard,
} from "./index";

describe("Atomic Molecules (molecules/)", () => {
  it("renders AqiGaugeCard with severe styling when AQI > 300", () => {
    const { container } = render(
      <AqiGaugeCard city="New Delhi" aqi={382} pm25={234} sourceMode="LIVE" />
    );
    expect(screen.getByText("382")).toBeTruthy();
    expect(screen.getByText("LIVE")).toBeTruthy();
    expect(container.querySelector(".bg-red-600")).toBeTruthy();
  });

  it("handles MemberStepper increment and decrement", () => {
    const onDec = vi.fn();
    const onInc = vi.fn();
    render(
      <MemberStepper
        label="Adults"
        count={2}
        onDecrement={onDec}
        onIncrement={onInc}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Decrease Adults" }));
    fireEvent.click(screen.getByRole("button", { name: "Increase Adults" }));
    expect(onDec).toHaveBeenCalledTimes(1);
    expect(onInc).toHaveBeenCalledTimes(1);
  });

  it("toggles SensitivityChipGroup chips", () => {
    const onToggle = vi.fn();
    render(
      <SensitivityChipGroup
        options={["Asthma", "Diabetes / Metabolic"]}
        selected={["Asthma"]}
        onToggle={onToggle}
      />
    );
    fireEvent.click(screen.getByText("+ Diabetes / Metabolic"));
    expect(onToggle).toHaveBeenCalledWith("Diabetes / Metabolic");
  });

  it("renders RoutineTimelineItem, HackCard, and WellnessTipCard", () => {
    render(
      <div>
        <RoutineTimelineItem
          block={{
            timeWindow: "06:30 AM - 10:30 AM",
            riskLevel: "AVOID_OUTDOORS",
            activityTitle: "Keep Windows Sealed",
            actionableAdvice: "Delay morning walk.",
            personaNote: "Keep inhaler nearby.",
          }}
        />
        <HackCard
          hack={{
            id: "h1",
            hackTitle: "Damp Towel Seal",
            costTier: "ZERO_COST",
            steps: "Roll towel under door.",
            estimatedPm25DropPercent: 28,
          }}
        />
        <WellnessTipCard
          tip={{
            timing: "Morning",
            title: "Tulsi-Ginger Water",
            action: "Sip warm unsweetened infusion.",
            safetyNote: "Supportive dietary habit.",
          }}
        />
      </div>
    );
    expect(screen.getByText("Keep Windows Sealed")).toBeTruthy();
    expect(screen.getByText("ZERO COST")).toBeTruthy();
    expect(screen.getByText("Tulsi-Ginger Water")).toBeTruthy();
  });

  it("handles SwapImpactCard toggle, QuickPromptChips, and VoiceMicButton", () => {
    const onToggle = vi.fn();
    const onSelect = vi.fn();
    const onMic = vi.fn();

    render(
      <div>
        <SwapImpactCard
          swap={{
            id: "s1",
            currentHabit: "Solo Car",
            recommendedSwap: "Metro",
            personalHealthImpact: "-45% PM2.5",
            pm25ReductionPercent: 45,
            communityEmissionImpact: "-4.06 kg CO2",
            co2SavedKg: 4.06,
            noxSavedGrams: 3.08,
            humanAnalogy: "Saves 5 scooters",
          }}
          checked={false}
          onToggle={onToggle}
        />
        <QuickPromptChips
          prompts={["Drive vs Metro?"]}
          onSelect={onSelect}
        />
        <VoiceMicButton isListening={true} onClick={onMic} />
      </div>
    );

    fireEvent.click(screen.getByRole("button", { name: "Mark Done" }));
    expect(onToggle).toHaveBeenCalledWith("s1");

    fireEvent.click(screen.getByText("Drive vs Metro?"));
    expect(onSelect).toHaveBeenCalledWith("Drive vs Metro?");

    fireEvent.click(screen.getByRole("button", { name: "Voice Input" }));
    expect(onMic).toHaveBeenCalledTimes(1);
  });
});
