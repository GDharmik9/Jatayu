import { describe, expect, expectTypeOf, it } from "vitest";
import {
  isBaselineMetrics,
  isCommunityDigestResponse,
  isHouseholdProfile,
  isJatayuPlanResponse,
  isRoomAuditResponse,
  isSmogReport,
  isSupportedLanguage,
  isTelemetryContext,
  isValidHouseholdProfile,
  isValidTelemetryContext,
  isWhatIfSimulationResponse,
  type BaselineMetrics,
  type CommunityDigestResponse,
  type HouseholdProfile,
  type JatayuPlanResponse,
  type RoomAuditResponse,
  type SmogReport,
  type TelemetryContext,
  type WhatIfSimulationResponse,
} from "../index";

describe("@jatayu/types schema contracts & validators", () => {
  it("validates SupportedLanguage values", () => {
    expect(isSupportedLanguage("en")).toBe(true);
    expect(isSupportedLanguage("hi")).toBe(true);
    expect(isSupportedLanguage("hi-Latn")).toBe(true);
    expect(isSupportedLanguage("fr")).toBe(false);
  });

  it("validates TelemetryContext shape and rejects malformed payloads", () => {
    const valid: TelemetryContext = {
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

    expectTypeOf(valid).toMatchTypeOf<TelemetryContext>();
    expect(isTelemetryContext(valid)).toBe(true);
    expect(isValidTelemetryContext(valid)).toBe(true);
    expect(isValidTelemetryContext({ ...valid, inversionRisk: "EXTREME" })).toBe(false);
    expect(isTelemetryContext({ ...valid, aqi: "382" })).toBe(false);
  });

  it("validates HouseholdProfile and rejects negative counts or invalid enums", () => {
    const valid: HouseholdProfile = {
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

    expectTypeOf(valid).toMatchTypeOf<HouseholdProfile>();
    expect(isHouseholdProfile(valid)).toBe(true);
    expect(isValidHouseholdProfile(valid)).toBe(true);
    expect(
      isValidHouseholdProfile({
        ...valid,
        members: { ...valid.members, adults: -1 },
      })
    ).toBe(false);
    expect(
      isHouseholdProfile({
        ...valid,
        sensitivities: ["Unknown Condition"],
      })
    ).toBe(false);
  });

  it("validates BaselineMetrics", () => {
    const valid: BaselineMetrics = {
      dailyCommuteCo2Kg: 4.76,
      dailyCommuteNoxGrams: 3.36,
      dailyCommutePm25Grams: 0.42,
      cigaretteEquivalent: 10.6,
    };

    expectTypeOf(valid).toMatchTypeOf<BaselineMetrics>();
    expect(isBaselineMetrics(valid)).toBe(true);
    expect(isBaselineMetrics({ ...valid, cigaretteEquivalent: -2 })).toBe(false);
  });

  it("validates JatayuPlanResponse", () => {
    const valid: JatayuPlanResponse = {
      smogAlertHeadline: "Severe winter inversion trapping PM2.5 near ground.",
      inversionExplanation: "BLH is 185m with calm 3.4 km/h winds.",
      shelterInPlaceMode: false,
      dailyRoutine: [
        {
          timeWindow: "06:30 AM - 10:30 AM",
          riskLevel: "AVOID_OUTDOORS",
          activityTitle: "Keep Windows Sealed",
          actionableAdvice: "Delay morning walks until afternoon thermal lift.",
          personaNote: "Keep child's rescue inhaler accessible.",
        },
      ],
      iaqHacks: [
        {
          id: "hack-1",
          hackTitle: "Damp Towel Door Seal",
          costTier: "ZERO_COST",
          steps: "Place rolled damp cotton towel under balcony door gap.",
          estimatedPm25DropPercent: 28,
        },
      ],
      sustainableSwaps: [
        {
          id: "swap-1",
          currentHabit: "14 km Solo Car",
          recommendedSwap: "Metro + Covered E-Rickshaw",
          personalHealthImpact: "-45% Inhaled PM2.5",
          pm25ReductionPercent: 45,
          communityEmissionImpact: "-4.06 kg CO2 saved",
          co2SavedKg: 4.06,
          noxSavedGrams: 3.08,
          humanAnalogy: "Equal to taking 5 scooters off your street.",
        },
      ],
      wellnessTips: [
        {
          timing: "Morning",
          title: "Unsweetened Tulsi-Ginger Infusion",
          action: "Sip warm unsweetened tulsi-ginger water.",
          safetyNote: "Supportive dietary habit alongside prescribed inhalers.",
        },
      ],
    };

    expectTypeOf(valid).toMatchTypeOf<JatayuPlanResponse>();
    expect(isJatayuPlanResponse(valid)).toBe(true);
    expect(isJatayuPlanResponse({ ...valid, dailyRoutine: null })).toBe(false);
  });

  it("validates RoomAuditResponse", () => {
    const valid: RoomAuditResponse = {
      isValidRoomImage: true,
      rejectionReason: null,
      roomVulnerabilityScore: 8,
      detectedHazards: [
        {
          hazard: "Unsealed sliding balcony track",
          severity: "HIGH",
          locationInImage: "Lower-left door frame",
        },
      ],
      rankedFixes: [
        {
          rank: 1,
          costTier: "ZERO_COST",
          title: "Damp Towel Door-Track Seal",
          actionSteps: "Roll a damp towel along the lower track.",
          estimatedCostInr: 0,
        },
      ],
      estimatedIndoorPm25DropPercent: 36,
      plainLanguageSummary: "Sealing the balcony track cuts infiltration.",
    };

    expectTypeOf(valid).toMatchTypeOf<RoomAuditResponse>();
    expect(isRoomAuditResponse(valid)).toBe(true);
    expect(isRoomAuditResponse({ ...valid, isValidRoomImage: "yes" })).toBe(false);
  });

  it("validates WhatIfSimulationResponse", () => {
    const valid: WhatIfSimulationResponse = {
      scenarioTitle: "8:00 AM 14 km Commute",
      optionA: {
        label: "Solo Car",
        personalExposureDelta: "+35% above afternoon baseline",
        communityEmissions: "4.76 kg CO2 | 3.36g NOx",
      },
      optionB: {
        label: "Metro + E-Rickshaw",
        personalExposureDelta: "-45% inhaled PM2.5",
        communityEmissions: "0.70 kg CO2 | 0.28g NOx",
      },
      sameDayOffsetMicroPlan: ["Set car AC to internal recirculation."],
      humanAnalogy: "Keeps 5 idling scooters off your street.",
    };

    expectTypeOf(valid).toMatchTypeOf<WhatIfSimulationResponse>();
    expect(isWhatIfSimulationResponse(valid)).toBe(true);
    expect(isWhatIfSimulationResponse({ ...valid, optionB: null })).toBe(false);
  });

  it("validates SmogReport and CommunityDigestResponse", () => {
    const report: SmogReport = {
      id: "rep-1",
      city: "New Delhi",
      neighborhood: "Lajpat Nagar Sector 4",
      category: "GARBAGE_BURNING",
      description: "Dry leaves being burned near park gate.",
      reportedAt: "25 mins ago",
      upvotes: 14,
    };

    const digest: CommunityDigestResponse = {
      aiClusterSummary: "2 reports concentrated near Lajpat Nagar & Ring Road.",
      hotspotSeverity: "CRITICAL",
      municipalComplaintDraft: "To the Municipal Commissioner...",
      rwaWhatsAppNotice: "Dear Residents, please avoid open leaf burning.",
    };

    expectTypeOf(report).toMatchTypeOf<SmogReport>();
    expectTypeOf(digest).toMatchTypeOf<CommunityDigestResponse>();
    expect(isSmogReport(report)).toBe(true);
    expect(isSmogReport({ ...report, category: "UNKNOWN" })).toBe(false);
    expect(isCommunityDigestResponse(digest)).toBe(true);
    expect(isCommunityDigestResponse({ ...digest, hotspotSeverity: "LOW" })).toBe(false);
  });
});
