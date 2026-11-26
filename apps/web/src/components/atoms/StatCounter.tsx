import type { ReactNode } from "react";

interface StatCounterProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  className?: string;
}

export function StatCounter({
  label,
  value,
  subtext,
  icon,
  badge,
  className = "bg-slate-50 border-slate-200",
}: StatCounterProps) {
  return (
    <div
      className={`rounded-xl p-4 border flex flex-col justify-between ${className}`}
    >
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        {badge}
      </div>
      <div className="mt-2">
        <span className="text-2xl font-extrabold text-slate-900">{value}</span>
        {subtext && (
          <p className="text-[11px] text-slate-500 mt-0.5">{subtext}</p>
        )}
      </div>
    </div>
  );
}
