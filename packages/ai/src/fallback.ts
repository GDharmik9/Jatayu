import type {
  BaselineMetrics,
  CommunityDigestResponse,
  HouseholdProfile,
  JatayuPlanResponse,
  SmogReport,
  SupportedLanguage,
  TelemetryContext,
} from "@jatayu/types";

export function buildFallbackPlan(
  telemetry: TelemetryContext,
  profile: HouseholdProfile,
  baseline: BaselineMetrics,
  language: SupportedLanguage = "en"
): JatayuPlanResponse {
  const isSevere = telemetry.aqi > 300;
  const shelterInPlaceMode = telemetry.aqi > 400;
  const hasDiabetes = profile.sensitivities.includes("Diabetes / Metabolic");
  const hasVulnerable =
    profile.members.children > 0 ||
    profile.members.seniors > 0 ||
    profile.members.pregnant > 0 ||
    profile.sensitivities.includes("Asthma") ||
    profile.sensitivities.includes("COPD / Bronchitis");

  const isHi = language === "hi";
  const isHinglish = language === "hi-Latn";

  const smogAlertHeadline = isHi
    ? `${telemetry.city} में AQI ${telemetry.aqi} (${telemetry.inversionRisk} इनवर्जन) — ${telemetry.peakSafeWindow} तक बाहरी गतिविधियाँ सीमित रखें।`
    : isHinglish
      ? `${telemetry.city} mein AQI ${telemetry.aqi} (${telemetry.inversionRisk} inversion) — ${telemetry.peakSafeWindow} tak bahar jaane se bachein.`
      : `${telemetry.city} is at AQI ${telemetry.aqi} (${telemetry.inversionRisk} inversion risk) — anchor outdoor tasks to ${telemetry.peakSafeWindow}.`;

  const inversionExplanation = isHi
    ? `बाउंड्री लेयर ${telemetry.boundaryLayerHeightM}m पर है और हवा ${telemetry.windSpeedKmh} km/h है, जिससे PM2.5 ज़मीन के पास फंसा है। दोपहर ${telemetry.peakSafeWindow} में थर्मल लिफ्ट से हवा कुछ साफ होगी।`
    : isHinglish
      ? `Boundary layer ${telemetry.boundaryLayerHeightM}m par hai aur wind ${telemetry.windSpeedKmh} km/h hai, jisse PM2.5 ground level par trap hai. ${telemetry.peakSafeWindow} ke beech cross-ventilation sabse safe rahega.`
      : `A ${telemetry.boundaryLayerHeightM}m boundary layer ceiling with ${telemetry.windSpeedKmh} km/h wind is trapping PM2.5 near breathing height. Thermal lift opens your safest ventilation window during ${telemetry.peakSafeWindow}.`;

  const personaTag = hasVulnerable
    ? "Keep rescue inhalers handy; N95 required outdoors for kids, seniors & asthmatics."
    : "Wear a fitted N95 mask for any roadside commute.";

  return {
    smogAlertHeadline,
    inversionExplanation,
    shelterInPlaceMode,
    dailyRoutine: [
      {
        timeWindow: "06:30 AM - 10:30 AM",
        riskLevel: isSevere ? "AVOID_OUTDOORS" : "CAUTION",
        activityTitle: "Morning Inversion Lock — Keep Windows Sealed",
        actionableAdvice:
          "Delay morning walks and school-run outdoor waiting. Seal main-road door gaps with a rolled damp towel.",
        personaNote: personaTag,
      },
      {
        timeWindow: "10:30 AM - 12:30 PM",
        riskLevel: "CAUTION",
        activityTitle: "Active Cooking & Kitchen Exhaust Control",
        actionableAdvice: `Run exhaust only while cooking on ${profile.cookingFuel}, then close immediately to block outdoor PM2.5.`,
        personaNote:
          profile.purifiersOwned === 0
            ? "Wet-mop hard floors instead of dry sweeping to cut resuspended dust."
            : "Run air purifier in main bedroom on medium.",
      },
      {
        timeWindow: telemetry.peakSafeWindow,
        riskLevel: shelterInPlaceMode ? "CAUTION" : "SAFE",
        activityTitle: "Peak Thermal Lift — Cross-Ventilation Window",
        actionableAdvice: shelterInPlaceMode
          ? "AQI > 400: Keep windows cracked only 5 mins if cooking fumes build up."
          : "Open opposite windows for 20 minutes to flush indoor CO2 while boundary layer peaks.",
        personaNote: "Best window for brief senior/child daylight exposure.",
      },
      {
        timeWindow: "05:30 PM - 10:30 PM",
        riskLevel: "AVOID_OUTDOORS",
        activityTitle: "Evening Rush & Night Inversion Settle",
        actionableAdvice:
          "Close all exterior vents before sunset. Wipe faces and hands with a damp cloth after returning from commute.",
        personaNote: personaTag,
      },
    ],
    iaqHacks: [
      {
        id: "hack-damp-seal",
        hackTitle: "Damp Towel Door & Window Track Seal",
        costTier: "ZERO_COST",
        steps:
          "Roll a damp cotton towel tightly along unsealed sliding balcony doors and main-door bottom gaps during evening inversion.",
        estimatedPm25DropPercent: 24,
      },
      {
        id: "hack-wet-mop",
        hackTitle: "Wet-Mop Protocol (Zero Dry Sweeping)",
        costTier: "ZERO_COST",
        steps:
          "Replace dry broom sweeping with damp mopping twice daily so settled PM2.5 does not resuspend into breathing height.",
        estimatedPm25DropPercent: 32,
      },
      {
        id: "hack-diy-fan",
        hackTitle: "Single-Fan MERV-13 DIY Air Scrubber",
        costTier: "LOW_COST_DIY",
        steps:
          "Tape a MERV-13 filter sheet onto the intake side of an existing pedestal or box fan in the primary sleeping room.",
        estimatedPm25DropPercent: 40,
      },
    ],
    sustainableSwaps: [
      {
        id: "swap-commute",
        currentHabit: `${profile.commuteDistanceKm} km ${profile.primaryCommute} commute`,
        recommendedSwap: "Metro / Electric Bus + Covered Last Mile",
        personalHealthImpact: "-45% Inhaled Roadside PM2.5",
        pm25ReductionPercent: 45,
        communityEmissionImpact: `-${Math.max(0, Number((baseline.dailyCommuteCo2Kg * 0.85).toFixed(2)))} kg CO2 & -${Math.max(0, Number((baseline.dailyCommuteNoxGrams * 0.85).toFixed(2)))}g NOx`,
        co2SavedKg: Math.max(
          0.3,
          Number((baseline.dailyCommuteCo2Kg * 0.85).toFixed(2))
        ),
        noxSavedGrams: Math.max(
          0.2,
          Number((baseline.dailyCommuteNoxGrams * 0.85).toFixed(2))
        ),
        humanAnalogy:
          "Equal to taking 4–5 idling two-wheelers off your neighborhood road.",
      },
      {
        id: "swap-cleaning",
        currentHabit: "Dry broom sweeping indoors",
        recommendedSwap: "Wet mopping with microfiber cloth",
        personalHealthImpact: "-55% Indoor PM2.5 spikes",
        pm25ReductionPercent: 55,
        communityEmissionImpact: "Prevents indoor dust re-circulation",
        co2SavedKg: 0.1,
        noxSavedGrams: 0.05,
        humanAnalogy:
          "Cuts indoor dust load equivalent to keeping windows closed during peak traffic.",
      },
      {
        id: "swap-mask",
        currentHabit: "Unmasked outdoor errands",
        recommendedSwap: "Fitted N95 mask when PM2.5 > 90 µg/m³",
        personalHealthImpact: "-80% Particulate inhalation",
        pm25ReductionPercent: 80,
        communityEmissionImpact: "Zero-waste reusable respirator rotation",
        co2SavedKg: 0.05,
        noxSavedGrams: 0.02,
        humanAnalogy:
          "Reduces passive lung irritation from ~10 cigarettes/day to under 2.",
      },
    ],
    wellnessTips: [
      {
        timing: "Morning",
        title: hasDiabetes
          ? "Unsweetened Tulsi-Ginger Warm Infusion"
          : "Warm Tulsi-Ginger & Turmeric Water",
        action: hasDiabetes
          ? "Sip warm unsweetened tulsi-ginger water (no jaggery/sugar) to soothe airways."
          : "Sip warm tulsi-ginger water with a pinch of turmeric before heading out.",
        safetyNote:
          "Supportive dietary habits alongside prescribed inhalers/medications.",
      },
      {
        timing: "Post-Commute",
        title: "Saline Nasal Rinse + Amla/Citrus",
        action:
          "Flush trapped nasal PM2.5 with isotonic saline and pair with vitamin C-rich amla or orange.",
        safetyNote:
          "Supportive dietary habits alongside prescribed inhalers/medications.",
      },
      {
        timing: "Evening",
        title: "Plain Steam Inhalation",
        action:
          "Inhale plain warm steam for 5 minutes before sleep to clear upper respiratory passages.",
        safetyNote:
          "Supportive dietary habits alongside prescribed inhalers/medications.",
      },
    ],
  };
}

export function buildFallbackCommunityDigest(
  city: string,
  reports: SmogReport[]
): CommunityDigestResponse {
  const count = reports.length;
  const hotspotSeverity: CommunityDigestResponse["hotspotSeverity"] =
    count >= 3 ? "CRITICAL" : count >= 2 ? "ELEVATED" : "MODERATE";
  const areas = Array.from(new Set(reports.map((r) => r.neighborhood))).join(
    ", "
  );

  return {
    aiClusterSummary: `${count} active smog reports clustered across ${areas || city}, primarily involving open burning and dust dispersion.`,
    hotspotSeverity,
    municipalComplaintDraft: `To the Municipal Commissioner & State Pollution Control Board (${city}),\n\nResidents have logged ${count} recurring local pollution incidents in ${areas || city} (${reports.map((r) => r.category.replaceAll("_", " ")).join(", ")}). Requesting immediate inspection, water sprinkling, and enforcement under anti-burning & dust-control bylaws.\n\nRegards,\nJatayu Community Smog Watch`,
    rwaWhatsAppNotice: `🙏 *Neighborhood Clean Air Alert (${city})*: Multiple residents noticed smoke/dust near ${areas || "our sector"}. Kindly request security & maintenance staff to stop open leaf/garbage burning and sprinkle water on construction debris. Thank you!`,
  };
}
