// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  BaselineMetrics,
  HouseholdProfile,
  JatayuPlanResponse,
  TelemetryContext,
} from "@jatayu/types";
import {
  AtmosphericHero,
  CleanBreathScorecardModal,
  CommunityWatchSection,
  HouseholdDrawer,
  ImpactSwapsSection,
  IndoorAuditSection,
  Navbar,
  SafeRoutineSection,
  WhatIfChatBar,
} from "./index";

vi.mock("html-to-image", () => ({
  toPng: vi.fn(async () => "data:image/png;base64,mock"),
}));

const mockProfile: HouseholdProfile = {
  members: { adults: 2, children: 1, seniors: 1, pregnant: 0 },
  sensitivities: ["Asthma"],
  dwellingType: "Apartment (Main Road Facing)",
  purifiersOwned: 0,
  cookingFuel: "LPG / Piped Gas",
  ventilationSetup: "Window Exhaust Only",
  primaryCommute: "Solo Car",
  commuteDistanceKm: 14,
  budgetTier: "Zero-Cost / DIY Only",
};

const mockTelemetry: TelemetryContext = {
  city: "New Delhi",
  lat: 28.6139,
  lon: 77.209,
  timestamp: "2026-11-26T08:00:00Z",
  aqi: 382,
  dominantPollutant: "PM2.5",
  pm25: 234,
  pm10: 345,
  windSpeedKmh: 3.4,
  temperatureC: 13.5,
  boundaryLayerHeightM: 185,
  inversionRisk: "HIGH",
  peakSafeWindow: "13:00 - 15:30",
  sourceMode: "LIVE",
};

const mockBaseline: BaselineMetrics = {
  dailyCommuteCo2Kg: 4.76,
  dailyCommuteNoxGrams: 3.36,
  dailyCommutePm25Grams: 0.42,
  cigaretteEquivalent: 10.6,
};

const mockPlan: JatayuPlanResponse = {
  smogAlertHeadline: "Severe winter inversion trapping exhaust.",
  inversionExplanation: "185m ceiling holds PM2.5 at ground level.",
  shelterInPlaceMode: true,
  dailyRoutine: [
    {
      timeWindow: "06:30 AM - 10:30 AM",
      riskLevel: "AVOID_OUTDOORS",
      activityTitle: "Keep Windows Sealed",
      actionableAdvice: "Delay morning walks.",
      personaNote: "Keep toddler indoors.",
    },
  ],
  iaqHacks: [
    {
      id: "h1",
      hackTitle: "Damp Towel Seal",
      costTier: "ZERO_COST",
      steps: "Seal lower balcony track.",
      estimatedPm25DropPercent: 28,
    },
  ],
  sustainableSwaps: [
    {
      id: "s1",
      currentHabit: "Solo Car",
      recommendedSwap: "Metro",
      personalHealthImpact: "-45% PM2.5",
      pm25ReductionPercent: 45,
      communityEmissionImpact: "-4.06 kg CO2",
      co2SavedKg: 4.06,
      noxSavedGrams: 3.08,
      humanAnalogy: "Saves 5 scooters",
    },
  ],
  wellnessTips: [
    {
      timing: "Morning",
      title: "Warm Tulsi Water",
      action: "Sip warm unsweetened infusion.",
      safetyNote: "Supportive dietary habit.",
    },
  ],
};

describe("Atomic Organisms (organisms/)", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("renders Navbar and triggers city, language, and drawer callbacks", () => {
    const onCity = vi.fn();
    const onLang = vi.fn();
    const onDrawer = vi.fn();

    render(
      <Navbar
        city="New Delhi"
        onCityChange={onCity}
        language="en"
        onLangChange={onLang}
        profile={mockProfile}
        onOpenDrawer={onDrawer}
      />
    );

    fireEvent.change(screen.getByLabelText("Select City"), {
      target: { value: "Gurugram" },
    });
    expect(onCity).toHaveBeenCalledWith("Gurugram");

    fireEvent.click(screen.getByText("हिं"));
    expect(onLang).toHaveBeenCalledWith("hi");

    fireEvent.click(screen.getByText(/4 Members/));
    expect(onDrawer).toHaveBeenCalledTimes(1);
  });

  it("renders AtmosphericHero with live gauges and AI verdict", () => {
    render(
      <AtmosphericHero
        telemetry={mockTelemetry}
        baselineMetrics={mockBaseline}
        plan={mockPlan}
        loading={false}
      />
    );

    expect(screen.getByText("382")).toBeTruthy();
    expect(screen.getByText("185m")).toBeTruthy();
    expect(screen.getByText("~10.6 cigs/day")).toBeTruthy();
    expect(screen.getByText(mockPlan.smogAlertHeadline)).toBeTruthy();
  });

  it("updates HouseholdDrawer draft and calls onSaveAndRecalculate", () => {
    const onSave = vi.fn();
    render(
      <HouseholdDrawer
        open={true}
        onClose={vi.fn()}
        profile={mockProfile}
        onSaveAndRecalculate={onSave}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Increase Adults" }));
    fireEvent.click(
      screen.getByRole("button", { name: /Save & Recalculate/i })
    );
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        members: expect.objectContaining({ adults: 3 }),
      })
    );
  });

  it("renders SafeRoutineSection, IndoorAuditSection, and ImpactSwapsSection + ScorecardModal", () => {
    const onToggle = vi.fn();
    render(
      <div>
        <SafeRoutineSection
          routine={mockPlan.dailyRoutine}
          wellnessTips={mockPlan.wellnessTips}
          shelterInPlaceMode={true}
        />
        <IndoorAuditSection
          iaqHacks={mockPlan.iaqHacks}
          telemetry={mockTelemetry}
          profile={mockProfile}
          language="en"
        />
        <ImpactSwapsSection
          swaps={mockPlan.sustainableSwaps}
          completedIds={["s1"]}
          onToggleSwap={onToggle}
          city="New Delhi"
          aqi={382}
        />
        <CleanBreathScorecardModal
          open={true}
          onClose={vi.fn()}
          city="New Delhi"
          aqi={382}
          totalPmDrop={45}
          totalCo2="4.06"
          totalNox="3.08"
        />
      </div>
    );

    expect(screen.getByText(/EMERGENCY SHELTER-IN-PLACE MODE/i)).toBeTruthy();
    expect(screen.getByText("Damp Towel Seal")).toBeTruthy();
    expect(screen.getByText(/Household Shield Score: 100\/100/)).toBeTruthy();
    expect(screen.getByText("Family Clean Breath Scorecard")).toBeTruthy();
  });

  it("runs CommunityWatchSection and WhatIfChatBar interactions", async () => {
    globalThis.fetch = vi.fn(async (url) => {
      const u = String(url);
      if (u.includes("/api/community")) {
        return new Response(
          JSON.stringify({
            reports: [
              {
                id: "r1",
                city: "New Delhi",
                neighborhood: "Lajpat Nagar",
                category: "GARBAGE_BURNING",
                description: "Leaf burning",
                reportedAt: "10m ago",
                upvotes: 4,
              },
            ],
            aiClusterSummary: "Cluster detected",
            hotspotSeverity: "CRITICAL",
            municipalComplaintDraft: "Formal draft",
            rwaWhatsAppNotice: "RWA notice",
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          scenarioTitle: "Metro vs Car",
          optionA: {
            label: "Solo Car",
            personalExposureDelta: "+35%",
            communityEmissions: "4.76 kg CO2",
          },
          optionB: {
            label: "Metro",
            personalExposureDelta: "-45%",
            communityEmissions: "0.70 kg CO2",
          },
          sameDayOffsetMicroPlan: ["Recirculate AC"],
          humanAnalogy: "Saves 5 scooters",
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    render(
      <div>
        <CommunityWatchSection city="New Delhi" telemetry={mockTelemetry} />
        <WhatIfChatBar
          telemetry={mockTelemetry}
          profile={mockProfile}
          language="en"
        />
      </div>
    );

    await waitFor(() =>
      expect(screen.getByText(/Cluster detected/)).toBeTruthy()
    );

    fireEvent.click(screen.getByText("Compare driving 14 km vs Metro today"));
    await waitFor(() =>
      expect(screen.getByText("Metro vs Car")).toBeTruthy()
    );
  });
});
