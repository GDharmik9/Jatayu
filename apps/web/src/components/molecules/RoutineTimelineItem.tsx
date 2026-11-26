"use client";

import { Clock, UserCheck } from "lucide-react";
import type { RoutineBlock } from "@jatayu/types";
import { RiskBorder, SeverityPill } from "@/components/atoms";

const RISK_LABEL: Record<RoutineBlock["riskLevel"], string> = {
  AVOID_OUTDOORS: "AVOID OUTDOORS",
  CAUTION: "CAUTION",
  SAFE: "SAFE WINDOW",
};

interface RoutineTimelineItemProps {
  block: RoutineBlock;
}

export function RoutineTimelineItem({ block }: RoutineTimelineItemProps) {
  return (
    <RiskBorder risk={block.riskLevel}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          {block.timeWindow}
        </span>
        <SeverityPill
          level={block.riskLevel}
          label={RISK_LABEL[block.riskLevel]}
        />
      </div>
      <h3 className="text-base font-bold text-slate-900">
        {block.activityTitle}
      </h3>
      <p className="text-sm text-slate-600 mt-1">{block.actionableAdvice}</p>
      {block.personaNote && (
        <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex items-start gap-2">
          <UserCheck className="w-4 h-4 text-slate-900 shrink-0 mt-0.5" />
          <span>
            <strong className="text-slate-900">Family Note:</strong>{" "}
            {block.personaNote}
          </span>
        </div>
      )}
    </RiskBorder>
  );
}
