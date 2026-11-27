/**
 * @deprecated Superseded by Atomic Design implementation on 2026-11-27.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
"use client";

import { ShieldAlert, Settings2, Globe } from "lucide-react";
import { PRESET_CITIES } from "@jatayu/physics";
import type { HouseholdProfile, SupportedLanguage } from "@jatayu/types";

interface NavbarProps {
  city: string;
  onCityChange: (city: string) => void;
  language: SupportedLanguage;
  onLangChange: (lang: SupportedLanguage) => void;
  profile: HouseholdProfile;
  onOpenDrawer: () => void;
}

export default function Navbar({
  city,
  onCityChange,
  language,
  onLangChange,
  profile,
  onOpenDrawer,
}: NavbarProps) {
  const totalMembers =
    profile.members.adults +
    profile.members.children +
    profile.members.seniors +
    profile.members.pregnant;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-bold shadow-xs">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900">
              JATAYU
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-500">
              Atmospheric Intelligence
            </span>
          </div>
        </div>

        {/* City Selector & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <select
            aria-label="Select City"
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
            className="bg-slate-100 hover:bg-slate-200/70 text-slate-800 text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl border border-slate-200 focus:outline-none"
          >
            {PRESET_CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Language Switcher */}
          <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold">
            <Globe className="w-3.5 h-3.5 text-slate-500 mx-1.5" />
            {(
              [
                { code: "en", label: "EN" },
                { code: "hi", label: "हिं" },
                { code: "hi-Latn", label: "Hinglish" },
              ] as const
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onLangChange(item.code)}
                className={`px-2 py-1 rounded-md transition ${
                  language === item.code
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Household Profile Trigger */}
          <button
            type="button"
            onClick={onOpenDrawer}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition cursor-pointer"
          >
            <Settings2 className="w-4 h-4 text-amber-400" />
            <span>
              {totalMembers} Members • {profile.purifiersOwned} Purifier
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

