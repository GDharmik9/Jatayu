import { describe, expect, it } from "vitest";
import {
  AUDIT_SYSTEM_INSTRUCTION,
  COMMUNITY_SYSTEM_INSTRUCTION,
  GEMINI_MODEL,
  getAiClient,
  getLanguageDirective,
  PLAN_SYSTEM_INSTRUCTION,
  SIMULATE_SYSTEM_INSTRUCTION,
} from "../index";

describe("@jatayu/ai client & prompt guardrails", () => {
  it("uses gemini-3.5-flash-lite and returns a GoogleGenAI client", () => {
    expect(GEMINI_MODEL).toBe("gemini-3.5-flash-lite");
    const client = getAiClient();
    expect(client).toBeDefined();
    expect(client.models).toBeDefined();
  });

  it("generates trilingual directives while preserving scientific units", () => {
    const en = getLanguageDirective("en");
    const hi = getLanguageDirective("hi");
    const hinglish = getLanguageDirective("hi-Latn");

    expect(en).toContain("English");
    expect(hi).toContain("Hindi (Devanagari script)");
    expect(hi).toContain("PM2.5");
    expect(hinglish).toContain("Hinglish");
    expect(hinglish).toContain("N95");
  });

  it("enforces meteorological grounding and diabetes/jaggery safety in PLAN_SYSTEM_INSTRUCTION", () => {
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("boundaryLayerHeightM");
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("windSpeedKmh");
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("peakSafeWindow");
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("shelterInPlaceMode");
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("Diabetes / Metabolic");
    expect(PLAN_SYSTEM_INSTRUCTION).toContain("jaggery");
    expect(PLAN_SYSTEM_INSTRUCTION).toContain(
      "Supportive dietary habits alongside prescribed inhalers/medications"
    );
  });

  it("enforces non-room image rejection guardrail in AUDIT_SYSTEM_INSTRUCTION", () => {
    expect(AUDIT_SYSTEM_INSTRUCTION).toContain("isValidRoomImage");
    expect(AUDIT_SYSTEM_INSTRUCTION).toContain("rejectionReason");
    expect(AUDIT_SYSTEM_INSTRUCTION).toContain("ZERO_COST");
  });

  it("grounds emission factors and civic escalation in simulate & community prompts", () => {
    expect(SIMULATE_SYSTEM_INSTRUCTION).toContain("170g CO2/km");
    expect(SIMULATE_SYSTEM_INSTRUCTION).toContain("65g CO2/km");
    expect(SIMULATE_SYSTEM_INSTRUCTION).toContain("25g CO2/km");

    expect(COMMUNITY_SYSTEM_INSTRUCTION).toContain("Municipal Commissioner");
    expect(COMMUNITY_SYSTEM_INSTRUCTION).toContain("Resident Welfare Association");
  });
});
