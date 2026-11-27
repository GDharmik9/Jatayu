/**
 * @deprecated Superseded by Atomic Design implementation on 2026-11-27.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
"use client";

import { Clock, UserCheck, HeartPulse, ShieldAlert } from "lucide-react";
import type { RoutineBlock, WellnessTip } from "@jatayu/types";

interface SafeRoutineTabProps {
  routine: RoutineBlock[];
  wellnessTips: WellnessTip[];
  shelterInPlaceMode: boolean;
}

export default function SafeRoutineTab({
  routine,
  wellnessTips,
  shelterInPlaceMode,
}: SafeRoutineTabProps) {
  const getRiskStyle = (risk: RoutineBlock["riskLevel"]) => {
    if (risk === "AVOID_OUTDOORS") {
      return {
        border: "border-l-red-600",
        badge: "bg-red-100 text-red-800",
        label: "AVOID OUTDOORS",
      };
    }
    if (risk === "CAUTION") {
      return {
        border: "border-l-amber-500",
        badge: "bg-amber-100 text-amber-800",
        label: "CAUTION",
      };
    }
    return {
      border: "border-l-emerald-600",
      badge: "bg-emerald-100 text-emerald-800",
      label: "SAFE WINDOW",
    };
  };

  return (
    <div className="space-y-6">
      {shelterInPlaceMode && (
        <div className="p-4 rounded-xl bg-red-600 text-white flex items-center gap-3 shadow-xs">
          <ShieldAlert className="w-6 h-6 shrink-0" />
          <p className="text-xs sm:text-sm font-bold">
            EMERGENCY SHELTER-IN-PLACE MODE: Extreme hazardous smog detected
            across all hours. Keep doors and windows sealed and prioritize
            indoor air scrubbing.
          </p>
        </div>
      )}

      {/* Time-Blocked Schedule */}
      <div className="space-y-3">
        {routine.map((block, idx) => {
          const style = getRiskStyle(block.riskLevel);
          return (
            <div
              key={idx}
              className={`bg-white rounded-xl border border-slate-200 border-l-4 ${style.border} p-4 sm:p-5 shadow-2xs`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  {block.timeWindow}
                </span>
                <span
                  className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${style.badge}`}
                >
                  {style.label}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {block.activityTitle}
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                {block.actionableAdvice}
              </p>

              {block.personaNote && (
                <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex items-start gap-2">
                  <UserCheck className="w-4 h-4 text-slate-900 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Family Note:</strong>{" "}
                    {block.personaNote}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Kitchen Lung-Shield Nutrition Card */}
      {wellnessTips?.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <HeartPulse className="w-5 h-5 text-amber-700" />
            <h3 className="text-base font-bold text-amber-950">
              Today&apos;s Kitchen Lung-Shield &amp; Respiratory Care
            </h3>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {wellnessTips.map((tip, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-3.5 border border-amber-200/80 space-y-1"
              >
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                  {tip.timing}
                </span>
                <h4 className="text-sm font-bold text-slate-900">{tip.title}</h4>
                <p className="text-xs text-slate-600">{tip.action}</p>
                <p className="text-[11px] text-slate-400 italic pt-1">
                  {tip.safetyNote}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

