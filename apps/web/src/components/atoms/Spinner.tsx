interface SpinnerProps {
  label?: string;
  className?: string;
}

export function Spinner({ label = "Loading...", className = "" }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`inline-flex items-center gap-2 text-xs font-medium text-slate-600 ${className}`}
    >
      <span className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-slate-900 animate-spin" />
      <span>{label}</span>
    </div>
  );
}
