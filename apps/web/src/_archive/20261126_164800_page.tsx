/**
 * @deprecated Superseded by Atomic Design page.tsx on 2026-11-26.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
"use client";

import { useState, useEffect, useCallback } from "react";
import { useHouseholdProfile } from "@/hooks/useHouseholdProfile";
import { PRESET_CITIES } from "@jatayu/physics";
import type {
  BaselineMetrics,
  JatayuPlanResponse,
  TelemetryContext,
} from "@jatayu/types";
import Navbar from "@/components/Navbar";
import AtmosphericHero from "@/components/AtmosphericHero";
import HouseholdDrawer from "@/components/HouseholdDrawer";
import SafeRoutineTab from "@/components/SafeRoutineTab";
import IndoorAuditTab from "@/components/IndoorAuditTab";
import ImpactSwapsTab from "@/components/ImpactSwapsTab";
import CommunityWatchTab from "@/components/CommunityWatchTab";
import WhatIfChatBar from "@/components/WhatIfChatBar";

type TabKey = "routine" | "indoor" | "impact" | "community";

export default function JatayuDashboard() {
  const {
    profile,
    updateProfile,
    language,
    updateLanguage,
    completedSwapIds,
    toggleSwapCompleted,
    hydrated,
  } = useHouseholdProfile();

  const [selectedCity, setSelectedCity] = useState(PRESET_CITIES[0].name);
  const [activeTab, setActiveTab] = useState<TabKey>("routine");
  const [drawerOpen, setDrawerOpen] = useState(false);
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

      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: cityObj.name,
          lat: cityObj.lat,
          lon: cityObj.lon,
          profile,
          preferredLanguage: language,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate Jatayu plan");
      }
      if (data.telemetry) setTelemetry(data.telemetry);
      if (data.baselineMetrics) setBaseline(data.baselineMetrics);
      if (data.plan) setPlan(data.plan);
    } catch (err) {
      console.error("Failed to refresh Jatayu plan:", err);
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-32">
      <Navbar
        city={selectedCity}
        onCityChange={setSelectedCity}
        language={language}
        onLangChange={updateLanguage}
        profile={profile}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        <AtmosphericHero
          telemetry={telemetry}
          baselineMetrics={baseline}
          plan={plan}
          loading={loading}
        />

        {error && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900 flex items-center justify-between gap-3">
            <span>
              <strong>Note:</strong> {error} Ensure{" "}
              <code className="font-mono bg-amber-100 px-1 rounded">
                GEMINI_API_KEY
              </code>{" "}
              is configured in <code className="font-mono">.env.local</code>.
            </span>
            <button
              type="button"
              onClick={refreshPlan}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
          {[
            { id: "routine", label: "🕒 Safe Routine & Lung-Shield" },
            { id: "indoor", label: "🏠 Indoor Hacks & Vision Audit" },
            { id: "impact", label: "🌱 Direct Impact & Swaps" },
            { id: "community", label: "📢 Community Smog Watch" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as TabKey)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                activeTab === tab.id
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Tab Content */}
        {loading && !plan ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 animate-pulse">
            <p className="text-slate-600 font-medium">
              🦅 Jatayu is analyzing atmospheric boundary layers and crafting
              your household shield...
            </p>
          </div>
        ) : (
          plan &&
          telemetry && (
            <>
              {activeTab === "routine" && (
                <SafeRoutineTab
                  routine={plan.dailyRoutine}
                  wellnessTips={plan.wellnessTips}
                  shelterInPlaceMode={plan.shelterInPlaceMode}
                />
              )}
              {activeTab === "indoor" && (
                <IndoorAuditTab
                  iaqHacks={plan.iaqHacks}
                  telemetry={telemetry}
                  profile={profile}
                  language={language}
                />
              )}
              {activeTab === "impact" && (
                <ImpactSwapsTab
                  swaps={plan.sustainableSwaps}
                  completedIds={completedSwapIds}
                  onToggleSwap={toggleSwapCompleted}
                  city={selectedCity}
                  aqi={telemetry.aqi}
                />
              )}
              {activeTab === "community" && (
                <CommunityWatchTab city={selectedCity} telemetry={telemetry} />
              )}
            </>
          )
        )}
      </main>

      <HouseholdDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        profile={profile}
        onSaveAndRecalculate={(updated) => {
          updateProfile(updated);
          setDrawerOpen(false);
        }}
      />

      {telemetry && (
        <WhatIfChatBar
          telemetry={telemetry}
          profile={profile}
          language={language}
        />
      )}
    </div>
  );
}

