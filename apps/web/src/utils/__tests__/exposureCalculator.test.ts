import { describe, expect, it } from "vitest";
import {
  calculatePersonalLungLoad,
  type HouseholdVulnerabilityProfile,
} from "../exposureCalculator";

const BASE_PROFILE: HouseholdVulnerabilityProfile = {
  hasToddlerOrInfant: false,
  hasSenior: false,
  hasAsthmaOrCopd: false,
  hasGasStove: false,
  hasPurifier: false,
};

describe("exposureCalculator", () => {
  it("computes ~7.1 cigarette equivalents for 24h at 157 µg/m³ ambient air", () => {
    const res = calculatePersonalLungLoad(BASE_PROFILE, [
      {
        name: "Bedroom",
        hours: 24,
        estimatedPm25: 157,
        intensity: "SEDENTARY_INDOOR",
      },
    ]);
    expect(res.cigaretteEquivalent).toBeCloseTo(7.1, 1);
    expect(res.totalInhaledDoseUg).toBeCloseTo(157 * 24 * 0.6, 1);
  });

  it("scales inhaled dose by 2.2x when toddler or infant is present", () => {
    const adultOnly = calculatePersonalLungLoad(BASE_PROFILE, [
      {
        name: "Bedroom",
        hours: 8,
        estimatedPm25: 100,
        intensity: "SLEEP",
      },
    ]);
    const withInfant = calculatePersonalLungLoad(
      { ...BASE_PROFILE, hasToddlerOrInfant: true },
      [
        {
          name: "Bedroom",
          hours: 8,
          estimatedPm25: 100,
          intensity: "SLEEP",
        },
      ]
    );
    expect(withInfant.totalInhaledDoseUg).toBeCloseTo(
      adultOnly.totalInhaledDoseUg * 2.2,
      1
    );
  });

  it("triggers asthma bronchospasm alert when ambient PM2.5 > 100 µg/m³", () => {
    const res = calculatePersonalLungLoad(
      { ...BASE_PROFILE, hasAsthmaOrCopd: true },
      [
        {
          name: "Commute",
          hours: 2,
          estimatedPm25: 145,
          intensity: "ACTIVE_TRANSIT",
        },
      ]
    );
    expect(
      res.demographicAlerts.some((a) =>
        a.includes("Bronchospasm Risk Elevated")
      )
    ).toBe(true);
  });
});
