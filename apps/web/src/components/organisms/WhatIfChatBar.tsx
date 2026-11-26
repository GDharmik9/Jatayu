"use client";

import { useState } from "react";
import { Send, Sparkles, X } from "lucide-react";
import type {
  HouseholdProfile,
  SupportedLanguage,
  TelemetryContext,
  WhatIfSimulationResponse,
} from "@jatayu/types";
import { Button, Input } from "@/components/atoms";
import { QuickPromptChips, VoiceMicButton } from "@/components/molecules";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { runWhatIfSimulation } from "@/services/apiClient";

const QUICK_PROMPTS = [
  "Compare driving 14 km vs Metro today",
  "Can our senior go for a walk at 7 PM?",
  "How do we offset an urgent car trip?",
] as const;

interface WhatIfChatBarProps {
  telemetry: TelemetryContext;
  profile: HouseholdProfile;
  language: SupportedLanguage;
}

export function WhatIfChatBar({
  telemetry,
  profile,
  language,
}: WhatIfChatBarProps) {
  const [query, setQuery] = useState("");
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<WhatIfSimulationResponse | null>(null);

  const { isListening, voiceError, toggleListening } = useVoiceInput(
    language,
    (spoken) => setQuery(spoken)
  );

  const runSimulation = async (promptText: string) => {
    if (!promptText.trim()) return;
    setSimulating(true);
    try {
      const data = await runWhatIfSimulation({
        message: promptText,
        telemetry,
        profile,
        preferredLanguage: language,
      });
      setResult(data);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 shadow-lg">
      <div className="max-w-5xl mx-auto px-4 py-3 space-y-3">
        {result && (
          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3 relative">
            <button
              type="button"
              aria-label="Close simulation result"
              onClick={() => setResult(null)}
              className="absolute top-3 right-3 text-slate-400 hover:text-white cursor-pointer"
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

        <QuickPromptChips
          prompts={QUICK_PROMPTS}
          onSelect={(chip) => {
            setQuery(chip);
            runSimulation(chip);
          }}
        />

        {voiceError && (
          <p className="text-[11px] text-red-600 font-medium">{voiceError}</p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSimulation(query);
          }}
          className="flex items-center gap-2"
        >
          <VoiceMicButton
            isListening={isListening}
            onClick={toggleListening}
          />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask Jatayu 'What-If' (e.g., We need to drive 15 km at 8 AM with our toddler)..."
            className="flex-1 py-2.5 border-slate-300"
          />
          <Button
            type="submit"
            disabled={simulating || !query.trim()}
            className="py-2.5"
          >
            <Send className="w-4 h-4" />
            <span>{simulating ? "Simulating..." : "Simulate"}</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
