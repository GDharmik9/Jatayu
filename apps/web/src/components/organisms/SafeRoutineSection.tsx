"use client";

import { useState } from "react";
import { AlertTriangle, Clock, HeartPulse, ShieldAlert, Wind } from "lucide-react";
import type { RoutineBlock, TelemetryContext, WellnessTip } from "@jatayu/types";
import { RoutineTimelineItem, WellnessTipCard } from "@/components/molecules";
import { useAtmosphericTelemetry } from "@/hooks/useAtmosphericTelemetry";
import { useHaptics } from "@/hooks/useHaptics";

interface SafeRoutineSectionProps {
  routine: RoutineBlock[];
  wellnessTips: WellnessTip[];
  shelterInPlaceMode: boolean;
  telemetry?: TelemetryContext | null;
}

export function SafeRoutineSection({
  routine,
  wellnessTips,
  shelterInPlaceMode,
  telemetry = null,
}: SafeRoutineSectionProps) {
  const { atmospheric } = useAtmosphericTelemetry(telemetry);
  const { triggerHaptic } = useHaptics();
  const [inspectingLock, setInspectingLock] = useState(false);

  const badgeStyle =
    atmospheric?.dispersion_category === "CONVECTIVE_LIFT"
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : atmospheric?.dispersion_category === "MODERATE"
      ? "bg-amber-100 text-amber-800 border-amber-200"
      : "bg-red-100 text-red-800 border-red-200";

  const handleInspectWindow = () => {
    setInspectingLock((prev) => !prev);
    if (atmospheric?.window_status === "LOCKED") {
      triggerHaptic("danger");
    } else if (atmospheric?.window_status === "CAUTION") {
      triggerHaptic("caution");
    } else {
      triggerHaptic("success");
    }
  };

  return (
    <div className="space-y-6">
      {atmospheric?.fumigation_risk && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-amber-600 text-white flex items-start gap-3 shadow-xs"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <p className="font-bold">
              MORNING FUMIGATION WARNING (07:30 – 10:00)
            </p>
            <p className="opacity-95 mt-0.5">
              {atmospheric.fumigation_alert.reason} Keep windows locked and
              avoid morning jogs.
            </p>
          </div>
        </div>
      )}

      {atmospheric && (
        <section
          aria-label="Ventilation Status Card"
          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                <Wind className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Atmospheric Ventilation Coefficient (VC)
                </h3>
                <p className="text-xs text-slate-500">
                  {atmospheric.current_vc.toLocaleString()} m²/s · Dilution
                  potential: {atmospheric.estimated_dilution_potential_ug_m3} µg/m³
                </p>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${badgeStyle}`}
            >
              {atmospheric.dispersion_category === "CONVECTIVE_LIFT"
                ? "CONVECTIVE LIFT"
                : atmospheric.dispersion_category}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
              <Clock className="w-4 h-4 text-slate-500 shrink-0" />
              <span>
                <strong>
                  {atmospheric.window_status === "OPTIMAL"
                    ? `${atmospheric.start_time} – ${atmospheric.end_time} SAFE TO VENTILATE`
                    : `INVERSION ${atmospheric.window_status} · Next Lift ${atmospheric.start_time}–${atmospheric.end_time}`}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={handleInspectWindow}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
            >
              {inspectingLock ? "Hide Inversion Details" : "Inspect Window"}
            </button>
          </div>

          {inspectingLock && (
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
              {atmospheric.reason}
            </p>
          )}
        </section>
      )}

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

      <div className="space-y-3">
        {routine.map((block, idx) => (
          <RoutineTimelineItem key={idx} block={block} />
        ))}
      </div>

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
              <WellnessTipCard key={i} tip={tip} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
