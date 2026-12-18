"""Deterministic synthetic weather, facility load, tariff, and default config profiles."""

from typing import Literal

WeatherProfileId = Literal["sunny", "cloudy", "monsoon"]
FacilityTypeId = Literal["community_centre", "school", "essential_services"]

HOURS: list[int] = list(range(24))
HOUR_LABELS: list[str] = [f"{h:02d}:00" for h in HOURS]

SUNNY_IRRADIANCE: list[float] = [
    0.00, 0.00, 0.00, 0.00, 0.00, 0.03,
    0.12, 0.30, 0.52, 0.70, 0.82, 0.90,
    0.94, 0.88, 0.72, 0.50, 0.25, 0.08,
    0.00, 0.00, 0.00, 0.00, 0.00, 0.00,
]

WEATHER_MULTIPLIERS: dict[WeatherProfileId, float] = {
    "sunny": 1.00,
    "cloudy": 0.55,
    "monsoon": 0.25,
}

WEATHER_PROFILES: dict[WeatherProfileId, dict] = {
    "sunny": {
        "id": "sunny",
        "label": "Sunny (Synthetic)",
        "description": "Clear-sky illustrative solar availability factor (1.00x base).",
        "multiplier": 1.00,
        "irradiance_factor": [min(1.0, max(0.0, round(v * 1.00, 6))) for v in SUNNY_IRRADIANCE],
    },
    "cloudy": {
        "id": "cloudy",
        "label": "Cloudy (Synthetic)",
        "description": "Partly cloudy illustrative solar availability factor (0.55x base).",
        "multiplier": 0.55,
        "irradiance_factor": [min(1.0, max(0.0, round(v * 0.55, 6))) for v in SUNNY_IRRADIANCE],
    },
    "monsoon": {
        "id": "monsoon",
        "label": "Monsoon-like Low Solar (Synthetic)",
        "description": "Overcast monsoon-like illustrative solar availability factor (0.25x base).",
        "multiplier": 0.25,
        "irradiance_factor": [min(1.0, max(0.0, round(v * 0.25, 6))) for v in SUNNY_IRRADIANCE],
    },
}

COMMUNITY_CENTRE_LOAD_KW: list[float] = [
    1.0, 0.9, 0.9, 0.9, 0.9, 1.0,
    1.4, 2.0, 2.4, 2.7, 2.8, 2.6,
    2.3, 2.2, 2.4, 2.8, 3.2, 3.8,
    4.2, 3.8, 3.0, 2.0, 1.5, 1.2,
]

SCHOOL_LOAD_KW: list[float] = [
    0.55, 0.50, 0.50, 0.50, 0.55, 0.80,
    1.40, 2.20, 3.00, 3.40, 3.60, 3.40,
    3.20, 3.00, 3.10, 3.00, 2.70, 2.00,
    1.20, 0.80, 0.70, 0.60, 0.55, 0.55,
]

ESSENTIAL_SERVICES_LOAD_KW: list[float] = [
    2.40, 2.30, 2.30, 2.30, 2.40, 2.50,
    2.80, 3.20, 3.50, 3.60, 3.70, 3.60,
    3.50, 3.50, 3.60, 3.80, 4.00, 4.20,
    4.30, 4.00, 3.70, 3.30, 2.90, 2.60,
]

FACILITY_PROFILES: dict[FacilityTypeId, dict] = {
    "community_centre": {
        "id": "community_centre",
        "label": "Community Centre (Synthetic)",
        "description": "Illustrative community facility with afternoon and evening peak activity.",
        "load_kw": COMMUNITY_CENTRE_LOAD_KW,
    },
    "school": {
        "id": "school",
        "label": "School (Synthetic)",
        "description": "Illustrative daytime educational facility peaking between 08:00 and 16:00.",
        "load_kw": SCHOOL_LOAD_KW,
    },
    "essential_services": {
        "id": "essential_services",
        "label": "Essential Services (Synthetic)",
        "description": "Illustrative 24/7 essential-services building with continuous baseload.",
        "load_kw": ESSENTIAL_SERVICES_LOAD_KW,
    },
}

# Illustrative TOU tariff (INR/kWh):
# 00:00-05:59 -> 6, 06:00-16:59 -> 7, 17:00-21:59 -> 10, 22:00-23:59 -> 6
DEFAULT_TARIFF_INR_PER_KWH: list[float] = [
    6.0 if (h <= 5 or h >= 22) else (10.0 if 17 <= h <= 21 else 7.0)
    for h in HOURS
]

DEFAULT_SYSTEM_CONFIG: dict = {
    "solar_capacity_kw": 8.0,
    "battery_capacity_kwh": 16.0,
    "max_charge_power_kw": 4.0,
    "max_discharge_power_kw": 4.0,
    "initial_soc_percent": 80.0,
    "minimum_soc_percent": 15.0,
    "maximum_soc_percent": 100.0,
    "charge_efficiency": 0.95,
    "discharge_efficiency": 0.95,
    "solar_performance_ratio": 0.82,
    "critical_load_fraction": 0.40,
    "grid_import_limit_kw": 10.0,
    "weather_profile": "cloudy",
    "facility_type": "community_centre",
    "outage_hours": [18, 19, 20, 21],
    "export_allowed": False,
    "export_power_limit_kw": 0.0,
}
