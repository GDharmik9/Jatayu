/**
 * @deprecated Superseded by hardened implementation on 2026-11-26.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
import { NextResponse } from "next/server";
import {
  getAiClient,
  GEMINI_MODEL,
  getLanguageDirective,
  jatayuPlanSchema,
  PLAN_SYSTEM_INSTRUCTION,
} from "@jatayu/ai";
import { getTelemetryContext, computeBaselineMetrics } from "@jatayu/physics";
import type { HouseholdProfile, SupportedLanguage } from "@jatayu/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const city: string = body.city || "New Delhi";
    const profile: HouseholdProfile = body.profile;
    const preferredLanguage: SupportedLanguage = body.preferredLanguage || "en";

    const telemetry = await getTelemetryContext(city, body.lat, body.lon);
    const baselineMetrics = computeBaselineMetrics(telemetry.pm25, profile);

    const prompt = `
${getLanguageDirective(preferredLanguage)}

LIVE ATMOSPHERIC TELEMETRY:
${JSON.stringify(telemetry, null, 2)}

HOUSEHOLD PROFILE:
${JSON.stringify(profile, null, 2)}

PRE-COMPUTED BASELINE METRICS (USE THESE EXACT NUMBERS):
${JSON.stringify(baselineMetrics, null, 2)}

Generate today's personalized Jatayu safe routine, indoor air hacks, quantified sustainable swaps, and kitchen lung-shield wellness tips.
`;

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: PLAN_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: jatayuPlanSchema,
        temperature: 0.3,
      },
    });

    const plan = JSON.parse(response.text || "{}");
    return NextResponse.json({ telemetry, baselineMetrics, plan });
  } catch (error) {
    console.error("Jatayu /api/plan error:", error);
    return NextResponse.json(
      { error: "Unable to generate atmospheric plan." },
      { status: 500 }
    );
  }
}

