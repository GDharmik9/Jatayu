import { Type } from "@google/genai";
import { describe, expect, it } from "vitest";
import {
  ai,
  AUDIT_SYSTEM_INSTRUCTION,
  COMMUNITY_SYSTEM_INSTRUCTION,
  communityDigestSchema,
  createGeminiClient,
  GEMINI_MODEL,
  getLanguageDirective,
  jatayuPlanSchema,
  PLAN_SYSTEM_INSTRUCTION,
  roomAuditSchema,
  SIMULATE_SYSTEM_INSTRUCTION,
  whatIfSimulationSchema,
} from "../index";

describe("@jatayu/ai (ai.test.ts)", () => {
  it("exports createGeminiClient, singleton ai, and GEMINI_MODEL = gemini-3.5-flash-lite", () => {
    expect(GEMINI_MODEL).toBe("gemini-3.5-flash-lite");
    expect(ai).toBeDefined();
    const customClient = createGeminiClient("test-key");
    expect(customClient.models).toBeDefined();
  });

  it("verifies schema structure integrity (required fields and enums) on all 4 schemas", () => {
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
    expect(
      jatayuPlanSchema.properties?.dailyRoutine?.items?.properties?.riskLevel
        ?.enum
    ).toEqual(["SAFE", "CAUTION", "AVOID_OUTDOORS"]);

    expect(roomAuditSchema.type).toBe(Type.OBJECT);
    expect(roomAuditSchema.required).toContain("isValidRoomImage");
    expect(roomAuditSchema.properties?.rankedFixes?.items?.properties?.costTier?.enum).toEqual([
      "ZERO_COST",
      "LOW_COST_DIY",
      "UPGRADE",
    ]);

    expect(whatIfSimulationSchema.type).toBe(Type.OBJECT);
    expect(whatIfSimulationSchema.required).toEqual([
      "scenarioTitle",
      "optionA",
      "optionB",
      "sameDayOffsetMicroPlan",
      "humanAnalogy",
    ]);

    expect(communityDigestSchema.type).toBe(Type.OBJECT);
    expect(communityDigestSchema.properties?.hotspotSeverity?.enum).toEqual([
      "CRITICAL",
      "ELEVATED",
      "MODERATE",
    ]);
  });

  it("returns trilingual directives for en, hi, and hi-Latn while preserving scientific tokens", () => {
    expect(getLanguageDirective("en")).toContain("English");

    const hi = getLanguageDirective("hi");
    expect(hi).toContain("Devanagari");
    expect(hi).toContain("AQI");
    expect(hi).toContain("PM2.5");
    expect(hi).toContain("N95");

    const hiLatn = getLanguageDirective("hi-Latn");
    expect(hiLatn).toContain("Hinglish");
    expect(hiLatn).toContain("CO2");
    expect(hiLatn).toContain("NOx");
  });

  it("enforces prompt guardrails for BLH < 300, diabetes/jaggery safety, and non-room image rejection", () => {
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("boundaryLayerHeightM < 300");
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("peakSafeWindow");
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("Diabetes / Metabolic");
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("jaggery");

    expect(AUDIT_SYSTEM_INSTRUCTION).toContain("isValidRoomImage");
    expect(AUDIT_SYSTEM_INSTRUCTION).toContain("ZERO_COST");

    expect(SIMULATE_SYSTEM_INSTRUCTION).toContain("170g CO2/km");
    expect(COMMUNITY_SYSTEM_INSTRUCTION).toContain("Municipal Commissioner");
    expect(COMMUNITY_SYSTEM_INSTRUCTION).toContain("RWA");
  });
});
