import { describe, expect, it } from "vitest";
import { calculateCommuteImpact, estimateCabinPm25 } from "../commuteLca";

describe("commuteLca", () => {
  it("computes ~2.24 kg CO2 spared for a 14 km solo car commute swapped to Delhi Metro", () => {
    const res = calculateCommuteImpact({
      distanceKm: 14,
      currentMode: "SOLO_CAR",
      targetMode: "METRO",
      ambientPm25UgM3: 220,
      carHvacRecirculationOn: false,
    });
    expect(res.communityCo2SavedKg).toBeCloseTo(2.24, 2);
    expect(res.personalPm25AvoidedMg).toBeGreaterThan(0);
    expect(res.equivalentTreeDays).toBeGreaterThan(30);
  });

  it("reduces estimated in-cabin PM2.5 concentration by 70% with HVAC recirculation", () => {
    const freshAir = estimateCabinPm25(200, "SOLO_CAR", false);
    const recirculated = estimateCabinPm25(200, "SOLO_CAR", true);
    expect(recirculated).toBeCloseTo(freshAir * 0.3, 2);
  });
});
