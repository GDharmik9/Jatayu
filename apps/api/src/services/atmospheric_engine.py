"""
atmospheric_engine.py — Core Atmospheric Physics & Ventilation Engine for Jatayu.

Implements empirical Indo-Gangetic Plain (IGP) boundary-layer meteorology:
  1. Ventilation Coefficient (VC = PBLH * Wind Speed) dispersion classification:
     - STAGNANT (< 2000 m²/s): High-risk nocturnal inversion trapping emissions.
     - MODERATE (2000–5999 m²/s): Transitional boundary-layer mixing.
     - CONVECTIVE_LIFT (>= 6000 m²/s): Favorable afternoon thermal dilution.
  2. Monthly Mixing Layer Height (MLH) PM2.5 dilution rates above 150 m baseline:
     - Dec: -14.0 µg/m³ per 100 m | Jan: -13.0 µg/m³ per 100 m | Feb: -7.0 µg/m³ per 100 m
     - Other months default: -10.0 µg/m³ per 100 m
     - Surface wind dilution: -2.42 µg/m³ per 1.0 m/s wind speed.
  3. Morning Fumigation Risk (07:30–10:00):
     - Triggered when solar_radiation_w_m2 > 50 W/m² and ambient_pm25 > 120 µg/m³
       as rising solar heat entrains nocturnal aloft residual pollution downward.
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

VC_STAGNANT_THRESHOLD_M2_S: float = 2000.0
VC_CONVECTIVE_THRESHOLD_M2_S: float = 6000.0
BASELINE_MLH_METERS: float = 150.0
WIND_DILUTION_PER_MPS: float = -2.42

MONTHLY_MLH_DILUTION_PER_100M: dict[int, float] = {
    12: -14.0,
    1: -13.0,
    2: -7.0,
}
DEFAULT_MLH_DILUTION_PER_100M: float = -10.0

DispersionCategory = Literal["STAGNANT", "MODERATE", "CONVECTIVE_LIFT"]
WindowStatus = Literal["OPTIMAL", "CAUTION", "LOCKED"]


class AtmosphericTelemetryInput(BaseModel):
    """Meteorological and air-quality telemetry input for boundary-layer evaluation."""

    hour_of_day: float = Field(..., ge=0.0, lt=24.0, description="Local decimal hour (0.0–23.99).")
    month: int = Field(..., ge=1, le=12, description="Calendar month (1–12).")
    ambient_pm25: float = Field(..., ge=0.0, description="Ambient PM2.5 concentration (µg/m³).")
    ambient_pm10: float = Field(default=0.0, ge=0.0, description="Ambient PM10 concentration (µg/m³).")
    pblh_meters: float = Field(..., ge=0.0, description="Planetary Boundary Layer Height (m).")
    wind_speed_mps: float = Field(..., ge=0.0, description="Surface wind speed (m/s).")
    solar_radiation_w_m2: float = Field(..., ge=0.0, description="Downward solar irradiance (W/m²).")
    relative_humidity_pct: float = Field(default=55.0, ge=0.0, le=100.0, description="Relative humidity (%).")
    visibility_meters: float = Field(default=2000.0, ge=0.0, description="Horizontal visibility (m).")


class FumigationAlert(BaseModel):
    """Morning fumigation alert details for the 07:30–10:00 entrainment window."""

    active: bool
    window: str
    reason: str
    solar_radiation_w_m2: float
    ambient_pm25: float


class VentilationWindowResponse(BaseModel):
    """Computed dispersion classification, ventilation window, and dilution potential."""

    hour_of_day: float
    current_vc: float
    dispersion_category: DispersionCategory
    window_status: WindowStatus
    start_time: str
    end_time: str
    reason: str
    fumigation_risk: bool
    fumigation_alert: FumigationAlert
    estimated_dilution_potential_ug_m3: float


class HourlyDispersionForecast(BaseModel):
    """24-hour diurnal dispersion & safe ventilation forecast."""

    month: int
    optimal_window_summary: str
    hourly_windows: list[VentilationWindowResponse]


def compute_ventilation_coefficient(pblh_meters: float, wind_speed_mps: float) -> float:
    """Compute Ventilation Coefficient VC = PBLH (m) * Wind Speed (m/s)."""
    return round(max(0.0, pblh_meters) * max(0.0, wind_speed_mps), 2)


def classify_dispersion(vc: float) -> DispersionCategory:
    """Classify atmospheric dispersion capacity from Ventilation Coefficient."""
    if vc < VC_STAGNANT_THRESHOLD_M2_S:
        return "STAGNANT"
    if vc < VC_CONVECTIVE_THRESHOLD_M2_S:
        return "MODERATE"
    return "CONVECTIVE_LIFT"


def compute_dilution_potential(
    month: int, pblh_meters: float, wind_speed_mps: float
) -> float:
    """
    Compute PM2.5 dilution potential (µg/m³) from MLH expansion above 150 m
    and horizontal wind speed (-2.42 µg/m³ per 1.0 m/s).
    """
    mlh_rate = MONTHLY_MLH_DILUTION_PER_100M.get(month, DEFAULT_MLH_DILUTION_PER_100M)
    mlh_rise_hundreds = max(0.0, pblh_meters - BASELINE_MLH_METERS) / 100.0
    mlh_dilution = mlh_rise_hundreds * mlh_rate
    wind_dilution = max(0.0, wind_speed_mps) * WIND_DILUTION_PER_MPS
    return round(mlh_dilution + wind_dilution, 2)


def evaluate_fumigation_risk(data: AtmosphericTelemetryInput) -> FumigationAlert:
    """
    Evaluate High-Risk Morning Fumigation (07:30–10:00).
    Active when solar_radiation_w_m2 > 50 W/m² and ambient_pm25 > 120 µg/m³.
    """
    in_window = 7.5 <= data.hour_of_day <= 10.0
    active = in_window and data.solar_radiation_w_m2 > 50.0 and data.ambient_pm25 > 120.0
    reason = (
        "High Risk Morning Fumigation (07:30–10:00): rising solar heat is breaking "
        "the nocturnal inversion and mixing aloft residual PM2.5 down to breathing height."
        if active
        else "No active morning fumigation entrainment detected."
    )
    return FumigationAlert(
        active=active,
        window="07:30–10:00",
        reason=reason,
        solar_radiation_w_m2=data.solar_radiation_w_m2,
        ambient_pm25=data.ambient_pm25,
    )


def evaluate_atmospheric_telemetry(
    data: AtmosphericTelemetryInput,
) -> VentilationWindowResponse:
    """Evaluate a single meteorological snapshot into VC, fumigation, and safe window."""
    vc = compute_ventilation_coefficient(data.pblh_meters, data.wind_speed_mps)
    dispersion = classify_dispersion(vc)
    fumigation_alert = evaluate_fumigation_risk(data)
    dilution = compute_dilution_potential(
        data.month, data.pblh_meters, data.wind_speed_mps
    )

    dense_fog_lock = (
        data.relative_humidity_pct > 85.0 or data.visibility_meters < 500.0
    )
    dust_storm_lock = data.ambient_pm10 > 500.0 or (
        data.ambient_pm10 > 250.0
        and data.ambient_pm25 > 0.0
        and (data.ambient_pm10 / data.ambient_pm25) >= 3.0
    )

    if fumigation_alert.active:
        status: WindowStatus = "LOCKED"
        start_time, end_time = "11:00", "15:00"
        reason = fumigation_alert.reason
    elif dense_fog_lock:
        status = "LOCKED"
        start_time, end_time = "12:30", "15:30"
        reason = (
            f"Dense Fog / Wet Smog Lock (RH {data.relative_humidity_pct:.0f}%, "
            f"visibility {data.visibility_meters:.0f}m): hygroscopic aerosol swelling "
            "overrides thermal lift. Keep windows locked."
        )
    elif dust_storm_lock:
        status = "LOCKED"
        start_time, end_time = "13:00", "15:00"
        reason = (
            f"Dust Storm Resuspension Lock (PM10 {data.ambient_pm10:.0f} µg/m³): "
            "high winds are lifting coarse dust. Keep windows sealed despite high dispersion."
        )
    elif vc >= VC_CONVECTIVE_THRESHOLD_M2_S and 11.0 <= data.hour_of_day <= 15.0:
        status = "OPTIMAL"
        start_time, end_time = "11:00", "15:00"
        reason = (
            f"Convective Lift active (VC {vc:.0f} m²/s >= 6000, PBLH {data.pblh_meters:.0f} m). "
            "Thermal mixing supports safe cross-ventilation."
        )
    elif (
        VC_STAGNANT_THRESHOLD_M2_S <= vc < VC_CONVECTIVE_THRESHOLD_M2_S
        and 11.0 <= data.hour_of_day <= 16.0
    ):
        status = "CAUTION"
        start_time, end_time = "11:00", "16:00"
        reason = (
            f"Moderate dispersion (VC {vc:.0f} m²/s). Keep ventilation brief "
            "and monitor indoor air quality."
        )
    else:
        status = "LOCKED"
        start_time, end_time = "11:00", "15:00"
        reason = (
            f"Inversion / stagnant boundary layer (VC {vc:.0f} m²/s, PBLH {data.pblh_meters:.0f} m). "
            "Keep windows locked until daytime thermal lift (11:00–15:00)."
        )

    return VentilationWindowResponse(
        hour_of_day=data.hour_of_day,
        current_vc=vc,
        dispersion_category=dispersion,
        window_status=status,
        start_time=start_time,
        end_time=end_time,
        reason=reason,
        fumigation_risk=fumigation_alert.active,
        fumigation_alert=fumigation_alert,
        estimated_dilution_potential_ug_m3=dilution,
    )


def compute_24h_safe_windows(
    hourly_data: list[AtmosphericTelemetryInput],
) -> list[VentilationWindowResponse]:
    """Evaluate a 24-hour sequence of hourly telemetry snapshots."""
    return [evaluate_atmospheric_telemetry(item) for item in hourly_data]
