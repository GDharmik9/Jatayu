"use client";

import { useCallback } from "react";

export type HapticType =
  | "light" // Subtle click for tabs & steppers
  | "success" // Completing a swap / check-in
  | "caution" // Opening during moderate smog
  | "danger" // Inversion lock / severe AQI alert
  | "celebrate"; // Clean Breath Scorecard generation

export function useHaptics() {
  const triggerHaptic = useCallback((type: HapticType) => {
    if (
      typeof window === "undefined" ||
      typeof navigator === "undefined" ||
      !("vibrate" in navigator)
    ) {
      return;
    }

    switch (type) {
      case "light":
        navigator.vibrate(25);
        break;
      case "success":
        navigator.vibrate([30, 50, 40]);
        break;
      case "caution":
        navigator.vibrate([60, 60, 60]);
        break;
      case "danger":
        navigator.vibrate([120, 60, 120, 60, 200]);
        break;
      case "celebrate":
        navigator.vibrate([40, 40, 80, 40, 120]);
        break;
    }
  }, []);

  return { triggerHaptic };
}
