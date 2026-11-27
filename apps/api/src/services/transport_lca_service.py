"""Transport LCA & in-cabin particulate exposure simulation service."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

TransitMode = Literal["SOLO_CAR", "CAB", "TWO_WHEELER", "METRO", "ELECTRIC_BUS"]

MODE_FACTORS: dict[TransitMode, dict[str, float]] = {
    "SOLO_CAR": {
        "co2_g_per_pkm": 200.0,
        "criteria_g_per_pkm": 2.25,
        "energy_mj_per_pkm": 0.64,
        "speed_kmh": 24.0,
        "cabin_pm25_ratio": 0.85,
        "ir_m3_h": 0.60,
    },
    "CAB": {
        "co2_g_per_pkm": 200.0,
        "criteria_g_per_pkm": 2.25,
        "energy_mj_per_pkm": 0.64,
        "speed_kmh": 24.0,
        "cabin_pm25_ratio": 0.85,
        "ir_m3_h": 0.60,
    },
    "TWO_WHEELER": {
        "co2_g_per_pkm": 75.0,
        "criteria_g_per_pkm": 1.80,
        "energy_mj_per_pkm": 0.30,
        "speed_kmh": 28.0,
        "cabin_pm25_ratio": 1.35,
        "ir_m3_h": 1.20,
    },
    "METRO": {
        "co2_g_per_pkm": 40.0,
        "criteria_g_per_pkm": 0.85,
        "energy_mj_per_pkm": 0.14,
        "speed_kmh": 35.0,
        "cabin_pm25_ratio": 0.28,
        "ir_m3_h": 0.60,
    },
    "ELECTRIC_BUS": {
        "co2_g_per_pkm": 44.0,
        "criteria_g_per_pkm": 0.50,
        "energy_mj_per_pkm": 0.15,
        "speed_kmh": 22.0,
        "cabin_pm25_ratio": 0.45,
        "ir_m3_h": 0.60,
    },
}


class CommuteSimulationRequest(BaseModel):
    """Input parameters for commute mode swap LCA & dose simulation."""

    distance_km: float = Field(..., ge=0.0)
    current_mode: TransitMode = "SOLO_CAR"
    target_mode: TransitMode = "METRO"
    ambient_pm25_ug_m3: float = Field(default=200.0, ge=0.0)
    car_hvac_recirculation_on: bool = True


class CommuteSimulationResponse(BaseModel):
    """Calculated personal PM2.5 dose avoided and community LCA emission savings."""

    personal_pm25_avoided_mg: float
    community_co2_saved_kg: float
    community_nox_saved_g: float
    energy_saved_mj: float
    equivalent_tree_days: int
    in_cabin_protection_score: Literal[
        "HIGH_EXPOSURE", "MODERATE_SHIELD", "MAX_SHIELD"
    ]


def estimate_cabin_pm25(
    ambient_pm25: float, mode: TransitMode, recirc_on: bool
) -> float:
    """Estimate in-cabin PM2.5 (µg/m³); HVAC recirculation cuts car/cab PM2.5 by 70%."""
    base = max(0.0, ambient_pm25) * MODE_FACTORS[mode]["cabin_pm25_ratio"]
    if mode in ("SOLO_CAR", "CAB") and recirc_on:
        return round(base * 0.30, 2)
    return round(base, 2)


def simulate_commute_trip(
    payload: CommuteSimulationRequest,
) -> CommuteSimulationResponse:
    """Compute personal inhaled PM2.5 dose avoided and community CO2/NOx/energy savings."""
    current = MODE_FACTORS[payload.current_mode]
    target = MODE_FACTORS[payload.target_mode]

    c_curr = estimate_cabin_pm25(
        payload.ambient_pm25_ug_m3,
        payload.current_mode,
        payload.car_hvac_recirculation_on,
    )
    c_targ = estimate_cabin_pm25(
        payload.ambient_pm25_ug_m3,
        payload.target_mode,
        payload.car_hvac_recirculation_on,
    )

    t_curr_h = payload.distance_km / current["speed_kmh"]
    t_targ_h = payload.distance_km / target["speed_kmh"]
    dose_curr_ug = c_curr * current["ir_m3_h"] * t_curr_h
    dose_targ_ug = c_targ * target["ir_m3_h"] * t_targ_h

    pm25_avoided_mg = round(max(0.0, (dose_curr_ug - dose_targ_ug) / 1000.0), 2)
    co2_saved_kg = round(
        (
            payload.distance_km * current["co2_g_per_pkm"]
            - payload.distance_km * target["co2_g_per_pkm"]
        )
        / 1000.0,
        2,
    )
    nox_saved_g = round(
        payload.distance_km
        * (current["criteria_g_per_pkm"] - target["criteria_g_per_pkm"]),
        1,
    )
    energy_saved_mj = round(
        payload.distance_km
        * (current["energy_mj_per_pkm"] - target["energy_mj_per_pkm"]),
        2,
    )
    tree_days = max(0, round((max(0.0, co2_saved_kg) * 1000.0) / 60.0))

    if payload.target_mode == "METRO" or (
        payload.current_mode in ("SOLO_CAR", "CAB")
        and payload.car_hvac_recirculation_on
    ):
        protection: Literal["HIGH_EXPOSURE", "MODERATE_SHIELD", "MAX_SHIELD"] = (
            "MAX_SHIELD"
        )
    elif payload.current_mode == "TWO_WHEELER":
        protection = "HIGH_EXPOSURE"
    else:
        protection = "MODERATE_SHIELD"

    return CommuteSimulationResponse(
        personal_pm25_avoided_mg=pm25_avoided_mg,
        community_co2_saved_kg=co2_saved_kg,
        community_nox_saved_g=nox_saved_g,
        energy_saved_mj=energy_saved_mj,
        equivalent_tree_days=tree_days,
        in_cabin_protection_score=protection,
    )
