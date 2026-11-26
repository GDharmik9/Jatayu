import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as planPost } from "@/app/api/plan/route";
import { POST as auditPost } from "@/app/api/audit/route";
import { POST as simulatePost } from "@/app/api/simulate/route";
import {
  GET as communityGet,
  POST as communityPost,
} from "@/app/api/community/route";
import { resetRateLimitStore } from "@/lib/apiGuard";

vi.mock("@jatayu/physics", () => ({
  getTelemetryContext: vi.fn(async () => ({
    city: "New Delhi",
    lat: 28.6139,
    lon: 77.209,
    timestamp: "2026-11-26T08:00:00Z",
    aqi: 382,
    dominantPollutant: "PM2.5",
    pm25: 234,
    pm10: 345,
    windSpeedKmh: 3.4,
    temperatureC: 13.5,
    boundaryLayerHeightM: 185,
    inversionRisk: "HIGH",
    peakSafeWindow: "13:00 - 15:30",
    sourceMode: "LIVE",
  })),
  computeBaselineMetrics: vi.fn(() => ({
    dailyCommuteCo2Kg: 4.76,
    dailyCommuteNoxGrams: 3.36,
    dailyCommutePm25Grams: 0.42,
    cigaretteEquivalent: 10.6,
  })),
}));

vi.mock("@jatayu/ai", () => ({
  GEMINI_MODEL: "gemini-3.5-flash-lite",
  getLanguageDirective: vi.fn(() => "Respond in English."),
  buildFallbackPlan: vi.fn(() => ({
    smogAlertHeadline: "Fallback headline",
    inversionExplanation: "Fallback explanation",
    shelterInPlaceMode: false,
    dailyRoutine: [],
    iaqHacks: [],
    sustainableSwaps: [],
    wellnessTips: [],
  })),
  buildFallbackCommunityDigest: vi.fn(() => ({
    aiClusterSummary: "Fallback cluster",
    hotspotSeverity: "MODERATE",
    municipalComplaintDraft: "Fallback draft",
    rwaWhatsAppNotice: "Fallback notice",
  })),
  jatayuPlanSchema: {},
  roomAuditSchema: {},
  whatIfSimulationSchema: {},
  communityDigestSchema: {},
  PLAN_SYSTEM_INSTRUCTION: "plan",
  AUDIT_SYSTEM_INSTRUCTION: "audit",
  SIMULATE_SYSTEM_INSTRUCTION: "simulate",
  COMMUNITY_SYSTEM_INSTRUCTION: "community",
  getAiClient: () => ({
    models: {
      generateContent: vi.fn(async ({ config }) => {
        if (config?.systemInstruction === "plan") {
          return {
            text: JSON.stringify({
              smogAlertHeadline: "High inversion risk",
              inversionExplanation: "BLH 185m",
              shelterInPlaceMode: false,
              dailyRoutine: [],
              iaqHacks: [],
              sustainableSwaps: [],
              wellnessTips: [],
            }),
          };
        }
        if (config?.systemInstruction === "audit") {
          return {
            text: JSON.stringify({
              isValidRoomImage: true,
              rejectionReason: null,
              roomVulnerabilityScore: 7,
              detectedHazards: [],
              rankedFixes: [],
              estimatedIndoorPm25DropPercent: 34,
              plainLanguageSummary: "Seal window frame.",
            }),
          };
        }
        if (config?.systemInstruction === "simulate") {
          return {
            text: JSON.stringify({
              scenarioTitle: "Drive vs Metro",
              optionA: {
                label: "Car",
                personalExposureDelta: "+30%",
                communityEmissions: "4.76 kg CO2",
              },
              optionB: {
                label: "Metro",
                personalExposureDelta: "-45%",
                communityEmissions: "0.70 kg CO2",
              },
              sameDayOffsetMicroPlan: ["Recirculate AC"],
              humanAnalogy: "5 scooters off street",
            }),
          };
        }
        return {
          text: JSON.stringify({
            aiClusterSummary: "Hotspot in South Delhi",
            hotspotSeverity: "CRITICAL",
            municipalComplaintDraft: "Municipal draft",
            rwaWhatsAppNotice: "RWA notice",
          }),
        };
      }),
    },
  }),
}));

describe("API Routes Integration Suite (src/__tests__/api.routes.test.ts)", () => {
  beforeEach(() => {
    resetRateLimitStore();
    process.env.JATAYU_API_KEY = "test-api-key";
    process.env.GEMINI_API_KEY = "test-gemini-key";
  });

  it("POST /api/plan returns telemetry, baselineMetrics, and plan", async () => {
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

    const res = await planPost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.telemetry.aqi).toBe(382);
    expect(data.plan.smogAlertHeadline).toBe("High inversion risk");
  });

  it("POST /api/audit returns 400 without image and 200 with image", async () => {
    const emptyReq = new Request("http://localhost/api/audit", {
      method: "POST",
      headers: { "x-api-key": "test-api-key" },
      body: new FormData(),
    });
    expect((await auditPost(emptyReq)).status).toBe(400);

    const formData = new FormData();
    formData.append(
      "image",
      new File([new Blob(["img"], { type: "image/jpeg" })], "room.jpg", {
        type: "image/jpeg",
      })
    );
    const validReq = new Request("http://localhost/api/audit", {
      method: "POST",
      headers: { "x-api-key": "test-api-key" },
      body: formData,
    });
    const res = await auditPost(validReq);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.estimatedIndoorPm25DropPercent).toBe(34);
  });

  it("POST /api/simulate returns structured A/B comparison", async () => {
    const req = new Request("http://localhost/api/simulate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "test-api-key",
      },
      body: JSON.stringify({
        message: "Drive 14 km vs Metro",
        telemetry: { aqi: 382 },
        profile: { primaryCommute: "Solo Car" },
      }),
    });
    const res = await simulatePost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.scenarioTitle).toBe("Drive vs Metro");
  });

  it("GET & POST /api/community manage reports and return AI digest", async () => {
    const getRes = await communityGet(
      new Request("http://localhost/api/community?city=New%20Delhi", {
        headers: { "x-api-key": "test-api-key" },
      })
    );
    expect(getRes.status).toBe(200);
    const getData = await getRes.json();
    expect(getData.reports.length).toBeGreaterThanOrEqual(2);
    expect(getData.hotspotSeverity).toBe("CRITICAL");

    const postRes = await communityPost(
      new Request("http://localhost/api/community", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "test-api-key",
        },
        body: JSON.stringify({
          city: "New Delhi",
          neighborhood: "Hauz Khas",
          category: "CONSTRUCTION_DUST",
          description: "Uncovered rubble pile",
        }),
      })
    );
    expect(postRes.status).toBe(200);
    const postData = await postRes.json();
    expect(postData.reports[0].neighborhood).toBe("Hauz Khas");
  });
});
