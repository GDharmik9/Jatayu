"use client";

import { useCallback, useState } from "react";
import { Share2 } from "lucide-react";
import type { SustainableSwap } from "@jatayu/types";
import { Button } from "@/components/atoms";
import { SwapImpactCard } from "@/components/molecules";
import { CleanBreathScorecardCanvas } from "@/components/impact/CleanBreathScorecardCanvas";
import { CommuteSimulatorCard } from "@/components/impact/CommuteSimulatorCard";
import type { CommuteImpactResult } from "@/utils/commuteLca";
import { computeShieldScoreStats } from "@/utils/scoreCalculator";
import { CleanBreathScorecardModal } from "./CleanBreathScorecardModal";

interface ImpactSwapsSectionProps {
  swaps: SustainableSwap[];
  completedIds: string[];
  onToggleSwap: (id: string) => void;
  city: string;
  aqi: number;
  pm25?: number;
}

export function ImpactSwapsSection({
  swaps,
  completedIds,
  onToggleSwap,
  city,
  aqi,
  pm25 = 180,
}: ImpactSwapsSectionProps) {
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [tripImpact, setTripImpact] = useState<CommuteImpactResult | null>(null);
  const { shieldScore, totalPmDrop, totalCo2, totalNox } =
    computeShieldScoreStats(swaps, completedIds);

  const handleTripImpactChange = useCallback((impact: CommuteImpactResult) => {
    setTripImpact(impact);
  }, []);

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

      <CommuteSimulatorCard
        ambientPm25={pm25}
        onImpactChange={handleTripImpactChange}
      />

      <CleanBreathScorecardCanvas
        city={city}
        pm25SparedMg={tripImpact?.personalPm25AvoidedMg ?? totalPmDrop}
        co2SavedKg={Number(
          ((tripImpact?.communityCo2SavedKg ?? 0) + Number(totalCo2 || 0)).toFixed(2)
        )}
      />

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
