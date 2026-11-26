"use client";

import type { WellnessTip } from "@jatayu/types";

interface WellnessTipCardProps {
  tip: WellnessTip;
}

export function WellnessTipCard({ tip }: WellnessTipCardProps) {
  return (
    <div className="bg-white rounded-xl p-3.5 border border-amber-200/80 space-y-1">
      <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
        {tip.timing}
      </span>
      <h4 className="text-sm font-bold text-slate-900">{tip.title}</h4>
      <p className="text-xs text-slate-600">{tip.action}</p>
      <p className="text-[11px] text-slate-400 italic pt-1">
        {tip.safetyNote}
      </p>
    </div>
  );
}
