"""Tests for Chunk 3 indoor routes: CADR calculation and Vision Audit."""

from __future__ import annotations

import inspect
import sys
from pathlib import Path

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from src.main import app  # noqa: E402
from src.routes.indoor import (  # noqa: E402
    CadrCalculateRequest,
    cadr_calculate,
    vision_audit,
)
from src.services.vision_audit_service import inspect_room_image  # noqa: E402


def test_chunk3_routes_registered() -> None:
    openapi_paths = set(app.openapi()["paths"].keys())
    assert "/api/indoor/cadr-calculate" in openapi_paths
    assert "/api/indoor/vision-audit" in openapi_paths


def test_cadr_calculate_2000_cu_ft_5_ach() -> None:
    res = cadr_calculate(
        CadrCalculateRequest(length_ft=20.0, width_ft=10.0, height_ft=10.0, target_ach=5)
    )
    assert res.room_volume_cu_ft == 2000.0
    assert res.required_cadr_cfm == 166.7
    assert res.cr_boxes_needed == 1
    assert res.diy_cost_min_inr == 3200


def test_vision_audit_upload_schema(monkeypatch: object) -> None:
    if hasattr(monkeypatch, "delenv"):
        monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    assert inspect.iscoroutinefunction(vision_audit)
    res = inspect_room_image(
        image_bytes=b"\xff\xd8\xff\xe0mock-jpeg-bytes",
        mime_type="image/jpeg",
    )
    assert 1 <= res.room_vulnerability_score <= 100
    assert len(res.detected_leaks) >= 1
    assert len(res.ranked_zero_cost_fixes) >= 1
