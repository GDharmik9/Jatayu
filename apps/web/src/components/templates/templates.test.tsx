// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DashboardTemplate, TabPanelTemplate } from "./index";

describe("Atomic Templates (templates/)", () => {
  it("renders DashboardTemplate slots", () => {
    render(
      <DashboardTemplate
        navbar={<header>Nav</header>}
        hero={<section>Hero</section>}
        drawer={<div>Drawer</div>}
        bottomBar={<footer>Chat</footer>}
      >
        <div>Body</div>
      </DashboardTemplate>
    );

    expect(screen.getByText("Nav")).toBeTruthy();
    expect(screen.getByText("Hero")).toBeTruthy();
    expect(screen.getByText("Body")).toBeTruthy();
    expect(screen.getByText("Drawer")).toBeTruthy();
    expect(screen.getByText("Chat")).toBeTruthy();
  });

  it("renders TabPanelTemplate tabs, loading skeleton, and switches tabs", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <TabPanelTemplate
        tabs={[
          { id: "routine", label: "Routine" },
          { id: "indoor", label: "Indoor" },
        ]}
        activeTab="routine"
        onTabChange={onChange}
        loading={true}
        hasData={false}
      >
        <div>Panel Content</div>
      </TabPanelTemplate>
    );

    expect(screen.getByText(/analyzing atmospheric boundary layers/i)).toBeTruthy();

    rerender(
      <TabPanelTemplate
        tabs={[
          { id: "routine", label: "Routine" },
          { id: "indoor", label: "Indoor" },
        ]}
        activeTab="routine"
        onTabChange={onChange}
        loading={false}
        hasData={true}
      >
        <div>Panel Content</div>
      </TabPanelTemplate>
    );

    expect(screen.getByText("Panel Content")).toBeTruthy();
    fireEvent.click(screen.getByRole("tab", { name: "Indoor" }));
    expect(onChange).toHaveBeenCalledWith("indoor");
  });
});
