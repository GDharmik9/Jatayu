// @vitest-environment jsdom
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PROFILE } from "../useHouseholdProfile";
import { useTelemetryPlan } from "../useTelemetryPlan";

describe("useTelemetryPlan", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("fetches /api/plan once hydrated, caches locally, and serves subsequent mounts from cache without calling API", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          telemetry: { city: "New Delhi", aqi: 382 },
          baselineMetrics: { cigaretteEquivalent: 10.6 },
          plan: { smogAlertHeadline: "Stay indoors until 1 PM." },
        }),
        { status: 200 }
      );
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { result, unmount } = renderHook(() =>
      useTelemetryPlan("New Delhi", DEFAULT_PROFILE, "en", true)
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
    expect(result.current.telemetry?.aqi).toBe(382);
    expect(result.current.baseline?.cigaretteEquivalent).toBe(10.6);
    expect(result.current.plan?.smogAlertHeadline).toBe(
      "Stay indoors until 1 PM."
    );

    const callsAfterFirstMount = fetchMock.mock.calls.length;
    unmount();

    // Second mount with same city/profile/language should hit localStorage cache immediately
    const { result: cachedResult } = renderHook(() =>
      useTelemetryPlan("New Delhi", DEFAULT_PROFILE, "en", true)
    );

    await waitFor(() => expect(cachedResult.current.loading).toBe(false));
    expect(cachedResult.current.telemetry?.aqi).toBe(382);
    expect(fetchMock.mock.calls.length).toBe(callsAfterFirstMount);
  });
});
