import type {
  BaselineMetrics,
  CommunityDigestResponse,
  HouseholdProfile,
  InversionRisk,
  JatayuPlanResponse,
  RespiratorySensitivity,
  RoomAuditResponse,
  SmogReport,
  SupportedLanguage,
  TelemetryContext,
  WhatIfSimulationResponse,
} from "./index";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isFiniteNumber = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

const isNonEmptyString = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0;

const SUPPORTED_LANGUAGES: readonly SupportedLanguage[] = ["en", "hi", "hi-Latn"];
const INVERSION_RISKS: readonly InversionRisk[] = ["HIGH", "MODERATE", "LOW"];
const DOMINANT_POLLUTANTS = ["PM2.5", "PM10", "NO2", "O3"] as const;
const SENSITIVITIES: readonly RespiratorySensitivity[] = [
  "Asthma",
  "COPD / Bronchitis",
  "Allergic Rhinitis",
  "Heart Condition",
  "Diabetes / Metabolic",
];

export function isSupportedLanguage(v: unknown): v is SupportedLanguage {
  return typeof v === "string" && (SUPPORTED_LANGUAGES as readonly string[]).includes(v);
}

export function isTelemetryContext(v: unknown): v is TelemetryContext {
  if (!isRecord(v)) return false;
  return (
    isNonEmptyString(v.city) &&
    isFiniteNumber(v.lat) &&
    isFiniteNumber(v.lon) &&
    isNonEmptyString(v.timestamp) &&
    isFiniteNumber(v.aqi) &&
    typeof v.dominantPollutant === "string" &&
    (DOMINANT_POLLUTANTS as readonly string[]).includes(v.dominantPollutant) &&
    isFiniteNumber(v.pm25) &&
    isFiniteNumber(v.pm10) &&
    isFiniteNumber(v.windSpeedKmh) &&
    isFiniteNumber(v.temperatureC) &&
    isFiniteNumber(v.boundaryLayerHeightM) &&
    typeof v.inversionRisk === "string" &&
    (INVERSION_RISKS as readonly string[]).includes(v.inversionRisk) &&
    isNonEmptyString(v.peakSafeWindow) &&
    (v.sourceMode === "LIVE" || v.sourceMode === "FALLBACK")
  );
}

export function isHouseholdProfile(v: unknown): v is HouseholdProfile {
  if (!isRecord(v) || !isRecord(v.members)) return false;
  const m = v.members;
  const validMembers =
    isFiniteNumber(m.adults) &&
    m.adults >= 0 &&
    isFiniteNumber(m.children) &&
    m.children >= 0 &&
    isFiniteNumber(m.seniors) &&
    m.seniors >= 0 &&
    isFiniteNumber(m.pregnant) &&
    m.pregnant >= 0;

  if (!validMembers) return false;
  if (!Array.isArray(v.sensitivities)) return false;
  const validSensitivities = v.sensitivities.every(
    (s) => typeof s === "string" && (SENSITIVITIES as readonly string[]).includes(s)
  );
  if (!validSensitivities) return false;

  return (
    (v.dwellingType === "Apartment (Main Road Facing)" ||
      v.dwellingType === "Apartment (Inner Lane/Park)" ||
      v.dwellingType === "Independent House") &&
    isFiniteNumber(v.purifiersOwned) &&
    v.purifiersOwned >= 0 &&
    (v.cookingFuel === "LPG / Piped Gas" ||
      v.cookingFuel === "Electric / Induction" ||
      v.cookingFuel === "Solid Fuel / Biomass") &&
    (v.ventilationSetup === "Kitchen Chimney/Exhaust" ||
      v.ventilationSetup === "Window Exhaust Only" ||
      v.ventilationSetup === "No Mechanical Exhaust") &&
    (v.primaryCommute === "Solo Car" ||
      v.primaryCommute === "Two-Wheeler" ||
      v.primaryCommute === "Metro / Bus" ||
      v.primaryCommute === "Walk / Cycle" ||
      v.primaryCommute === "Work From Home") &&
    isFiniteNumber(v.commuteDistanceKm) &&
    v.commuteDistanceKm >= 0 &&
    (v.budgetTier === "Zero-Cost / DIY Only" ||
      v.budgetTier === "Low-Cost (< ₹2,000)" ||
      v.budgetTier === "Flexible")
  );
}

export function isValidTelemetryContext(v: unknown): v is TelemetryContext {
  return isTelemetryContext(v);
}

export function isValidHouseholdProfile(v: unknown): v is HouseholdProfile {
  return isHouseholdProfile(v);
}

export function isBaselineMetrics(v: unknown): v is BaselineMetrics {
  if (!isRecord(v)) return false;
  return (
    isFiniteNumber(v.dailyCommuteCo2Kg) &&
    v.dailyCommuteCo2Kg >= 0 &&
    isFiniteNumber(v.dailyCommuteNoxGrams) &&
    v.dailyCommuteNoxGrams >= 0 &&
    isFiniteNumber(v.dailyCommutePm25Grams) &&
    v.dailyCommutePm25Grams >= 0 &&
    isFiniteNumber(v.cigaretteEquivalent) &&
    v.cigaretteEquivalent >= 0
  );
}

export function isJatayuPlanResponse(v: unknown): v is JatayuPlanResponse {
  if (!isRecord(v)) return false;
  return (
    typeof v.smogAlertHeadline === "string" &&
    typeof v.inversionExplanation === "string" &&
    typeof v.shelterInPlaceMode === "boolean" &&
    Array.isArray(v.dailyRoutine) &&
    Array.isArray(v.iaqHacks) &&
    Array.isArray(v.sustainableSwaps) &&
    Array.isArray(v.wellnessTips)
  );
}

export function isRoomAuditResponse(v: unknown): v is RoomAuditResponse {
  if (!isRecord(v)) return false;
  return (
    typeof v.isValidRoomImage === "boolean" &&
    (v.rejectionReason === null || typeof v.rejectionReason === "string") &&
    isFiniteNumber(v.roomVulnerabilityScore) &&
    Array.isArray(v.detectedHazards) &&
    Array.isArray(v.rankedFixes) &&
    isFiniteNumber(v.estimatedIndoorPm25DropPercent) &&
    typeof v.plainLanguageSummary === "string"
  );
}

export function isWhatIfSimulationResponse(
  v: unknown
): v is WhatIfSimulationResponse {
  if (!isRecord(v) || !isRecord(v.optionA) || !isRecord(v.optionB)) return false;
  return (
    typeof v.scenarioTitle === "string" &&
    typeof v.optionA.label === "string" &&
    typeof v.optionA.personalExposureDelta === "string" &&
    typeof v.optionA.communityEmissions === "string" &&
    typeof v.optionB.label === "string" &&
    typeof v.optionB.personalExposureDelta === "string" &&
    typeof v.optionB.communityEmissions === "string" &&
    Array.isArray(v.sameDayOffsetMicroPlan) &&
    typeof v.humanAnalogy === "string"
  );
}

export function isSmogReport(v: unknown): v is SmogReport {
  if (!isRecord(v)) return false;
  return (
    isNonEmptyString(v.id) &&
    isNonEmptyString(v.city) &&
    isNonEmptyString(v.neighborhood) &&
    (v.category === "GARBAGE_BURNING" ||
      v.category === "CONSTRUCTION_DUST" ||
      v.category === "TRAFFIC_IDLING" ||
      v.category === "INDUSTRIAL_SMOKE") &&
    typeof v.description === "string" &&
    typeof v.reportedAt === "string" &&
    isFiniteNumber(v.upvotes)
  );
}

export function isCommunityDigestResponse(
  v: unknown
): v is CommunityDigestResponse {
  if (!isRecord(v)) return false;
  return (
    typeof v.aiClusterSummary === "string" &&
    (v.hotspotSeverity === "CRITICAL" ||
      v.hotspotSeverity === "ELEVATED" ||
      v.hotspotSeverity === "MODERATE") &&
    typeof v.municipalComplaintDraft === "string" &&
    typeof v.rwaWhatsAppNotice === "string"
  );
}
