"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Check, MapPin, Navigation, Search } from "lucide-react";
import {
  useUserLocation,
  type ExposureAdjustment,
  type UserLocation,
} from "@/hooks/useUserLocation";

const PRESET_LOCATION_HUBS = [
  { city: "New Delhi", locality: "Anand Vihar / East", lat: 28.6469, lon: 77.316 },
  { city: "New Delhi", locality: "RK Puram / South", lat: 28.566, lon: 77.1767 },
  { city: "Noida", locality: "Sector 62", lat: 28.627, lon: 77.3725 },
  { city: "Gurugram", locality: "Sector 51 / DLF", lat: 28.4312, lon: 77.0725 },
  { city: "Kolkata", locality: "Victoria / Central", lat: 22.5448, lon: 88.3426 },
  { city: "Mumbai", locality: "BKC / Bandra", lat: 19.0657, lon: 72.8687 },
] as const;

type PresetHub = (typeof PRESET_LOCATION_HUBS)[number];

interface LocationPickerProps {
  onLocationChange?: (location: UserLocation) => void;
}

export default function LocationPicker({ onLocationChange }: LocationPickerProps) {
  const { location, loading, error, requestGpsLocation, updateLocation } =
    useUserLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (location.isGps) {
      onLocationChange?.(location);
    }
  }, [location, onLocationChange]);

  const filteredPresets = PRESET_LOCATION_HUBS.filter((p) =>
    `${p.city} ${p.locality}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (preset: PresetHub) => {
    const next: UserLocation = {
      city: preset.city,
      locality: preset.locality,
      latitude: preset.lat,
      longitude: preset.lon,
      isGps: false,
    };
    updateLocation(next);
    onLocationChange?.(next);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label="Select Air Quality Station"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer"
      >
        <MapPin
          className={`w-3.5 h-3.5 ${
            location.isGps ? "text-emerald-400" : "text-amber-400"
          }`}
        />
        <span className="truncate max-w-[120px] sm:max-w-[180px]">
          {location.needsConfirmation
            ? `Detected near ${location.locality || location.city}? Tap to correct.`
            : location.locality || location.city}
        </span>
        {location.isGps && (
          <span className="text-[10px] bg-emerald-950 text-emerald-400 px-1 rounded border border-emerald-800/40">
            GPS
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Select Air Quality Station"
          className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-800 p-4 shadow-2xl z-50 text-white space-y-3"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Select Air Quality Station
            </h4>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              Close
            </button>
          </div>

          <button
            type="button"
            onClick={() => requestGpsLocation()}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition disabled:opacity-50 cursor-pointer"
          >
            <Navigation className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Locating Nearest Station..." : "Use My Exact GPS Location"}
          </button>

          {error && (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-300 text-[11px]">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              aria-label="Search locality or city"
              placeholder="Search locality or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="microclimate-skew-select"
              className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block"
            >
              Microclimate Exposure Adjustment
            </label>
            <select
              id="microclimate-skew-select"
              value={location.exposureAdjustment ?? "STANDARD"}
              onChange={(e) => {
                const next = {
                  ...location,
                  exposureAdjustment: e.target.value as ExposureAdjustment,
                };
                updateLocation(next);
                onLocationChange?.(next);
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="STANDARD">Standard Urban Background (0%)</option>
              <option value="ARTERIAL_ROAD">Near Major Arterial Road (+15%)</option>
              <option value="CONSTRUCTION_ZONE">Near Active Construction Zone (+25%)</option>
            </select>
          </div>

          <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
            {filteredPresets.map((preset, idx) => {
              const isSelected =
                !location.isGps &&
                location.city === preset.city &&
                location.locality === preset.locality;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelect(preset)}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition cursor-pointer ${
                    isSelected
                      ? "bg-emerald-950/60 text-emerald-300 border border-emerald-800/50"
                      : "hover:bg-slate-800 text-slate-300"
                  }`}
                >
                  <div>
                    <div className="font-semibold">{preset.locality}</div>
                    <div className="text-[10px] text-slate-400">{preset.city}</div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
