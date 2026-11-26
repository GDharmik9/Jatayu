import type { HouseholdProfile } from "@jatayu/types";

export interface CityPreset {
  name: string;
  lat: number;
  lon: number;
  fallbackAqi: number;
  fallbackPm25: number;
  fallbackPm10: number;
}

export const PRESET_CITIES: CityPreset[] = [
  { name: "New Delhi", lat: 28.6139, lon: 77.2090, fallbackAqi: 382, fallbackPm25: 234, fallbackPm10: 345 },
  { name: "Gurugram", lat: 28.4595, lon: 77.0266, fallbackAqi: 356, fallbackPm25: 212, fallbackPm10: 318 },
  { name: "Bhopal", lat: 23.2599, lon: 77.4126, fallbackAqi: 158, fallbackPm25: 68, fallbackPm10: 124 },
  { name: "Mumbai", lat: 19.0760, lon: 72.8777, fallbackAqi: 142, fallbackPm25: 54, fallbackPm10: 112 },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946, fallbackAqi: 84, fallbackPm25: 28, fallbackPm10: 62 },
];

// Emission factors per passenger-km (grams)
export const COMMUTE_EMISSION_FACTORS: Record<
  HouseholdProfile["primaryCommute"],
  { co2GPerKm: number; noxGPerKm: number; pm25GPerKm: number }
> = {
  "Solo Car": { co2GPerKm: 170, noxGPerKm: 0.12, pm25GPerKm: 0.015 },
  "Two-Wheeler": { co2GPerKm: 65, noxGPerKm: 0.08, pm25GPerKm: 0.012 },
  "Metro / Bus": { co2GPerKm: 25, noxGPerKm: 0.01, pm25GPerKm: 0.002 },
  "Walk / Cycle": { co2GPerKm: 0, noxGPerKm: 0, pm25GPerKm: 0 },
  "Work From Home": { co2GPerKm: 0, noxGPerKm: 0, pm25GPerKm: 0 },
};
