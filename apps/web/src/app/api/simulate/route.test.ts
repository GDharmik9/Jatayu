import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitStore } from "@/lib/apiGuard";
import { POST } from "./route";

const mockSim = {
  scenarioTitle: "14 km Car vs Metro",
  optionA: {
    label: "Solo Car",
    personalExposureDelta: "+35%",
    communityEmissions: "4.76 kg CO2",
  },
  optionB: {
    label: "Metro",
    personalExposureDelta: "-45%",
    communityEmissions: "0.70 kg CO2",
  },
  sameDayOffsetMicroPlan: ["Use internal AC recirculation."],
  humanAnalogy: "Saves 5 scooters worth of exhaust.",
};

vi.mock("@jatayu/ai", () => ({
  GEMINI_MODEL: "gemini-2.5-flash",
  SIMULATE_SYSTEM_INSTRUCTION: "Simulate system",
  getLanguageDirective: vi.fn(() => "Respond in English."),
  whatIfSimulationSchema: {},
  getAiClient: () => ({
    models: {
      generateContent: vi.fn(async () => ({
        text: JSON.stringify(mockSim),
      })),
    },
  }),
}));

describe("POST /api/simulate", () => {
  beforeEach(() => {
    resetRateLimitStore();
    process.env.JATAYU_API_KEY = "test-api-key";
  });

  it("returns structured A/B simulation comparison", async () => {
    const req = new Request("http://localhost/api/simulate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "test-api-key",
      },
      body: JSON.stringify({
        message: "Compare driving 14 km vs Metro",
        telemetry: { city: "New Delhi", aqi: 382 },
        profile: { primaryCommute: "Solo Car" },
        preferredLanguage: "en",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.scenarioTitle).toBe("14 km Car vs Metro");
    expect(json.optionB.label).toBe("Metro");
  });
});
