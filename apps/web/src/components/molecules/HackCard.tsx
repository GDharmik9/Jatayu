"use client";

import type { IaqHack } from "@jatayu/types";
import { Badge } from "@/components/atoms";
import { formatEnumLabel } from "@/utils/formatters";

interface HackCardProps {
  hack: IaqHack;
}

export function HackCard({ hack }: HackCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between shadow-2xs">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <Badge variant="slate">{formatEnumLabel(hack.costTier)}</Badge>
          <Badge variant="emerald">-{hack.estimatedPm25DropPercent}% PM2.5</Badge>
        </div>
        <h3 className="text-sm font-bold text-slate-900">{hack.hackTitle}</h3>
        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
          {hack.steps}
        </p>
      </div>
    </div>
  );
}
