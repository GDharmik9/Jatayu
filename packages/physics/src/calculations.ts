import type { BaselineMetrics, HouseholdProfile, InversionRisk } from "@jatayu/types";
import { COMMUTE_EMISSION_FACTORS } from "./constants";

export function classifyInversionRisk(
  boundaryLayerHeightM: number,
  windSpeedKmh: number
): InversionRisk {
  if (boundaryLayerHeightM < 300 && windSpeedKmh < 8) return "HIGH";
  if (boundaryLayerHeightM < 700) return "MODERATE";
  return "LOW";
}

export function findPeakSafeWindow(hourlyBlh: number[]): string {
  if (!Array.isArray(hourlyBlh) || hourlyBlh.length < 18) {
    return "13:00 - 15:30";
  }

  let bestHour = 13;
  let maxAvg = -1;

  for (let h = 10; h <= 16; h++) {
    const avg = (hourlyBlh[h] + hourlyBlh[h + 1] + hourlyBlh[h + 2]) / 3;
    if (avg > maxAvg) {
      maxAvg = avg;
      bestHour = h;
    }
  }

  const formatHr = (h: number) => `${String(h).padStart(2, "0")}:00`;
  return `${formatHr(bestHour)} - ${formatHr(bestHour + 2)}`;
}

export function computeBaselineMetrics(
  pm25: number,
  profile: HouseholdProfile
): BaselineMetrics {
  const factor = COMMUTE_EMISSION_FACTORS[profile.primaryCommute];
  const roundTripKm = profile.commuteDistanceKm * 2;

  return {
    dailyCommuteCo2Kg: Number(((factor.co2GPerKm * roundTripKm) / 1000).toFixed(2)),
    dailyCommuteNoxGrams: Number((factor.noxGPerKm * roundTripKm).toFixed(2)),
    dailyCommutePm25Grams: Number((factor.pm25GPerKm * roundTripKm).toFixed(3)),
    // Berkeley Earth standard: ~22 µg/m³ PM2.5 over 24h ≈ 1 cigarette
    cigaretteEquivalent: Number((pm25 / 22).toFixed(1)),
  };
}
