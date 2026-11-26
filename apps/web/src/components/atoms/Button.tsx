import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "emerald"
  | "amber"
  | "ghost";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-slate-900 hover:bg-slate-800 text-white",
  secondary:
    "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200",
  emerald: "bg-emerald-600 hover:bg-emerald-700 text-white",
  amber: "bg-amber-400 hover:bg-amber-300 text-slate-900",
  ghost: "bg-transparent hover:bg-slate-100 text-slate-600",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const sizeClass =
    size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-xs sm:text-sm";
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeClass} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
