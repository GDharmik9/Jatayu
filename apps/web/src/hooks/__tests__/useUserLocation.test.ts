// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  DEFAULT_FALLBACK_LOCATION,
  USER_LOCATION_STORAGE_KEY,
  useUserLocation,
} from "../useUserLocation";

describe("useUserLocation", () => {
  it("initializes with fallback location and persists manual updates to localStorage", () => {
    window.localStorage.removeItem(USER_LOCATION_STORAGE_KEY);
    const { result } = renderHook(() => useUserLocation());

    expect(result.current.location.city).toBe(DEFAULT_FALLBACK_LOCATION.city);

    act(() => {
      result.current.updateLocation({
        city: "Noida",
        locality: "Sector 62",
        latitude: 28.627,
        longitude: 77.3725,
        isGps: false,
      });
    });

    expect(result.current.location.city).toBe("Noida");
    const saved = window.localStorage.getItem(USER_LOCATION_STORAGE_KEY);
    expect(saved).toContain("Sector 62");
  });
});
