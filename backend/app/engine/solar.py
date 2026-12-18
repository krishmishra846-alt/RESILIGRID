"""Solar generation physics model."""

from app.data.scenarios import WEATHER_PROFILES, WeatherProfileId


def compute_solar_generation_kw(
    solar_capacity_kw: float,
    weather_profile: WeatherProfileId,
    solar_performance_ratio: float,
    irradiance_override: list[float] | None = None,
) -> list[float]:
    """Compute hourly average solar generation in kW: P_solar,t = P_rated * G_t * PR."""
    if irradiance_override is not None:
        irradiance = [min(1.0, max(0.0, float(g))) for g in irradiance_override]
    else:
        irradiance = WEATHER_PROFILES[weather_profile]["irradiance_factor"]

    return [solar_capacity_kw * g_t * solar_performance_ratio for g_t in irradiance]
