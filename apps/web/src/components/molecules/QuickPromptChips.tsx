"use client";

interface QuickPromptChipsProps {
  prompts: readonly string[];
  onSelect: (prompt: string) => void;
}

export function QuickPromptChips({
  prompts,
  onSelect,
}: QuickPromptChipsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-0.5">
      {prompts.map((chip) => (
        <button
          key={chip}
          type="button"
          onClick={() => onSelect(chip)}
          className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition cursor-pointer"
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
