"use client";

import { useState, useEffect, useCallback } from "react";
import {
  classifyInversionRisk,
  computeBaselineMetrics,
  PRESET_CITIES,
} from "@jatayu/physics";
import { buildFallbackPlan } from "@jatayu/ai/fallback";
import type {
  BaselineMetrics,
  HouseholdProfile,
  JatayuPlanResponse,
  SupportedLanguage,
  TelemetryContext,
} from "@jatayu/types";
import { fetchPlan, type PlanApiResponse } from "@/services/apiClient";
import {
  readStorageJson,
  writeStorageJson,
} from "@/stores/localStorageAdapter";

const PLAN_CACHE_PREFIX = "jatayu_plan_cache_v1:";
const PLAN_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface CachedPlanEntry {
  cachedAt: number;
  data: PlanApiResponse;
}

function buildInstantSnapshot(
  cityName: string,
  profile: HouseholdProfile,
  language: SupportedLanguage
): PlanApiResponse {
  const preset =
    PRESET_CITIES.find((c) => c.name.toLowerCase() === cityName.toLowerCase()) ||
    PRESET_CITIES[0];
  const telemetry: TelemetryContext = {
    city: preset.name,
    lat: preset.lat,
    lon: preset.lon,
    timestamp: new Date().toISOString(),
    aqi: preset.fallbackAqi,
    dominantPollutant: "PM2.5",
    pm25: preset.fallbackPm25,
    pm10: preset.fallbackPm10,
    windSpeedKmh: 3.6,
    temperatureC: 13.0,
    boundaryLayerHeightM: 190,
    inversionRisk: classifyInversionRisk(190, 3.6),
    peakSafeWindow: "13:00 - 15:30",
    sourceMode: "FALLBACK",
  };
  const baselineMetrics = computeBaselineMetrics(telemetry.pm25, profile);
  const plan = buildFallbackPlan(telemetry, profile, baselineMetrics, language);
  return { telemetry, baselineMetrics, plan };
}

function buildPlanCacheKey(
  city: string,
  language: SupportedLanguage,
  profile: HouseholdProfile
): string {
  const profileFingerprint = JSON.stringify({
    m: profile.members,
    s: [...profile.sensitivities].sort(),
    p: profile.purifiersOwned,
    f: profile.cookingFuel,
    c: profile.primaryCommute,
    d: profile.commuteDistanceKm,
    b: profile.budgetTier,
  });
  return `${PLAN_CACHE_PREFIX}${city}:${language}:${profileFingerprint}`;
}

export function useTelemetryPlan(
  selectedCity: string,
  profile: HouseholdProfile,
  language: SupportedLanguage,
  hydrated: boolean
) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetryContext | null>(null);
  const [baseline, setBaseline] = useState<BaselineMetrics | null>(null);
  const [plan, setPlan] = useState<JatayuPlanResponse | null>(null);

  const loadPlan = useCallback(
    async (forceRefresh = false) => {
      const cacheKey = buildPlanCacheKey(selectedCity, language, profile);

      if (!forceRefresh) {
        const cached = readStorageJson<CachedPlanEntry>(cacheKey);
        if (cached && Date.now() - cached.cachedAt < PLAN_CACHE_TTL_MS) {
          setTelemetry(cached.data.telemetry);
          setBaseline(cached.data.baselineMetrics);
          setPlan(cached.data.plan);
          setError(null);
          setLoading(false);
          return;
        }
      }

      // Immediately render deterministic physics + fallback plan so the page never blanks
      const instant = buildInstantSnapshot(selectedCity, profile, language);
      setTelemetry((prev) => prev ?? instant.telemetry);
      setBaseline((prev) => prev ?? instant.baselineMetrics);
      setPlan((prev) => prev ?? instant.plan);

      setLoading(true);
      setError(null);
      try {
        const cityObj =
          PRESET_CITIES.find((c) => c.name === selectedCity) ||
          PRESET_CITIES[0];
        const data = await fetchPlan({
          city: cityObj.name,
          lat: cityObj.lat,
          lon: cityObj.lon,
          profile,
          preferredLanguage: language,
        });
        if (data.telemetry) setTelemetry(data.telemetry);
        if (data.baselineMetrics) setBaseline(data.baselineMetrics);
        if (data.plan) setPlan(data.plan);

        writeStorageJson<CachedPlanEntry>(cacheKey, {
          cachedAt: Date.now(),
          data,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to Jatayu AI engine."
        );
      } finally {
        setLoading(false);
      }
    },
    [selectedCity, profile, language]
  );

  useEffect(() => {
    if (hydrated) {
      loadPlan(false);
    }
  }, [hydrated, loadPlan]);

  const refreshPlan = useCallback(() => loadPlan(true), [loadPlan]);

  return { telemetry, baseline, plan, loading, error, refreshPlan };
}
