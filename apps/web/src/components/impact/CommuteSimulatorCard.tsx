"use client";

import { useEffect, useMemo, useState } from "react";
import { ShieldCheck, TrainFront, TreePine } from "lucide-react";
import { useHaptics } from "@/hooks/useHaptics";
import {
  calculateCommuteImpact,
  type CommuteImpactResult,
  type TransitMode,
} from "@/utils/commuteLca";

interface CommuteSimulatorCardProps {
  ambientPm25: number;
  onImpactChange?: (impact: CommuteImpactResult, distanceKm: number) => void;
}

export function CommuteSimulatorCard({
  ambientPm25,
  onImpactChange,
}: CommuteSimulatorCardProps) {
  const [distanceKm, setDistanceKm] = useState(14);
  const [currentMode, setCurrentMode] = useState<TransitMode>("SOLO_CAR");
  const [targetMode, setTargetMode] = useState<TransitMode>("METRO");
  const [recircOn, setRecircOn] = useState(true);

  const { triggerHaptic } = useHaptics();

  const impact = useMemo(
    () =>
      calculateCommuteImpact({
        distanceKm,
        currentMode,
        targetMode,
        ambientPm25UgM3: ambientPm25,
        carHvacRecirculationOn: recircOn,
      }),
    [distanceKm, currentMode, targetMode, ambientPm25, recircOn]
  );

  useEffect(() => {
    onImpactChange?.(impact, distanceKm);
  }, [impact, distanceKm, onImpactChange]);

  return (
    <section
      aria-label="Commute What-If Trip Comparison Engine"
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
            <TrainFront className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Commute &ldquo;What-If&rdquo; Trip Comparison Engine
            </h3>
            <p className="text-xs text-slate-500">
              Compare personal inhaled dose &amp; LCA emissions at {Math.round(ambientPm25)} µg/m³ ambient PM2.5
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
          {impact.inCabinProtectionScore.replace("_", " ")}
        </span>
      </div>

      {/* Interactive Controls */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="space-y-1">
          <label
            htmlFor="commute-distance-slider"
            className="text-xs font-semibold text-slate-700 flex justify-between"
          >
            <span>One-Way Distance</span>
            <span>{distanceKm} km</span>
          </label>
          <input
            id="commute-distance-slider"
            type="range"
            min={1}
            max={50}
            value={distanceKm}
            onChange={(e) => {
              triggerHaptic("light");
              setDistanceKm(Number(e.target.value));
            }}
            className="w-full accent-slate-900 cursor-pointer"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="baseline-mode-select"
            className="text-xs font-semibold text-slate-700 block"
          >
            Baseline Mode
          </label>
          <select
            id="baseline-mode-select"
            value={currentMode}
            onChange={(e) => {
              triggerHaptic("success");
              setCurrentMode(e.target.value as TransitMode);
            }}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800"
          >
            <option value="SOLO_CAR">Solo Petrol Car (200g CO₂/km)</option>
            <option value="TWO_WHEELER">Two-Wheeler / Scooter</option>
            <option value="CAB">Cab</option>
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="swap-mode-select"
            className="text-xs font-semibold text-slate-700 block"
          >
            Cleaner Swap Mode
          </label>
          <select
            id="swap-mode-select"
            value={targetMode}
            onChange={(e) => {
              triggerHaptic("success");
              setTargetMode(e.target.value as TransitMode);
            }}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800"
          >
            <option value="METRO">Delhi Metro Rail (40g CO₂/km)</option>
            <option value="ELECTRIC_BUS">Electric Bus (44g CO₂/km)</option>
          </select>
        </div>
      </div>

      {/* In-Cabin HVAC Recirculation Toggle */}
      <label className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
        <div className="flex items-center gap-2 text-xs text-slate-800 font-semibold">
          <input
            type="checkbox"
            checked={recircOn}
            onChange={() => {
              triggerHaptic("success");
              setRecircOn((prev) => !prev);
            }}
            className="accent-slate-900"
          />
          <span>AC on Recirculation Mode (Windows Up)</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[11px] font-bold">
          60–80% Particulate Barrier
        </span>
      </label>

      {/* Dynamic Results Grid */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
          <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> PERSONAL LUNGS SHIELDED
          </p>
          <p className="text-lg font-extrabold text-emerald-950 mt-1">
            {impact.personalPm25AvoidedMg} mg PM2.5
          </p>
          <p className="text-[11px] text-emerald-800">kept out of lungs</p>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
          <p className="text-[11px] font-semibold text-amber-800">
            COMMUNITY SKIES SPARED
          </p>
          <p className="text-lg font-extrabold text-slate-900 mt-1">
            {impact.communityCo2SavedKg} kg CO₂
          </p>
          <p className="text-[11px] text-slate-600">
            &amp; {impact.communityNoxSavedG} g NOₓ/PM eliminated
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
            <TreePine className="w-3.5 h-3.5 text-emerald-600" /> EQUIVALENCE
          </p>
          <p className="text-sm font-bold text-slate-900 mt-1">
            Equal to planting {impact.equivalentTreeDays} tree-days of atmospheric cleaning
          </p>
        </div>
      </div>
    </section>
  );
}
