import { NextResponse } from "next/server";
import {
  getAiClient,
  GEMINI_MODEL,
  getLanguageDirective,
  SIMULATE_SYSTEM_INSTRUCTION,
  whatIfSimulationSchema,
} from "@jatayu/ai";
import type { SupportedLanguage } from "@jatayu/types";
import { withApiGuard } from "@/lib/apiGuard";

export async function POST(req: Request) {
  return withApiGuard(
    req,
    async (guardedReq) => {
      try {
        const { message, telemetry, profile, preferredLanguage = "en" } =
          await guardedReq.json();

        const prompt = `
${getLanguageDirective(preferredLanguage as SupportedLanguage)}
USER SCENARIO: "${message}"
OUTDOOR TELEMETRY: ${JSON.stringify(telemetry)}
HOUSEHOLD PROFILE: ${JSON.stringify(profile)}

Compare Option A (user's proposed action) vs Option B (lower-exposure, lower-emission alternative) and provide same-day offset steps.
`;

        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            systemInstruction: SIMULATE_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: whatIfSimulationSchema,
            temperature: 0.3,
          },
        });

        return NextResponse.json(JSON.parse(response.text || "{}"));
      } catch (error) {
        console.error("Jatayu /api/simulate error:", error);
        return NextResponse.json(
          { error: "Simulation failed." },
          { status: 500 }
        );
      }
    },
    { maxRequests: 20, windowMs: 60_000, maxBodyBytes: 32 * 1024 }
  );
}
