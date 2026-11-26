import { describe, expect, it } from "vitest";
import type {
  BaselineMetrics,
  HouseholdProfile,
  SmogReport,
  TelemetryContext,
} from "@jatayu/types";
import { buildFallbackCommunityDigest, buildFallbackPlan } from "../fallback";

const telemetry: TelemetryContext = {
  city: "New Delhi",
  lat: 28.6139,
  lon: 77.209,
  timestamp: "2026-11-26T08:00:00Z",
  aqi: 415,
  dominantPollutant: "PM2.5",
  pm25: 260,
  pm10: 380,
  windSpeedKmh: 3.1,
  temperatureC: 12.5,
  boundaryLayerHeightM: 180,
  inversionRisk: "HIGH",
  peakSafeWindow: "13:00 - 15:00",
  sourceMode: "FALLBACK",
};

const baseline: BaselineMetrics = {
  dailyCommuteCo2Kg: 4.76,
  dailyCommuteNoxGrams: 3.36,
  dailyCommutePm25Grams: 0.42,
  cigaretteEquivalent: 11.8,
};

const profile: HouseholdProfile = {
  members: { adults: 2, children: 1, seniors: 1, pregnant: 0 },
  sensitivities: ["Asthma", "Diabetes / Metabolic"],
  dwellingType: "Apartment (Main Road Facing)",
  purifiersOwned: 0,
  cookingFuel: "LPG / Piped Gas",
  ventilationSetup: "Window Exhaust Only",
  primaryCommute: "Solo Car",
  commuteDistanceKm: 14,
  budgetTier: "Zero-Cost / DIY Only",
};

describe("@jatayu/ai deterministic fallbacks", () => {
  it("builds a complete plan with shelterInPlaceMode when AQI > 400 and excludes jaggery for diabetes", () => {
    const plan = buildFallbackPlan(telemetry, profile, baseline, "en");
    expect(plan.shelterInPlaceMode).toBe(true);
    expect(plan.dailyRoutine.length).toBeGreaterThanOrEqual(4);
    expect(plan.iaqHacks).toHaveLength(3);
    expect(plan.sustainableSwaps).toHaveLength(3);
    expect(plan.wellnessTips[0].title).toContain("Unsweetened");
    expect(plan.wellnessTips[0].action).toContain("no jaggery");
  });

  it("builds a community digest without Gemini API", () => {
    const reports: SmogReport[] = [
      {
        id: "1",
        city: "New Delhi",
        neighborhood: "Lajpat Nagar",
        category: "GARBAGE_BURNING",
        description: "Leaf burning",
        reportedAt: "10m ago",
        upvotes: 5,
      },
    ];
    const digest = buildFallbackCommunityDigest("New Delhi", reports);
    expect(digest.hotspotSeverity).toBe("MODERATE");
    expect(digest.municipalComplaintDraft).toContain("Lajpat Nagar");
    expect(digest.rwaWhatsAppNotice).toContain("New Delhi");
  });
});
