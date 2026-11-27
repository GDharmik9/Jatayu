"""Indoor air chemistry & Kitchen Lung-Shield API routes."""

from __future__ import annotations

import math
from typing import Literal

from fastapi import APIRouter, File, UploadFile
from pydantic import BaseModel, Field

from src.services.vision_audit_service import VisionAuditResponse, inspect_room_image

router = APIRouter()


class KitchenRiskRequest(BaseModel):
    """Input payload for Kitchen Lung-Shield risk assessment."""

    cooktop: Literal["GAS", "INDUCTION"] = "GAS"
    hood_type: Literal[
        "DUCTED_EXTERNAL", "RECIRCULATING_CARBON", "WALL_EXHAUST", "NONE"
    ] = "NONE"
    filter_days: int = Field(default=0, ge=0)
    has_asthma: bool = False
    has_infants: bool = False
    habits: list[str] = Field(default_factory=list)


class KitchenRiskResponse(BaseModel):
    """Estimated PM2.5/NO2 reductions, filter saturation status, and clinical advisory."""

    pm25_reduction_pct: float
    no2_reduction_pct: float
    bedroom_migration_reduction_pct: int
    effective_carbon_no2_capture_pct: float
    saturation_warning: bool
    clinical_risk_flag: bool
    clinical_advisory: str


def effective_no2_capture(days: int) -> float:
    """Compute activated carbon NO2 capture efficiency with 19-day saturation cliff."""
    return max(0.18, 0.60 - (0.42 * min(1.0, max(0, days) / 19.0)))


@router.post("/kitchen-risk-assessment", response_model=KitchenRiskResponse)
def kitchen_risk_assessment(payload: KitchenRiskRequest) -> KitchenRiskResponse:
    """Evaluate indoor kitchen PM2.5/NO2 reductions and clinical NO2 risk."""
    carbon_capture = effective_no2_capture(payload.filter_days)
    saturation_warning = (
        payload.hood_type == "RECIRCULATING_CARBON" and payload.filter_days >= 19
    )

    no2_base = 0.0
    pm25_base = 0.0
    if payload.hood_type == "DUCTED_EXTERNAL":
        no2_base, pm25_base = 30.8, 21.4
    elif payload.hood_type == "RECIRCULATING_CARBON":
        no2_base = round(carbon_capture * 100.0, 1)
        pm25_base = 12.0 if saturation_warning else 29.5
    elif payload.hood_type == "WALL_EXHAUST":
        no2_base, pm25_base = 18.0, 14.0

    habit_set = {h.lower() for h in payload.habits}
    has_exhaust = payload.hood_type != "NONE"
    rear_boost_no2 = 12.0 if (has_exhaust and "rear_burner" in habit_set) else 0.0
    rear_boost_pm25 = 10.0 if (has_exhaust and "rear_burner" in habit_set) else 0.0

    induction_no2 = 51.0 if payload.cooktop == "INDUCTION" else 0.0
    induction_pm25 = 25.0 if payload.cooktop == "INDUCTION" else 0.0

    no2_reduction = round(
        min(95.0, max(induction_no2, induction_no2 + no2_base + rear_boost_no2)), 1
    )
    pm25_reduction = round(min(90.0, induction_pm25 + pm25_base + rear_boost_pm25), 1)
    bedroom_reduction = 78 if "bedroom_doors_closed" in habit_set else 0

    clinical_risk = (
        (payload.has_asthma or payload.has_infants)
        and payload.cooktop == "GAS"
        and payload.hood_type != "DUCTED_EXTERNAL"
    )

    advisory = (
        "High NO2 exposure risk for asthma/infant households: use rear burners, "
        "close bedroom doors (-78% spread), or swap to induction (-51% NO2)."
        if clinical_risk
        else "Kitchen emission controls are aligned for respiratory safety."
    )

    return KitchenRiskResponse(
        pm25_reduction_pct=pm25_reduction,
        no2_reduction_pct=no2_reduction,
        bedroom_migration_reduction_pct=bedroom_reduction,
        effective_carbon_no2_capture_pct=round(carbon_capture * 100.0, 1),
        saturation_warning=saturation_warning,
        clinical_risk_flag=clinical_risk,
        clinical_advisory=advisory,
    )


class CadrCalculateRequest(BaseModel):
    """Room dimensions and target ACH for Corsi-Rosenthal box sizing."""

    length_ft: float = Field(..., gt=0)
    width_ft: float = Field(..., gt=0)
    height_ft: float = Field(default=10.0, gt=0)
    target_ach: int = Field(default=5, ge=1, le=12)


class CadrCalculateResponse(BaseModel):
    """Calculated CADR requirement and DIY vs. commercial HEPA sizing."""

    room_volume_cu_ft: float
    required_cadr_cfm: float
    cr_boxes_needed: int
    pc_diy_units_needed: int
    diy_cost_min_inr: int
    diy_cost_max_inr: int
    commercial_hepa_min_inr: int
    commercial_hepa_max_inr: int


@router.post("/cadr-calculate", response_model=CadrCalculateResponse)
def cadr_calculate(payload: CadrCalculateRequest) -> CadrCalculateResponse:
    """Compute required CADR (CFM) and Corsi-Rosenthal box count."""
    volume = round(payload.length_ft * payload.width_ft * payload.height_ft, 1)
    required_cfm = round((volume * payload.target_ach) / 60.0, 1)
    cr_boxes = max(1, math.ceil(required_cfm / 400.0))
    pc_units = max(1, math.ceil(required_cfm / 260.0))
    return CadrCalculateResponse(
        room_volume_cu_ft=volume,
        required_cadr_cfm=required_cfm,
        cr_boxes_needed=cr_boxes,
        pc_diy_units_needed=pc_units,
        diy_cost_min_inr=cr_boxes * 3200,
        diy_cost_max_inr=cr_boxes * 4200,
        commercial_hepa_min_inr=cr_boxes * 14000,
        commercial_hepa_max_inr=cr_boxes * 24000,
    )


@router.post("/vision-audit", response_model=VisionAuditResponse)
async def vision_audit(file: UploadFile = File(...)) -> VisionAuditResponse:
    """Inspect uploaded window/door/floor image for infiltration leaks and zero-cost fixes."""
    image_bytes = await file.read()
    mime_type = file.content_type or "image/jpeg"
    return inspect_room_image(image_bytes=image_bytes, mime_type=mime_type)
