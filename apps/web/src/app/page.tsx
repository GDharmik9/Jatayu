"use client";

import { useState } from "react";
import { PRESET_CITIES } from "@jatayu/physics";
import { DailyHabitRing } from "@/components/molecules";
import { useHaptics } from "@/hooks/useHaptics";
import { useHouseholdProfile } from "@/hooks/useHouseholdProfile";
import { useTelemetryPlan } from "@/hooks/useTelemetryPlan";
import { getUiTranslations } from "@/i18n/translations";
import { computeShieldScoreStats } from "@/utils/scoreCalculator";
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

  const t = getUiTranslations(language);
  const dashboardTabs = [
    { id: "routine", label: t.tabs.routine },
    { id: "indoor", label: t.tabs.indoor },
    { id: "impact", label: t.tabs.impact },
    { id: "community", label: t.tabs.community },
  ] as const;

  const [selectedCity, setSelectedCity] = useState(PRESET_CITIES[0].name);
  const [activeTab, setActiveTab] = useState<TabKey>("routine");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { triggerHaptic } = useHaptics();
  const { telemetry, baseline, plan, loading, error, refreshPlan } =
    useTelemetryPlan(selectedCity, profile, language, hydrated);

  const habitStats = plan
    ? computeShieldScoreStats(plan.sustainableSwaps, completedSwapIds)
    : { shieldScore: 0, activeCount: 0, totalCount: 3 };
  const streakDays = Math.max(1, completedSwapIds.length > 0 ? 3 : 1);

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
          language={language}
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

      <DailyHabitRing
        score={habitStats.shieldScore}
        streakDays={streakDays}
        completedTasksCount={habitStats.activeCount}
        totalTasksCount={habitStats.totalCount}
      />

      <TabPanelTemplate
        tabs={dashboardTabs}
        activeTab={activeTab}
        onTabChange={(tab) => {
          triggerHaptic("light");
          setActiveTab(tab);
        }}
        loading={loading}
        hasData={Boolean(plan && telemetry)}
        loadingMessage={t.loadingPlan}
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
                onToggleSwap={(id) => {
                  triggerHaptic("success");
                  toggleSwapCompleted(id);
                }}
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
