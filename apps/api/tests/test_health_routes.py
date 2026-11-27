"""Tests for FastAPI health exposure engine and /api/health/calculate-dose."""

from __future__ import annotations

import sys
from pathlib import Path

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from src.main import app  # noqa: E402
from src.routes.health import calculate_dose  # noqa: E402
from src.services.health_exposure_engine import (  # noqa: E402
    ExposureAssessmentInput,
    MicroenvironmentInput,
)


def test_health_route_registered() -> None:
    openapi_paths = set(app.openapi()["paths"].keys())
    assert "/api/health/calculate-dose" in openapi_paths


def test_baseline_cigarette_equivalence_and_infant_multiplier() -> None:
    base = calculate_dose(
        ExposureAssessmentInput(
            environments=[
                MicroenvironmentInput(
                    name="Bedroom",
                    hours=24.0,
                    estimated_pm25=157.0,
                    intensity="SEDENTARY_INDOOR",
                )
            ]
        )
    )
    assert base.cigarette_equivalent == 7.1

    infant = calculate_dose(
        ExposureAssessmentInput(
            has_toddler_or_infant=True,
            has_asthma_or_copd=True,
            environments=[
                MicroenvironmentInput(
                    name="Bedroom",
                    hours=24.0,
                    estimated_pm25=157.0,
                    intensity="SEDENTARY_INDOOR",
                )
            ],
        )
    )
    assert infant.total_inhaled_dose_ug == round(base.total_inhaled_dose_ug * 2.2, 1)
    assert any("Bronchospasm Risk Elevated" in a for a in infant.demographic_alerts)
