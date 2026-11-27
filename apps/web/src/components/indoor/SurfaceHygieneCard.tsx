"use client";

import { CheckCircle2, Droplets, Wind } from "lucide-react";
import { useHaptics } from "@/hooks/useHaptics";

interface SurfaceHygieneCardProps {
  completed: boolean;
  onCompleteWetMop: () => void;
}

export function SurfaceHygieneCard({
  completed,
  onCompleteWetMop,
}: SurfaceHygieneCardProps) {
  const { triggerHaptic } = useHaptics();

  const handleComplete = () => {
    triggerHaptic("success");
    onCompleteWetMop();
  };

  return (
    <section
      aria-label="Surface Hygiene Habit Card"
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-sky-50 text-sky-700">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Surface Dust Resuspension Shield
            </h3>
            <p className="text-xs text-slate-500">
              Bind settled PM10/PM2.5 with capillary wet mopping instead of dry sweeping.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleComplete}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            completed
              ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
              : "bg-slate-900 text-white hover:bg-slate-800"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {completed
            ? "Morning Wet Mop Completed (+15 Shield)"
            : "Completed Morning Wet Mop (+15 pts)"}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-1">
          <p className="font-bold text-red-900 flex items-center gap-1.5">
            <Wind className="w-4 h-4 text-red-600" />
            Dry Broom Sweeping (Avoid)
          </p>
          <p className="text-red-800">
            Creates turbulent micro-eddies, spiking airborne PM by{" "}
            <strong>+65% to +220%</strong>. Unsealed vacuums elevate PM10 up to{" "}
            <strong>4×</strong>.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
          <p className="font-bold text-emerald-900 flex items-center gap-1.5">
            <Droplets className="w-4 h-4 text-emerald-700" />
            Wet Mopping (Recommended)
          </p>
          <p className="text-emerald-800">
            Capillary water tension caps resuspension to <strong>≤ 22%</strong>{" "}
            and achieves <strong>91% ± 4%</strong> surface mass removal.
          </p>
        </div>
      </div>
    </section>
  );
}
