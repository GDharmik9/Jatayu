import { afterEach, describe, expect, it, vi } from "vitest";
import type { HouseholdProfile } from "@jatayu/types";
import {
  classifyInversionRisk,
  COMMUTE_EMISSION_FACTORS,
  computeBaselineMetrics,
  findPeakSafeWindow,
  getTelemetryContext,
  PRESET_CITIES,
} from "../index";

const sampleProfile: HouseholdProfile = {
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

describe("@jatayu/physics (physics.test.ts)", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("classifies inversion risk boundary cases accurately", () => {
    expect(classifyInversionRisk(190, 3.5)).toBe("HIGH");
    expect(classifyInversionRisk(450, 4.0)).toBe("MODERATE");
    expect(classifyInversionRisk(900, 5.0)).toBe("LOW");
  });

  it("detects rolling 3-hour peak safe window and handles incomplete arrays", () => {
    const hourly = new Array(24).fill(220);
    hourly[12] = 850;
    hourly[13] = 1020;
    hourly[14] = 940;

    expect(findPeakSafeWindow(hourly)).toBe("12:00 - 14:00");
    expect(findPeakSafeWindow([180, 200])).toBe("13:00 - 15:30");
  });

  it("computes round-trip emission math and Berkeley Earth cigarette equivalence", () => {
    expect(PRESET_CITIES).toHaveLength(5);
    expect(COMMUTE_EMISSION_FACTORS["Two-Wheeler"].co2GPerKm).toBe(65);

    const metrics = computeBaselineMetrics(234, sampleProfile);
    expect(metrics.dailyCommuteCo2Kg).toBe(4.76);
    expect(metrics.dailyCommuteNoxGrams).toBe(3.36);
    expect(metrics.dailyCommutePm25Grams).toBe(0.42);
    expect(metrics.cigaretteEquivalent).toBe(10.6);
  });

  it("returns LIVE telemetry on success and FALLBACK on 3s timeout", async () => {
    const hourlyBlh = new Array(24).fill(200);
    hourlyBlh[13] = 950;
    hourlyBlh[14] = 1000;
    hourlyBlh[15] = 920;

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("open-meteo.com")) {
        return new Response(
          JSON.stringify({
            current: { temperature_2m: 14.2, wind_speed_10m: 3.9 },
            hourly: { boundary_layer_height: hourlyBlh },
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          status: "ok",
          data: { aqi: 368, iaqi: { pm25: { v: 218 }, pm10: { v: 310 } } },
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    const live = await getTelemetryContext("New Delhi");
    expect(live.sourceMode).toBe("LIVE");
    expect(live.aqi).toBe(368);
    expect(live.peakSafeWindow).toBe("13:00 - 15:00");

    globalThis.fetch = vi.fn(async () => {
      throw new DOMException("The operation was aborted", "AbortError");
    }) as typeof fetch;

    const fallback = await getTelemetryContext("Mumbai");
    expect(fallback.sourceMode).toBe("FALLBACK");
    expect(fallback.aqi).toBe(142);
    expect(fallback.pm25).toBe(54);
    expect(fallback.boundaryLayerHeightM).toBe(190);
    expect(fallback.inversionRisk).toBe("HIGH");
  });
});
