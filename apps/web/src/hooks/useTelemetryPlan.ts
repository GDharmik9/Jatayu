"use client";

import { useState, useEffect, useCallback } from "react";
import { PRESET_CITIES } from "@jatayu/physics";
import type {
  BaselineMetrics,
  HouseholdProfile,
  JatayuPlanResponse,
  SupportedLanguage,
  TelemetryContext,
} from "@jatayu/types";
import { fetchPlan } from "@/services/apiClient";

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

  const refreshPlan = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const cityObj =
        PRESET_CITIES.find((c) => c.name === selectedCity) || PRESET_CITIES[0];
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
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Jatayu AI engine."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedCity, profile, language]);

  useEffect(() => {
    if (hydrated) {
      refreshPlan();
    }
  }, [hydrated, refreshPlan]);

  return { telemetry, baseline, plan, loading, error, refreshPlan };
}
