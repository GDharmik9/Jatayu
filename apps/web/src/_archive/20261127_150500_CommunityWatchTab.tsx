/**
 * @deprecated Superseded by Atomic Design implementation on 2026-11-27.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
"use client";

import { useState, useEffect, useCallback } from "react";
import { Megaphone, Copy, Check, Send } from "lucide-react";
import type {
  CommunityDigestResponse,
  SmogReport,
  TelemetryContext,
} from "@jatayu/types";

interface CommunityWatchTabProps {
  city: string;
  telemetry: TelemetryContext;
}

export default function CommunityWatchTab({ city }: CommunityWatchTabProps) {
  const [reports, setReports] = useState<SmogReport[]>([]);
  const [digest, setDigest] = useState<CommunityDigestResponse | null>(null);
  const [neighborhood, setNeighborhood] = useState("");
  const [category, setCategory] =
    useState<SmogReport["category"]>("GARBAGE_BURNING");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<"municipal" | "rwa" | null>(null);

  const loadCommunity = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/community?city=${encodeURIComponent(city)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      setReports(data.reports || []);
      setDigest(data);
    } catch (err) {
      console.error("Failed to load community reports:", err);
    }
  }, [city]);

  useEffect(() => {
    loadCommunity();
  }, [loadCommunity]);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city, neighborhood, category, description }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setReports(data.reports || []);
      setDigest(data);
      setDescription("");
    } finally {
      setSubmitting(false);
    }
  };

  const copyText = (text: string, key: "municipal" | "rwa") => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      {/* Left: Report Form + Live Feed */}
      <div className="lg:col-span-3 space-y-4">
        <form
          onSubmit={handleReportSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-red-600" />
            Log Local Smog Spike in {city}
          </h3>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              placeholder="Neighborhood / Sector"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
            />
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as SmogReport["category"])
              }
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold"
            >
              <option value="GARBAGE_BURNING">Garbage / Leaf Burning</option>
              <option value="CONSTRUCTION_DUST">
                Uncovered Construction Dust
              </option>
              <option value="TRAFFIC_IDLING">
                Heavy Traffic / Diesel Idling
              </option>
              <option value="INDUSTRIAL_SMOKE">
                Industrial / Generator Smoke
              </option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Describe what you see (e.g., plastic burning near gate 2)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? "Logging..." : "Report"}
            </button>
          </div>
        </form>

        {/* Live Reports */}
        <div className="space-y-2.5">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="bg-white rounded-xl border border-slate-200 p-3.5 text-xs"
            >
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>
                  📍 {rep.neighborhood} •{" "}
                  <span className="text-red-600">
                    {rep.category.replaceAll("_", " ")}
                  </span>
                </span>
                <span className="text-slate-400 font-normal">
                  {rep.reportedAt}
                </span>
              </div>
              <p className="text-slate-600 mt-1">{rep.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: AI Hotspot Cluster & Civic Action Drafter */}
      <div className="lg:col-span-2 space-y-4">
        {digest && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-red-100 text-red-800">
                Hotspot Severity: {digest.hotspotSeverity}
              </span>
              <h3 className="text-sm font-bold text-slate-900 mt-2">
                AI Neighborhood Cluster Summary
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {digest.aiClusterSummary}
              </p>
            </div>

            {/* Municipal Complaint */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Municipal / PCB Complaint Draft
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(digest.municipalComplaintDraft, "municipal")
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 cursor-pointer"
                >
                  {copiedKey === "municipal" ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedKey === "municipal" ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="text-[11px] text-slate-600 whitespace-pre-line max-h-32 overflow-y-auto">
                {digest.municipalComplaintDraft}
              </p>
            </div>

            {/* RWA WhatsApp Notice */}
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">
                  RWA / Society WhatsApp Notice
                </span>
                <button
                  type="button"
                  onClick={() => copyText(digest.rwaWhatsAppNotice, "rwa")}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 cursor-pointer"
                >
                  {copiedKey === "rwa" ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedKey === "rwa" ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="text-[11px] text-emerald-900 whitespace-pre-line">
                {digest.rwaWhatsAppNotice}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

