"use client";

import { ArrowRight, CheckSquare, Square, Shield, Leaf } from "lucide-react";
import type { SustainableSwap } from "@jatayu/types";

interface SwapImpactCardProps {
  swap: SustainableSwap;
  checked: boolean;
  onToggle: (id: string) => void;
}

export function SwapImpactCard({
  swap,
  checked,
  onToggle,
}: SwapImpactCardProps) {
  return (
    <div
      className={`bg-white rounded-xl border p-4 sm:p-5 transition ${
        checked ? "border-emerald-400 bg-emerald-50/20" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <span className="line-through text-slate-400">
            {swap.currentHabit}
          </span>
          <ArrowRight className="w-4 h-4 text-emerald-600" />
          <span className="font-bold text-slate-900">
            {swap.recommendedSwap}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggle(swap.id)}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition cursor-pointer shrink-0"
        >
          {checked ? (
            <CheckSquare className="w-4 h-4 text-emerald-600" />
          ) : (
            <Square className="w-4 h-4 text-slate-400" />
          )}
          {checked ? "Done Today" : "Mark Done"}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5 mt-3">
        <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-950 flex items-start gap-2">
          <Shield className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
          <span>
            <strong>Personal Health:</strong> {swap.personalHealthImpact}
          </span>
        </div>
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2">
          <Leaf className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>
            <strong>Community Air:</strong> {swap.communityEmissionImpact}
          </span>
        </div>
      </div>

      <p className="text-xs text-slate-600 mt-2.5 italic">
        💡 {swap.humanAnalogy}
      </p>
    </div>
  );
}
