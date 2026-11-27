import { describe, expect, it } from "vitest";
import { evaluateAtmosphericTelemetryLocal } from "../useAtmosphericTelemetry";

describe("evaluateAtmosphericTelemetryLocal", () => {
  it("classifies nocturnal stagnation as STAGNANT and LOCKED", () => {
    const res = evaluateAtmosphericTelemetryLocal({
      hour_of_day: 22.0,
      month: 12,
      ambient_pm25: 280,
      pblh_meters: 120,
      wind_speed_mps: 1.2,
      solar_radiation_w_m2: 0,
    });
    expect(res.current_vc).toBe(144);
    expect(res.dispersion_category).toBe("STAGNANT");
    expect(res.window_status).toBe("LOCKED");
    expect(res.fumigation_risk).toBe(false);
  });

  it("classifies peak thermal lift as CONVECTIVE_LIFT and OPTIMAL", () => {
    const res = evaluateAtmosphericTelemetryLocal({
      hour_of_day: 13.0,
      month: 12,
      ambient_pm25: 140,
      pblh_meters: 850,
      wind_speed_mps: 8.0,
      solar_radiation_w_m2: 520,
    });
    expect(res.current_vc).toBe(6800);
    expect(res.dispersion_category).toBe("CONVECTIVE_LIFT");
    expect(res.window_status).toBe("OPTIMAL");
    expect(res.estimated_dilution_potential_ug_m3).toBe(-117.36);
  });

  it("triggers morning fumigation risk at 08:30 with high solar radiation and PM2.5", () => {
    const res = evaluateAtmosphericTelemetryLocal({
      hour_of_day: 8.5,
      month: 1,
      ambient_pm25: 210,
      pblh_meters: 220,
      wind_speed_mps: 2.0,
      solar_radiation_w_m2: 180,
    });
    expect(res.fumigation_risk).toBe(true);
    expect(res.window_status).toBe("LOCKED");
  });

  it("locks ventilation during dense fog (RH > 85%) or dust storms (PM10 > 500)", () => {
    const fog = evaluateAtmosphericTelemetryLocal({
      hour_of_day: 13.0,
      month: 1,
      ambient_pm25: 180,
      pblh_meters: 850,
      wind_speed_mps: 8.0,
      solar_radiation_w_m2: 300,
      relative_humidity_pct: 92,
      visibility_meters: 350,
    });
    expect(fog.window_status).toBe("LOCKED");
    expect(fog.reason).toContain("Dense Fog");

    const dust = evaluateAtmosphericTelemetryLocal({
      hour_of_day: 13.0,
      month: 2,
      ambient_pm25: 120,
      ambient_pm10: 560,
      pblh_meters: 850,
      wind_speed_mps: 8.5,
      solar_radiation_w_m2: 500,
    });
    expect(dust.window_status).toBe("LOCKED");
    expect(dust.reason).toContain("Dust Storm");
  });
});
