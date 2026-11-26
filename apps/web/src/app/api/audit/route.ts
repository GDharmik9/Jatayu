import { NextResponse } from "next/server";
import {
  getAiClient,
  AUDIT_SYSTEM_INSTRUCTION,
  GEMINI_MODEL,
  getLanguageDirective,
  roomAuditSchema,
} from "@jatayu/ai";
import type { SupportedLanguage } from "@jatayu/types";
import { withApiGuard } from "@/lib/apiGuard";

export async function POST(req: Request) {
  return withApiGuard(
    req,
    async (guardedReq) => {
      try {
        const formData = await guardedReq.formData();
        const file = formData.get("image") as File | null;
        const roomNote = (formData.get("roomNote") as string) || "Living space";
        const telemetryRaw = (formData.get("telemetry") as string) || "{}";
        const profileRaw = (formData.get("profile") as string) || "{}";
        const preferredLanguage =
          (formData.get("preferredLanguage") as SupportedLanguage) || "en";

        if (!file) {
          return NextResponse.json(
            { error: "No image uploaded." },
            { status: 400 }
          );
        }

        const bytes = await file.arrayBuffer();
        const base64Data = Buffer.from(bytes).toString("base64");

        const prompt = `
${getLanguageDirective(preferredLanguage)}
Room Context Note: ${roomNote}
Outdoor Telemetry: ${telemetryRaw}
Household Profile: ${profileRaw}

Inspect this indoor image for smog infiltration gaps and indoor PM2.5 sources, and provide 3 budget-ranked fixes.
`;

        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: [
            {
              inlineData: {
                mimeType: file.type || "image/jpeg",
                data: base64Data,
              },
            },
            prompt,
          ],
          config: {
            systemInstruction: AUDIT_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: roomAuditSchema,
            temperature: 0.25,
          },
        });

        return NextResponse.json(JSON.parse(response.text || "{}"));
      } catch (error) {
        console.error("Jatayu /api/audit error:", error);
        return NextResponse.json(
          { error: "Failed to audit room image." },
          { status: 500 }
        );
      }
    },
    { maxRequests: 6, windowMs: 60_000, maxBodyBytes: 5 * 1024 * 1024 }
  );
}
