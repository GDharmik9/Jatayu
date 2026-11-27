"""Tests for FastAPI transport LCA service and /api/transport/simulate-trip."""

from __future__ import annotations

import sys
from pathlib import Path

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from src.main import app  # noqa: E402
from src.routes.transport import simulate_trip  # noqa: E402
from src.services.transport_lca_service import (  # noqa: E402
    CommuteSimulationRequest,
    estimate_cabin_pm25,
)


def test_transport_route_registered() -> None:
    openapi_paths = set(app.openapi()["paths"].keys())
    assert "/api/transport/simulate-trip" in openapi_paths


def test_14km_solo_car_to_metro_lca_and_recirculation() -> None:
    res = simulate_trip(
        CommuteSimulationRequest(
            distance_km=14.0,
            current_mode="SOLO_CAR",
            target_mode="METRO",
            ambient_pm25_ug_m3=220.0,
            car_hvac_recirculation_on=False,
        )
    )
    assert res.community_co2_saved_kg == 2.24
    assert res.personal_pm25_avoided_mg > 0

    fresh = estimate_cabin_pm25(200.0, "SOLO_CAR", False)
    recirc = estimate_cabin_pm25(200.0, "SOLO_CAR", True)
    assert recirc == round(fresh * 0.30, 2)
