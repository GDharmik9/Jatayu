// @vitest-environment jsdom
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PROFILE } from "../useHouseholdProfile";
import { useTelemetryPlan } from "../useTelemetryPlan";

describe("useTelemetryPlan", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("fetches /api/plan once hydrated and populates telemetry, baseline, and plan", async () => {
    globalThis.fetch = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          telemetry: { city: "New Delhi", aqi: 382 },
          baselineMetrics: { cigaretteEquivalent: 10.6 },
          plan: { smogAlertHeadline: "Stay indoors until 1 PM." },
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    const { result } = renderHook(() =>
      useTelemetryPlan("New Delhi", DEFAULT_PROFILE, "en", true)
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
    expect(result.current.telemetry?.aqi).toBe(382);
    expect(result.current.baseline?.cigaretteEquivalent).toBe(10.6);
    expect(result.current.plan?.smogAlertHeadline).toBe(
      "Stay indoors until 1 PM."
    );
  });
});
