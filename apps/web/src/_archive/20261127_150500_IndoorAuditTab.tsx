/**
 * @deprecated Superseded by Atomic Design implementation on 2026-11-27.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
"use client";

import { useState } from "react";
import { Camera, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import type {
  HouseholdProfile,
  IaqHack,
  RoomAuditResponse,
  SupportedLanguage,
  TelemetryContext,
} from "@jatayu/types";
import { compressRoomImage } from "@/lib/imagePrep";

interface IndoorAuditTabProps {
  iaqHacks: IaqHack[];
  telemetry: TelemetryContext;
  profile: HouseholdProfile;
  language: SupportedLanguage;
}

export default function IndoorAuditTab({
  iaqHacks,
  telemetry,
  profile,
  language,
}: IndoorAuditTabProps) {
  const [roomNote, setRoomNote] = useState("Bedroom / Living Area");
  const [auditing, setAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<RoomAuditResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAuditing(true);
    setError(null);
    try {
      const compressed = await compressRoomImage(file);
      const formData = new FormData();
      formData.append("image", compressed, "room.jpg");
      formData.append("roomNote", roomNote);
      formData.append("telemetry", JSON.stringify(telemetry));
      formData.append("profile", JSON.stringify(profile));
      formData.append("preferredLanguage", language);

      const res = await fetch("/api/audit", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        throw new Error("Audit request failed");
      }
      const data: RoomAuditResponse = await res.json();
      setAuditResult(data);
    } catch {
      setError("Could not analyze room image. Please try another photo.");
    } finally {
      setAuditing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tailored IAQ Hacks */}
      <div className="grid md:grid-cols-3 gap-4">
        {iaqHacks.map((hack) => (
          <div
            key={hack.id}
            className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between shadow-2xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {hack.costTier.replaceAll("_", " ")}
                </span>
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  -{hack.estimatedPm25DropPercent}% PM2.5
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                {hack.hackTitle}
              </h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {hack.steps}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Multimodal Room Vision Audit */}
      <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" /> Gemini Vision IAQ Audit
            </span>
            <h3 className="text-base font-bold text-slate-900">
              Scan a Room, Window Frame, or Kitchen Stove
            </h3>
            <p className="text-xs text-slate-500">
              Upload a photo to detect smog infiltration gaps and get ranked
              zero-cost fixes.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              value={roomNote}
              onChange={(e) => setRoomNote(e.target.value)}
              placeholder="e.g., Kids bedroom window"
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50"
            />
            <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition">
              <Camera className="w-4 h-4 text-amber-400" />
              {auditing ? "Scanning Room..." : "Upload / Snap Photo"}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageUpload}
                disabled={auditing}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-xs text-red-600 font-semibold">{error}</p>
        )}

        {auditResult && (
          <div className="mt-6 pt-5 border-t border-slate-200 space-y-4">
            {!auditResult.isValidRoomImage ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  {auditResult.rejectionReason ||
                    "Please upload a clear photo of an indoor room, window, or kitchen area."}
                </span>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">
                      Room Vulnerability Score:{" "}
                      {auditResult.roomVulnerabilityScore}/10
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {auditResult.plainLanguageSummary}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
                    Est. -{auditResult.estimatedIndoorPm25DropPercent}% Indoor
                    PM2.5
                  </span>
                </div>

                {/* Detected Hazards */}
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {auditResult.detectedHazards.map((h, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs"
                    >
                      <span className="font-bold text-red-800">
                        [{h.severity}] {h.hazard}
                      </span>
                      <p className="text-red-700 mt-0.5">
                        Location: {h.locationInImage}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Ranked Fixes */}
                <div className="space-y-2">
                  {auditResult.rankedFixes.map((fix) => (
                    <div
                      key={fix.rank}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <p className="font-bold text-slate-900">
                          #{fix.rank} {fix.title}{" "}
                          <span className="text-emerald-700 font-semibold">
                            (₹{fix.estimatedCostInr})
                          </span>
                        </p>
                        <p className="text-slate-600 mt-0.5">{fix.actionSteps}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

