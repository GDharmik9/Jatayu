import { Type } from "@google/genai";
import { describe, expect, it } from "vitest";
import {
  communityDigestSchema,
  jatayuPlanSchema,
  roomAuditSchema,
  whatIfSimulationSchema,
} from "../schemas";

describe("@jatayu/ai structured responseSchemas", () => {
  it("enforces required fields and enums on jatayuPlanSchema", () => {
    expect(jatayuPlanSchema.type).toBe(Type.OBJECT);
    expect(jatayuPlanSchema.required).toEqual([
      "smogAlertHeadline",
      "inversionExplanation",
      "shelterInPlaceMode",
      "dailyRoutine",
      "iaqHacks",
      "sustainableSwaps",
      "wellnessTips",
    ]);

    const routineRiskEnum =
      jatayuPlanSchema.properties?.dailyRoutine?.items?.properties?.riskLevel
        ?.enum;
    expect(routineRiskEnum).toEqual(["SAFE", "CAUTION", "AVOID_OUTDOORS"]);

    const costTierEnum =
      jatayuPlanSchema.properties?.iaqHacks?.items?.properties?.costTier?.enum;
    expect(costTierEnum).toEqual(["ZERO_COST", "LOW_COST_DIY", "UPGRADE"]);

    const timingEnum =
      jatayuPlanSchema.properties?.wellnessTips?.items?.properties?.timing
        ?.enum;
    expect(timingEnum).toEqual(["Morning", "Post-Commute", "Evening"]);
  });

  it("enforces nullable rejectionReason and hazard/fix enums on roomAuditSchema", () => {
    expect(roomAuditSchema.type).toBe(Type.OBJECT);
    expect(roomAuditSchema.required).toContain("isValidRoomImage");
    expect(roomAuditSchema.required).toContain("rejectionReason");
    expect(roomAuditSchema.properties?.rejectionReason?.nullable).toBe(true);

    const hazardSeverityEnum =
      roomAuditSchema.properties?.detectedHazards?.items?.properties?.severity
        ?.enum;
    expect(hazardSeverityEnum).toEqual(["HIGH", "MODERATE", "LOW"]);
  });

  it("enforces A/B comparison structure on whatIfSimulationSchema", () => {
    expect(whatIfSimulationSchema.type).toBe(Type.OBJECT);
    expect(whatIfSimulationSchema.required).toEqual([
      "scenarioTitle",
      "optionA",
      "optionB",
      "sameDayOffsetMicroPlan",
      "humanAnalogy",
    ]);
    expect(whatIfSimulationSchema.properties?.optionA?.required).toEqual([
      "label",
      "personalExposureDelta",
      "communityEmissions",
    ]);
  });

  it("enforces hotspotSeverity enum and drafts on communityDigestSchema", () => {
    expect(communityDigestSchema.type).toBe(Type.OBJECT);
    expect(communityDigestSchema.properties?.hotspotSeverity?.enum).toEqual([
      "CRITICAL",
      "ELEVATED",
      "MODERATE",
    ]);
    expect(communityDigestSchema.required).toEqual([
      "aiClusterSummary",
      "hotspotSeverity",
      "municipalComplaintDraft",
      "rwaWhatsAppNotice",
    ]);
  });
});
