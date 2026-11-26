import { Type, type Schema } from "@google/genai";

export const jatayuPlanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    smogAlertHeadline: {
      type: Type.STRING,
      description: "1-sentence urgent, tailored verdict for this household today.",
    },
    inversionExplanation: {
      type: Type.STRING,
      description:
        "2-sentence plain-language explanation of today's boundary layer height and wind trapping.",
    },
    shelterInPlaceMode: {
      type: Type.BOOLEAN,
      description: "True if AQI > 400 and no safe outdoor window exists.",
    },
    dailyRoutine: {
      type: Type.ARRAY,
      description: "4 to 5 sequential time-blocked windows covering waking hours.",
      items: {
        type: Type.OBJECT,
        properties: {
          timeWindow: { type: Type.STRING, description: "e.g., 06:30 AM - 10:30 AM" },
          riskLevel: {
            type: Type.STRING,
            enum: ["SAFE", "CAUTION", "AVOID_OUTDOORS"],
          },
          activityTitle: { type: Type.STRING },
          actionableAdvice: { type: Type.STRING },
          personaNote: {
            type: Type.STRING,
            description: "Specific note for kids, seniors, or asthmatics in the profile.",
          },
        },
        required: [
          "timeWindow",
          "riskLevel",
          "activityTitle",
          "actionableAdvice",
          "personaNote",
        ],
      },
    },
    iaqHacks: {
      type: Type.ARRAY,
      description: "3 indoor air quality fixes tailored to home setup and budget.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          hackTitle: { type: Type.STRING },
          costTier: {
            type: Type.STRING,
            enum: ["ZERO_COST", "LOW_COST_DIY", "UPGRADE"],
          },
          steps: { type: Type.STRING },
          estimatedPm25DropPercent: { type: Type.NUMBER },
        },
        required: [
          "id",
          "hackTitle",
          "costTier",
          "steps",
          "estimatedPm25DropPercent",
        ],
      },
    },
    sustainableSwaps: {
      type: Type.ARRAY,
      description: "3 high-impact daily habit swaps with quantified personal & community metrics.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          currentHabit: { type: Type.STRING },
          recommendedSwap: { type: Type.STRING },
          personalHealthImpact: { type: Type.STRING },
          pm25ReductionPercent: { type: Type.NUMBER },
          communityEmissionImpact: { type: Type.STRING },
          co2SavedKg: { type: Type.NUMBER },
          noxSavedGrams: { type: Type.NUMBER },
          humanAnalogy: { type: Type.STRING },
        },
        required: [
          "id",
          "currentHabit",
          "recommendedSwap",
          "personalHealthImpact",
          "pm25ReductionPercent",
          "communityEmissionImpact",
          "co2SavedKg",
          "noxSavedGrams",
          "humanAnalogy",
        ],
      },
    },
    wellnessTips: {
      type: Type.ARRAY,
      description: "3 kitchen/respiratory wellness tips safe for the user's medical profile.",
      items: {
        type: Type.OBJECT,
        properties: {
          timing: { type: Type.STRING, enum: ["Morning", "Post-Commute", "Evening"] },
          title: { type: Type.STRING },
          action: { type: Type.STRING },
          safetyNote: { type: Type.STRING },
        },
        required: ["timing", "title", "action", "safetyNote"],
      },
    },
  },
  required: [
    "smogAlertHeadline",
    "inversionExplanation",
    "shelterInPlaceMode",
    "dailyRoutine",
    "iaqHacks",
    "sustainableSwaps",
    "wellnessTips",
  ],
};

export const roomAuditSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    isValidRoomImage: { type: Type.BOOLEAN },
    rejectionReason: { type: Type.STRING, nullable: true },
    roomVulnerabilityScore: { type: Type.NUMBER },
    detectedHazards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          hazard: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ["HIGH", "MODERATE", "LOW"] },
          locationInImage: { type: Type.STRING },
        },
        required: ["hazard", "severity", "locationInImage"],
      },
    },
    rankedFixes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          rank: { type: Type.NUMBER },
          costTier: {
            type: Type.STRING,
            enum: ["ZERO_COST", "LOW_COST_DIY", "UPGRADE"],
          },
          title: { type: Type.STRING },
          actionSteps: { type: Type.STRING },
          estimatedCostInr: { type: Type.NUMBER },
        },
        required: ["rank", "costTier", "title", "actionSteps", "estimatedCostInr"],
      },
    },
    estimatedIndoorPm25DropPercent: { type: Type.NUMBER },
    plainLanguageSummary: { type: Type.STRING },
  },
  required: [
    "isValidRoomImage",
    "rejectionReason",
    "roomVulnerabilityScore",
    "detectedHazards",
    "rankedFixes",
    "estimatedIndoorPm25DropPercent",
    "plainLanguageSummary",
  ],
};

export const whatIfSimulationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    scenarioTitle: { type: Type.STRING },
    optionA: {
      type: Type.OBJECT,
      properties: {
        label: { type: Type.STRING },
        personalExposureDelta: { type: Type.STRING },
        communityEmissions: { type: Type.STRING },
      },
      required: ["label", "personalExposureDelta", "communityEmissions"],
    },
    optionB: {
      type: Type.OBJECT,
      properties: {
        label: { type: Type.STRING },
        personalExposureDelta: { type: Type.STRING },
        communityEmissions: { type: Type.STRING },
      },
      required: ["label", "personalExposureDelta", "communityEmissions"],
    },
    sameDayOffsetMicroPlan: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    humanAnalogy: { type: Type.STRING },
  },
  required: [
    "scenarioTitle",
    "optionA",
    "optionB",
    "sameDayOffsetMicroPlan",
    "humanAnalogy",
  ],
};

export const communityDigestSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    aiClusterSummary: { type: Type.STRING },
    hotspotSeverity: { type: Type.STRING, enum: ["CRITICAL", "ELEVATED", "MODERATE"] },
    municipalComplaintDraft: { type: Type.STRING },
    rwaWhatsAppNotice: { type: Type.STRING },
  },
  required: [
    "aiClusterSummary",
    "hotspotSeverity",
    "municipalComplaintDraft",
    "rwaWhatsAppNotice",
  ],
};
