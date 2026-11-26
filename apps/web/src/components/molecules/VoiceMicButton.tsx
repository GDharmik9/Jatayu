"use client";

import { Mic, MicOff } from "lucide-react";

interface VoiceMicButtonProps {
  isListening: boolean;
  onClick: () => void;
}

export function VoiceMicButton({
  isListening,
  onClick,
}: VoiceMicButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Voice Input"
      aria-label="Voice Input"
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
  );
}
