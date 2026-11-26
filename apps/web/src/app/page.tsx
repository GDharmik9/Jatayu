"use client";

import { useState } from "react";
import { PRESET_CITIES } from "@jatayu/physics";
import { useHouseholdProfile } from "@/hooks/useHouseholdProfile";
import { useTelemetryPlan } from "@/hooks/useTelemetryPlan";
import {
  AtmosphericHero,
  CommunityWatchSection,
  HouseholdDrawer,
  ImpactSwapsSection,
  IndoorAuditSection,
  Navbar,
  SafeRoutineSection,
  WhatIfChatBar,
} from "@/components/organisms";
import { DashboardTemplate, TabPanelTemplate } from "@/components/templates";

type TabKey = "routine" | "indoor" | "impact" | "community";

const DASHBOARD_TABS = [
  { id: "routine", label: "🕒 Safe Routine & Lung-Shield" },
  { id: "indoor", label: "🏠 Indoor Hacks & Vision Audit" },
  { id: "impact", label: "🌱 Direct Impact & Swaps" },
  { id: "community", label: "📢 Community Smog Watch" },
] as const;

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

  const { telemetry, baseline, plan, loading, error, refreshPlan } =
    useTelemetryPlan(selectedCity, profile, language, hydrated);

  return (
    <DashboardTemplate
      navbar={
        <Navbar
          city={selectedCity}
          onCityChange={setSelectedCity}
          language={language}
          onLangChange={updateLanguage}
          profile={profile}
          onOpenDrawer={() => setDrawerOpen(true)}
        />
      }
      hero={
        <AtmosphericHero
          telemetry={telemetry}
          baselineMetrics={baseline}
          plan={plan}
          loading={loading}
        />
      }
      drawer={
        <HouseholdDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          profile={profile}
          onSaveAndRecalculate={(updated) => {
            updateProfile(updated);
            setDrawerOpen(false);
          }}
        />
      }
      bottomBar={
        telemetry && (
          <WhatIfChatBar
            telemetry={telemetry}
            profile={profile}
            language={language}
          />
        )
      }
    >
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

      <TabPanelTemplate
        tabs={DASHBOARD_TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        loading={loading}
        hasData={Boolean(plan && telemetry)}
      >
        {plan && telemetry && (
          <>
            {activeTab === "routine" && (
              <SafeRoutineSection
                routine={plan.dailyRoutine}
                wellnessTips={plan.wellnessTips}
                shelterInPlaceMode={plan.shelterInPlaceMode}
              />
            )}
            {activeTab === "indoor" && (
              <IndoorAuditSection
                iaqHacks={plan.iaqHacks}
                telemetry={telemetry}
                profile={profile}
                language={language}
              />
            )}
            {activeTab === "impact" && (
              <ImpactSwapsSection
                swaps={plan.sustainableSwaps}
                completedIds={completedSwapIds}
                onToggleSwap={toggleSwapCompleted}
                city={selectedCity}
                aqi={telemetry.aqi}
              />
            )}
            {activeTab === "community" && (
              <CommunityWatchSection city={selectedCity} telemetry={telemetry} />
            )}
          </>
        )}
      </TabPanelTemplate>
    </DashboardTemplate>
  );
}
