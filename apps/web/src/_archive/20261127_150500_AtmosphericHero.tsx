/**
 * @deprecated Superseded by Atomic Design implementation on 2026-11-27.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
"use client";

import { Wind, Layers, Cigarette, Clock, AlertTriangle } from "lucide-react";
import type {
  BaselineMetrics,
  JatayuPlanResponse,
  TelemetryContext,
} from "@jatayu/types";

interface AtmosphericHeroProps {
  telemetry: TelemetryContext | null;
  baselineMetrics: BaselineMetrics | null;
  plan: JatayuPlanResponse | null;
  loading: boolean;
}

export default function AtmosphericHero({
  telemetry,
  baselineMetrics,
  plan,
  loading,
}: AtmosphericHeroProps) {
  if (!telemetry) {
    return (
      <div className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
    );
  }

  const isSevere = telemetry.aqi > 300;
  const isPoor = telemetry.aqi > 150 && telemetry.aqi <= 300;

  const aqiColor = isSevere
    ? "bg-red-600 text-white"
    : isPoor
      ? "bg-amber-500 text-white"
      : "bg-emerald-600 text-white";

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
      {/* Top Row: Gauges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* AQI Badge */}
        <div
          className={`rounded-xl p-4 ${aqiColor} flex flex-col justify-between`}
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-90">
            <span>Live AQI ({telemetry.city})</span>
            <span>{telemetry.sourceMode}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black">
              {telemetry.aqi}
            </span>
            <span className="text-xs font-semibold opacity-90">
              PM2.5: {telemetry.pm25} µg/m³
            </span>
          </div>
        </div>

        {/* Boundary Layer / Inversion Ceiling */}
        <div className="rounded-xl p-4 bg-slate-50 border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" /> Inversion Ceiling
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                telemetry.inversionRisk === "HIGH"
                  ? "bg-red-100 text-red-700"
                  : telemetry.inversionRisk === "MODERATE"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {telemetry.inversionRisk} RISK
            </span>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-extrabold text-slate-900">
              {telemetry.boundaryLayerHeightM}m
            </span>
            <span className="ml-2 text-xs text-slate-500">
              Wind {telemetry.windSpeedKmh} km/h
            </span>
          </div>
        </div>

        {/* Safe Ventilation Window */}
        <div className="rounded-xl p-4 bg-emerald-50/70 border border-emerald-200 flex flex-col justify-between">
          <span className="flex items-center gap-1 text-xs font-semibold text-emerald-800">
            <Clock className="w-3.5 h-3.5" /> Peak Safe Ventilation
          </span>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-extrabold text-emerald-900">
              {telemetry.peakSafeWindow}
            </span>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              Thermal lift disperses ground smog
            </p>
          </div>
        </div>

        {/* Cigarette Equivalence */}
        <div className="rounded-xl p-4 bg-slate-50 border border-slate-200 flex flex-col justify-between">
          <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
            <Cigarette className="w-3.5 h-3.5" /> Passive Exposure Load
          </span>
          <div className="mt-2">
            <span className="text-2xl font-extrabold text-slate-900">
              ~{baselineMetrics?.cigaretteEquivalent ?? 0} cigs/day
            </span>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Unprotected outdoor equivalent
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Row: AI Verdict */}
      {plan && (
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              {plan.smogAlertHeadline}
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
              <Wind className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
              {plan.inversionExplanation}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

