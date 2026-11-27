"use client";

import { useEffect, useMemo, useState } from "react";
import type { TelemetryContext } from "@jatayu/types";

export type DispersionCategory = "STAGNANT" | "MODERATE" | "CONVECTIVE_LIFT";
export type WindowStatus = "OPTIMAL" | "CAUTION" | "LOCKED";

export interface FumigationAlert {
  active: boolean;
  window: string;
  reason: string;
  solar_radiation_w_m2: number;
  ambient_pm25: number;
}

export interface AtmosphericVentilationResult {
  hour_of_day: number;
  current_vc: number;
  dispersion_category: DispersionCategory;
  window_status: WindowStatus;
  start_time: string;
  end_time: string;
  reason: string;
  fumigation_risk: boolean;
  fumigation_alert: FumigationAlert;
  estimated_dilution_potential_ug_m3: number;
  source: "API" | "OFFLINE_FALLBACK";
}

export interface AtmosphericTelemetryPayload {
  hour_of_day: number;
  month: number;
  ambient_pm25: number;
  ambient_pm10?: number;
  pblh_meters: number;
  wind_speed_mps: number;
  solar_radiation_w_m2: number;
  relative_humidity_pct?: number;
  visibility_meters?: number;
}

const MONTHLY_MLH_DILUTION_PER_100M: Record<number, number> = {
  12: -14.0,
  1: -13.0,
  2: -7.0,
};

/**
 * Deterministic client-side fallback matching apps/api/src/services/atmospheric_engine.py.
 */
export function evaluateAtmosphericTelemetryLocal(
  input: AtmosphericTelemetryPayload
): AtmosphericVentilationResult {
  const currentVc = Number(
    (Math.max(0, input.pblh_meters) * Math.max(0, input.wind_speed_mps)).toFixed(2)
  );
  const dispersionCategory: DispersionCategory =
    currentVc < 2000
      ? "STAGNANT"
      : currentVc < 6000
      ? "MODERATE"
      : "CONVECTIVE_LIFT";

  const mlhRate = MONTHLY_MLH_DILUTION_PER_100M[input.month] ?? -10.0;
  const mlhRiseHundreds = Math.max(0, input.pblh_meters - 150) / 100;
  const dilution = Number(
    (mlhRiseHundreds * mlhRate + Math.max(0, input.wind_speed_mps) * -2.42).toFixed(2)
  );

  const inFumigationWindow = input.hour_of_day >= 7.5 && input.hour_of_day <= 10.0;
  const fumigationRisk =
    inFumigationWindow &&
    input.solar_radiation_w_m2 > 50 &&
    input.ambient_pm25 > 120;

  const fumigationReason = fumigationRisk
    ? "High Risk Morning Fumigation (07:30–10:00): rising solar heat is breaking the nocturnal inversion and mixing aloft residual PM2.5 down to breathing height."
    : "No active morning fumigation entrainment detected.";

  const rhPct = input.relative_humidity_pct ?? 55;
  const visM = input.visibility_meters ?? 2000;
  const pm10 = input.ambient_pm10 ?? 0;
  const denseFogLock = rhPct > 85 || visM < 500;
  const dustStormLock =
    pm10 > 500 || (pm10 > 250 && input.ambient_pm25 > 0 && pm10 / input.ambient_pm25 >= 3);

  let windowStatus: WindowStatus = "LOCKED";
  let startTime = "11:00";
  let endTime = "15:00";
  let reason = `Inversion / stagnant boundary layer (VC ${Math.round(currentVc)} m²/s, PBLH ${Math.round(input.pblh_meters)} m). Keep windows locked until daytime thermal lift (11:00–15:00).`;

  if (fumigationRisk) {
    windowStatus = "LOCKED";
    reason = fumigationReason;
  } else if (denseFogLock) {
    windowStatus = "LOCKED";
    startTime = "12:30";
    endTime = "15:30";
    reason = `Dense Fog / Wet Smog Lock (RH ${Math.round(rhPct)}%, visibility ${Math.round(visM)}m): hygroscopic aerosol swelling overrides thermal lift. Keep windows locked.`;
  } else if (dustStormLock) {
    windowStatus = "LOCKED";
    startTime = "13:00";
    endTime = "15:00";
    reason = `Dust Storm Resuspension Lock (PM10 ${Math.round(pm10)} µg/m³): high winds are lifting coarse dust. Keep windows sealed despite high dispersion.`;
  } else if (
    currentVc >= 6000 &&
    input.hour_of_day >= 11.0 &&
    input.hour_of_day <= 15.0
  ) {
    windowStatus = "OPTIMAL";
    startTime = "11:00";
    endTime = "15:00";
    reason = `Convective Lift active (VC ${Math.round(currentVc)} m²/s >= 6000, PBLH ${Math.round(input.pblh_meters)} m). Thermal mixing supports safe cross-ventilation.`;
  } else if (
    currentVc >= 2000 &&
    currentVc < 6000 &&
    input.hour_of_day >= 11.0 &&
    input.hour_of_day <= 16.0
  ) {
    windowStatus = "CAUTION";
    startTime = "11:00";
    endTime = "16:00";
    reason = `Moderate dispersion (VC ${Math.round(currentVc)} m²/s). Keep ventilation brief and monitor indoor air quality.`;
  }

  return {
    hour_of_day: input.hour_of_day,
    current_vc: currentVc,
    dispersion_category: dispersionCategory,
    window_status: windowStatus,
    start_time: startTime,
    end_time: endTime,
    reason,
    fumigation_risk: fumigationRisk,
    fumigation_alert: {
      active: fumigationRisk,
      window: "07:30–10:00",
      reason: fumigationReason,
      solar_radiation_w_m2: input.solar_radiation_w_m2,
      ambient_pm25: input.ambient_pm25,
    },
    estimated_dilution_potential_ug_m3: dilution,
    source: "OFFLINE_FALLBACK",
  };
}

function estimateSolarRadiation(hourOfDay: number): number {
  if (hourOfDay < 6.5 || hourOfDay > 18.0) return 0;
  if (hourOfDay >= 11.0 && hourOfDay <= 14.5) return 520;
  if (hourOfDay >= 7.5 && hourOfDay <= 10.0) return 180;
  return 90;
}

/**
 * Fetches real-time inversion & VC calculations from FastAPI (/api/telemetry/evaluate-inversion)
 * with instant offline fallback to local IGP physics calculations.
 */
export function useAtmosphericTelemetry(telemetry: TelemetryContext | null) {
  const payload = useMemo<AtmosphericTelemetryPayload | null>(() => {
    if (!telemetry) return null;
    const parsedDate = telemetry.timestamp ? new Date(telemetry.timestamp) : new Date();
    const validDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
    const hourOfDay = validDate.getHours() + validDate.getMinutes() / 60;
    const month = validDate.getMonth() + 1;
    return {
      hour_of_day: Number(hourOfDay.toFixed(2)),
      month,
      ambient_pm25: telemetry.pm25,
      pblh_meters: telemetry.boundaryLayerHeightM,
      wind_speed_mps: Number((telemetry.windSpeedKmh / 3.6).toFixed(2)),
      solar_radiation_w_m2: estimateSolarRadiation(hourOfDay),
    };
  }, [telemetry]);

  const fallback = useMemo(
    () => (payload ? evaluateAtmosphericTelemetryLocal(payload) : null),
    [payload]
  );

  const [remoteData, setRemoteData] =
    useState<AtmosphericVentilationResult | null>(null);

  useEffect(() => {
    if (!payload) {
      setRemoteData(null);
      return;
    }

    const controller = new AbortController();
    const baseUrl = process.env.NEXT_PUBLIC_FASTAPI_URL ?? "";
    const endpoint = `${baseUrl}/api/telemetry/evaluate-inversion`;

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as Omit<
          AtmosphericVentilationResult,
          "source"
        >;
        setRemoteData({ ...json, source: "API" });
      })
      .catch(() => {
        setRemoteData(null);
      });

    return () => controller.abort();
  }, [payload]);

  return {
    atmospheric: remoteData ?? fallback,
    isLiveApi: Boolean(remoteData),
  };
}
