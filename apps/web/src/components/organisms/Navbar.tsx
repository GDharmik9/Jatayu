"use client";

import { Settings2, Globe } from "lucide-react";
import { PRESET_CITIES } from "@jatayu/physics";
import type { HouseholdProfile, SupportedLanguage } from "@jatayu/types";
import { JatayuLogo } from "@/components/atoms";
import LocationPicker from "@/components/navigation/LocationPicker";
import type { UserLocation } from "@/hooks/useUserLocation";
import { getUiTranslations } from "@/i18n/translations";
import { countHouseholdMembers } from "@/utils/formatters";

interface NavbarProps {
  city: string;
  onCityChange: (city: string) => void;
  onLocationChange?: (location: UserLocation) => void;
  language: SupportedLanguage;
  onLangChange: (lang: SupportedLanguage) => void;
  profile: HouseholdProfile;
  onOpenDrawer: () => void;
}

export function Navbar({
  city,
  onCityChange,
  onLocationChange,
  language,
  onLangChange,
  profile,
  onOpenDrawer,
}: NavbarProps) {
  const totalMembers = countHouseholdMembers(profile.members);
  const t = getUiTranslations(language);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <JatayuLogo className="w-50 h-40 shrink-0" />
          <div>
            {/* <span className="font-extrabold text-lg tracking-tight text-slate-900">
              JATAYU
            </span> 
            <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-500">
              {t.tagline}
            </span>*/}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <LocationPicker
            onLocationChange={(loc) => {
              onCityChange(loc.city);
              onLocationChange?.(loc);
            }}
          />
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

          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold">
            <Globe className="w-3.5 h-3.5 text-slate-500 mx-1 hidden sm:block" />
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
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                  language === item.code
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenDrawer}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition cursor-pointer"
          >
            <Settings2 className="w-4 h-4 text-amber-400" />
            <span>
              {totalMembers} {t.membersLabel} • {profile.purifiersOwned}{" "}
              {t.purifierLabel}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
