"use client";

import { useState, useEffect } from "react";
import type { HouseholdProfile, SupportedLanguage } from "@jatayu/types";
import {
  readStorageItem,
  readStorageJson,
  STORAGE_KEYS,
  writeStorageItem,
  writeStorageJson,
} from "@/stores/localStorageAdapter";

export const DEFAULT_PROFILE: HouseholdProfile = {
  members: { adults: 2, children: 1, seniors: 1, pregnant: 0 },
  sensitivities: ["Asthma"],
  dwellingType: "Apartment (Main Road Facing)",
  purifiersOwned: 0,
  cookingFuel: "LPG / Piped Gas",
  ventilationSetup: "Window Exhaust Only",
  primaryCommute: "Solo Car",
  commuteDistanceKm: 14,
  budgetTier: "Zero-Cost / DIY Only",
};

export function useHouseholdProfile() {
  const [profile, setProfile] = useState<HouseholdProfile>(DEFAULT_PROFILE);
  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [completedSwapIds, setCompletedSwapIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const savedProfile = readStorageJson<HouseholdProfile>(STORAGE_KEYS.PROFILE);
    const savedLang = readStorageItem(
      STORAGE_KEYS.LANGUAGE
    ) as SupportedLanguage | null;
    const savedSwaps = readStorageJson<string[]>(STORAGE_KEYS.COMPLETED_SWAPS);

    if (savedProfile) setProfile(savedProfile);
    if (savedLang) setLanguage(savedLang);
    if (savedSwaps) setCompletedSwapIds(savedSwaps);
    setHydrated(true);
  }, []);

  const updateProfile = (next: HouseholdProfile) => {
    setProfile(next);
    writeStorageJson(STORAGE_KEYS.PROFILE, next);
  };

  const updateLanguage = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    writeStorageItem(STORAGE_KEYS.LANGUAGE, nextLang);
  };

  const toggleSwapCompleted = (swapId: string) => {
    setCompletedSwapIds((prev) => {
      const next = prev.includes(swapId)
        ? prev.filter((id) => id !== swapId)
        : [...prev, swapId];
      writeStorageJson(STORAGE_KEYS.COMPLETED_SWAPS, next);
      return next;
    });
  };

  return {
    profile,
    updateProfile,
    language,
    updateLanguage,
    completedSwapIds,
    toggleSwapCompleted,
    hydrated,
  };
}
