// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { SustainableSwap } from "@jatayu/types";
import { DEFAULT_PROFILE, useHouseholdProfile } from "@/hooks/useHouseholdProfile";
import { getStoredItem, setStoredItem } from "@/stores/localStorageAdapter";
import { formatCo2Kg, formatInr, getAqiSeverity } from "@/utils/formatters";
import { calculateShieldScore } from "@/utils/scoreCalculator";

describe("Hooks, Stores & Utils (src/__tests__/hooks.and.utils.test.ts)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("reads and writes SSR-safe localStorage values with fallback", () => {
    expect(getStoredItem("missing_key", { ok: true })).toEqual({ ok: true });
    setStoredItem("custom_key", { count: 42 });
    expect(getStoredItem("custom_key", { count: 0 })).toEqual({ count: 42 });
  });

  it("persists HouseholdProfile updates via useHouseholdProfile", () => {
    const { result } = renderHook(() => useHouseholdProfile());
    expect(result.current.hydrated).toBe(true);
    expect(result.current.profile).toEqual(DEFAULT_PROFILE);

    act(() => {
      result.current.updateProfile({
        ...DEFAULT_PROFILE,
        purifiersOwned: 2,
      });
      result.current.toggleSwapCompleted("swap-a");
    });

    expect(result.current.profile.purifiersOwned).toBe(2);
    expect(result.current.completedSwapIds).toEqual(["swap-a"]);
    expect(
      getStoredItem("jatayu_completed_swaps_v1", [] as string[])
    ).toEqual(["swap-a"]);
  });

  it("calculates Shield Score and cumulative savings", () => {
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
        communityEmissionImpact: "Dust trapped",
        co2SavedKg: 0,
        noxSavedGrams: 0,
        humanAnalogy: "Clean floor",
      },
    ];

    const res = calculateShieldScore(["s1", "s2"], swaps, 382);
    expect(res.score).toBe(100);
    expect(res.pm25ReducedPercent).toBe(85);
    expect(res.co2SavedKg).toBe(4.06);
    expect(res.noxSavedGrams).toBe(3.08);
    expect(res.aqi).toBe(382);

    expect(calculateShieldScore(["s1"], 4).score).toBe(25);
  });

  it("formats EPA AQI severity, INR currency, and CO2 units", () => {
    expect(getAqiSeverity(410).label).toBe("SEVERE");
    expect(getAqiSeverity(350).label).toBe("VERY POOR");
    expect(getAqiSeverity(200).label).toBe("POOR");
    expect(getAqiSeverity(90).label).toBe("MODERATE / GOOD");
    expect(formatInr(2000)).toBe("₹2,000");
    expect(formatCo2Kg(4.76)).toBe("4.76 kg CO₂");
  });
});
