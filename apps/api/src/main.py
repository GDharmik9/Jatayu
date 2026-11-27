"""FastAPI entrypoint for Jatayu Atmospheric Physics API."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.routes.community import router as community_router
from src.routes.health import router as health_router
from src.routes.indoor import router as indoor_router
from src.routes.telemetry import router as telemetry_router
from src.routes.transport import router as transport_router

app = FastAPI(
    title="Jatayu Atmospheric Engine API",
    version="1.0.0",
    description="Real-time IGP boundary-layer dispersion, fumigation, and safe ventilation service.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(telemetry_router, prefix="/api/telemetry", tags=["telemetry"])
app.include_router(indoor_router, prefix="/api/indoor", tags=["indoor"])
app.include_router(health_router, prefix="/api/health", tags=["health"])
app.include_router(transport_router, prefix="/api/transport", tags=["transport"])
app.include_router(community_router, prefix="/api/community", tags=["community"])


@app.get("/health")
def health_check() -> dict[str, str]:
    """Liveness check for the FastAPI service."""
    return {"status": "ok"}
