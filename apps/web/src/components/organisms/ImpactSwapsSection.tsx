"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import type { SustainableSwap } from "@jatayu/types";
import { Button } from "@/components/atoms";
import { SwapImpactCard } from "@/components/molecules";
import { computeShieldScoreStats } from "@/utils/scoreCalculator";
import { CleanBreathScorecardModal } from "./CleanBreathScorecardModal";

interface ImpactSwapsSectionProps {
  swaps: SustainableSwap[];
  completedIds: string[];
  onToggleSwap: (id: string) => void;
  city: string;
  aqi: number;
}

export function ImpactSwapsSection({
  swaps,
  completedIds,
  onToggleSwap,
  city,
  aqi,
}: ImpactSwapsSectionProps) {
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const { shieldScore, totalPmDrop, totalCo2, totalNox } =
    computeShieldScoreStats(swaps, completedIds);

  return (
    <div className="space-y-5">
      <div className="bg-emerald-900 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Today&apos;s Household Shield Score: {shieldScore}/100
          </p>
          <h3 className="text-lg sm:text-xl font-extrabold mt-1">
            -{totalPmDrop}% Personal PM2.5 • {totalCo2} kg CO₂ &amp; {totalNox}g
            NOₓ Saved
          </h3>
          <p className="text-xs text-emerald-200 mt-0.5">
            Check off swaps below to update your live family impact scorecard.
          </p>
        </div>

        <Button
          variant="amber"
          onClick={() => setScorecardOpen(true)}
          className="shrink-0"
        >
          <Share2 className="w-4 h-4" />
          Generate Clean Breath Scorecard
        </Button>
      </div>

      <div className="space-y-3">
        {swaps.map((swap) => (
          <SwapImpactCard
            key={swap.id}
            swap={swap}
            checked={completedIds.includes(swap.id)}
            onToggle={onToggleSwap}
          />
        ))}
      </div>

      <CleanBreathScorecardModal
        open={scorecardOpen}
        onClose={() => setScorecardOpen(false)}
        city={city}
        aqi={aqi}
        totalPmDrop={totalPmDrop}
        totalCo2={totalCo2}
        totalNox={totalNox}
      />
    </div>
  );
}
