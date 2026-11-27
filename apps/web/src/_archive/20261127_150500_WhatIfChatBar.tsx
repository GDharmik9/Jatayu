/**
 * @deprecated Superseded by Atomic Design implementation on 2026-11-27.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
"use client";

import { useState } from "react";
import { Mic, MicOff, Send, Sparkles, X } from "lucide-react";
import type {
  HouseholdProfile,
  SupportedLanguage,
  TelemetryContext,
  WhatIfSimulationResponse,
} from "@jatayu/types";
import { useVoiceInput } from "@/hooks/useVoiceInput";

interface WhatIfChatBarProps {
  telemetry: TelemetryContext;
  profile: HouseholdProfile;
  language: SupportedLanguage;
}

export default function WhatIfChatBar({
  telemetry,
  profile,
  language,
}: WhatIfChatBarProps) {
  const [query, setQuery] = useState("");
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<WhatIfSimulationResponse | null>(null);

  const { isListening, voiceError, toggleListening } = useVoiceInput(
    language,
    (spoken) => {
      setQuery(spoken);
    }
  );

  const runSimulation = async (promptText: string) => {
    if (!promptText.trim()) return;
    setSimulating(true);
    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptText,
          telemetry,
          profile,
          preferredLanguage: language,
        }),
      });
      if (!res.ok) return;
      const data: WhatIfSimulationResponse = await res.json();
      setResult(data);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 shadow-lg">
      <div className="max-w-5xl mx-auto px-4 py-3 space-y-3">
        {/* Inline A/B Simulation Result Drawer */}
        {result && (
          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3 relative">
            <button
              type="button"
              onClick={() => setResult(null)}
              className="absolute top-3 right-3 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> {result.scenarioTitle}
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-white/10 border border-white/10">
                <span className="font-bold text-red-300 block">
                  Option A: {result.optionA.label}
                </span>
                <p className="mt-1 text-slate-200">
                  Exposure: {result.optionA.personalExposureDelta}
                </p>
                <p className="text-slate-300">
                  Emissions: {result.optionA.communityEmissions}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-500/40">
                <span className="font-bold text-emerald-300 block">
                  Option B: {result.optionB.label}
                </span>
                <p className="mt-1 text-emerald-100">
                  Exposure: {result.optionB.personalExposureDelta}
                </p>
                <p className="text-emerald-200">
                  Emissions: {result.optionB.communityEmissions}
                </p>
              </div>
            </div>
            <div className="text-xs text-slate-200 space-y-1">
              <p className="font-bold text-white">
                Same-Day Mitigation &amp; Offset:
              </p>
              <ul className="list-disc list-inside space-y-0.5 text-slate-300">
                {result.sameDayOffsetMicroPlan.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
              <p className="text-amber-300 pt-1 italic">
                💡 {result.humanAnalogy}
              </p>
            </div>
          </div>
        )}

        {/* Quick-Prompt Chips */}
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {[
            "Compare driving 14 km vs Metro today",
            "Can our senior go for a walk at 7 PM?",
            "How do we offset an urgent car trip?",
          ].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setQuery(chip);
                runSimulation(chip);
              }}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {voiceError && (
          <p className="text-[11px] text-red-600 font-medium">{voiceError}</p>
        )}

        {/* Input Row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSimulation(query);
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={toggleListening}
            title="Voice Input"
            className={`p-2.5 rounded-xl border transition cursor-pointer ${
              isListening
                ? "bg-red-600 text-white border-red-600 animate-pulse"
                : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
            }`}
          >
            {isListening ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask Jatayu 'What-If' (e.g., We need to drive 15 km at 8 AM with our toddler)..."
            className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-slate-900"
          />

          <button
            type="submit"
            disabled={simulating || !query.trim()}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{simulating ? "Simulating..." : "Simulate"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

