"""Unit and API tests for Jatayu's atmospheric_engine and telemetry routes."""

from __future__ import annotations

import sys
from pathlib import Path

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from src.main import app  # noqa: E402
from src.routes.telemetry import evaluate_inversion, safe_window_forecast  # noqa: E402
from src.services.atmospheric_engine import (  # noqa: E402
    AtmosphericTelemetryInput,
    compute_24h_safe_windows,
    evaluate_atmospheric_telemetry,
)


def test_nocturnal_stagnation() -> None:
    """PBLH 120m, wind 1.2 m/s -> VC 144 -> STAGNANT, LOCKED."""
    result = evaluate_atmospheric_telemetry(
        AtmosphericTelemetryInput(
            hour_of_day=22.0,
            month=12,
            ambient_pm25=280.0,
            pblh_meters=120.0,
            wind_speed_mps=1.2,
            solar_radiation_w_m2=0.0,
        )
    )
    assert result.current_vc == 144.0
    assert result.dispersion_category == "STAGNANT"
    assert result.window_status == "LOCKED"
    assert result.fumigation_risk is False


def test_peak_thermal_lift() -> None:
    """PBLH 850m, wind 8.0 m/s at 13:00 -> VC 6800 -> CONVECTIVE_LIFT, OPTIMAL."""
    result = evaluate_atmospheric_telemetry(
        AtmosphericTelemetryInput(
            hour_of_day=13.0,
            month=12,
            ambient_pm25=140.0,
            pblh_meters=850.0,
            wind_speed_mps=8.0,
            solar_radiation_w_m2=520.0,
        )
    )
    assert result.current_vc == 6800.0
    assert result.dispersion_category == "CONVECTIVE_LIFT"
    assert result.window_status == "OPTIMAL"
    # Dec: (850 - 150)/100 * (-14.0) + 8.0 * (-2.42) = -98.0 - 19.36 = -117.36
    assert result.estimated_dilution_potential_ug_m3 == -117.36


def test_morning_fumigation_trigger() -> None:
    """08:30 with solar_radiation > 50 W/m² and PM2.5 > 120 µg/m³ triggers fumigation_risk."""
    result = evaluate_atmospheric_telemetry(
        AtmosphericTelemetryInput(
            hour_of_day=8.5,
            month=1,
            ambient_pm25=210.0,
            pblh_meters=220.0,
            wind_speed_mps=2.0,
            solar_radiation_w_m2=180.0,
        )
    )
    assert result.fumigation_risk is True
    assert result.fumigation_alert.active is True
    assert result.window_status == "LOCKED"


def test_compute_24h_and_fastapi_routes() -> None:
    """Verify 24h evaluation and FastAPI telemetry endpoints."""
    windows = compute_24h_safe_windows(
        [
            AtmosphericTelemetryInput(
                hour_of_day=float(h),
                month=2,
                ambient_pm25=150.0,
                pblh_meters=800.0 if 11 <= h <= 15 else 150.0,
                wind_speed_mps=8.0 if 11 <= h <= 15 else 1.5,
                solar_radiation_w_m2=400.0 if 10 <= h <= 15 else 0.0,
            )
            for h in range(24)
        ]
    )
    assert len(windows) == 24
    assert any(w.window_status == "OPTIMAL" for w in windows)

    openapi_paths = set(app.openapi()["paths"].keys())
    assert "/api/telemetry/evaluate-inversion" in openapi_paths
    assert "/api/telemetry/safe-window-forecast" in openapi_paths

    post_res = evaluate_inversion(
        AtmosphericTelemetryInput(
            hour_of_day=13.0,
            month=12,
            ambient_pm25=140.0,
            pblh_meters=850.0,
            wind_speed_mps=8.0,
            solar_radiation_w_m2=520.0,
        )
    )
    assert post_res.dispersion_category == "CONVECTIVE_LIFT"

    get_res = safe_window_forecast(
        month=12,
        ambient_pm25=210.0,
        peak_pblh_meters=850.0,
        peak_wind_mps=7.5,
    )
    assert len(get_res.hourly_windows) == 24
