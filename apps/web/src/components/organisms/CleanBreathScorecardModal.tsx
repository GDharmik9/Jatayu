"use client";

import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Check, Copy, Download, X } from "lucide-react";
import { Button, JatayuLogo } from "@/components/atoms";

interface CleanBreathScorecardModalProps {
  open: boolean;
  onClose: () => void;
  city: string;
  aqi: number;
  totalPmDrop: number;
  totalCo2: string;
  totalNox: string;
}

export function CleanBreathScorecardModal({
  open,
  onClose,
  city,
  aqi,
  totalPmDrop,
  totalCo2,
  totalNox,
}: CleanBreathScorecardModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
    const link = document.createElement("a");
    link.download = `jatayu-clean-breath-scorecard-${city.toLowerCase()}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleCopyWhatsApp = () => {
    const summary = `🦅 Jatayu Clean Breath Scorecard (${city} • AQI ${aqi})\n• -${totalPmDrop}% Inhaled Smog\n• ${totalCo2} kg CO₂ & ${totalNox} g NOₓ prevented today!`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(summary);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scorecard-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3
            id="scorecard-modal-title"
            className="font-bold text-slate-900"
          >
            Family Clean Breath Scorecard
          </h3>
          <button
            type="button"
            aria-label="Close scorecard modal"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div
          ref={cardRef}
          className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-black tracking-wider text-amber-400 text-sm">
              <JatayuLogo className="w-6 h-6" />
              JATAYU AI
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

        <div className="grid grid-cols-2 gap-2">
          <Button onClick={handleDownloadPng} className="w-full py-2.5">
            <Download className="w-4 h-4" />
            Download PNG
          </Button>
          <Button
            variant="secondary"
            onClick={handleCopyWhatsApp}
            className="w-full py-2.5"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copied ? "Copied!" : "Copy WhatsApp Text"}
          </Button>
        </div>
      </div>
    </div>
  );
}
