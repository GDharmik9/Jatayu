import { describe, expect, it } from "vitest";
import {
  calculateKitchenShieldImpact,
  effectiveNo2Capture,
} from "../indoorChemistry";

describe("indoorChemistry", () => {
  it("models the 19-day activated carbon filter saturation cliff", () => {
    expect(effectiveNo2Capture(0)).toBeCloseTo(0.6, 2);
    expect(effectiveNo2Capture(19)).toBeCloseTo(0.18, 2);

    const fresh = calculateKitchenShieldImpact({
      cooktop: "GAS",
      hoodType: "RECIRCULATING_CARBON",
      filterDays: 5,
      hasAsthma: true,
      hasInfants: false,
      habits: {
        preExhaust: false,
        rearBurner: false,
        bedroomDoorsClosed: false,
        postCookFlush: false,
      },
    });
    expect(fresh.filterExhausted).toBe(false);

    const saturated = calculateKitchenShieldImpact({
      cooktop: "GAS",
      hoodType: "RECIRCULATING_CARBON",
      filterDays: 19,
      hasAsthma: true,
      hasInfants: false,
      habits: {
        preExhaust: false,
        rearBurner: false,
        bedroomDoorsClosed: false,
        postCookFlush: false,
      },
    });
    expect(saturated.filterExhausted).toBe(true);
    expect(saturated.effectiveCarbonNo2CapturePct).toBeLessThanOrEqual(20);
  });

  it("reduces bedroom particle migration by 78% when bedroom doors are closed", () => {
    const res = calculateKitchenShieldImpact({
      cooktop: "GAS",
      hoodType: "NONE",
      filterDays: 0,
      hasAsthma: false,
      hasInfants: false,
      habits: {
        preExhaust: false,
        rearBurner: false,
        bedroomDoorsClosed: true,
        postCookFlush: false,
      },
    });
    expect(res.bedroomMigrationReductionPct).toBe(78);
  });

  it("yields at least 51% NO2 reduction when switching to induction", () => {
    const res = calculateKitchenShieldImpact({
      cooktop: "INDUCTION",
      hoodType: "NONE",
      filterDays: 0,
      hasAsthma: true,
      hasInfants: true,
      habits: {
        preExhaust: false,
        rearBurner: false,
        bedroomDoorsClosed: false,
        postCookFlush: false,
      },
    });
    expect(res.no2ReductionPct).toBeGreaterThanOrEqual(51);
    expect(res.clinicalRiskFlag).toBe(false);
  });
});
