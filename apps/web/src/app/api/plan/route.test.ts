import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitStore } from "@/lib/apiGuard";
import { POST } from "./route";

const mockTelemetry = {
  city: "New Delhi",
  lat: 28.6139,
  lon: 77.209,
  timestamp: "2026-11-26T08:00:00Z",
  aqi: 382,
  dominantPollutant: "PM2.5" as const,
  pm25: 234,
  pm10: 345,
  windSpeedKmh: 3.4,
  temperatureC: 13.5,
  boundaryLayerHeightM: 185,
  inversionRisk: "HIGH" as const,
  peakSafeWindow: "13:00 - 15:30",
  sourceMode: "LIVE" as const,
};

const mockPlan = {
  smogAlertHeadline: "Severe winter inversion in New Delhi.",
  inversionExplanation: "BLH 185m traps exhaust.",
  shelterInPlaceMode: false,
  dailyRoutine: [],
  iaqHacks: [],
  sustainableSwaps: [],
  wellnessTips: [],
};

vi.mock("@jatayu/physics", () => ({
  getTelemetryContext: vi.fn(async () => mockTelemetry),
  computeBaselineMetrics: vi.fn(() => ({
    dailyCommuteCo2Kg: 4.76,
    dailyCommuteNoxGrams: 3.36,
    dailyCommutePm25Grams: 0.42,
    cigaretteEquivalent: 10.6,
  })),
}));

const generateContentMock = vi.fn(async () => ({
  text: JSON.stringify(mockPlan),
}));

vi.mock("@jatayu/ai", () => ({
  GEMINI_MODEL: "gemini-3.5-flash-lite",
  getLanguageDirective: vi.fn(() => "Respond in English."),
  buildFallbackPlan: vi.fn(() => ({
    ...mockPlan,
    smogAlertHeadline: "Fallback deterministic plan",
  })),
  jatayuPlanSchema: {},
  PLAN_SYSTEM_INSTRUCTION: "System",
  getAiClient: () => ({
    models: {
      generateContent: generateContentMock,
    },
  }),
}));

describe("POST /api/plan", () => {
  beforeEach(() => {
    resetRateLimitStore();
    process.env.JATAYU_API_KEY = "test-api-key";
    process.env.GEMINI_API_KEY = "test-gemini-key";
  });

  it("returns telemetry, baselineMetrics, and structured plan", async () => {
    const req = new Request("http://localhost/api/plan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "test-api-key",
      },
      body: JSON.stringify({
        city: "New Delhi",
        preferredLanguage: "en",
        profile: {
          members: { adults: 2, children: 1, seniors: 1, pregnant: 0 },
          sensitivities: ["Asthma"],
          dwellingType: "Apartment (Main Road Facing)",
          purifiersOwned: 0,
          cookingFuel: "LPG / Piped Gas",
          ventilationSetup: "Window Exhaust Only",
          primaryCommute: "Solo Car",
          commuteDistanceKm: 14,
          budgetTier: "Zero-Cost / DIY Only",
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.telemetry.aqi).toBe(382);
    expect(json.baselineMetrics.cigaretteEquivalent).toBe(10.6);
    expect(json.plan.smogAlertHeadline).toBe(mockPlan.smogAlertHeadline);
  });

  it("falls back gracefully with 200 OK when Gemini generation throws", async () => {
    generateContentMock.mockRejectedValueOnce(new Error("API failure"));

    const req = new Request("http://localhost/api/plan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "test-api-key",
      },
      body: JSON.stringify({ city: "New Delhi", profile: {} }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.planSource).toBe("FALLBACK");
    expect(json.plan.smogAlertHeadline).toBe("Fallback deterministic plan");
  });
});
