"""FastAPI application entrypoint for ResiliGrid."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router
from app.config import settings

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "ResiliGrid Microgrid Digital Twin & Resilience Optimizer API. "
        "Simulates 24-hour solar, load, battery, and grid outage scenarios using "
        "a rule-based baseline and a SciPy HiGHS linear programming optimizer."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

app.include_router(api_router)
