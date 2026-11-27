"""FastAPI routes for Community Smog Watch & multilingual complaint drafting."""

from __future__ import annotations

from fastapi import APIRouter

from src.services.complaint_service import (
    ComplaintDraftResponse,
    IncidentReportRequest,
    draft_multilingual_complaints,
)

router = APIRouter()


@router.post("/draft-complaint", response_model=ComplaintDraftResponse)
def draft_complaint(payload: IncidentReportRequest) -> ComplaintDraftResponse:
    """Return EN, HI, and HINGLISH municipal/RWA complaint drafts with live telemetry."""
    return draft_multilingual_complaints(payload)
