import { afterEach, describe, expect, it, vi } from "vitest";
import { getTelemetryContext } from "../telemetry";

describe("@jatayu/physics getTelemetryContext", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("merges live Open-Meteo BLH/wind and WAQI AQI when both succeed", async () => {
    const hourlyBlh = new Array(24).fill(210);
    hourlyBlh[13] = 920;
    hourlyBlh[14] = 980;
    hourlyBlh[15] = 910;

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("open-meteo.com")) {
        return new Response(
          JSON.stringify({
            current: { temperature_2m: 15.2, wind_speed_10m: 4.5 },
            hourly: { boundary_layer_height: hourlyBlh },
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          status: "ok",
          data: {
            aqi: 342,
            iaqi: { pm25: { v: 198 }, pm10: { v: 290 } },
          },
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    const ctx = await getTelemetryContext("New Delhi");
    expect(ctx.city).toBe("New Delhi");
    expect(ctx.sourceMode).toBe("LIVE");
    expect(ctx.aqi).toBe(342);
    expect(ctx.pm25).toBe(198);
    expect(ctx.pm10).toBe(290);
    expect(ctx.windSpeedKmh).toBe(4.5);
    expect(ctx.peakSafeWindow).toBe("13:00 - 15:00");
  });

  it("uses FALLBACK AQI when WAQI returns non-ok status", async () => {
    const hourlyBlh = new Array(24).fill(250);
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("open-meteo.com")) {
        return new Response(
          JSON.stringify({
            current: { temperature_2m: 18.0, wind_speed_10m: 5.0 },
            hourly: { boundary_layer_height: hourlyBlh },
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ status: "error" }), { status: 200 });
    }) as typeof fetch;

    const ctx = await getTelemetryContext("Gurugram");
    expect(ctx.city).toBe("Gurugram");
    expect(ctx.sourceMode).toBe("FALLBACK");
    expect(ctx.aqi).toBe(356);
    expect(ctx.pm25).toBe(212);
    expect(ctx.inversionRisk).toBe("HIGH");
  });

  it("returns deterministic city fallback snapshot on fetch failure / timeout", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new DOMException("Aborted", "AbortError");
    }) as typeof fetch;

    const ctx = await getTelemetryContext("Bengaluru");
    expect(ctx.city).toBe("Bengaluru");
    expect(ctx.sourceMode).toBe("FALLBACK");
    expect(ctx.aqi).toBe(84);
    expect(ctx.pm25).toBe(28);
    expect(ctx.boundaryLayerHeightM).toBe(190);
    expect(ctx.inversionRisk).toBe("HIGH");
    expect(ctx.peakSafeWindow).toBe("13:00 - 15:30");
  });

  it("defaults to New Delhi preset when city name is unrecognized", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error("Network down");
    }) as typeof fetch;

    const ctx = await getTelemetryContext("UnknownCity");
    expect(ctx.city).toBe("New Delhi");
    expect(ctx.aqi).toBe(382);
  });
});
