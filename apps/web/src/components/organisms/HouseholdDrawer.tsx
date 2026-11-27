"use client";

import { useState, useEffect } from "react";
import { X, ShieldCheck } from "lucide-react";
import type { HouseholdProfile, RespiratorySensitivity } from "@jatayu/types";
import { Button } from "@/components/atoms";
import { MemberStepper, SensitivityChipGroup } from "@/components/molecules";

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

export function HouseholdDrawer({
  open,
  onClose,
  profile,
  onSaveAndRecalculate,
}: HouseholdDrawerProps) {
  const [draft, setDraft] = useState<HouseholdProfile>(profile);

  useEffect(() => {
    setDraft(profile);
  }, [profile, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="household-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
    >
      <div className="w-full max-w-md bg-white h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between">
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2
                id="household-drawer-title"
                className="text-lg font-bold text-slate-900"
              >
                Personalize Your Family Shield
              </h2>
              <p className="text-xs text-slate-500">
                Jatayu tailors safe windows, DIY hacks &amp; swaps to your exact
                setup.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close drawer"
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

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
                <MemberStepper
                  key={key}
                  label={label}
                  count={draft.members[key]}
                  onDecrement={() =>
                    setDraft((p) => ({
                      ...p,
                      members: {
                        ...p.members,
                        [key]: Math.max(0, p.members[key] - 1),
                      },
                    }))
                  }
                  onIncrement={() =>
                    setDraft((p) => ({
                      ...p,
                      members: { ...p.members, [key]: p.members[key] + 1 },
                    }))
                  }
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
              Health &amp; Respiratory Sensitivities
            </label>
            <SensitivityChipGroup
              options={SENSITIVITY_OPTIONS}
              selected={draft.sensitivities}
              onToggle={toggleSensitivity}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="drawer-purifiers"
                className="block text-xs font-bold uppercase text-slate-500 mb-1"
              >
                Air Purifiers
              </label>
              <select
                id="drawer-purifiers"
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
              <label
                htmlFor="drawer-fuel"
                className="block text-xs font-bold uppercase text-slate-500 mb-1"
              >
                Cooking Fuel
              </label>
              <select
                id="drawer-fuel"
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
                <option value="Electric / Induction">
                  Electric / Induction
                </option>
                <option value="Solid Fuel / Biomass">
                  Solid Fuel / Biomass
                </option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="drawer-floor-level"
              className="block text-xs font-bold uppercase text-slate-500 mb-1"
            >
              Floor Level (High-Rise Shear / Inversion Adjustment)
            </label>
            <select
              id="drawer-floor-level"
              value={draft.floorLevel ?? "Ground–5th"}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  floorLevel: e.target.value as HouseholdProfile["floorLevel"],
                })
              }
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="Ground–5th">Ground–5th Floor</option>
              <option value="6th–15th">6th–15th Floor</option>
              <option value="16th+">16th+ Floor (High-Rise)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="drawer-commute"
                className="block text-xs font-bold uppercase text-slate-500 mb-1"
              >
                Primary Commute
              </label>
              <select
                id="drawer-commute"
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
              <label
                htmlFor="drawer-distance"
                className="block text-xs font-bold uppercase text-slate-500 mb-1"
              >
                One-Way Distance ({draft.commuteDistanceKm} km)
              </label>
              <input
                id="drawer-distance"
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

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Hack &amp; Upgrade Budget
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
                  className={`p-2 rounded-xl border text-[11px] font-bold text-center transition cursor-pointer ${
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

        <Button
          variant="emerald"
          onClick={() => onSaveAndRecalculate(draft)}
          className="mt-6 w-full py-3"
        >
          <ShieldCheck className="w-4 h-4" />
          Save &amp; Recalculate Jatayu Plan
        </Button>
      </div>
    </div>
  );
}
