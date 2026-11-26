import type { ReactNode } from "react";
import type { RoutineBlock } from "@jatayu/types";

const BORDER_MAP: Record<RoutineBlock["riskLevel"], string> = {
  AVOID_OUTDOORS: "border-l-red-600",
  CAUTION: "border-l-amber-500",
  SAFE: "border-l-emerald-600",
};

interface RiskBorderProps {
  risk: RoutineBlock["riskLevel"];
  children: ReactNode;
  className?: string;
}

export function RiskBorder({ risk, children, className = "" }: RiskBorderProps) {
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 border-l-4 ${BORDER_MAP[risk]} p-4 sm:p-5 shadow-2xs ${className}`}
    >
      {children}
    </div>
  );
}
