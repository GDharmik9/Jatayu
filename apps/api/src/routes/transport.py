"""FastAPI routes for commute What-If LCA & in-cabin exposure simulation."""

from __future__ import annotations

from fastapi import APIRouter

from src.services.transport_lca_service import (
    CommuteSimulationRequest,
    CommuteSimulationResponse,
    simulate_commute_trip,
)

router = APIRouter()


@router.post("/simulate-trip", response_model=CommuteSimulationResponse)
def simulate_trip(payload: CommuteSimulationRequest) -> CommuteSimulationResponse:
    """Simulate personal PM2.5 dose avoided and community CO2/NOx savings for a trip swap."""
    return simulate_commute_trip(payload)
