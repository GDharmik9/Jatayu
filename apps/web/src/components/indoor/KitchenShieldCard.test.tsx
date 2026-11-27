// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { HouseholdProfile } from "@jatayu/types";
import { KitchenShieldCard } from "./KitchenShieldCard";

const SAMPLE_PROFILE: HouseholdProfile = {
  members: { adults: 2, children: 1, seniors: 0, pregnant: 0 },
  sensitivities: ["Asthma"],
  dwellingType: "Apartment (Main Road Facing)",
  purifiersOwned: 0,
  cookingFuel: "LPG / Piped Gas",
  ventilationSetup: "No Mechanical Exhaust",
  primaryCommute: "Solo Car",
  commuteDistanceKm: 14,
  budgetTier: "Low-Cost (< ₹2,000)",
};

describe("KitchenShieldCard", () => {
  it("displays saturation warning when filter days >= 19", () => {
    render(<KitchenShieldCard profile={SAMPLE_PROFILE} />);
    const select = screen.getByLabelText(/Exhaust & Filtration/i);
    fireEvent.change(select, { target: { value: "RECIRCULATING_CARBON" } });

    const slider = screen.getByLabelText(/Carbon Filter Age/i);
    fireEvent.change(slider, { target: { value: "21" } });

    expect(
      screen.getByText(/Carbon Filter Saturated: Capture dropped from 60% to <20%/i)
    ).toBeTruthy();
  });
});
