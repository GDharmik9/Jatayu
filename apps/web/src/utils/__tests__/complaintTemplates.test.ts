import { describe, expect, it } from "vitest";
import {
  generateComplaintText,
  type IncidentReportData,
} from "../complaintTemplates";

const SAMPLE_INCIDENT: IncidentReportData = {
  latitude: 28.6139,
  longitude: 77.209,
  timestamp: "2026-11-27T07:45:00Z",
  locality: "Rohini Sector 13",
  landmark: "Near Central Park Gate 2",
  wasteType: "DRY_LEAVES_BIOMASS",
  currentAqi: 365,
  currentPblhMeters: 140,
  currentWindSpeedMps: 1.4,
  currentVc: 196,
};

describe("complaintTemplates", () => {
  it("injects PBLH, AQI, and location across EN, HI, and HINGLISH templates", () => {
    const en = generateComplaintText(SAMPLE_INCIDENT, "EN");
    const hi = generateComplaintText(SAMPLE_INCIDENT, "HI");
    const hinglish = generateComplaintText(SAMPLE_INCIDENT, "HINGLISH");

    for (const text of [en, hi, hinglish]) {
      expect(text).toContain("140m");
      expect(text).toContain("365");
      expect(text).toContain("Rohini Sector 13");
    }
  });

  it("includes CAQM GRAP and Section 133 CrPC citations in formal English template", () => {
    const en = generateComplaintText(SAMPLE_INCIDENT, "EN");
    expect(en).toContain("GRAP");
    expect(en).toContain("Section 133");
    expect(en).toContain("CrPC");
  });
});
