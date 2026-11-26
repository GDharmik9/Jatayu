import type { ReactNode } from "react";

interface IconBoxProps {
  children: ReactNode;
  className?: string;
}

export function IconBox({
  children,
  className = "bg-slate-900 text-amber-400",
}: IconBoxProps) {
  return (
    <div
      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold shadow-xs ${className}`}
    >
      {children}
    </div>
  );
}
