import { NextResponse } from "next/server";
import {
  buildFallbackPlan,
  getAiClient,
  GEMINI_MODEL,
  getLanguageDirective,
  jatayuPlanSchema,
  PLAN_SYSTEM_INSTRUCTION,
} from "@jatayu/ai";
import { getTelemetryContext, computeBaselineMetrics } from "@jatayu/physics";
import type { HouseholdProfile, SupportedLanguage } from "@jatayu/types";
import { withApiGuard } from "@/lib/apiGuard";

export async function POST(req: Request) {
  return withApiGuard(
    req,
    async (guardedReq) => {
      try {
        const body = await guardedReq.json();
        const city: string = body.city || "New Delhi";
        const profile: HouseholdProfile = body.profile;
        const preferredLanguage: SupportedLanguage =
          body.preferredLanguage || "en";

        const telemetry = await getTelemetryContext(city, body.lat, body.lon);
        const baselineMetrics = computeBaselineMetrics(telemetry.pm25, profile);

        if (!process.env.GEMINI_API_KEY) {
          return NextResponse.json({
            telemetry,
            baselineMetrics,
            plan: buildFallbackPlan(
              telemetry,
              profile,
              baselineMetrics,
              preferredLanguage
            ),
            planSource: "FALLBACK",
          });
        }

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

        try {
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
          return NextResponse.json({
            telemetry,
            baselineMetrics,
            plan,
            planSource: "AI",
          });
        } catch (aiError) {
          console.warn(
            "Jatayu /api/plan Gemini fallback activated:",
            aiError instanceof Error ? aiError.message : aiError
          );
          return NextResponse.json({
            telemetry,
            baselineMetrics,
            plan: buildFallbackPlan(
              telemetry,
              profile,
              baselineMetrics,
              preferredLanguage
            ),
            planSource: "FALLBACK",
          });
        }
      } catch (error) {
        console.error("Jatayu /api/plan error:", error);
        return NextResponse.json(
          { error: "Unable to generate atmospheric plan." },
          { status: 500 }
        );
      }
    },
    { maxRequests: 20, windowMs: 60_000, maxBodyBytes: 32 * 1024 }
  );
}
