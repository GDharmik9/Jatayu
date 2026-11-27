"""Tests for coordinate-based WAQI/Open-Meteo telemetry route registration."""

from __future__ import annotations

import inspect
import sys
from pathlib import Path

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from src.main import app  # noqa: E402
from src.routes.telemetry import live_coords  # noqa: E402
from src.services.telemetry_service import (  # noqa: E402
    fetch_live_telemetry_for_coords,
    is_station_stale,
)


def test_live_coords_route_registered() -> None:
    openapi_paths = set(app.openapi()["paths"].keys())
    assert "/api/telemetry/live-coords" in openapi_paths
    assert inspect.iscoroutinefunction(live_coords)
    assert inspect.iscoroutinefunction(fetch_live_telemetry_for_coords)


def test_stale_station_detection() -> None:
    assert is_station_stale(None) is True
    assert is_station_stale("2020-01-01T00:00:00Z") is True
