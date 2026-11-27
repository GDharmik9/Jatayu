"use client";

import { useMemo, useRef, useState } from "react";
import { Activity, AlertTriangle, Cigarette } from "lucide-react";
import type { HouseholdProfile } from "@jatayu/types";
import { useHaptics } from "@/hooks/useHaptics";
import {
  calculatePersonalLungLoad,
  type HouseholdVulnerabilityProfile,
  type MicroenvironmentExposure,
} from "@/utils/exposureCalculator";

interface LungLoadTrackerCardProps {
  profile: HouseholdProfile;
  ambientPm25: number;
}

export function LungLoadTrackerCard({
  profile,
  ambientPm25,
}: LungLoadTrackerCardProps) {
  const [sleepHours, setSleepHours] = useState(8);
  const [officeHours, setOfficeHours] = useState(8);
  const [commuteHours, setCommuteHours] = useState(2);
  const [homeActiveHours, setHomeActiveHours] = useState(6);

  const { triggerHaptic } = useHaptics();
  const prevCigRef = useRef<number>(0);

  const vulnerabilityProfile = useMemo<HouseholdVulnerabilityProfile>(
    () => ({
      hasToddlerOrInfant: profile.members.children > 0,
      hasSenior: profile.members.seniors > 0,
      hasAsthmaOrCopd:
        profile.sensitivities.includes("Asthma") ||
        profile.sensitivities.includes("COPD / Bronchitis"),
      hasGasStove: profile.cookingFuel !== "Electric / Induction",
      hasPurifier: profile.purifiersOwned > 0,
    }),
    [profile]
  );

  const indoorFactor = profile.purifiersOwned > 0 ? 0.45 : 0.72;
  const environments = useMemo<MicroenvironmentExposure[]>(
    () => [
      {
        name: "Bedroom",
        hours: sleepHours,
        estimatedPm25: Math.round(ambientPm25 * indoorFactor),
        intensity: "SLEEP",
      },
      {
        name: "Office/School",
        hours: officeHours,
        estimatedPm25: Math.round(ambientPm25 * 0.65),
        intensity: "SEDENTARY_INDOOR",
      },
      {
        name: "Commute",
        hours: commuteHours,
        estimatedPm25: Math.round(ambientPm25 * 1.15),
        intensity: "ACTIVE_TRANSIT",
      },
      {
        name: "Living/Kitchen",
        hours: homeActiveHours,
        estimatedPm25: Math.round(
          ambientPm25 * indoorFactor + (vulnerabilityProfile.hasGasStove ? 25 : 0)
        ),
        intensity: "ACTIVE_TRANSIT",
      },
    ],
    [
      sleepHours,
      officeHours,
      commuteHours,
      homeActiveHours,
      ambientPm25,
      indoorFactor,
      vulnerabilityProfile.hasGasStove,
    ]
  );

  const result = useMemo(
    () => calculatePersonalLungLoad(vulnerabilityProfile, environments),
    [vulnerabilityProfile, environments]
  );

  const handleSliderChange = (setter: (v: number) => void, val: number) => {
    setter(val);
    if (result.cigaretteEquivalent > 5.0 && prevCigRef.current <= 5.0) {
      triggerHaptic("danger");
    } else {
      triggerHaptic("light");
    }
    prevCigRef.current = result.cigaretteEquivalent;
  };

  const tierStyle =
    result.clinicalRiskTier === "HAZARDOUS"
      ? "bg-red-100 text-red-900 border-red-200"
      : result.clinicalRiskTier === "ELEVATED"
      ? "bg-amber-100 text-amber-900 border-amber-200"
      : result.clinicalRiskTier === "MODERATE"
      ? "bg-yellow-100 text-yellow-900 border-yellow-200"
      : "bg-emerald-100 text-emerald-900 border-emerald-200";

  return (
    <section
      aria-label="Personal Lung-Load & Cigarette-Equivalent Tracker"
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Microenvironmental Lung-Load &amp; Dose Log
            </h3>
            <p className="text-xs text-slate-500">
              Top contributor: <strong>{result.topDoseContributor}</strong> · WHO
              2021 24h Limit: 15 µg/m³
            </p>
          </div>
        </div>

        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${tierStyle}`}>
          {result.clinicalRiskTier} LUNG LOAD
        </span>
      </div>

      {/* Visual Exposure Summary */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-[11px] font-semibold text-slate-500">
            TODAY&apos;S INHALED PM2.5
          </p>
          <p className="text-xl font-extrabold text-slate-900 mt-1">
            {result.totalInhaledDoseUg.toLocaleString()} µg
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
          <p className="text-[11px] font-semibold text-amber-800 flex items-center gap-1">
            <Cigarette className="w-3.5 h-3.5" /> BERKELEY EARTH EQUIVALENCE
          </p>
          <p className="text-sm font-bold text-slate-900 mt-1">
            Equivalent to Smoking {result.cigaretteEquivalent} Cigarettes passively today
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200">
          <p className="text-[11px] font-semibold text-red-700">
            WHO 24H EXCEEDANCE
          </p>
          <p className="text-xl font-extrabold text-red-900 mt-1">
            {result.who24hExceedanceRatio}×
          </p>
          <p className="text-[11px] text-red-700">over WHO clean air limit</p>
        </div>
      </div>

      {/* Interactive 24-Hour Day Allocation Sliders */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            id: "lung-sleep",
            label: "Sleep (Bedroom)",
            val: sleepHours,
            setter: setSleepHours,
            max: 12,
          },
          {
            id: "lung-office",
            label: "Office / School",
            val: officeHours,
            setter: setOfficeHours,
            max: 12,
          },
          {
            id: "lung-commute",
            label: "Commute / Transit",
            val: commuteHours,
            setter: setCommuteHours,
            max: 6,
          },
          {
            id: "lung-home",
            label: "Home Active / Cooking",
            val: homeActiveHours,
            setter: setHomeActiveHours,
            max: 12,
          },
        ].map((item) => (
          <div key={item.id} className="space-y-1">
            <label
              htmlFor={item.id}
              className="text-xs font-semibold text-slate-700 flex justify-between"
            >
              <span>{item.label}</span>
              <span>{item.val}h</span>
            </label>
            <input
              id={item.id}
              type="range"
              min={0}
              max={item.max}
              step={1}
              value={item.val}
              onChange={(e) =>
                handleSliderChange(item.setter, Number(e.target.value))
              }
              className="w-full accent-slate-900 cursor-pointer"
            />
          </div>
        ))}
      </div>

      {/* Medical Alert Callout Boxes */}
      {result.demographicAlerts.length > 0 && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 space-y-1.5"
        >
          {result.demographicAlerts.map((alert, idx) => (
            <p key={idx} className="flex items-start gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{alert}</span>
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
