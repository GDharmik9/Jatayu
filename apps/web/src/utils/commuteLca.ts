export type TransitMode =
  | "SOLO_CAR"
  | "CAB"
  | "TWO_WHEELER"
  | "METRO"
  | "ELECTRIC_BUS";

export interface CommuteTripInput {
  distanceKm: number;
  currentMode: TransitMode;
  targetMode: TransitMode;
  ambientPm25UgM3: number;
  carHvacRecirculationOn: boolean;
}

export interface CommuteImpactResult {
  personalPm25AvoidedMg: number;
  communityCo2SavedKg: number;
  communityNoxSavedG: number;
  energySavedMj: number;
  equivalentTreeDays: number; // 1 tree absorbs ~60g CO2/day
  inCabinProtectionScore: "HIGH_EXPOSURE" | "MODERATE_SHIELD" | "MAX_SHIELD";
}

interface ModeFactors {
  co2GPerPkm: number;
  criteriaGPerPkm: number;
  energyMjPerPkm: number;
  speedKmh: number;
  cabinPm25Ratio: number;
  inhalationRateM3H: number;
}

const MODE_FACTORS: Record<TransitMode, ModeFactors> = {
  SOLO_CAR: {
    co2GPerPkm: 200.0,
    criteriaGPerPkm: 2.25,
    energyMjPerPkm: 0.64,
    speedKmh: 24,
    cabinPm25Ratio: 0.85,
    inhalationRateM3H: 0.6,
  },
  CAB: {
    co2GPerPkm: 200.0,
    criteriaGPerPkm: 2.25,
    energyMjPerPkm: 0.64,
    speedKmh: 24,
    cabinPm25Ratio: 0.85,
    inhalationRateM3H: 0.6,
  },
  TWO_WHEELER: {
    co2GPerPkm: 75.0,
    criteriaGPerPkm: 1.8,
    energyMjPerPkm: 0.3,
    speedKmh: 28,
    cabinPm25Ratio: 1.35,
    inhalationRateM3H: 1.2,
  },
  METRO: {
    co2GPerPkm: 40.0,
    criteriaGPerPkm: 0.85,
    energyMjPerPkm: 0.14,
    speedKmh: 35,
    cabinPm25Ratio: 0.28,
    inhalationRateM3H: 0.6,
  },
  ELECTRIC_BUS: {
    co2GPerPkm: 44.0,
    criteriaGPerPkm: 0.5,
    energyMjPerPkm: 0.15,
    speedKmh: 22,
    cabinPm25Ratio: 0.45,
    inhalationRateM3H: 0.6,
  },
};

/**
 * Estimate in-cabin PM2.5 concentration (µg/m³).
 * Closed-window HVAC recirculation cuts car/cab PM2.5 by 70% (60–80% range).
 */
export function estimateCabinPm25(
  ambientPm25UgM3: number,
  mode: TransitMode,
  carHvacRecirculationOn: boolean
): number {
  const base = Math.max(0, ambientPm25UgM3) * MODE_FACTORS[mode].cabinPm25Ratio;
  if ((mode === "SOLO_CAR" || mode === "CAB") && carHvacRecirculationOn) {
    return Number((base * 0.3).toFixed(2));
  }
  return Number(base.toFixed(2));
}

export function calculateCommuteImpact(
  input: CommuteTripInput
): CommuteImpactResult {
  const distanceKm = Math.max(0, input.distanceKm);
  const current = MODE_FACTORS[input.currentMode];
  const target = MODE_FACTORS[input.targetMode];

  const currentCabinPm25 = estimateCabinPm25(
    input.ambientPm25UgM3,
    input.currentMode,
    input.carHvacRecirculationOn
  );
  const targetCabinPm25 = estimateCabinPm25(
    input.ambientPm25UgM3,
    input.targetMode,
    input.carHvacRecirculationOn
  );

  const tCurrentH = distanceKm / current.speedKmh;
  const tTargetH = distanceKm / target.speedKmh;

  const doseCurrentUg = currentCabinPm25 * current.inhalationRateM3H * tCurrentH;
  const doseTargetUg = targetCabinPm25 * target.inhalationRateM3H * tTargetH;
  const personalPm25AvoidedMg = Number(
    Math.max(0, (doseCurrentUg - doseTargetUg) / 1000).toFixed(2)
  );

  const communityCo2SavedKg = Number(
    (
      (distanceKm * current.co2GPerPkm - distanceKm * target.co2GPerPkm) /
      1000
    ).toFixed(2)
  );
  const communityNoxSavedG = Number(
    (
      distanceKm *
      (current.criteriaGPerPkm - target.criteriaGPerPkm)
    ).toFixed(1)
  );
  const energySavedMj = Number(
    (distanceKm * (current.energyMjPerPkm - target.energyMjPerPkm)).toFixed(2)
  );

  const equivalentTreeDays = Math.max(
    0,
    Math.round((Math.max(0, communityCo2SavedKg) * 1000) / 60)
  );

  let inCabinProtectionScore: CommuteImpactResult["inCabinProtectionScore"] =
    "MODERATE_SHIELD";
  if (
    input.targetMode === "METRO" ||
    ((input.currentMode === "SOLO_CAR" || input.currentMode === "CAB") &&
      input.carHvacRecirculationOn)
  ) {
    inCabinProtectionScore = "MAX_SHIELD";
  } else if (input.currentMode === "TWO_WHEELER") {
    inCabinProtectionScore = "HIGH_EXPOSURE";
  }

  return {
    personalPm25AvoidedMg,
    communityCo2SavedKg,
    communityNoxSavedG,
    energySavedMj,
    equivalentTreeDays,
    inCabinProtectionScore,
  };
}
