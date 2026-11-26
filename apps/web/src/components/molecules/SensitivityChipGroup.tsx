"use client";

import type { RespiratorySensitivity } from "@jatayu/types";

interface SensitivityChipGroupProps {
  options: readonly RespiratorySensitivity[];
  selected: RespiratorySensitivity[];
  onToggle: (item: RespiratorySensitivity) => void;
}

export function SensitivityChipGroup({
  options,
  selected,
  onToggle,
}: SensitivityChipGroupProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((item) => {
        const active = selected.includes(item);
        return (
          <button
            key={item}
            type="button"
            onClick={() => onToggle(item)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              active
                ? "bg-red-50 border-red-300 text-red-700"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {active ? "✓ " : "+ "}
            {item}
          </button>
        );
      })}
    </div>
  );
}
