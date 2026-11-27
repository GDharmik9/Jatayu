"""Microenvironmental inhaled dose, cigarette equivalence & vulnerability engine."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

ActivityIntensity = Literal[
    "SLEEP", "SEDENTARY_INDOOR", "ACTIVE_TRANSIT", "VIGOROUS_OUTDOOR"
]

INHALATION_RATE_M3_H: dict[ActivityIntensity, float] = {
    "SLEEP": 0.45,
    "SEDENTARY_INDOOR": 0.60,
    "ACTIVE_TRANSIT": 1.20,
    "VIGOROUS_OUTDOOR": 2.10,
}

WHO_24H_CLEAN_DOSE_UG: float = 15.0 * 24.0 * 0.60  # 216.0 µg
PEDIATRIC_ALVEOLAR_MULTIPLIER: float = 2.2


class MicroenvironmentInput(BaseModel):
    """Single microenvironment exposure block."""

    name: str
    hours: float = Field(..., ge=0.0, le=24.0)
    estimated_pm25: float = Field(..., ge=0.0)
    intensity: ActivityIntensity = "SEDENTARY_INDOOR"


class ExposureAssessmentInput(BaseModel):
    """Time-activity diary and household vulnerability profile."""

    has_toddler_or_infant: bool = False
    has_senior: bool = False
    has_asthma_or_copd: bool = False
    has_gas_stove: bool = False
    has_purifier: bool = False
    environments: list[MicroenvironmentInput]


class LungLoadResponse(BaseModel):
    """Calculated toxic dose, cigarette equivalence, and demographic alerts."""

    total_inhaled_dose_ug: float
    cigarette_equivalent: float
    who_24h_exceedance_ratio: float
    clinical_risk_tier: Literal["LOW", "MODERATE", "ELEVATED", "HAZARDOUS"]
    demographic_alerts: list[str]
    top_dose_contributor: str


def calculate_lung_load(payload: ExposureAssessmentInput) -> LungLoadResponse:
    """Compute microenvironmental PM2.5 inhaled dose and Berkeley Earth cigarette equivalence."""
    raw_dose = 0.0
    weighted_pm25_hours = 0.0
    total_hours = 0.0
    peak_pm25 = 0.0
    max_env_dose = -1.0
    top_contributor = (
        payload.environments[0].name if payload.environments else "Bedroom"
    )

    for env in payload.environments:
        ir = INHALATION_RATE_M3_H[env.intensity]
        dose = env.estimated_pm25 * env.hours * ir
        raw_dose += dose
        weighted_pm25_hours += env.estimated_pm25 * env.hours
        total_hours += env.hours

        if env.estimated_pm25 > peak_pm25:
            peak_pm25 = env.estimated_pm25
        if dose > max_env_dose:
            max_env_dose = dose
            top_contributor = env.name

    multiplier = PEDIATRIC_ALVEOLAR_MULTIPLIER if payload.has_toddler_or_infant else 1.0
    total_dose = round(raw_dose * multiplier, 1)

    mean_pm25 = weighted_pm25_hours / total_hours if total_hours > 0 else 0.0
    cigarettes = round((mean_pm25 / 22.0) * (total_hours / 24.0), 1)
    exceedance = round(total_dose / WHO_24H_CLEAN_DOSE_UG, 1)

    if cigarettes >= 8 or exceedance >= 10:
        tier: Literal["LOW", "MODERATE", "ELEVATED", "HAZARDOUS"] = "HAZARDOUS"
    elif cigarettes >= 4 or exceedance >= 5:
        tier = "ELEVATED"
    elif cigarettes >= 1.5 or exceedance >= 2:
        tier = "MODERATE"
    else:
        tier = "LOW"

    alerts: list[str] = []
    if payload.has_asthma_or_copd and peak_pm25 > 100.0:
        alerts.append(
            "⚠️ Bronchospasm Risk Elevated: Ambient PM2.5 exceeds 100 µg/m³. Ensure rescue inhalers are accessible and limit exertion."
        )
    if payload.has_toddler_or_infant:
        alerts.append(
            "Pediatric Susceptibility (2.2× alveolar dose/kg): Infants & children face elevated ALRI and airway inflammation risk."
        )
    if payload.has_senior:
        alerts.append(
            "Elderly / Senior Advisory (90% indoor residence factor): Elevated COPD and cardiopulmonary exacerbation risk."
        )
    if payload.has_gas_stove:
        alerts.append(
            "Gas Stove NO2 Co-Exposure: Unvented LPG/PNG cooking can exceed the 20 ppb NO2 asthma threshold."
        )

    return LungLoadResponse(
        total_inhaled_dose_ug=total_dose,
        cigarette_equivalent=cigarettes,
        who_24h_exceedance_ratio=exceedance,
        clinical_risk_tier=tier,
        demographic_alerts=alerts,
        top_dose_contributor=top_contributor,
    )
