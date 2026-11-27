"use client";

import { useState } from "react";
import { Box, CheckCircle2, Ruler } from "lucide-react";
import { calculateRoomCADR } from "@/utils/cadrCalculator";

export function CRBoxSizerCard() {
  const [lengthFt, setLengthFt] = useState(16);
  const [widthFt, setWidthFt] = useState(12.5);
  const [heightFt, setHeightFt] = useState(10);
  const [targetACH, setTargetACH] = useState<4 | 6>(6);
  const [existingPurifierCfm, setExistingPurifierCfm] = useState(150);

  const result = calculateRoomCADR(lengthFt, widthFt, heightFt, targetACH);
  const existingPurifierAch = Number(
    ((existingPurifierCfm * 60) / result.roomVolumeCuFt).toFixed(1)
  );

  return (
    <section
      aria-label="Corsi-Rosenthal Box Sizer"
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Corsi-Rosenthal (C-R) Box Sizer
            </h3>
            <p className="text-xs text-slate-500">
              Rutgers MERV 13 Benchmark (~400 CFM · 71% higher CADR than MERV 8)
            </p>
          </div>
        </div>

        <div className="flex gap-1.5" role="group" aria-label="Target ACH">
          <button
            type="button"
            onClick={() => setTargetACH(4)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
              targetACH === 4
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            4 ACH (Standard)
          </button>
          <button
            type="button"
            onClick={() => setTargetACH(6)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
              targetACH === 6
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            6 ACH (High-Smog / Asthma)
          </button>
        </div>
      </div>

      {/* Room Dimension Sliders */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="space-y-1">
          <label htmlFor="cr-length" className="text-xs font-semibold text-slate-700 flex justify-between">
            <span>Length</span>
            <span>{lengthFt} ft ({(lengthFt * 0.3048).toFixed(1)} m)</span>
          </label>
          <input
            id="cr-length"
            type="range"
            min={8}
            max={35}
            step={0.5}
            value={lengthFt}
            onChange={(e) => setLengthFt(Number(e.target.value))}
            className="w-full accent-slate-900 cursor-pointer"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="cr-width" className="text-xs font-semibold text-slate-700 flex justify-between">
            <span>Width</span>
            <span>{widthFt} ft ({(widthFt * 0.3048).toFixed(1)} m)</span>
          </label>
          <input
            id="cr-width"
            type="range"
            min={8}
            max={30}
            step={0.5}
            value={widthFt}
            onChange={(e) => setWidthFt(Number(e.target.value))}
            className="w-full accent-slate-900 cursor-pointer"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="cr-height" className="text-xs font-semibold text-slate-700 flex justify-between">
            <span>Ceiling Height</span>
            <span>{heightFt} ft ({(heightFt * 0.3048).toFixed(1)} m)</span>
          </label>
          <input
            id="cr-height"
            type="range"
            min={8}
            max={14}
            step={0.5}
            value={heightFt}
            onChange={(e) => setHeightFt(Number(e.target.value))}
            className="w-full accent-slate-900 cursor-pointer"
          />
        </div>
      </div>

      {/* Results & Cost Comparison */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <Ruler className="w-3.5 h-3.5" /> TARGET CADR NEEDED
          </p>
          <p className="text-xl font-extrabold text-slate-900 mt-1">
            {result.requiredCadrCfm} CFM
          </p>
          <p className="text-[11px] text-slate-500">
            Volume: {result.roomVolumeCuFt.toLocaleString()} cu ft @ {targetACH} ACH
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
          <p className="text-[11px] font-semibold text-emerald-700">
            RECOMMENDED BUILD
          </p>
          <p className="text-lg font-extrabold text-emerald-950 mt-1">
            {result.crBoxesNeeded}× 20&quot; C-R Cube
          </p>
          <p className="text-[11px] text-emerald-800">
            Or {result.estimatedPCDIYUnitsNeeded}× quiet PC-Fan Arrays (~260 CFM each)
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
          <p className="text-[11px] font-semibold text-amber-800">
            ~{result.costSavingsPct}% COST SAVINGS VS HEPA
          </p>
          <p className="text-sm font-bold text-slate-900 mt-1">
            DIY: ₹{result.diyCostRangeInr.min.toLocaleString()}–₹
            {result.diyCostRangeInr.max.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-600">
            Commercial HEPA: ₹{result.commercialHepaCostRangeInr.min.toLocaleString()}–₹
            {result.commercialHepaCostRangeInr.max.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Existing Purifier Sizing Check */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="existing-purifier-cfm" className="font-semibold text-slate-700">
            Existing Bedroom Purifier CADR (CFM)
          </label>
          <input
            id="existing-purifier-cfm"
            type="number"
            min={0}
            max={600}
            value={existingPurifierCfm}
            onChange={(e) => setExistingPurifierCfm(Number(e.target.value) || 0)}
            className="w-24 px-2 py-1 rounded border border-slate-300 bg-white font-mono text-right"
          />
        </div>
        {existingPurifierCfm > 0 && existingPurifierAch < 2 && (
          <p className="text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5 font-medium">
            ⚠️ Purifier undersized for this room volume ({existingPurifierAch} ACH).
            Move it into a closed bedroom during sleeping hours to achieve true 5 ACH protection.
          </p>
        )}
      </div>

      {/* Local India Assembly Guide */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
        <p className="font-bold text-slate-900 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Local India C-R Cube Assembly Checklist
        </p>
        <p>
          1. Tape 4× 20&quot;×20&quot; MERV 13 filters into a square cube (arrows pointing inward). ·
          2. Seal bottom with thick cardboard base using masking/duct tape. ·
          3. Mount 20&quot; box fan on top blowing upward with a cardboard corner shroud to stop backflow.
        </p>
      </div>
    </section>
  );
}
