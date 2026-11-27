// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DashboardTemplate } from "../components/templates/DashboardTemplate";
import { TabPanelTemplate } from "../components/templates/TabPanelTemplate";
import { GET as healthGet } from "../app/api/health/route";
import manifest from "../app/manifest";

describe("Accessibility & Core Routes", () => {
  it("renders skip link and main landmark in DashboardTemplate", () => {
    render(
      <DashboardTemplate navbar={<nav>Nav</nav>} hero={<section>Hero</section>}>
        <div>Content</div>
      </DashboardTemplate>
    );

    const skipLink = screen.getByText("Skip to main content");
    expect(skipLink.getAttribute("href")).toBe("#main-content");
    expect(screen.getByRole("main").getAttribute("id")).toBe("main-content");
  });

  it("connects role=tab aria-controls with role=tabpanel aria-labelledby", () => {
    render(
      <TabPanelTemplate
        tabs={[
          { id: "routine", label: "Routine" },
          { id: "indoor", label: "Indoor" },
        ]}
        activeTab="routine"
        onTabChange={() => {}}
        hasData={true}
      >
        <div>Routine Body</div>
      </TabPanelTemplate>
    );

    const tab = screen.getByRole("tab", { name: "Routine" });
    const panel = screen.getByRole("tabpanel");
    expect(tab.getAttribute("aria-controls")).toBe("tabpanel-routine");
    expect(panel.getAttribute("id")).toBe("tabpanel-routine");
    expect(panel.getAttribute("aria-labelledby")).toBe("tab-routine");
  });

  it("returns 200 OK from GET /api/health", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { status: string };
    expect(data.status).toBe("ok");
  });

  it("returns valid PWA manifest metadata", () => {
    const m = manifest();
    expect(m.name).toContain("Jatayu");
    expect(m.start_url).toBe("/");
    expect(Array.isArray(m.icons)).toBe(true);
    expect(m.icons && m.icons.length).toBeGreaterThan(0);
  });
});
