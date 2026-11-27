"""FastAPI routes for Jatayu atmospheric telemetry & safe ventilation windows."""

from __future__ import annotations

from fastapi import APIRouter, Query

from src.services.atmospheric_engine import (
    AtmosphericTelemetryInput,
    HourlyDispersionForecast,
    VentilationWindowResponse,
    compute_24h_safe_windows,
    evaluate_atmospheric_telemetry,
)
from src.services.telemetry_service import fetch_live_telemetry_for_coords

router = APIRouter()


@router.post("/evaluate-inversion", response_model=VentilationWindowResponse)
def evaluate_inversion(
    payload: AtmosphericTelemetryInput,
) -> VentilationWindowResponse:
    """Evaluate real-time inversion risk, VC, fumigation alert, and safe window."""
    return evaluate_atmospheric_telemetry(payload)


@router.get("/safe-window-forecast", response_model=HourlyDispersionForecast)
def safe_window_forecast(
    month: int = Query(default=12, ge=1, le=12),
    ambient_pm25: float = Query(default=210.0, ge=0.0),
    peak_pblh_meters: float = Query(default=850.0, ge=100.0),
    peak_wind_mps: float = Query(default=7.5, ge=0.0),
) -> HourlyDispersionForecast:
    """Generate a 24-hour diurnal IGP dispersion & safe ventilation forecast."""
    hourly_inputs: list[AtmosphericTelemetryInput] = []
    for hour in range(24):
        if 11 <= hour <= 15:
            pblh = peak_pblh_meters
            wind = peak_wind_mps
            solar = 480.0
            pm25 = max(40.0, ambient_pm25 * 0.6)
        elif 7 <= hour <= 10:
            pblh = 240.0
            wind = 2.2
            solar = 180.0 if hour >= 8 else 65.0
            pm25 = ambient_pm25
        else:
            pblh = 130.0
            wind = 1.3
            solar = 0.0
            pm25 = ambient_pm25 * 1.1

        hourly_inputs.append(
            AtmosphericTelemetryInput(
                hour_of_day=float(hour) + (0.5 if hour == 8 else 0.0),
                month=month,
                ambient_pm25=round(pm25, 1),
                pblh_meters=pblh,
                wind_speed_mps=wind,
                solar_radiation_w_m2=solar,
            )
        )

    windows = compute_24h_safe_windows(hourly_inputs)
    optimal_hours = [
        f"{int(w.hour_of_day):02d}:00" for w in windows if w.window_status == "OPTIMAL"
    ]
    summary = (
        f"Optimal thermal lift window: {optimal_hours[0]}–{optimal_hours[-1]}"
        if optimal_hours
        else "No optimal convective window today; keep windows locked."
    )

    return HourlyDispersionForecast(
        month=month,
        optimal_window_summary=summary,
        hourly_windows=windows,
    )


@router.get("/live-coords")
async def live_coords(
    latitude: float = Query(..., ge=-90.0, le=90.0),
    longitude: float = Query(..., ge=-180.0, le=180.0),
) -> dict[str, object]:
    """Fetch nearest WAQI station & Open-Meteo PBLH/wind for exact coordinates."""
    return await fetch_live_telemetry_for_coords(latitude, longitude)
