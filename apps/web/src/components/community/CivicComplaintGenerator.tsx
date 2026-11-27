"use client";

import { useMemo, useState } from "react";
import { Bell, Check, Copy, ExternalLink, FileWarning, MapPin, Upload } from "lucide-react";
import type { TelemetryContext } from "@jatayu/types";
import { useHaptics } from "@/hooks/useHaptics";
import {
  generateComplaintText,
  type LanguageMode,
  type WasteType,
} from "@/utils/complaintTemplates";
import { extractExifMetadata } from "@/utils/exifReader";

interface CivicComplaintGeneratorProps {
  city: string;
  telemetry: TelemetryContext;
}

export function CivicComplaintGenerator({
  city,
  telemetry,
}: CivicComplaintGeneratorProps) {
  const [wasteType, setWasteType] = useState<WasteType>("DRY_LEAVES_BIOMASS");
  const [locality, setLocality] = useState(`${city} Ward / Sector`);
  const [landmark, setLandmark] = useState("Main Park Gate");
  const [latitude, setLatitude] = useState<number | undefined>(telemetry.lat);
  const [longitude, setLongitude] = useState<number | undefined>(telemetry.lon);
  const [capturedAt, setCapturedAt] = useState<string>(telemetry.timestamp);
  const [exifStatus, setExifStatus] = useState<string | null>(null);
  const [langTab, setLangTab] = useState<LanguageMode>("EN");
  const [copied, setCopied] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(false);

  const { triggerHaptic } = useHaptics();

  const windMps = Number((telemetry.windSpeedKmh / 3.6).toFixed(2));
  const currentVc = Math.round(telemetry.boundaryLayerHeightM * windMps);

  const complaintText = useMemo(
    () =>
      generateComplaintText(
        {
          latitude,
          longitude,
          timestamp: capturedAt,
          locality,
          landmark,
          wasteType,
          currentAqi: telemetry.aqi,
          currentPblhMeters: telemetry.boundaryLayerHeightM,
          currentWindSpeedMps: windMps,
          currentVc,
        },
        langTab
      ),
    [
      latitude,
      longitude,
      capturedAt,
      locality,
      landmark,
      wasteType,
      telemetry.aqi,
      telemetry.boundaryLayerHeightM,
      windMps,
      currentVc,
      langTab,
    ]
  );

  const handlePhotoUpload = async (file: File | null) => {
    if (!file) return;
    const meta = await extractExifMetadata(file);
    setCapturedAt(meta.capturedAt);
    if (meta.hasExifGps && meta.latitude !== undefined && meta.longitude !== undefined) {
      setLatitude(meta.latitude);
      setLongitude(meta.longitude);
      setExifStatus(`EXIF GPS extracted (${meta.latitude}, ${meta.longitude})`);
    } else {
      setExifStatus("Photo attached (using live city GPS fallback)");
    }
    triggerHaptic("light");
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(complaintText);
    triggerHaptic("success");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEnableBurnAlerts = async () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      const perm = await Notification.requestPermission();
      setAlertsEnabled(perm === "granted");
    } else {
      setAlertsEnabled(true);
    }
    triggerHaptic("success");
  };

  return (
    <section
      aria-label="1-Click Multilingual Municipal Complaint Drafter"
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-red-50 text-red-700">
            <FileWarning className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              1-Click Multilingual Municipal Complaint Drafter
            </h3>
            <p className="text-xs text-slate-500">
              Auto-attaches CAQM GRAP, Section 133 CrPC &amp; live inversion telemetry.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleEnableBurnAlerts()}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer flex items-center gap-1.5 ${
            alertsEnabled
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-slate-50 text-slate-700 border-slate-200"
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          {alertsEnabled ? "Burn Alerts Active" : "Enable Burn Alerts"}
        </button>
      </div>

      {/* Scientific Evidence Badge */}
      <div className="p-3 rounded-xl bg-slate-900 text-white text-xs font-semibold flex flex-wrap items-center justify-between gap-2">
        <span>
          🔬 Scientific Evidence Attached: Atmospheric Inversion Cap Active (
          {telemetry.boundaryLayerHeightM}m)
        </span>
        <span className="text-amber-300">
          AQI {telemetry.aqi} · VC {currentVc} m²/s
        </span>
      </div>

      {/* Incident Intake */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="waste-type-select"
            className="text-xs font-semibold text-slate-700 block"
          >
            Violation / Waste Type
          </label>
          <select
            id="waste-type-select"
            value={wasteType}
            onChange={(e) => setWasteType(e.target.value as WasteType)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800"
          >
            <option value="DRY_LEAVES_BIOMASS">Dry Leaves / Garden Waste</option>
            <option value="MUNICIPAL_GARBAGE">Municipal Solid Waste</option>
            <option value="PLASTIC_INDUSTRIAL">Plastic / Rubber Scrap</option>
            <option value="CONSTRUCTION_DUST">Construction Dust</option>
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="complaint-locality"
            className="text-xs font-semibold text-slate-700 block"
          >
            Ward / Locality
          </label>
          <input
            id="complaint-locality"
            type="text"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="complaint-landmark"
            className="text-xs font-semibold text-slate-700 block"
          >
            Nearest Landmark
          </label>
          <input
            id="complaint-landmark"
            type="text"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs"
          />
        </div>
      </div>

      {/* Photo EXIF Dropzone */}
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handlePhotoUpload(e.dataTransfer.files?.[0] ?? null);
        }}
        className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer text-xs"
      >
        <span className="flex items-center gap-2 font-semibold text-slate-700">
          <Upload className="w-4 h-4 text-slate-600" />
          Upload burn photo to auto-extract EXIF GPS &amp; timestamp
        </span>
        <span className="flex items-center gap-1 text-slate-500">
          <MapPin className="w-3.5 h-3.5" />
          {exifStatus ?? `${latitude?.toFixed(4)}, ${longitude?.toFixed(4)}`}
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => void handlePhotoUpload(e.target.files?.[0] ?? null)}
        />
      </label>

      {/* Multi-Tab Language Switcher */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Complaint Language">
        {(
          [
            ["EN", "English (Portal/MCD 311)"],
            ["HI", "मानक हिन्दी (Police/Ward)"],
            ["HINGLISH", "Hinglish (RWA WhatsApp)"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={langTab === key}
            onClick={() => setLangTab(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
              langTab === key
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Live Preview */}
      <pre className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">
        {complaintText}
      </pre>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer flex items-center gap-1.5"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? "Copied!" : "Copy Complaint"}
        </button>

        <a
          href={`https://wa.me/?text=${encodeURIComponent(complaintText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 flex items-center gap-1.5"
        >
          Share to WhatsApp
        </a>

        <a
          href="https://mcdonline.nic.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 flex items-center gap-1.5"
        >
          <ExternalLink className="w-4 h-4" />
          Submit to MCD 311 / Portal
        </a>
      </div>
    </section>
  );
}
