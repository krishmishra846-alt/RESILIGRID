"""REST API endpoints for ResiliGrid."""

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.data.scenarios import (
    DEFAULT_SYSTEM_CONFIG,
    DEFAULT_TARIFF_INR_PER_KWH,
    FACILITY_PROFILES,
    HOUR_LABELS,
    HOURS,
    WEATHER_PROFILES,
)
from app.engine.optimizer import OptimizationError
from app.engine.simulation import run_simulation
from app.schemas import SimulationRequest, SimulationResponse

router = APIRouter(prefix="/api", tags=["ResiliGrid"])


@router.get("/health")
def health_check() -> dict:
    """Return service health and verify optimization solver availability."""
    try:
        from scipy.optimize import linprog  # noqa: F401
        optimizer_available = True
    except Exception:
        optimizer_available = False

    return {
        "status": "ok" if optimizer_available else "degraded",
        "version": settings.app_version,
        "optimizer_available": optimizer_available,
        "solver": "scipy.optimize.linprog (highs)" if optimizer_available else None,
    }


@router.get("/scenarios")
def get_scenarios() -> dict:
    """Return synthetic weather/facility profiles, tariff assumptions, and default config."""
    return {
        "data_label": "synthetic_illustrative",
        "disclaimer": (
            "All weather, facility load, and tariff profiles are synthetic/illustrative demo datasets "
            "for educational and planning exploration, not live measurements or verified utility rates."
        ),
        "hours": HOURS,
        "hour_labels": HOUR_LABELS,
        "weather_profiles": list(WEATHER_PROFILES.values()),
        "facility_profiles": list(FACILITY_PROFILES.values()),
        "default_tariff_inr_per_kwh": DEFAULT_TARIFF_INR_PER_KWH,
        "default_config": DEFAULT_SYSTEM_CONFIG,
    }


@router.post("/simulate", response_model=SimulationResponse)
def simulate(request: SimulationRequest) -> dict:
    """Run baseline and constrained LP optimization for the requested microgrid scenario."""
    try:
        return run_simulation(request.model_dump())
    except OptimizationError as exc:
        raise HTTPException(
            status_code=422,
            detail={
                "error": "optimization_failed",
                "message": str(exc),
            },
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail={
                "error": "internal_simulation_error",
                "message": "An unexpected error occurred while running the simulation.",
            },
        ) from exc
