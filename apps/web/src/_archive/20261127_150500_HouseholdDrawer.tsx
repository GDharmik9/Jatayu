/**
 * @deprecated Superseded by Atomic Design implementation on 2026-11-27.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
"use client";

import { useState, useEffect } from "react";
import { X, ShieldCheck } from "lucide-react";
import type { HouseholdProfile, RespiratorySensitivity } from "@jatayu/types";

interface HouseholdDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: HouseholdProfile;
  onSaveAndRecalculate: (updated: HouseholdProfile) => void;
}

const SENSITIVITY_OPTIONS: RespiratorySensitivity[] = [
  "Asthma",
  "COPD / Bronchitis",
  "Allergic Rhinitis",
  "Heart Condition",
  "Diabetes / Metabolic",
];

export default function HouseholdDrawer({
  open,
  onClose,
  profile,
  onSaveAndRecalculate,
}: HouseholdDrawerProps) {
  const [draft, setDraft] = useState<HouseholdProfile>(profile);

  useEffect(() => {
    setDraft(profile);
  }, [profile, open]);

  if (!open) return null;

  const toggleSensitivity = (item: RespiratorySensitivity) => {
    setDraft((prev) => ({
      ...prev,
      sensitivities: prev.sensitivities.includes(item)
        ? prev.sensitivities.filter((s) => s !== item)
        : [...prev.sensitivities, item],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between">
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Personalize Your Family Shield
              </h2>
              <p className="text-xs text-slate-500">
                Jatayu tailors safe windows, DIY hacks & swaps to your exact setup.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Family Members */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
              Household Members
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { key: "adults", label: "Adults" },
                  { key: "children", label: "Kids (<12y)" },
                  { key: "seniors", label: "Seniors (60+)" },
                  { key: "pregnant", label: "Pregnant" },
                ] as const
              ).map(({ key, label }) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                >
                  <span className="text-xs font-semibold text-slate-700">
                    {label}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          members: {
                            ...p.members,
                            [key]: Math.max(0, p.members[key] - 1),
                          },
                        }))
                      }
                      className="w-6 h-6 rounded-md bg-white border border-slate-300 text-xs font-bold"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold w-4 text-center">
                      {draft.members[key]}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          members: { ...p.members, [key]: p.members[key] + 1 },
                        }))
                      }
                      className="w-6 h-6 rounded-md bg-white border border-slate-300 text-xs font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sensitivities */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
              Health & Respiratory Sensitivities
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SENSITIVITY_OPTIONS.map((item) => {
                const active = draft.sensitivities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleSensitivity(item)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                      active
                        ? "bg-red-50 border-red-300 text-red-700"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Home Setup */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Air Purifiers
              </label>
              <select
                value={draft.purifiersOwned}
                onChange={(e) =>
                  setDraft({ ...draft, purifiersOwned: Number(e.target.value) })
                }
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value={0}>0 (None)</option>
                <option value={1}>1 Purifier</option>
                <option value={2}>2+ Purifiers</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Cooking Fuel
              </label>
              <select
                value={draft.cookingFuel}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    cookingFuel: e.target.value as HouseholdProfile["cookingFuel"],
                  })
                }
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="LPG / Piped Gas">LPG / Piped Gas</option>
                <option value="Electric / Induction">Electric / Induction</option>
                <option value="Solid Fuel / Biomass">Solid Fuel / Biomass</option>
              </select>
            </div>
          </div>

          {/* Commute & Distance */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Primary Commute
              </label>
              <select
                value={draft.primaryCommute}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    primaryCommute: e.target
                      .value as HouseholdProfile["primaryCommute"],
                  })
                }
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="Solo Car">Solo Car</option>
                <option value="Two-Wheeler">Two-Wheeler</option>
                <option value="Metro / Bus">Metro / Bus</option>
                <option value="Walk / Cycle">Walk / Cycle</option>
                <option value="Work From Home">Work From Home</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                One-Way Distance ({draft.commuteDistanceKm} km)
              </label>
              <input
                type="range"
                min={0}
                max={40}
                value={draft.commuteDistanceKm}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    commuteDistanceKm: Number(e.target.value),
                  })
                }
                className="w-full mt-2 accent-slate-900"
              />
            </div>
          </div>

          {/* Budget Preference */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Hack & Upgrade Budget
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  "Zero-Cost / DIY Only",
                  "Low-Cost (< ₹2,000)",
                  "Flexible",
                ] as const
              ).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setDraft({ ...draft, budgetTier: tier })}
                  className={`p-2 rounded-xl border text-[11px] font-bold text-center transition ${
                    draft.budgetTier === tier
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSaveAndRecalculate(draft)}
          className="mt-6 w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          Save & Recalculate Jatayu Plan
        </button>
      </div>
    </div>
  );
}

