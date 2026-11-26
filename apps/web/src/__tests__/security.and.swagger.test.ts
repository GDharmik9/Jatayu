import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as tokenGet } from "@/app/api/auth/token/route";
import { GET as openApiGet } from "@/app/api/openapi.json/route";
import { POST as planPost } from "@/app/api/plan/route";
import { POST as auditPost } from "@/app/api/audit/route";
import { POST as simulatePost } from "@/app/api/simulate/route";
import { GET as communityGet } from "@/app/api/community/route";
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
    smogAlertHeadline: "OK",
    inversionExplanation: "OK",
    shelterInPlaceMode: false,
    dailyRoutine: [],
    iaqHacks: [],
    sustainableSwaps: [],
    wellnessTips: [],
  })),
  buildFallbackCommunityDigest: vi.fn(() => ({
    aiClusterSummary: "OK",
    hotspotSeverity: "MODERATE",
    municipalComplaintDraft: "OK",
    rwaWhatsAppNotice: "OK",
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
      generateContent: vi.fn(async () => ({
        text: JSON.stringify({
          smogAlertHeadline: "OK",
          inversionExplanation: "OK",
          shelterInPlaceMode: false,
          dailyRoutine: [],
          iaqHacks: [],
          sustainableSwaps: [],
          wellnessTips: [],
          isValidRoomImage: true,
          rejectionReason: null,
          roomVulnerabilityScore: 5,
          detectedHazards: [],
          rankedFixes: [],
          estimatedIndoorPm25DropPercent: 25,
          plainLanguageSummary: "OK",
          scenarioTitle: "OK",
          optionA: {
            label: "A",
            personalExposureDelta: "0%",
            communityEmissions: "0",
          },
          optionB: {
            label: "B",
            personalExposureDelta: "0%",
            communityEmissions: "0",
          },
          sameDayOffsetMicroPlan: [],
          humanAnalogy: "OK",
          aiClusterSummary: "OK",
          hotspotSeverity: "MODERATE",
          municipalComplaintDraft: "OK",
          rwaWhatsAppNotice: "OK",
        }),
      })),
    },
  }),
}));

describe("API Security Guard & Swagger UI (security.and.swagger.test.ts)", () => {
  beforeEach(() => {
    resetRateLimitStore();
    process.env.JATAYU_API_KEY = "test-super-secret-key";
    process.env.JATAYU_SESSION_SECRET = "test-hmac-session-secret";
    process.env.ALLOWED_ORIGINS = "http://localhost:3000";
    process.env.GEMINI_API_KEY = "test-gemini-key";
  });

  it("returns 401 Unauthorized for unauthenticated calls to all 4 protected routes", async () => {
    const planRes = await planPost(
      new Request("http://localhost:3000/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city: "New Delhi", profile: {} }),
      })
    );
    expect(planRes.status).toBe(401);

    const auditRes = await auditPost(
      new Request("http://localhost:3000/api/audit", {
        method: "POST",
        body: new FormData(),
      })
    );
    expect(auditRes.status).toBe(401);

    const simRes = await simulatePost(
      new Request("http://localhost:3000/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "hi", telemetry: {}, profile: {} }),
      })
    );
    expect(simRes.status).toBe(401);

    const commRes = await communityGet(
      new Request("http://localhost:3000/api/community?city=New%20Delhi")
    );
    expect(commRes.status).toBe(401);
  });

  it("allows requests with valid x-api-key or valid HMAC x-jatayu-client-token", async () => {
    const ua = "VitestBrowser/1.0";
    const tokenRes = await tokenGet(
      new Request("http://localhost:3000/api/auth/token", {
        headers: {
          origin: "http://localhost:3000",
          "user-agent": ua,
        },
      })
    );
    expect(tokenRes.status).toBe(200);
    const { token } = (await tokenRes.json()) as { token: string };
    expect(token).toContain(".");

    const withTokenRes = await communityGet(
      new Request("http://localhost:3000/api/community?city=New%20Delhi", {
        headers: {
          origin: "http://localhost:3000",
          "user-agent": ua,
          "x-jatayu-client-token": token,
        },
      })
    );
    expect(withTokenRes.status).toBe(200);

    const withKeyRes = await simulatePost(
      new Request("http://localhost:3000/api/simulate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "test-super-secret-key",
        },
        body: JSON.stringify({ message: "Drive vs Metro", telemetry: {}, profile: {} }),
      })
    );
    expect(withKeyRes.status).toBe(200);
  });

  it("returns 403 Forbidden for disallowed Origin headers", async () => {
    const res = await planPost(
      new Request("http://localhost:3000/api/plan", {
        method: "POST",
        headers: {
          origin: "https://evil-attacker.example",
          "x-api-key": "test-super-secret-key",
        },
        body: JSON.stringify({ city: "New Delhi", profile: {} }),
      })
    );
    expect(res.status).toBe(403);
  });

  it("returns 429 Too Many Requests with Retry-After when rate limit is exceeded", async () => {
    // /api/audit has maxRequests: 6 per 60s
    for (let i = 0; i < 6; i++) {
      const formData = new FormData();
      formData.append(
        "image",
        new File([new Blob(["img"], { type: "image/jpeg" })], "room.jpg", {
          type: "image/jpeg",
        })
      );
      const okRes = await auditPost(
        new Request("http://localhost:3000/api/audit", {
          method: "POST",
          headers: { "x-api-key": "test-super-secret-key" },
          body: formData,
        })
      );
      expect(okRes.status).toBe(200);
    }

    const blockedRes = await auditPost(
      new Request("http://localhost:3000/api/audit", {
        method: "POST",
        headers: { "x-api-key": "test-super-secret-key" },
        body: new FormData(),
      })
    );
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get("Retry-After")).toBeTruthy();
  });

  it("serves valid OpenAPI 3.0.3 spec with all paths and hidden auth UI", async () => {
    const res = await openApiGet();
    expect(res.status).toBe(200);
    const spec = await res.json();

    expect(spec.openapi).toBe("3.0.3");
    expect(spec.components.securitySchemes).toBeUndefined();
    expect(spec.paths["/api/auth/token"]).toBeDefined();
    expect(spec.paths["/api/plan"]).toBeDefined();
    expect(spec.paths["/api/audit"]).toBeDefined();
    expect(spec.paths["/api/simulate"]).toBeDefined();
    expect(spec.paths["/api/community"]).toBeDefined();
  });
});
