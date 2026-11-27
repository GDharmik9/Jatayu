"""Tests for FastAPI community complaint drafter route."""

from __future__ import annotations

import sys
from pathlib import Path

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from src.main import app  # noqa: E402
from src.routes.community import draft_complaint  # noqa: E402
from src.services.complaint_service import IncidentReportRequest  # noqa: E402


def test_community_route_registered() -> None:
    openapi_paths = set(app.openapi()["paths"].keys())
    assert "/api/community/draft-complaint" in openapi_paths


def test_draft_complaint_multilingual_payload() -> None:
    res = draft_complaint(
        IncidentReportRequest(
            latitude=28.6139,
            longitude=77.2090,
            timestamp="2026-11-27T07:45:00Z",
            locality="Rohini Sector 13",
            landmark="Park Gate 2",
            waste_type="DRY_LEAVES_BIOMASS",
            current_aqi=365,
            current_pblh_meters=140.0,
            current_wind_speed_mps=1.4,
            current_vc=196.0,
        )
    )
    assert "GRAP" in res.english
    assert "Section 133" in res.english
    assert "365" in res.hindi
    assert "140m" in res.hinglish
