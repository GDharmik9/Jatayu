"use client";

import { useEffect, useRef } from "react";
import { Download, Share2 } from "lucide-react";

interface CleanBreathScorecardCanvasProps {
  city: string;
  pm25SparedMg: number;
  co2SavedKg: number;
}

export function CleanBreathScorecardCanvas({
  city,
  pm25SparedMg,
  co2SavedKg,
}: CleanBreathScorecardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1080;

    // Solid deep slate background
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, W, H);

    // Top-right ambient emerald radial gradient
    const grad = ctx.createRadialGradient(W * 0.85, H * 0.15, 20, W * 0.85, H * 0.15, 480);
    grad.addColorStop(0, "rgba(16, 185, 129, 0.15)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Dual-line rounded emerald border
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, W - 64, H - 64);
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    // Header
    ctx.fillStyle = "#34D399";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🦅 JATAYU ATMOSPHERIC INTELLIGENCE", W / 2, 130);

    const today = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    ctx.fillStyle = "#94A3B8";
    ctx.font = "24px sans-serif";
    ctx.fillText(`${city} • ${today}`, W / 2, 175);

    // Center Hero Badge
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "bold 56px sans-serif";
    ctx.fillText("CLEAN BREATH SCORECARD", W / 2, 310);

    // Card A (Emerald)
    ctx.fillStyle = "#064E3B";
    ctx.fillRect(110, 400, W - 220, 190);
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 3;
    ctx.strokeRect(110, 400, W - 220, 190);

    ctx.fillStyle = "#ECFDF5";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(`-${pm25SparedMg.toFixed(1)} mg PM2.5`, W / 2, 485);
    ctx.fillStyle = "#A7F3D0";
    ctx.font = "26px sans-serif";
    ctx.fillText("Inhaled Dose Spared", W / 2, 540);

    // Card B (Amber)
    ctx.fillStyle = "#451A03";
    ctx.fillRect(110, 640, W - 220, 190);
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 3;
    ctx.strokeRect(110, 640, W - 220, 190);

    ctx.fillStyle = "#FEF3C7";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(`-${co2SavedKg.toFixed(2)} kg CO₂`, W / 2, 725);
    ctx.fillStyle = "#FDE68A";
    ctx.font = "26px sans-serif";
    ctx.fillText("Community Emissions Eliminated", W / 2, 780);

    // Footnote
    ctx.fillStyle = "#94A3B8";
    ctx.font = "22px sans-serif";
    ctx.fillText(
      "Verified via Indo-Gangetic Plain Boundary Layer & Transport LCA Metrics • Built with Gemini",
      W / 2,
      970
    );
  }, [city, pm25SparedMg, co2SavedKg]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = "jatayu-clean-breath-scorecard.png";
    link.click();
  };

  const handleShareWhatsApp = async () => {
    const shareText = `🦅 My Jatayu Clean Breath Scorecard (${city}): -${pm25SparedMg.toFixed(
      1
    )} mg PM2.5 inhaled dose spared & -${co2SavedKg.toFixed(
      2
    )} kg CO₂ eliminated today!`;

    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: "Jatayu Clean Breath Scorecard",
          text: shareText,
        });
        return;
      } catch {
        // Fall through to WhatsApp link
      }
    }

    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section
      aria-label="1080x1080 Clean Breath Scorecard Canvas"
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            1080×1080 Clean Breath Scorecard
          </h3>
          <p className="text-xs text-slate-500">
            High-contrast social export powered by HTML5 Canvas.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={() => void handleShareWhatsApp()}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 cursor-pointer flex items-center gap-1.5"
          >
            <Share2 className="w-4 h-4" />
            Share on WhatsApp
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={1080}
          height={1080}
          className="w-full max-w-[380px] aspect-square rounded-2xl border border-slate-200 shadow-sm"
        />
      </div>
    </section>
  );
}
