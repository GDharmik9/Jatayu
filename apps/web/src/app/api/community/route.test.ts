import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitStore } from "@/lib/apiGuard";
import { GET, POST } from "./route";

const mockDigest = {
  aiClusterSummary: "Hotspot around Lajpat Nagar & Ring Road.",
  hotspotSeverity: "CRITICAL",
  municipalComplaintDraft: "Formal complaint text...",
  rwaWhatsAppNotice: "Neighborly notice text...",
};

vi.mock("@jatayu/ai", () => ({
  GEMINI_MODEL: "gemini-3.5-flash-lite",
  COMMUNITY_SYSTEM_INSTRUCTION: "Community system",
  communityDigestSchema: {},
  buildFallbackCommunityDigest: vi.fn(() => mockDigest),
  getAiClient: () => ({
    models: {
      generateContent: vi.fn(async () => ({
        text: JSON.stringify(mockDigest),
      })),
    },
  }),
}));

describe("/api/community", () => {
  beforeEach(() => {
    resetRateLimitStore();
    process.env.JATAYU_API_KEY = "test-api-key";
    process.env.GEMINI_API_KEY = "test-gemini-key";
  });

  it("GET returns pre-seeded reports and AI digest for a city", async () => {
    const req = new Request("http://localhost/api/community?city=New%20Delhi", {
      headers: { "x-api-key": "test-api-key" },
    });
    const res = await GET(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(Array.isArray(json.reports)).toBe(true);
    expect(json.reports.length).toBeGreaterThanOrEqual(2);
    expect(json.hotspotSeverity).toBe("CRITICAL");
  });

  it("POST prepends a new report and returns updated digest", async () => {
    const req = new Request("http://localhost/api/community", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "test-api-key",
      },
      body: JSON.stringify({
        city: "New Delhi",
        neighborhood: "Saket Block J",
        category: "GARBAGE_BURNING",
        description: "Dry leaves burning near park entrance.",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.reports[0].neighborhood).toBe("Saket Block J");
    expect(json.reports[0].reportedAt).toBe("Just now");
  });
});
