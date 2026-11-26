export type SeverityLevel =
  | "HIGH"
  | "MODERATE"
  | "LOW"
  | "CRITICAL"
  | "ELEVATED"
  | "SAFE"
  | "CAUTION"
  | "AVOID_OUTDOORS";

const SEVERITY_CLASSES: Record<SeverityLevel, string> = {
  HIGH: "bg-red-100 text-red-700",
  CRITICAL: "bg-red-100 text-red-800",
  AVOID_OUTDOORS: "bg-red-100 text-red-800",
  MODERATE: "bg-amber-100 text-amber-700",
  ELEVATED: "bg-amber-100 text-amber-800",
  CAUTION: "bg-amber-100 text-amber-800",
  LOW: "bg-emerald-100 text-emerald-700",
  SAFE: "bg-emerald-100 text-emerald-800",
};

interface SeverityPillProps {
  level: SeverityLevel;
  label?: string;
}

export function SeverityPill({ level, label }: SeverityPillProps) {
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${SEVERITY_CLASSES[level]}`}
    >
      {label ?? level.replaceAll("_", " ")}
    </span>
  );
}
