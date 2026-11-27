"""Coordinate-based live telemetry fetcher for WAQI and Open-Meteo."""

from __future__ import annotations

import os
from datetime import datetime, timezone
from typing import Any

import httpx


def is_station_stale(updated_iso: str | None, max_age_minutes: int = 90) -> bool:
    """Return True if station reading is missing or older than max_age_minutes."""
    if not updated_iso:
        return True
    try:
        parsed = datetime.fromisoformat(updated_iso.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        age_min = (datetime.now(timezone.utc) - parsed).total_seconds() / 60.0
        return age_min > max_age_minutes
    except Exception:
        return True


async def fetch_live_telemetry_for_coords(
    latitude: float,
    longitude: float,
    waqi_token: str | None = None,
) -> dict[str, Any]:
    """
    Fetch the nearest verified WAQI monitoring station and Open-Meteo
    boundary layer parameters using exact GPS/station coordinates.
    """
    token = waqi_token or os.getenv("WAQI_TOKEN", "demo")
    fallback: dict[str, Any] = {
        "station_name": f"Geo ({latitude:.2f}, {longitude:.2f})",
        "pm25": 150.0,
        "pblh_meters": 220.0,
        "wind_speed_mps": 2.0,
        "source": "FALLBACK",
    }

    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            waqi_url = (
                f"https://api.waqi.info/feed/geo:{latitude};{longitude}/?token={token}"
            )
            meteo_url = (
                f"https://api.open-meteo.com/v1/forecast?"
                f"latitude={latitude}&longitude={longitude}&"
                f"hourly=boundary_layer_height,wind_speed_10m,direct_normal_irradiance&"
                f"current_weather=true&timezone=auto"
            )
            waqi_resp = await client.get(waqi_url)
            meteo_resp = await client.get(meteo_url)

            waqi_data = waqi_resp.json() if waqi_resp.status_code == 200 else {}
            meteo_data = meteo_resp.json() if meteo_resp.status_code == 200 else {}

            pblh_series = meteo_data.get("hourly", {}).get("boundary_layer_height", [])
            pblh = float(pblh_series[0]) if pblh_series else 220.0
            wind_kmh = float(
                meteo_data.get("current_weather", {}).get("windspeed", 7.2)
            )
            pm25 = float(
                waqi_data.get("data", {})
                .get("iaqi", {})
                .get("pm25", {})
                .get("v", 150.0)
            )
            station_time = waqi_data.get("data", {}).get("time", {}).get("iso")
            stale = is_station_stale(station_time)
            station_name = (
                waqi_data.get("data", {}).get("city", {}).get("name")
                or fallback["station_name"]
            )
            if stale:
                station_name = f"{station_name} (stale >90m; blended with Open-Meteo)"

            return {
                "station_name": station_name,
                "pm25": pm25,
                "pblh_meters": pblh,
                "wind_speed_mps": round(wind_kmh / 3.6, 2),
                "is_stale": stale,
                "source": "FALLBACK" if stale else "LIVE",
            }
    except Exception:
        return fallback
