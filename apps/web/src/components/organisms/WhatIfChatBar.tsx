"use client";

import { useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  PanelRightClose,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  HouseholdProfile,
  SupportedLanguage,
  TelemetryContext,
  WhatIfSimulationResponse,
} from "@jatayu/types";
import { Button, Input } from "@/components/atoms";
import { QuickPromptChips, VoiceMicButton } from "@/components/molecules";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { getUiTranslations } from "@/i18n/translations";
import { runWhatIfSimulation } from "@/services/apiClient";

interface ChatEntry {
  id: string;
  query: string;
  result: WhatIfSimulationResponse;
}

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
  const t = getUiTranslations(language);
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState("");
  const [simulating, setSimulating] = useState(false);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [simError, setSimError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { isListening, voiceError, toggleListening } = useVoiceInput(
    language,
    (spoken) => setQuery(spoken)
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [messages, simulating]);

  const runSimulation = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setOpen(true);
    setSimulating(true);
    setSimError(null);
    setQuery("");
    try {
      const data = await runWhatIfSimulation({
        message: trimmed,
        telemetry,
        profile,
        preferredLanguage: language,
      });
      setMessages((prev) => [
        ...prev,
        { id: `sim-${Date.now()}-${prev.length}`, query: trimmed, result: data },
      ]);
    } catch (err) {
      setSimError(err instanceof Error ? err.message : "Simulation failed.");
    } finally {
      setSimulating(false);
    }
  };

  if (!open) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-xl border border-slate-700 transition cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-amber-400" />
          <span>Ask Jatayu AI</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Jatayu What-If AI Assistant"
      className="fixed top-16 bottom-0 right-0 z-40 w-full sm:w-96 bg-white border-l border-slate-200 shadow-2xl flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-900 text-white shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <p className="text-xs font-extrabold tracking-wide">
              Jatayu What-If AI
            </p>
            <p className="text-[11px] text-slate-300">
              {telemetry.city} • AQI {telemetry.aqi}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button
              type="button"
              aria-label="Clear chat history"
              onClick={() => setMessages([])}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              title="Clear history"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label="Hide AI chat"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <PanelRightClose className="w-4 h-4" />
            <span>Hide</span>
          </button>
        </div>
      </div>

      {/* Scrollable Chat History */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-5 bg-slate-50/60">
        {messages.length === 0 && !simulating && (
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2 text-xs text-slate-600 leading-relaxed">
            <p className="font-bold text-slate-900 text-sm">
              Compare Real-Life Trade-Offs
            </p>
            <p>
              Ask about a commute, outdoor errand, or mask choice. Jatayu
              compares personal PM2.5 exposure and community CO₂/NOₓ emissions
              using your household profile.
            </p>
          </div>
        )}

        {messages.map((entry) => (
          <div key={entry.id} className="space-y-3">
            {/* User Prompt Bubble */}
            <div className="flex justify-end">
              <div className="max-w-[85%] px-3.5 py-2 rounded-2xl rounded-tr-xs bg-slate-900 text-white text-xs font-medium leading-relaxed shadow-xs">
                {entry.query}
              </div>
            </div>

            {/* AI Structured Response */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                {entry.result.scenarioTitle}
              </h3>

              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-1.5">
                <span className="text-xs font-extrabold text-red-900 block">
                  Option A: {entry.result.optionA.label}
                </span>
                <p className="text-xs text-slate-800 leading-relaxed">
                  <strong className="text-red-800">Exposure:</strong>{" "}
                  {entry.result.optionA.personalExposureDelta}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-red-800">Emissions:</strong>{" "}
                  {entry.result.optionA.communityEmissions}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <span className="text-xs font-extrabold text-emerald-900 block">
                  Option B: {entry.result.optionB.label}
                </span>
                <p className="text-xs text-slate-800 leading-relaxed">
                  <strong className="text-emerald-800">Exposure:</strong>{" "}
                  {entry.result.optionB.personalExposureDelta}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-emerald-800">Emissions:</strong>{" "}
                  {entry.result.optionB.communityEmissions}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
                <p className="text-xs font-extrabold text-slate-900">
                  Same-Day Mitigation &amp; Offset
                </p>
                <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-700 leading-relaxed">
                  {entry.result.sameDayOffsetMicroPlan.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 font-medium leading-relaxed">
                💡 {entry.result.humanAnalogy}
              </div>
            </div>
          </div>
        ))}

        {simulating && (
          <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 animate-pulse">
            Analyzing exposure &amp; emission trade-offs...
          </div>
        )}

        {simError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-semibold">
            {simError}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Pinned Footer Controls & Input */}
      <div className="p-3.5 border-t border-slate-200 bg-white space-y-2.5 shrink-0">
        <QuickPromptChips
          prompts={t.chat.quickPrompts}
          onSelect={(chip) => {
            runSimulation(chip);
          }}
        />

        {voiceError && (
          <p className="text-xs text-red-600 font-medium">{voiceError}</p>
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
            placeholder={t.chat.placeholder}
            className="flex-1 py-2 border-slate-300 text-xs"
          />
          <Button
            type="submit"
            disabled={simulating || !query.trim()}
            size="sm"
            className="py-2 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{simulating ? t.chat.simulating : t.chat.simulate}</span>
          </Button>
        </form>
      </div>
    </aside>
  );
}
