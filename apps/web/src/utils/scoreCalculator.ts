import type { SustainableSwap } from "@jatayu/types";

export interface ShieldScoreStats {
  activeCount: number;
  totalCount: number;
  shieldScore: number;
  totalPmDrop: number;
  totalCo2: string;
  totalNox: string;
}

export function computeShieldScoreStats(
  swaps: SustainableSwap[],
  completedIds: string[]
): ShieldScoreStats {
  const activeSwaps = swaps.filter((s) => completedIds.includes(s.id));
  const totalCo2 = activeSwaps
    .reduce((acc, s) => acc + s.co2SavedKg, 0)
    .toFixed(2);
  const totalNox = activeSwaps
    .reduce((acc, s) => acc + s.noxSavedGrams, 0)
    .toFixed(2);
  const totalPmDrop = Math.min(
    85,
    activeSwaps.reduce((acc, s) => acc + s.pm25ReductionPercent, 0)
  );
  const shieldScore =
    swaps.length > 0 ? Math.round((activeSwaps.length / swaps.length) * 100) : 0;

  return {
    activeCount: activeSwaps.length,
    totalCount: swaps.length,
    shieldScore,
    totalPmDrop,
    totalCo2,
    totalNox,
  };
}

export interface CalculatedShieldScore {
  score: number;
  pm25ReducedPercent: number;
  co2SavedKg: number;
  noxSavedGrams: number;
  aqi?: number;
}

export function calculateShieldScore(
  completedSwapIds: string[],
  swapsOrTotal: SustainableSwap[] | number,
  aqi?: number
): CalculatedShieldScore {
  if (typeof swapsOrTotal === "number") {
    const score =
      swapsOrTotal > 0
        ? Math.min(100, Math.round((completedSwapIds.length / swapsOrTotal) * 100))
        : 0;
    return {
      score,
      pm25ReducedPercent: 0,
      co2SavedKg: 0,
      noxSavedGrams: 0,
      aqi,
    };
  }

  const stats = computeShieldScoreStats(swapsOrTotal, completedSwapIds);
  return {
    score: stats.shieldScore,
    pm25ReducedPercent: stats.totalPmDrop,
    co2SavedKg: Number(stats.totalCo2),
    noxSavedGrams: Number(stats.totalNox),
    aqi,
  };
}
