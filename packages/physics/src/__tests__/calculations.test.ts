import { describe, expect, it } from "vitest";
import type { HouseholdProfile } from "@jatayu/types";
import {
  classifyInversionRisk,
  COMMUTE_EMISSION_FACTORS,
  computeBaselineMetrics,
  findPeakSafeWindow,
  PRESET_CITIES,
} from "../index";

const baseProfile: HouseholdProfile = {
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

describe("@jatayu/physics constants & calculations", () => {
  it("exposes 5 preset Indian cities with deterministic fallbacks", () => {
    expect(PRESET_CITIES.map((c) => c.name)).toEqual([
      "New Delhi",
      "Gurugram",
      "Bhopal",
      "Mumbai",
      "Bengaluru",
    ]);
    expect(COMMUTE_EMISSION_FACTORS["Solo Car"].co2GPerKm).toBe(170);
    expect(COMMUTE_EMISSION_FACTORS["Metro / Bus"].co2GPerKm).toBe(25);
  });

  describe("classifyInversionRisk", () => {
    it("returns HIGH when BLH < 300m and wind < 8 km/h", () => {
      expect(classifyInversionRisk(185, 3.4)).toBe("HIGH");
      expect(classifyInversionRisk(299, 7.9)).toBe("HIGH");
    });

    it("returns MODERATE when BLH < 300m but wind >= 8 km/h, or BLH in [300, 700)", () => {
      expect(classifyInversionRisk(250, 8.0)).toBe("MODERATE");
      expect(classifyInversionRisk(300, 4.0)).toBe("MODERATE");
      expect(classifyInversionRisk(699, 2.0)).toBe("MODERATE");
    });

    it("returns LOW when BLH >= 700m", () => {
      expect(classifyInversionRisk(700, 3.0)).toBe("LOW");
      expect(classifyInversionRisk(1200, 12.0)).toBe("LOW");
    });
  });

  describe("findPeakSafeWindow", () => {
    it("falls back to 13:00 - 15:30 when hourly BLH array is missing or too short", () => {
      expect(findPeakSafeWindow([])).toBe("13:00 - 15:30");
      expect(findPeakSafeWindow([200, 300, 400])).toBe("13:00 - 15:30");
    });

    it("finds the highest 3-hour rolling BLH window between 10:00 and 16:00", () => {
      const hourly = new Array(24).fill(200);
      // Peak centered at 14:00 - 16:00 (hours 14, 15, 16)
      hourly[14] = 950;
      hourly[15] = 1100;
      hourly[16] = 980;

      expect(findPeakSafeWindow(hourly)).toBe("14:00 - 16:00");
    });
  });

  describe("computeBaselineMetrics", () => {
    it("computes round-trip Solo Car emissions and Berkeley Earth cigarette equivalence", () => {
      const metrics = computeBaselineMetrics(234, baseProfile);
      // 14 km * 2 = 28 km round-trip; 28 * 170g / 1000 = 4.76 kg CO2
      expect(metrics.dailyCommuteCo2Kg).toBe(4.76);
      // 28 * 0.12g = 3.36g NOx
      expect(metrics.dailyCommuteNoxGrams).toBe(3.36);
      // 28 * 0.015g = 0.42g PM2.5
      expect(metrics.dailyCommutePm25Grams).toBe(0.42);
      // 234 / 22 = 10.636 -> 10.6
      expect(metrics.cigaretteEquivalent).toBe(10.6);
    });

    it("computes zero commute emissions for Walk / Cycle", () => {
      const metrics = computeBaselineMetrics(44, {
        ...baseProfile,
        primaryCommute: "Walk / Cycle",
      });
      expect(metrics.dailyCommuteCo2Kg).toBe(0);
      expect(metrics.dailyCommuteNoxGrams).toBe(0);
      expect(metrics.dailyCommutePm25Grams).toBe(0);
      expect(metrics.cigaretteEquivalent).toBe(2.0);
    });
  });
});
