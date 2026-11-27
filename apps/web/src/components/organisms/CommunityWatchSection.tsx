"use client";

import { useState } from "react";
import { Megaphone, Copy, Check, Send } from "lucide-react";
import type { SmogReport, TelemetryContext } from "@jatayu/types";
import { Button, Input, SeverityPill } from "@/components/atoms";
import { CivicComplaintGenerator } from "@/components/community/CivicComplaintGenerator";
import { useCommunityWatch } from "@/hooks/useCommunityWatch";
import { formatEnumLabel } from "@/utils/formatters";

interface CommunityWatchSectionProps {
  city: string;
  telemetry: TelemetryContext;
}

export function CommunityWatchSection({
  city,
  telemetry,
}: CommunityWatchSectionProps) {
  const { reports, digest, submitting, submitReport } = useCommunityWatch(city);
  const [neighborhood, setNeighborhood] = useState("");
  const [category, setCategory] =
    useState<SmogReport["category"]>("GARBAGE_BURNING");
  const [description, setDescription] = useState("");
  const [copiedKey, setCopiedKey] = useState<"municipal" | "rwa" | null>(null);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await submitReport(neighborhood, category, description);
    if (ok) setDescription("");
  };

  const copyText = (text: string, key: "municipal" | "rwa") => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      <CivicComplaintGenerator city={city} telemetry={telemetry} />
      <div className="grid lg:grid-cols-5 gap-6">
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
            <Input
              type="text"
              required
              placeholder="Neighborhood / Sector"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
            />
            <select
              aria-label="Pollution Category"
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
            <Input
              type="text"
              required
              placeholder="Describe what you see (e.g., plastic burning near gate 2)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={submitting} size="sm">
              <Send className="w-3.5 h-3.5" />
              {submitting ? "Logging..." : "Report"}
            </Button>
          </div>
        </form>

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
                    {formatEnumLabel(rep.category)}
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

      <div className="lg:col-span-2 space-y-4">
        {digest && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
            <div>
              <SeverityPill
                level={digest.hotspotSeverity}
                label={`Hotspot Severity: ${digest.hotspotSeverity}`}
              />
              <h3 className="text-sm font-bold text-slate-900 mt-2">
                AI Neighborhood Cluster Summary
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {digest.aiClusterSummary}
              </p>
            </div>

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
    </div>
  );
}
