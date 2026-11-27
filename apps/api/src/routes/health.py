"""FastAPI routes for microenvironmental inhaled dose & health vulnerability."""

from __future__ import annotations

from fastapi import APIRouter

from src.services.health_exposure_engine import (
    ExposureAssessmentInput,
    LungLoadResponse,
    calculate_lung_load,
)

router = APIRouter()


@router.post("/calculate-dose", response_model=LungLoadResponse)
def calculate_dose(payload: ExposureAssessmentInput) -> LungLoadResponse:
    """Compute microenvironmental PM2.5 dose, cigarette equivalence, and demographic alerts."""
    return calculate_lung_load(payload)
