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

let cachedClientToken: { token: string; expiresAt: number } | null = null;

export function clearClientTokenCache(): void {
  cachedClientToken = null;
}

async function getClientToken(): Promise<string | null> {
  if (
    cachedClientToken &&
    Date.now() < cachedClientToken.expiresAt - 30_000
  ) {
    return cachedClientToken.token;
  }

  try {
    const res = await fetch("/api/auth/token", { method: "GET" });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string; expiresAt?: number };
    if (data?.token && data?.expiresAt) {
      cachedClientToken = { token: data.token, expiresAt: data.expiresAt };
      return data.token;
    }
  } catch {
    // Graceful fallback if token endpoint is unavailable in isolated unit tests
  }
  return null;
}

async function authorizedFetch(
  url: string,
  init: RequestInit = {}
): Promise<Response> {
  const token = await getClientToken();
  const headers = new Headers(init.headers);
  if (token) {
    headers.set("x-jatayu-client-token", token);
  }
  return fetch(url, { ...init, headers });
}

export async function fetchPlan(payload: {
  city: string;
  lat: number;
  lon: number;
  profile: HouseholdProfile;
  preferredLanguage: SupportedLanguage;
}): Promise<PlanApiResponse> {
  const res = await authorizedFetch("/api/plan", {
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
  const res = await authorizedFetch("/api/audit", {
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
  const res = await authorizedFetch("/api/simulate", {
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
  const res = await authorizedFetch(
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
  const res = await authorizedFetch("/api/community", {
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
