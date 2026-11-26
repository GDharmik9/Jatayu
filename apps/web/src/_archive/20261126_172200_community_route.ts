/**
 * @deprecated Superseded by hardened implementation on 2026-11-26.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
import { NextResponse } from "next/server";
import {
  getAiClient,
  COMMUNITY_SYSTEM_INSTRUCTION,
  communityDigestSchema,
  GEMINI_MODEL,
} from "@jatayu/ai";
import type { SmogReport } from "@jatayu/types";

// Pre-seeded realistic reports so the community feed is immediately active during demos
const REPORTS_STORE: SmogReport[] = [
  {
    id: "rep-1",
    city: "New Delhi",
    neighborhood: "Lajpat Nagar Sector 4",
    category: "GARBAGE_BURNING",
    description:
      "Dry leaves and plastic wrappers being burned near the corner park gate every evening around 7:30 PM.",
    reportedAt: "25 mins ago",
    upvotes: 14,
  },
  {
    id: "rep-2",
    city: "New Delhi",
    neighborhood: "Ring Road Flyover Stretch",
    category: "CONSTRUCTION_DUST",
    description:
      "Uncovered sand and demolition rubble piles blowing heavy dust onto the pedestrian footpath without green mesh.",
    reportedAt: "1 hour ago",
    upvotes: 9,
  },
  {
    id: "rep-3",
    city: "Gurugram",
    neighborhood: "DLF Phase 3 U-Block",
    category: "INDUSTRIAL_SMOKE",
    description:
      "Unfiltered diesel backup generator running continuously during evening peak inversion.",
    reportedAt: "40 mins ago",
    upvotes: 11,
  },
  {
    id: "rep-4",
    city: "Bhopal",
    neighborhood: "Arera Colony E-4",
    category: "TRAFFIC_IDLING",
    description:
      "School bus and SUV idling bottleneck near market square between 5:30 PM and 7:00 PM.",
    reportedAt: "2 hours ago",
    upvotes: 6,
  },
];

async function buildDigest(city: string, reports: SmogReport[]) {
  const prompt = `
City: ${city}
Recent Resident Smog Reports:
${JSON.stringify(reports, null, 2)}

Cluster these reports, assess hotspot severity, and draft a formal Municipal Pollution Control complaint plus a concise RWA WhatsApp notice.
`;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction: COMMUNITY_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: communityDigestSchema,
      temperature: 0.3,
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city") || "New Delhi";
    const cityReports = REPORTS_STORE.filter(
      (r) => r.city.toLowerCase() === city.toLowerCase()
    );
    const activeList = cityReports.length > 0 ? cityReports : REPORTS_STORE;
    const digest = await buildDigest(city, activeList);

    return NextResponse.json({ reports: activeList, ...digest });
  } catch (error) {
    console.error("Jatayu GET /api/community error:", error);
    return NextResponse.json(
      { error: "Failed to load community smog watch." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const newReport: SmogReport = {
      id: `rep-${Date.now()}`,
      city: body.city || "New Delhi",
      neighborhood: body.neighborhood || "Local Sector",
      category: body.category || "GARBAGE_BURNING",
      description: body.description,
      reportedAt: "Just now",
      upvotes: 1,
    };

    REPORTS_STORE.unshift(newReport);
    const cityReports = REPORTS_STORE.filter(
      (r) => r.city.toLowerCase() === newReport.city.toLowerCase()
    );
    const digest = await buildDigest(newReport.city, cityReports);

    return NextResponse.json({ reports: cityReports, ...digest });
  } catch (error) {
    console.error("Jatayu POST /api/community error:", error);
    return NextResponse.json(
      { error: "Failed to submit smog report." },
      { status: 500 }
    );
  }
}

