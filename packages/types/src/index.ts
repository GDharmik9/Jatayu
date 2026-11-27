export type SupportedLanguage = "en" | "hi" | "hi-Latn";

export type InversionRisk = "HIGH" | "MODERATE" | "LOW";

export interface TelemetryContext {
  city: string;
  lat: number;
  lon: number;
  timestamp: string;
  aqi: number;
  dominantPollutant: "PM2.5" | "PM10" | "NO2" | "O3";
  pm25: number; // µg/m³
  pm10: number; // µg/m³
  windSpeedKmh: number;
  temperatureC: number;
  boundaryLayerHeightM: number; // < 300m indicates winter temperature inversion
  inversionRisk: InversionRisk;
  peakSafeWindow: string; // e.g., "13:00 - 15:30"
  sourceMode: "LIVE" | "FALLBACK";
}

export interface HouseholdMembers {
  adults: number;
  children: number;
  seniors: number;
  pregnant: number;
}

export type RespiratorySensitivity =
  | "Asthma"
  | "COPD / Bronchitis"
  | "Allergic Rhinitis"
  | "Heart Condition"
  | "Diabetes / Metabolic";

export interface HouseholdProfile {
  members: HouseholdMembers;
  sensitivities: RespiratorySensitivity[];
  dwellingType:
    | "Apartment (Main Road Facing)"
    | "Apartment (Inner Lane/Park)"
    | "Independent House";
  floorLevel?: "Ground–5th" | "6th–15th" | "16th+";
  purifiersOwned: number;
  cookingFuel: "LPG / Piped Gas" | "Electric / Induction" | "Solid Fuel / Biomass";
  ventilationSetup:
    | "Kitchen Chimney/Exhaust"
    | "Window Exhaust Only"
    | "No Mechanical Exhaust";
  primaryCommute:
    | "Solo Car"
    | "Two-Wheeler"
    | "Metro / Bus"
    | "Walk / Cycle"
    | "Work From Home";
  commuteDistanceKm: number;
  budgetTier: "Zero-Cost / DIY Only" | "Low-Cost (< ₹2,000)" | "Flexible";
}

export interface BaselineMetrics {
  dailyCommuteCo2Kg: number;
  dailyCommuteNoxGrams: number;
  dailyCommutePm25Grams: number;
  cigaretteEquivalent: number;
}

export interface RoutineBlock {
  timeWindow: string;
  riskLevel: "SAFE" | "CAUTION" | "AVOID_OUTDOORS";
  activityTitle: string;
  actionableAdvice: string;
  personaNote: string;
}

export interface IaqHack {
  id: string;
  hackTitle: string;
  costTier: "ZERO_COST" | "LOW_COST_DIY" | "UPGRADE";
  steps: string;
  estimatedPm25DropPercent: number;
}

export interface SustainableSwap {
  id: string;
  currentHabit: string;
  recommendedSwap: string;
  personalHealthImpact: string;
  pm25ReductionPercent: number;
  communityEmissionImpact: string;
  co2SavedKg: number;
  noxSavedGrams: number;
  humanAnalogy: string;
}

export interface WellnessTip {
  timing: "Morning" | "Post-Commute" | "Evening";
  title: string;
  action: string;
  safetyNote: string;
}

export interface JatayuPlanResponse {
  smogAlertHeadline: string;
  inversionExplanation: string;
  shelterInPlaceMode: boolean;
  dailyRoutine: RoutineBlock[];
  iaqHacks: IaqHack[];
  sustainableSwaps: SustainableSwap[];
  wellnessTips: WellnessTip[];
}

export interface RoomAuditResponse {
  isValidRoomImage: boolean;
  rejectionReason: string | null;
  roomVulnerabilityScore: number; // 1 (Low risk) to 10 (Severe infiltration/source risk)
  detectedHazards: {
    hazard: string;
    severity: "HIGH" | "MODERATE" | "LOW";
    locationInImage: string;
  }[];
  rankedFixes: {
    rank: number;
    costTier: "ZERO_COST" | "LOW_COST_DIY" | "UPGRADE";
    title: string;
    actionSteps: string;
    estimatedCostInr: number;
  }[];
  estimatedIndoorPm25DropPercent: number;
  plainLanguageSummary: string;
}

export interface WhatIfSimulationResponse {
  scenarioTitle: string;
  optionA: {
    label: string;
    personalExposureDelta: string;
    communityEmissions: string;
  };
  optionB: {
    label: string;
    personalExposureDelta: string;
    communityEmissions: string;
  };
  sameDayOffsetMicroPlan: string[];
  humanAnalogy: string;
}

export interface SmogReport {
  id: string;
  city: string;
  neighborhood: string;
  category:
    | "GARBAGE_BURNING"
    | "CONSTRUCTION_DUST"
    | "TRAFFIC_IDLING"
    | "INDUSTRIAL_SMOKE";
  description: string;
  reportedAt: string;
  upvotes: number;
}

export interface CommunityDigestResponse {
  aiClusterSummary: string;
  hotspotSeverity: "CRITICAL" | "ELEVATED" | "MODERATE";
  municipalComplaintDraft: string;
  rwaWhatsAppNotice: string;
}

export * from "./validators";
