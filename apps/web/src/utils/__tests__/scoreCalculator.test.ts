import { describe, expect, it } from "vitest";
import type { SustainableSwap } from "@jatayu/types";
import { computeShieldScoreStats } from "../scoreCalculator";

const swaps: SustainableSwap[] = [
  {
    id: "s1",
    currentHabit: "Solo Car",
    recommendedSwap: "Metro",
    personalHealthImpact: "-45%",
    pm25ReductionPercent: 45,
    communityEmissionImpact: "-4.06 kg CO2",
    co2SavedKg: 4.06,
    noxSavedGrams: 3.08,
    humanAnalogy: "5 scooters",
  },
  {
    id: "s2",
    currentHabit: "Dry Broom",
    recommendedSwap: "Wet Mop",
    personalHealthImpact: "-50%",
    pm25ReductionPercent: 50,
    communityEmissionImpact: "Indoor dust trapped",
    co2SavedKg: 0,
    noxSavedGrams: 0,
    humanAnalogy: "Clean floors",
  },
];

describe("computeShieldScoreStats", () => {
  it("computes shield score and caps totalPmDrop at 85%", () => {
    const stats = computeShieldScoreStats(swaps, ["s1", "s2"]);
    expect(stats.shieldScore).toBe(100);
    expect(stats.totalPmDrop).toBe(85);
    expect(stats.totalCo2).toBe("4.06");
    expect(stats.totalNox).toBe("3.08");
  });

  it("handles empty completedIds", () => {
    const stats = computeShieldScoreStats(swaps, []);
    expect(stats.shieldScore).toBe(0);
    expect(stats.totalPmDrop).toBe(0);
    expect(stats.totalCo2).toBe("0.00");
  });
});
