"use client";

interface MemberStepperProps {
  label: string;
  count: number;
  onDecrement: () => void;
  onIncrement: () => void;
}

export function MemberStepper({
  label,
  count,
  onDecrement,
  onIncrement,
}: MemberStepperProps) {
  return (
    <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-slate-50">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={onDecrement}
          className="w-6 h-6 rounded-md bg-white border border-slate-300 text-xs font-bold cursor-pointer"
        >
          -
        </button>
        <span className="text-sm font-bold w-4 text-center">{count}</span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={onIncrement}
          className="w-6 h-6 rounded-md bg-white border border-slate-300 text-xs font-bold cursor-pointer"
        >
          +
        </button>
      </div>
    </div>
  );
}
