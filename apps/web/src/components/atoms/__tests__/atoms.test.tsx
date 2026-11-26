// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Badge, Button, IconBox, JatayuLogo, Spinner, TextInput } from "../index";

describe("atoms/__tests__/atoms.test.tsx", () => {
  it("renders Badge, Button, IconBox, JatayuLogo, Spinner, and TextInput", () => {
    const onClick = vi.fn();
    render(
      <div>
        <Badge variant="red">HIGH</Badge>
        <Button onClick={onClick}>Recalculate</Button>
        <IconBox>🦅</IconBox>
        <JatayuLogo className="w-8 h-8" />
        <Spinner label="Loading plan..." />
        <TextInput placeholder="Neighborhood" />
      </div>
    );

    expect(screen.getByText("HIGH")).toBeTruthy();
    expect(screen.getByLabelText("Jatayu Logo")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Recalculate" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status", { name: "Loading plan..." })).toBeTruthy();
    expect(screen.getByPlaceholderText("Neighborhood")).toBeTruthy();
  });
});
