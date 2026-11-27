/**
 * @deprecated Superseded by Atomic Design implementation on 2026-11-27.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
"use client";

import { useState, useRef } from "react";
import { toPng } from "html-to-image";
import {
  ArrowRight,
  CheckSquare,
  Square,
  Share2,
  Download,
  X,
  Leaf,
  Shield,
} from "lucide-react";
import type { SustainableSwap } from "@jatayu/types";

interface ImpactSwapsTabProps {
  swaps: SustainableSwap[];
  completedIds: string[];
  onToggleSwap: (id: string) => void;
  city: string;
  aqi: number;
}

export default function ImpactSwapsTab({
  swaps,
  completedIds,
  onToggleSwap,
  city,
  aqi,
}: ImpactSwapsTabProps) {
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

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

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
    const link = document.createElement("a");
    link.download = `jatayu-clean-breath-scorecard-${city.toLowerCase()}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="space-y-5">
      {/* Live Shield Score Banner */}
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

        <button
          type="button"
          onClick={() => setScorecardOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs transition cursor-pointer shrink-0"
        >
          <Share2 className="w-4 h-4" />
          Generate Clean Breath Scorecard
        </button>
      </div>

      {/* Swap Comparison Cards */}
      <div className="space-y-3">
        {swaps.map((swap) => {
          const checked = completedIds.includes(swap.id);
          return (
            <div
              key={swap.id}
              className={`bg-white rounded-xl border p-4 sm:p-5 transition ${
                checked
                  ? "border-emerald-400 bg-emerald-50/20"
                  : "border-slate-200"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                    <span className="line-through text-slate-400">
                      {swap.currentHabit}
                    </span>
                    <ArrowRight className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-slate-900">
                      {swap.recommendedSwap}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleSwap(swap.id)}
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
                    <strong>Personal Health:</strong>{" "}
                    {swap.personalHealthImpact}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2">
                  <Leaf className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Community Air:</strong>{" "}
                    {swap.communityEmissionImpact}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 mt-2.5 italic">
                💡 {swap.humanAnalogy}
              </p>
            </div>
          );
        })}
      </div>

      {/* Shareable Scorecard Modal */}
      {scorecardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                Family Clean Breath Scorecard
              </h3>
              <button
                type="button"
                onClick={() => setScorecardOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* Exportable Visual Card */}
            <div
              ref={cardRef}
              className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-black tracking-wider text-amber-400 text-sm">
                  🦅 JATAYU AI
                </span>
                <span className="text-xs bg-white/10 px-2.5 py-1 rounded-full">
                  {city} • AQI {aqi}
                </span>
              </div>

              <div>
                <p className="text-xs uppercase text-emerald-300 font-bold">
                  Daily Clean-Air Action Impact
                </p>
                <p className="text-3xl font-black mt-1">
                  -{totalPmDrop}% Inhaled Smog
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15 text-xs">
                <div>
                  <span className="text-slate-300 block">CO₂ Prevented</span>
                  <span className="text-lg font-extrabold text-emerald-400">
                    {totalCo2} kg
                  </span>
                </div>
                <div>
                  <span className="text-slate-300 block">NOₓ Prevented</span>
                  <span className="text-lg font-extrabold text-amber-300">
                    {totalNox} g
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-slate-300">
                Vigilance in every breath — protecting our family &amp;
                neighborhood air.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download PNG for WhatsApp / Social
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

