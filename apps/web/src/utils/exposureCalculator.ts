export type ActivityIntensity =
  | "SLEEP"
  | "SEDENTARY_INDOOR"
  | "ACTIVE_TRANSIT"
  | "VIGOROUS_OUTDOOR";

export interface MicroenvironmentExposure {
  name: "Bedroom" | "Living/Kitchen" | "Commute" | "Office/School" | "Outdoor";
  hours: number;
  estimatedPm25: number; // µg/m³
  intensity: ActivityIntensity;
}

export interface HouseholdVulnerabilityProfile {
  hasToddlerOrInfant: boolean;
  hasSenior: boolean;
  hasAsthmaOrCopd: boolean;
  hasGasStove: boolean;
  hasPurifier: boolean;
}

export interface PersonalLungLoadResult {
  totalInhaledDoseUg: number;
  cigaretteEquivalent: number;
  who24hExceedanceRatio: number; // Total Dose / (15 µg/m³ * 24h * 0.6 m³/h baseline)
  clinicalRiskTier: "LOW" | "MODERATE" | "ELEVATED" | "HAZARDOUS";
  demographicAlerts: string[];
  topDoseContributor: string;
}

export const INHALATION_RATE_M3_H: Record<ActivityIntensity, number> = {
  SLEEP: 0.45,
  SEDENTARY_INDOOR: 0.6,
  ACTIVE_TRANSIT: 1.2,
  VIGOROUS_OUTDOOR: 2.1,
};

const WHO_24H_CLEAN_DOSE_UG = 15 * 24 * 0.6; // 216 µg
const PEDIATRIC_ALVEOLAR_MULTIPLIER = 2.2;

/**
 * Compute microenvironmental inhaled PM2.5 dose, Berkeley Earth cigarette equivalence,
 * WHO 2021 24h exceedance ratio, and demographic clinical alerts.
 */
export function calculatePersonalLungLoad(
  profile: HouseholdVulnerabilityProfile,
  environments: MicroenvironmentExposure[]
): PersonalLungLoadResult {
  let rawDoseUg = 0;
  let weightedPm25Hours = 0;
  let totalHours = 0;
  let maxEnvDose = -1;
  let topDoseContributor = environments[0]?.name ?? "Bedroom";
  let peakPm25 = 0;

  for (const env of environments) {
    const hours = Math.max(0, env.hours);
    const pm25 = Math.max(0, env.estimatedPm25);
    const ir = INHALATION_RATE_M3_H[env.intensity];
    const dose = pm25 * hours * ir;

    rawDoseUg += dose;
    weightedPm25Hours += pm25 * hours;
    totalHours += hours;

    if (pm25 > peakPm25) peakPm25 = pm25;
    if (dose > maxEnvDose) {
      maxEnvDose = dose;
      topDoseContributor = env.name;
    }
  }

  const totalInhaledDoseUg = Number(
    (
      rawDoseUg *
      (profile.hasToddlerOrInfant ? PEDIATRIC_ALVEOLAR_MULTIPLIER : 1)
    ).toFixed(1)
  );

  const meanPm25 = totalHours > 0 ? weightedPm25Hours / totalHours : 0;
  const cigaretteEquivalent = Number(
    ((meanPm25 / 22) * (totalHours / 24)).toFixed(1)
  );

  const who24hExceedanceRatio = Number(
    (totalInhaledDoseUg / WHO_24H_CLEAN_DOSE_UG).toFixed(1)
  );

  let clinicalRiskTier: PersonalLungLoadResult["clinicalRiskTier"] = "LOW";
  if (cigaretteEquivalent >= 8 || who24hExceedanceRatio >= 10) {
    clinicalRiskTier = "HAZARDOUS";
  } else if (cigaretteEquivalent >= 4 || who24hExceedanceRatio >= 5) {
    clinicalRiskTier = "ELEVATED";
  } else if (cigaretteEquivalent >= 1.5 || who24hExceedanceRatio >= 2) {
    clinicalRiskTier = "MODERATE";
  }

  const demographicAlerts: string[] = [];
  if (profile.hasAsthmaOrCopd && peakPm25 > 100) {
    demographicAlerts.push(
      "⚠️ Bronchospasm Risk Elevated: Ambient PM2.5 exceeds 100 µg/m³. Ensure rescue inhalers are accessible and limit exertion."
    );
  }
  if (profile.hasToddlerOrInfant) {
    demographicAlerts.push(
      "Pediatric Susceptibility (2.2× alveolar dose/kg): Infants & children face elevated ALRI and airway inflammation risk."
    );
  }
  if (profile.hasSenior) {
    demographicAlerts.push(
      "Elderly / Senior Advisory (90% indoor residence factor): Elevated COPD and cardiopulmonary exacerbation risk."
    );
  }
  if (profile.hasGasStove) {
    demographicAlerts.push(
      "Gas Stove NO2 Co-Exposure: Unvented LPG/PNG cooking can exceed the 20 ppb NO2 asthma threshold."
    );
  }

  return {
    totalInhaledDoseUg,
    cigaretteEquivalent,
    who24hExceedanceRatio,
    clinicalRiskTier,
    demographicAlerts,
    topDoseContributor,
  };
}
