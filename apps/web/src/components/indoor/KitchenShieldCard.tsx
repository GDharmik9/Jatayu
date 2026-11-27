"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Flame, ShieldCheck, X, Zap } from "lucide-react";
import type { HouseholdProfile } from "@jatayu/types";
import { useHaptics } from "@/hooks/useHaptics";
import {
  calculateKitchenShieldImpact,
  type CookingHabits,
  type CooktopType,
  type HoodType,
} from "@/utils/indoorChemistry";

const STORAGE_KEY = "jatayu_kitchen_shield_v1";

interface PersistedKitchenShield {
  cooktop: CooktopType;
  hoodType: HoodType;
  filterDays: number;
  filterInstalledDate: string;
  habits: CookingHabits;
}

const DEFAULT_HABITS: CookingHabits = {
  preExhaust: false,
  rearBurner: true,
  bedroomDoorsClosed: true,
  postCookFlush: false,
};

function mapProfileDefaults(profile: HouseholdProfile): {
  cooktop: CooktopType;
  hoodType: HoodType;
} {
  const cooktop: CooktopType =
    profile.cookingFuel === "Electric / Induction" ? "INDUCTION" : "GAS";
  const hoodType: HoodType =
    profile.ventilationSetup === "Kitchen Chimney/Exhaust"
      ? "DUCTED_EXTERNAL"
      : profile.ventilationSetup === "Window Exhaust Only"
      ? "WALL_EXHAUST"
      : "NONE";
  return { cooktop, hoodType };
}

export function KitchenShieldCard({ profile }: { profile: HouseholdProfile }) {
  const defaults = useMemo(() => mapProfileDefaults(profile), [profile]);
  const [cooktop, setCooktop] = useState<CooktopType>(defaults.cooktop);
  const [hoodType, setHoodType] = useState<HoodType>(defaults.hoodType);
  const [filterDays, setFilterDays] = useState<number>(10);
  const [filterInstalledDate, setFilterInstalledDate] = useState<string>(() =>
    new Date(Date.now() - 10 * 86400_000).toISOString().slice(0, 10)
  );
  const [habits, setHabits] = useState<CookingHabits>(DEFAULT_HABITS);
  const [roiModalOpen, setRoiModalOpen] = useState(false);

  const { triggerHaptic } = useHaptics();
  const prevFilterDaysRef = useRef<number>(filterDays);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedKitchenShield>;
        if (parsed.cooktop) setCooktop(parsed.cooktop);
        if (parsed.hoodType) setHoodType(parsed.hoodType);
        if (typeof parsed.filterDays === "number") setFilterDays(parsed.filterDays);
        if (parsed.filterInstalledDate) {
          setFilterInstalledDate(parsed.filterInstalledDate);
        }
        if (parsed.habits) setHabits(parsed.habits);
      } else {
        setCooktop(defaults.cooktop);
        setHoodType(defaults.hoodType);
      }
    } catch {
      // Ignore storage read errors
    }
  }, [defaults]);

  useEffect(() => {
    try {
      const payload: PersistedKitchenShield = {
        cooktop,
        hoodType,
        filterDays,
        filterInstalledDate,
        habits,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [cooktop, hoodType, filterDays, filterInstalledDate, habits]);

  useEffect(() => {
    if (!roiModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRoiModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [roiModalOpen]);

  const hasAsthma =
    profile.sensitivities.includes("Asthma") ||
    profile.sensitivities.includes("COPD / Bronchitis");
  const hasInfants = profile.members.children > 0;

  const impact = calculateKitchenShieldImpact({
    cooktop,
    hoodType,
    filterDays,
    hasAsthma,
    hasInfants,
    habits,
  });

  const handleFilterDaysChange = (nextDays: number) => {
    if (prevFilterDaysRef.current < 19 && nextDays >= 19) {
      triggerHaptic("caution");
    }
    prevFilterDaysRef.current = nextDays;
    setFilterDays(nextDays);
    setFilterInstalledDate(
      new Date(Date.now() - nextDays * 86400_000).toISOString().slice(0, 10)
    );
  };

  const toggleHabit = (key: keyof CookingHabits) => {
    triggerHaptic("light");
    setHabits((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      aria-label="Kitchen Lung-Shield and Filter Monitor"
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Kitchen Lung-Shield &amp; Range Hood Monitor
          </h3>
          <p className="text-xs text-slate-500">
            NO2 Reduction: <strong>-{impact.no2ReductionPct}%</strong> · PM2.5
            Reduction: <strong>-{impact.pm25ReductionPct}%</strong> · Bedroom
            Spread Blocked: <strong>{impact.bedroomMigrationReductionPct}%</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRoiModalOpen(true)}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition cursor-pointer flex items-center gap-1.5"
        >
          <Zap className="w-3.5 h-3.5" />
          Compare Induction Switch
        </button>
      </div>

      {/* Appliance & Exhaust Controls */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700 block">
            Cooktop Fuel
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCooktop("GAS")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer flex items-center justify-center gap-1.5 ${
                cooktop === "GAS"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Gas (LPG / Piped)
            </button>
            <button
              type="button"
              onClick={() => setCooktop("INDUCTION")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer flex items-center justify-center gap-1.5 ${
                cooktop === "INDUCTION"
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Induction / Electric
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="kitchen-hood-select"
            className="text-xs font-semibold text-slate-700 block"
          >
            Exhaust &amp; Filtration
          </label>
          <select
            id="kitchen-hood-select"
            value={hoodType}
            onChange={(e) => setHoodType(e.target.value as HoodType)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800"
          >
            <option value="DUCTED_EXTERNAL">External Ducted Exhaust</option>
            <option value="RECIRCULATING_CARBON">Recirculating Carbon Filter</option>
            <option value="WALL_EXHAUST">Wall Exhaust Fan</option>
            <option value="NONE">No Hood</option>
          </select>
        </div>
      </div>

      {/* Recirculating Carbon Filter Saturation Tracker */}
      {hoodType === "RECIRCULATING_CARBON" && (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="carbon-filter-days"
              className="text-xs font-bold text-slate-800"
            >
              Carbon Filter Age: {filterDays} days (Installed {filterInstalledDate})
            </label>
            {filterDays < 19 ? (
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Active Carbon Filter (Effective NO2 Capture:{" "}
                {impact.effectiveCarbonNo2CapturePct}%)
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                Saturated ({impact.effectiveCarbonNo2CapturePct}% NO2 capture)
              </span>
            )}
          </div>

          <input
            id="carbon-filter-days"
            type="range"
            min={0}
            max={60}
            value={filterDays}
            onChange={(e) => handleFilterDaysChange(Number(e.target.value))}
            className="w-full accent-slate-900 cursor-pointer"
          />

          {impact.filterExhausted && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-amber-100 border border-red-300 text-red-900 text-xs font-semibold flex items-start gap-2 animate-pulse"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
              <span>
                ⚠️ Carbon Filter Saturated: Capture dropped from 60% to &lt;20%.
                Replace filter or switch to back-burner + window assist.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Negative Pressure Make-up Air Tip for Ducted Chimneys */}
      {hoodType === "DUCTED_EXTERNAL" && (
        <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-950 font-medium">
          💡 <strong>Make-Up Air Tip:</strong> Crack a small window furthest
          from street traffic just 1 inch to provide clean make-up air for the
          chimney exhaust and prevent negative-pressure smog drafts.
        </div>
      )}

      {/* Clinical Advisory Banner */}
      <div
        className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
          impact.clinicalRiskFlag
            ? "bg-red-50 border-red-200 text-red-900"
            : "bg-emerald-50 border-emerald-200 text-emerald-900"
        }`}
      >
        {impact.clinicalRiskFlag ? (
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
        ) : (
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
        )}
        <span>{impact.clinicalAdvisory}</span>
      </div>

      {/* 4-Step Cooking Protocol */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-slate-800">
          4-Step Kitchen Exposure Protocol
        </p>
        <div className="grid sm:grid-cols-2 gap-2">
          {(
            [
              [
                "preExhaust",
                "Pre-exhaust: Turn exhaust fan on 2 minutes before igniting flame.",
              ],
              [
                "rearBurner",
                "Rear Burner Priority: Use back burners for frying/sautéing (~2x capture).",
              ],
              [
                "bedroomDoorsClosed",
                "Bedroom Isolation: Close all bedroom doors (blocks 78% particle spread).",
              ],
              [
                "postCookFlush",
                "Post-Cooking Flush: Run exhaust 15–20 minutes after flame off.",
              ],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-start gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={habits[key]}
                onChange={() => toggleHabit(key)}
                className="mt-0.5 accent-slate-900"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Induction ROI Comparison Modal */}
      {roiModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="induction-roi-title"
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h4 id="induction-roi-title" className="text-base font-bold text-slate-900">
                Induction Switch vs. HEPA Purifier ROI
              </h4>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setRoiModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-emerald-950">
                    Single Induction Plate: ₹2,200–₹3,200 (One-Time)
                  </p>
                  <p>
                    Eliminates LPG combustion at the source and guarantees a{" "}
                    <strong>51% reduction in median kitchen NO2</strong> within 90 days.
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-slate-900">
                  HEPA Air Purifier: ₹15,000+ (Plus ₹3,000/yr Filter Refills)
                </p>
                <p>
                  Captures PM2.5 particulates after emission, but standard HEPA media
                  does not neutralize gas-stove NO2 without heavy activated carbon.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
