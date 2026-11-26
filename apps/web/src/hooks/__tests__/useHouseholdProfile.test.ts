// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_PROFILE, useHouseholdProfile } from "../useHouseholdProfile";

describe("useHouseholdProfile", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("hydrates with DEFAULT_PROFILE and persists updates to localStorage", () => {
    const { result } = renderHook(() => useHouseholdProfile());

    expect(result.current.hydrated).toBe(true);
    expect(result.current.profile).toEqual(DEFAULT_PROFILE);
    expect(result.current.language).toBe("en");

    act(() => {
      result.current.updateProfile({
        ...DEFAULT_PROFILE,
        purifiersOwned: 1,
      });
      result.current.updateLanguage("hi");
      result.current.toggleSwapCompleted("swap-1");
    });

    expect(result.current.profile.purifiersOwned).toBe(1);
    expect(result.current.language).toBe("hi");
    expect(result.current.completedSwapIds).toEqual(["swap-1"]);
    expect(window.localStorage.getItem("jatayu_lang_v1")).toBe("hi");
  });
});
