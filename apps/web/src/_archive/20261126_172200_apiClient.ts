/**
 * @deprecated Superseded by hardened implementation on 2026-11-26.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
import type {
  BaselineMetrics,
  CommunityDigestResponse,
  HouseholdProfile,
  JatayuPlanResponse,
  RoomAuditResponse,
  SmogReport,
  SupportedLanguage,
  TelemetryContext,
  WhatIfSimulationResponse,
} from "@jatayu/types";

export interface PlanApiResponse {
  telemetry: TelemetryContext;
  baselineMetrics: BaselineMetrics;
  plan: JatayuPlanResponse;
}

export interface CommunityApiResponse extends CommunityDigestResponse {
  reports: SmogReport[];
}

export async function fetchPlan(payload: {
  city: string;
  lat: number;
  lon: number;
  profile: HouseholdProfile;
  preferredLanguage: SupportedLanguage;
}): Promise<PlanApiResponse> {
  const res = await fetch("/api/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to generate Jatayu plan");
  }
  return data as PlanApiResponse;
}

export async function submitRoomAudit(
  formData: FormData
): Promise<RoomAuditResponse> {
  const res = await fetch("/api/audit", {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to audit room image");
  }
  return data as RoomAuditResponse;
}

export async function runWhatIfSimulation(payload: {
  message: string;
  telemetry: TelemetryContext;
  profile: HouseholdProfile;
  preferredLanguage: SupportedLanguage;
}): Promise<WhatIfSimulationResponse> {
  const res = await fetch("/api/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Simulation failed");
  }
  return data as WhatIfSimulationResponse;
}

export async function fetchCommunityDigest(
  city: string
): Promise<CommunityApiResponse> {
  const res = await fetch(
    `/api/community?city=${encodeURIComponent(city)}`
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to load community reports");
  }
  return data as CommunityApiResponse;
}

export async function submitSmogReport(payload: {
  city: string;
  neighborhood: string;
  category: SmogReport["category"];
  description: string;
}): Promise<CommunityApiResponse> {
  const res = await fetch("/api/community", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to submit smog report");
  }
  return data as CommunityApiResponse;
}

export const fetchJatayuPlan = fetchPlan;
export const postSmogReport = submitSmogReport;

