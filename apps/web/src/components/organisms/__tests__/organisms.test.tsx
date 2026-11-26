// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HouseholdProfile, TelemetryContext } from "@jatayu/types";
import {
  CleanBreathScorecardModal,
  HouseholdDrawer,
  WhatIfChatBar,
} from "../index";

vi.mock("html-to-image", () => ({
  toPng: vi.fn(async () => "data:image/png;base64,mock"),
}));

const profile: HouseholdProfile = {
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

const telemetry: TelemetryContext = {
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

describe("organisms/__tests__/organisms.test.tsx", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("handles HouseholdDrawer save, WhatIfChatBar simulation, and Scorecard WhatsApp copy", async () => {
    const onSave = vi.fn();
    globalThis.fetch = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          scenarioTitle: "Urgent Car vs Metro",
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
          sameDayOffsetMicroPlan: ["Recirculate cabin air"],
          humanAnalogy: "5 scooters off street",
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    Object.assign(navigator, {
      clipboard: { writeText: vi.fn() },
    });

    render(
      <div>
        <HouseholdDrawer
          open={true}
          onClose={vi.fn()}
          profile={profile}
          onSaveAndRecalculate={onSave}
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
        <WhatIfChatBar
          telemetry={telemetry}
          profile={profile}
          language="en"
        />
      </div>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Save & Recalculate/i })
    );
    expect(onSave).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByRole("button", { name: /Copy WhatsApp Text/i })
    );
    expect(screen.getByText("Copied!")).toBeTruthy();

    fireEvent.click(screen.getByText("Compare driving 14 km vs Metro today"));
    await waitFor(() =>
      expect(screen.getByText("Urgent Car vs Metro")).toBeTruthy()
    );
  });
});
