"use client";

import { Wind, Layers, Cigarette, Clock, AlertTriangle } from "lucide-react";
import type {
  BaselineMetrics,
  JatayuPlanResponse,
  SupportedLanguage,
  TelemetryContext,
} from "@jatayu/types";
import { SeverityPill, StatCounter } from "@/components/atoms";
import { AqiGaugeCard } from "@/components/molecules";
import { getUiTranslations } from "@/i18n/translations";

interface AtmosphericHeroProps {
  telemetry: TelemetryContext | null;
  baselineMetrics: BaselineMetrics | null;
  plan: JatayuPlanResponse | null;
  loading: boolean;
  language?: SupportedLanguage;
}

export function AtmosphericHero({
  telemetry,
  baselineMetrics,
  plan,
  loading,
  language = "en",
}: AtmosphericHeroProps) {
  const t = getUiTranslations(language);
  if (!telemetry) {
    return (
      <div className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
    );
  }

  const isSevere = telemetry.aqi > 300;
  const isPoor = telemetry.aqi > 150 && telemetry.aqi <= 300;
  const borderAccent = isSevere
    ? "border-red-300"
    : isPoor
      ? "border-amber-300"
      : "border-emerald-300";

  return (
    <section
      className={`bg-white rounded-2xl border-2 ${borderAccent} p-5 sm:p-6 shadow-xs transition-opacity ${
        loading ? "opacity-70" : "opacity-100"
      }`}
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <AqiGaugeCard
          city={telemetry.city}
          aqi={telemetry.aqi}
          pm25={telemetry.pm25}
          sourceMode={telemetry.sourceMode}
        />

        <StatCounter
          label={t.hero.inversionCeiling}
          value={`${telemetry.boundaryLayerHeightM}m`}
          subtext={`Wind ${telemetry.windSpeedKmh} km/h`}
          icon={<Layers className="w-3.5 h-3.5" />}
          badge={
            <SeverityPill
              level={telemetry.inversionRisk}
              label={`${telemetry.inversionRisk} RISK`}
            />
          }
        />

        <StatCounter
          label={t.hero.peakSafeVentilation}
          value={telemetry.peakSafeWindow}
          subtext={t.hero.thermalLiftSubtext}
          icon={<Clock className="w-3.5 h-3.5" />}
          className="bg-emerald-50/70 border-emerald-200"
        />

        <StatCounter
          label={t.hero.passiveExposureLoad}
          value={`~${baselineMetrics?.cigaretteEquivalent ?? 0} ${t.hero.cigsPerDay}`}
          subtext={t.hero.unprotectedSubtext}
          icon={<Cigarette className="w-3.5 h-3.5" />}
        />
      </div>

      {plan && (
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-1">
          <p className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            {plan.smogAlertHeadline}
          </p>
          <p className="text-xs sm:text-sm text-slate-600">
            <Wind className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
            {plan.inversionExplanation}
          </p>
        </div>
      )}
    </section>
  );
}
