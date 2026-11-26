// @vitest-environment jsdom
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Badge,
  Button,
  IconBox,
  Input,
  RiskBorder,
  SeverityPill,
  Spinner,
  StatCounter,
} from "./index";

describe("Atomic UI Primitives (atoms/)", () => {
  it("renders Badge with variant styling", () => {
    render(<Badge variant="emerald">-35% PM2.5</Badge>);
    const el = screen.getByText("-35% PM2.5");
    expect(el.className).toContain("bg-emerald-50");
  });

  it("renders Button and handles click", () => {
    const onClick = vi.fn();
    render(
      <Button variant="amber" onClick={onClick}>
        Save Plan
      </Button>
    );
    fireEvent.click(screen.getByRole("button", { name: "Save Plan" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders SeverityPill with formatted label", () => {
    render(<SeverityPill level="AVOID_OUTDOORS" />);
    const el = screen.getByText("AVOID OUTDOORS");
    expect(el.className).toContain("bg-red-100");
  });

  it("renders StatCounter with value and subtext", () => {
    render(
      <StatCounter
        label="Inversion Ceiling"
        value="185m"
        subtext="Wind 3.4 km/h"
      />
    );
    expect(screen.getByText("185m")).toBeTruthy();
    expect(screen.getByText("Wind 3.4 km/h")).toBeTruthy();
  });

  it("renders IconBox, RiskBorder, Spinner, and Input", () => {
    const { container } = render(
      <div>
        <IconBox>J</IconBox>
        <RiskBorder risk="SAFE">Safe Window Content</RiskBorder>
        <Spinner label="Analyzing..." />
        <Input placeholder="Enter sector" />
      </div>
    );
    expect(screen.getByText("Safe Window Content")).toBeTruthy();
    expect(container.querySelector(".border-l-emerald-600")).toBeTruthy();
    expect(screen.getByRole("status", { name: "Analyzing..." })).toBeTruthy();
    expect(screen.getByPlaceholderText("Enter sector")).toBeTruthy();
  });
});
