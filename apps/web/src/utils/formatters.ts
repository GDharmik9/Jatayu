import type { HouseholdMembers } from "@jatayu/types";

export function countHouseholdMembers(members: HouseholdMembers): number {
  return members.adults + members.children + members.seniors + members.pregnant;
}

export function formatEnumLabel(value: string): string {
  return value.replaceAll("_", " ");
}

export function getAqiSeverity(aqi: number): {
  label: string;
  badgeClass: string;
  borderClass: string;
} {
  if (aqi > 400) {
    return {
      label: "SEVERE",
      badgeClass: "bg-red-700 text-white",
      borderClass: "border-red-400",
    };
  }
  if (aqi > 300) {
    return {
      label: "VERY POOR",
      badgeClass: "bg-red-600 text-white",
      borderClass: "border-red-300",
    };
  }
  if (aqi > 150) {
    return {
      label: "POOR",
      badgeClass: "bg-amber-500 text-white",
      borderClass: "border-amber-300",
    };
  }
  return {
    label: "MODERATE / GOOD",
    badgeClass: "bg-emerald-600 text-white",
    borderClass: "border-emerald-300",
  };
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatCo2Kg(kg: number): string {
  return `${kg.toFixed(2)} kg CO₂`;
}
