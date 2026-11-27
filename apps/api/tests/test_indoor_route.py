"""Tests for the FastAPI indoor kitchen-risk-assessment endpoint."""

from __future__ import annotations

import sys
from pathlib import Path

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from src.main import app  # noqa: E402
from src.routes.indoor import KitchenRiskRequest, kitchen_risk_assessment  # noqa: E402


def test_kitchen_risk_assessment_route_registered() -> None:
    openapi_paths = set(app.openapi()["paths"].keys())
    assert "/api/indoor/kitchen-risk-assessment" in openapi_paths


def test_kitchen_risk_assessment_saturation_and_induction() -> None:
    saturated = kitchen_risk_assessment(
        KitchenRiskRequest(
            cooktop="GAS",
            hood_type="RECIRCULATING_CARBON",
            filter_days=20,
            has_asthma=True,
            has_infants=False,
            habits=["bedroom_doors_closed"],
        )
    )
    assert saturated.saturation_warning is True
    assert saturated.clinical_risk_flag is True
    assert saturated.bedroom_migration_reduction_pct == 78

    induction = kitchen_risk_assessment(
        KitchenRiskRequest(
            cooktop="INDUCTION",
            hood_type="NONE",
            filter_days=0,
            has_asthma=True,
            has_infants=True,
            habits=[],
        )
    )
    assert induction.no2_reduction_pct >= 51.0
    assert induction.clinical_risk_flag is False
