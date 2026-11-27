import { describe, expect, it } from "vitest";
import { calculateRoomCADR } from "../cadrCalculator";

describe("cadrCalculator", () => {
  it("computes 166.7 CFM for a 200 sq ft room with 10 ft ceiling at 5 ACH", () => {
    const res = calculateRoomCADR(20, 10, 10, 5);
    expect(res.roomVolumeCuFt).toBe(2000);
    expect(res.requiredCadrCfm).toBe(166.7);
    expect(res.crBoxesNeeded).toBe(1);
    expect(res.estimatedPCDIYUnitsNeeded).toBe(1);
  });

  it("computes ~75%+ cost savings for DIY Corsi-Rosenthal vs commercial HEPA", () => {
    const res = calculateRoomCADR(25, 20, 10, 6);
    // 5000 * 6 / 60 = 500 CFM -> 2 C-R boxes needed
    expect(res.requiredCadrCfm).toBe(500);
    expect(res.crBoxesNeeded).toBe(2);
    expect(res.diyCostRangeInr).toEqual({ min: 6400, max: 8400 });
    expect(res.commercialHepaCostRangeInr).toEqual({ min: 28000, max: 48000 });
    expect(res.costSavingsPct).toBeGreaterThanOrEqual(75);
  });
});
