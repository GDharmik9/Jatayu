"""Multilingual statutory complaint drafting service with atmospheric evidence."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

WasteType = Literal[
    "MUNICIPAL_GARBAGE",
    "DRY_LEAVES_BIOMASS",
    "PLASTIC_INDUSTRIAL",
    "CONSTRUCTION_DUST",
]


class IncidentReportRequest(BaseModel):
    """Incident details & live meteorological telemetry for statutory complaint drafting."""

    latitude: float | None = Field(default=None, ge=-90.0, le=90.0)
    longitude: float | None = Field(default=None, ge=-180.0, le=180.0)
    timestamp: str
    locality: str
    landmark: str
    waste_type: WasteType = "DRY_LEAVES_BIOMASS"
    current_aqi: int = Field(..., ge=0)
    current_pblh_meters: float = Field(..., ge=0.0)
    current_wind_speed_mps: float = Field(..., ge=0.0)
    current_vc: float = Field(..., ge=0.0)
    user_notes: str | None = None


class ComplaintDraftResponse(BaseModel):
    """Structured multilingual complaint drafts (EN, HI, HINGLISH)."""

    english: str
    hindi: str
    hinglish: str
    stagnation_evidence_badge: str


def draft_multilingual_complaints(
    data: IncidentReportRequest,
) -> ComplaintDraftResponse:
    """Generate English (MCD 311 / GRAP / CrPC 133), Hindi, and Hinglish RWA drafts."""
    coords = (
        f"{data.latitude:.5f}, {data.longitude:.5f}"
        if data.latitude is not None and data.longitude is not None
        else "GPS Pending"
    )

    english = (
        f"Subject: Urgent Statutory Complaint — {data.waste_type} under CAQM GRAP & Section 133 CrPC\n"
        f"Location: {data.locality} ({data.landmark}) | GPS: {coords} | Time: {data.timestamp}\n"
        f"Current boundary layer height is capped at {data.current_pblh_meters:.0f}m with a "
        f"stagnant ventilation coefficient of {data.current_vc:.0f} m²/s and AQI {data.current_aqi}, "
        f"causing severe localized toxicity under Section 15 of the Environment (Protection) Act, 1986."
    )
    hindi = (
        f"सेवा में, श्रीमान वार्ड स्वास्थ्य निरीक्षक / थाना प्रभारी महोदय, "
        f"स्थान: {data.locality} ({data.landmark}), GPS: {coords}, समय: {data.timestamp}। "
        f"खुले में कचरा/पत्तियां जलाने की शिकायत। वर्तमान में वायु गति केवल {data.current_wind_speed_mps} m/s, "
        f"बाउंड्री लेयर {data.current_pblh_meters:.0f}m और प्रदूषण स्तर {data.current_aqi} AQI है। "
        f"CAQM GRAP प्रतिबंध के तहत तत्काल कार्रवाई करें।"
    )
    hinglish = (
        f"🚨 *URGENT RWA ALERT: Illegal Waste Burning Detected* 🚨\n"
        f"Location: {data.locality} near {data.landmark} ({coords})\n"
        f"AQI is {data.current_aqi} and inversion ceiling is just {data.current_pblh_meters:.0f}m, "
        f"so toxic smoke is trapped right at our floor level."
    )

    return ComplaintDraftResponse(
        english=english,
        hindi=hindi,
        hinglish=hinglish,
        stagnation_evidence_badge=(
            f"Atmospheric Inversion Cap Active ({data.current_pblh_meters:.0f}m)"
        ),
    )
