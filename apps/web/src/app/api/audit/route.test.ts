import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitStore } from "@/lib/apiGuard";
import { POST } from "./route";

const mockAudit = {
  isValidRoomImage: true,
  rejectionReason: null,
  roomVulnerabilityScore: 8,
  detectedHazards: [
    {
      hazard: "Unsealed balcony track",
      severity: "HIGH",
      locationInImage: "Bottom left",
    },
  ],
  rankedFixes: [
    {
      rank: 1,
      costTier: "ZERO_COST",
      title: "Damp Towel Seal",
      actionSteps: "Place damp towel along track.",
      estimatedCostInr: 0,
    },
  ],
  estimatedIndoorPm25DropPercent: 36,
  plainLanguageSummary: "Seal balcony door track.",
};

vi.mock("@jatayu/ai", () => ({
  GEMINI_MODEL: "gemini-2.5-flash",
  AUDIT_SYSTEM_INSTRUCTION: "Audit system",
  getLanguageDirective: vi.fn(() => "Respond in English."),
  roomAuditSchema: {},
  getAiClient: () => ({
    models: {
      generateContent: vi.fn(async () => ({
        text: JSON.stringify(mockAudit),
      })),
    },
  }),
}));

describe("POST /api/audit", () => {
  beforeEach(() => {
    resetRateLimitStore();
    process.env.JATAYU_API_KEY = "test-api-key";
  });

  it("returns 400 when no image file is provided", async () => {
    const formData = new FormData();
    formData.append("roomNote", "Living room");

    const req = new Request("http://localhost/api/audit", {
      method: "POST",
      headers: { "x-api-key": "test-api-key" },
      body: formData,
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("No image uploaded.");
  });

  it("returns structured RoomAuditResponse when valid image is uploaded", async () => {
    const formData = new FormData();
    const blob = new Blob([new Uint8Array([137, 80, 78, 71])], {
      type: "image/jpeg",
    });
    const file = new File([blob], "room.jpg", { type: "image/jpeg" });
    formData.append("image", file);
    formData.append("roomNote", "Kids bedroom");

    const req = new Request("http://localhost/api/audit", {
      method: "POST",
      headers: { "x-api-key": "test-api-key" },
      body: formData,
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.isValidRoomImage).toBe(true);
    expect(json.estimatedIndoorPm25DropPercent).toBe(36);
  });
});
