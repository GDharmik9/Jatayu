export type WasteType =
  | "MUNICIPAL_GARBAGE"
  | "DRY_LEAVES_BIOMASS"
  | "PLASTIC_INDUSTRIAL"
  | "CONSTRUCTION_DUST";

export type LanguageMode = "EN" | "HI" | "HINGLISH";

export interface IncidentReportData {
  latitude?: number;
  longitude?: number;
  timestamp: string;
  locality: string;
  landmark: string;
  wasteType: WasteType;
  currentAqi: number;
  currentPblhMeters: number;
  currentWindSpeedMps: number;
  currentVc: number;
  userNotes?: string;
}

const WASTE_LABELS: Record<
  WasteType,
  { en: string; hi: string; hinglish: string }
> = {
  MUNICIPAL_GARBAGE: {
    en: "Open Municipal Solid Waste (MSW) Burning",
    hi: "खुले में नगर निगम कचरा (MSW) जलाना",
    hinglish: "Open Municipal Garbage Burning",
  },
  DRY_LEAVES_BIOMASS: {
    en: "Dry Leaves & Biomass Burning",
    hi: "सूखी पत्तियां एवं जैव अपशिष्ट जलाना",
    hinglish: "Dry Leaves / Biomass Burning",
  },
  PLASTIC_INDUSTRIAL: {
    en: "Plastic, Rubber & Industrial Scrap Burning",
    hi: "प्लास्टिक, रबर एवं औद्योगिक कचरा जलाना",
    hinglish: "Toxic Plastic / Rubber Scrap Burning",
  },
  CONSTRUCTION_DUST: {
    en: "Uncovered Construction & Demolition Dust",
    hi: "बिना ढके निर्माण एवं ध्वस्तीकरण धूल",
    hinglish: "Uncovered Construction Dust Violation",
  },
};

export function generateComplaintText(
  data: IncidentReportData,
  lang: LanguageMode
): string {
  const coords =
    typeof data.latitude === "number" && typeof data.longitude === "number"
      ? `${data.latitude.toFixed(5)}, ${data.longitude.toFixed(5)}`
      : "GPS Pending (Attach Photo EXIF)";
  const waste = WASTE_LABELS[data.wasteType];
  const notesLine = data.userNotes ? `\nAdditional Observation: ${data.userNotes}` : "";

  if (lang === "HI") {
    return (
      `सेवा में,\n` +
      `श्रीमान वार्ड स्वास्थ्य निरीक्षक / थाना प्रभारी महोदय,\n` +
      `विषय: ${waste.hi} के विरुद्ध तत्काल कार्रवाई हेतु शिकायत (GRAP एवं धारा 133 CrPC)\n\n` +
      `महोदय,\n` +
      `स्थान: ${data.locality} (निकट: ${data.landmark}) | GPS: ${coords}\n` +
      `समय: ${data.timestamp}\n\n` +
      `उपरोक्त स्थान पर खुले में कचरा/पत्तियां जलाने से जहरीला धुआं फैल रहा है। ` +
      `वर्तमान में वायु गति केवल ${data.currentWindSpeedMps} m/s, बाउंड्री लेयर ऊंचाई ${data.currentPblhMeters}m ` +
      `और प्रदूषण स्तर ${data.currentAqi} AQI है, जिससे धुआं ज़मीन के स्तर पर ही फंसा हुआ है।\n\n` +
      `कृपया CAQM GRAP प्रतिबंध और पर्यावरण संरक्षण अधिनियम 1986 की धारा 15 के अंतर्गत तत्काल फ्लाइंग स्क्वाड भेजकर आग बुझवाने एवं चालान की कार्रवाई करें।`
    );
  }

  if (lang === "HINGLISH") {
    return (
      `🚨 *URGENT RWA ALERT: Illegal Waste Burning Detected* 🚨\n\n` +
      `• *Violation:* ${waste.hinglish}\n` +
      `• *Location:* ${data.locality} near ${data.landmark}\n` +
      `• *GPS / Time:* ${coords} | ${data.timestamp}\n` +
      `• *Live Smog Physics:* AQI is *${data.currentAqi}* & Inversion ceiling is just *${data.currentPblhMeters}m* (VC: ${data.currentVc} m²/s), so toxic smoke is trapped right at our floor level.\n\n` +
      `Please alert society guards & file on MCD 311 / Green Delhi app immediately!`
    );
  }

  return (
    `To: Municipal Health Officer / DPCC / CPCB Flying Squad (MCD 311)\n` +
    `Subject: Urgent Statutory Complaint — ${waste.en} under CAQM GRAP & Section 133 CrPC\n\n` +
    `Incident Details:\n` +
    `- Location: ${data.locality} (Landmark: ${data.landmark})\n` +
    `- GPS Coordinates: ${coords}\n` +
    `- Timestamp: ${data.timestamp}\n\n` +
    `Atmospheric Stagnation Evidence:\n` +
    `Current ambient AQI is ${data.currentAqi} with wind speed ${data.currentWindSpeedMps} m/s. ` +
    `Current boundary layer height is capped at ${data.currentPblhMeters}m with a stagnant ventilation coefficient of ${data.currentVc} m²/s, causing severe localized toxicity (PAHs, black carbon, and PM2.5).` +
    `${notesLine}\n\n` +
    `Action Requested:\n` +
    `This violates the mandatory CAQM Graded Response Action Plan (GRAP Stages I–IV) ban on open burning, Section 133 of the CrPC (public respiratory nuisance), and Section 15 of the Environment (Protection) Act, 1986. Kindly dispatch a flying squad immediately.`
  );
}
