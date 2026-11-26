// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCommunityWatch } from "../useCommunityWatch";

describe("useCommunityWatch", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("loads city reports on mount and submits a new report", async () => {
    globalThis.fetch = vi.fn(async (_url, init) => {
      if (init?.method === "POST") {
        return new Response(
          JSON.stringify({
            reports: [{ id: "rep-new", neighborhood: "Sector 18" }],
            aiClusterSummary: "Updated cluster",
            hotspotSeverity: "CRITICAL",
            municipalComplaintDraft: "Draft",
            rwaWhatsAppNotice: "Notice",
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          reports: [{ id: "rep-1", neighborhood: "Lajpat Nagar" }],
          aiClusterSummary: "Initial cluster",
          hotspotSeverity: "ELEVATED",
          municipalComplaintDraft: "Draft",
          rwaWhatsAppNotice: "Notice",
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    const { result } = renderHook(() => useCommunityWatch("New Delhi"));

    await waitFor(() => expect(result.current.reports.length).toBe(1));
    expect(result.current.digest?.hotspotSeverity).toBe("ELEVATED");

    await act(async () => {
      const ok = await result.current.submitReport(
        "Sector 18",
        "GARBAGE_BURNING",
        "Smoke near gate"
      );
      expect(ok).toBe(true);
    });

    expect(result.current.reports[0].neighborhood).toBe("Sector 18");
    expect(result.current.digest?.hotspotSeverity).toBe("CRITICAL");
  });
});
