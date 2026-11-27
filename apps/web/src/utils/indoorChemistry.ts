export type CooktopType = "GAS" | "INDUCTION";

export type HoodType =
  | "DUCTED_EXTERNAL"
  | "RECIRCULATING_CARBON"
  | "WALL_EXHAUST"
  | "NONE";

export interface CookingHabits {
  preExhaust: boolean;
  rearBurner: boolean;
  bedroomDoorsClosed: boolean;
  postCookFlush: boolean;
}

export interface KitchenShieldState {
  cooktop: CooktopType;
  hoodType: HoodType;
  filterDays: number;
  hasAsthma: boolean;
  hasInfants: boolean;
  habits: CookingHabits;
}

export interface KitchenShieldImpact {
  pm25ReductionPct: number;
  no2ReductionPct: number;
  bedroomMigrationReductionPct: number;
  effectiveCarbonNo2CapturePct: number;
  filterExhausted: boolean;
  clinicalRiskFlag: boolean;
  clinicalAdvisory: string;
}

/**
 * Activated carbon filter NO2 capture cliff model:
 * Fresh carbon captures ~60% NO2; by Day 19 it saturates to <= 19.5% (floor 18%).
 */
export function effectiveNo2Capture(days: number): number {
  const clampedDays = Math.max(0, days);
  return Math.max(0.18, 0.6 - 0.42 * Math.min(1.0, clampedDays / 19.0));
}

export function calculateKitchenShieldImpact(
  state: KitchenShieldState
): KitchenShieldImpact {
  const effectiveCarbonCapture = effectiveNo2Capture(state.filterDays);
  const filterExhausted =
    state.hoodType === "RECIRCULATING_CARBON" && state.filterDays >= 19;

  let no2Base = 0;
  let pm25Base = 0;

  if (state.hoodType === "DUCTED_EXTERNAL") {
    no2Base = 30.8;
    pm25Base = 21.4;
  } else if (state.hoodType === "RECIRCULATING_CARBON") {
    no2Base = Number((effectiveCarbonCapture * 100).toFixed(1));
    pm25Base = filterExhausted ? 12.0 : 29.5;
  } else if (state.hoodType === "WALL_EXHAUST") {
    no2Base = 18.0;
    pm25Base = 14.0;
  }

  const hasExhaust = state.hoodType !== "NONE";
  const rearBurnerBoostNo2 = hasExhaust && state.habits.rearBurner ? 12.0 : 0;
  const rearBurnerBoostPm25 = hasExhaust && state.habits.rearBurner ? 10.0 : 0;
  const timingBoostNo2 = hasExhaust
    ? (state.habits.preExhaust ? 4.0 : 0) +
      (state.habits.postCookFlush ? 5.0 : 0)
    : 0;
  const timingBoostPm25 = hasExhaust
    ? (state.habits.preExhaust ? 3.5 : 0) +
      (state.habits.postCookFlush ? 4.5 : 0)
    : 0;

  const inductionNo2Bonus = state.cooktop === "INDUCTION" ? 51.0 : 0;
  const inductionPm25Bonus = state.cooktop === "INDUCTION" ? 25.0 : 0;

  const no2ReductionPct = Number(
    Math.min(
      95,
      Math.max(
        state.cooktop === "INDUCTION" ? 51.0 : 0,
        inductionNo2Bonus + no2Base + rearBurnerBoostNo2 + timingBoostNo2
      )
    ).toFixed(1)
  );

  const pm25ReductionPct = Number(
    Math.min(
      90,
      inductionPm25Bonus + pm25Base + rearBurnerBoostPm25 + timingBoostPm25
    ).toFixed(1)
  );

  const bedroomMigrationReductionPct = state.habits.bedroomDoorsClosed ? 78 : 0;

  const clinicalRiskFlag =
    (state.hasAsthma || state.hasInfants) &&
    state.cooktop === "GAS" &&
    state.hoodType !== "DUCTED_EXTERNAL";

  let clinicalAdvisory =
    "Kitchen emission controls are well aligned for respiratory safety.";
  if (clinicalRiskFlag && filterExhausted) {
    clinicalAdvisory =
      "High NO2 alert for asthma/infant households: gas combustion with a saturated carbon filter leaves >80% NO2 uncaptured. Replace carbon media, cook on rear burners, or switch to an induction plate.";
  } else if (clinicalRiskFlag) {
    clinicalAdvisory =
      "Elevated NO2 exposure risk for asthma/infant households: unvented or non-ducted gas cooking spikes NO2 >1,000 ppb. Use rear burners, close bedroom doors (-78% spread), or adopt induction (-51% NO2).";
  } else if (filterExhausted) {
    clinicalAdvisory =
      "Recirculating carbon filter is saturated (Day 19+ cliff). Replace the filter cartridge and keep a window cracked post-cooking.";
  }

  return {
    pm25ReductionPct,
    no2ReductionPct,
    bedroomMigrationReductionPct,
    effectiveCarbonNo2CapturePct: Number((effectiveCarbonCapture * 100).toFixed(1)),
    filterExhausted,
    clinicalRiskFlag,
    clinicalAdvisory,
  };
}
