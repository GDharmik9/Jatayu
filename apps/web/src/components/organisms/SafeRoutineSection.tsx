"use client";

import { HeartPulse, ShieldAlert } from "lucide-react";
import type { RoutineBlock, WellnessTip } from "@jatayu/types";
import { RoutineTimelineItem, WellnessTipCard } from "@/components/molecules";

interface SafeRoutineSectionProps {
  routine: RoutineBlock[];
  wellnessTips: WellnessTip[];
  shelterInPlaceMode: boolean;
}

export function SafeRoutineSection({
  routine,
  wellnessTips,
  shelterInPlaceMode,
}: SafeRoutineSectionProps) {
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
